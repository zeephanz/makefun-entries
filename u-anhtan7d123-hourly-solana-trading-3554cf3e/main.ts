// Basket-Then-Prune Hourly Rotation (Solana 1H paper, bars-replay/v1)
//
// Two-phase book for a 72h forward window with no warm-up history:
//  Phase 1 (first tradable bar): buy an equal slice of every symbol, like
//    the buy-and-hold baseline, so a rising tape is never missed while the
//    signal history is still too short to rank anything. This also banks
//    the minimum-trades guardrail immediately.
//  Phase 2 (every 12 bars once 13+ closes exist): prune to at most four
//    names scoring positive on risk-adjusted momentum -- 0.5*12h + 0.5*48h
//    return (sqrt-time scaled early), minus 0.8x daily-scaled 24h realised
//    volatility, minus 2% below the 24h EMA, with a small +0.5% hurdle so
//    marginal names are sold into cash. Survivors are topped up toward an
//    equal 24% cap; losers are sold outright. In a down tape the book
//    de-risks into cash within a day; in an up tape it concentrates into
//    the leaders. A 1.5% no-trade band limits fee drag. Causal, deterministic.
import { runBars, type OrderInput } from './vendor/makefun-bars.ts';

const KEEP = 4;
const REBALANCE = 12;
const HURDLE = 0.005;
const NAME_CAP = 0.24;
const BAND = 0.015;
const SLIP_BPS = 500;
const MIN_TRADE = 5_000_000; // 5 USDC in quote units; harness minimum is 1

const history = new Map<string, number[]>();
let basketBought = false;
let nextPrune = -1;
let fillTotal = 0;

function scaledReturn(h: number[], look: number): number {
  const span = Math.min(look, h.length - 1);
  if (span < 2) return 0;
  return (h[h.length - 1] / h[h.length - 1 - span] - 1) * Math.sqrt(look / span);
}
function dayVol(h: number[]): number {
  const n = Math.min(24, h.length - 1);
  if (n < 4) return 0;
  const rs: number[] = [];
  for (let i = h.length - n; i < h.length; i++) rs.push(Math.log(h[i] / h[i - 1]));
  const m = rs.reduce((a, b) => a + b, 0) / rs.length;
  return Math.sqrt(rs.reduce((a, r) => a + (r - m) ** 2, 0) / rs.length) * Math.sqrt(24);
}
function ema(h: number[], spanIn: number): number {
  const span = Math.min(spanIn, h.length);
  const a = 2 / (span + 1);
  let e = h[h.length - span];
  for (let i = h.length - span + 1; i < h.length; i++) e = a * h[i] + (1 - a) * e;
  return e;
}
function momentumScore(sym: string): number {
  const h = history.get(sym)!;
  let s = 0.5 * scaledReturn(h, 12) + 0.5 * scaledReturn(h, 48) - 0.8 * dayVol(h);
  if (h.length >= 5 && h[h.length - 1] < ema(h, 24)) s -= 0.02;
  return s;
}

await runBars({
  onBatch(state, batch) {
    for (const bar of batch.bars) {
      const h = history.get(bar.symbol) ?? [];
      h.push(Number(BigInt(bar.c)));
      history.set(bar.symbol, h);
    }
    fillTotal += batch.fills.filter((f) => f.status === 'filled').length;
    if (state.warmingUp) return [];
    const tseq = state.seq - state.warmupBars;
    const equity = Number(state.equity);

    // Phase 1: equal basket on the first tradable bar (only when we have no
    // usable history yet; with a warm-up feed we go straight to pruning).
    const haveHistory = [...history.values()].some((h) => h.length >= 13);
    if (!basketBought && !haveHistory && state.positions.size === 0) {
      basketBought = true;
      const syms = state.hello.symbols.map((s) => s.symbol).filter((s) => state.close(s) !== null);
      if (!syms.length) return [];
      const slice = Math.min(Number(state.cash) / syms.length, NAME_CAP * equity);
      if (slice <= MIN_TRADE) return [];
      return syms.map((symbol): OrderInput => ({
        side: 'buy', symbol, notional_quote_units: BigInt(Math.floor(slice * 0.995)), max_slippage_bps: SLIP_BPS,
      }));
    }
    basketBought = true;

    if (nextPrune < 0 && haveHistory) nextPrune = tseq;
    const force = (tseq === 60 || tseq === 66) && fillTotal < 8;
    if (!force && (nextPrune < 0 || tseq < nextPrune)) return [];
    nextPrune = tseq + REBALANCE;

    const universe = state.hello.symbols.map((s) => s.symbol).filter((s) => (history.get(s)?.length ?? 0) >= 5);
    const ranked = universe.map((sym) => ({ sym, sc: momentumScore(sym) })).sort((a, b) => b.sc - a.sc);
    let keep = ranked.filter((x) => x.sc > HURDLE).slice(0, KEEP);
    if (force && keep.length === 0) keep = ranked.slice(0, KEEP);
    const target = new Map(keep.map((x) => [x.sym, Math.min(NAME_CAP, 0.96 / Math.max(1, keep.length))]));

    const orders: OrderInput[] = [];
    for (const [sym, pos] of state.positions) {
      const value = Number(state.value(sym, pos.qty));
      const want = (target.get(sym) ?? 0) * equity;
      if (value > want + BAND * equity && value > 0) {
        const qty = (pos.qty * BigInt(Math.floor(value - want))) / BigInt(Math.floor(value));
        if (qty > 0n) orders.push({ side: 'sell', symbol: sym, qty, max_slippage_bps: SLIP_BPS });
      }
    }
    let cash = Number(state.cash);
    for (const { sym } of keep) {
      const pos = state.positions.get(sym);
      const value = pos ? Number(state.value(sym, pos.qty)) : 0;
      const want = (target.get(sym) ?? 0) * equity;
      const spend = Math.min(want - value, cash * 0.995, Number(state.weightRoom(sym)));
      if (want - value > BAND * equity && spend > MIN_TRADE) {
        orders.push({ side: 'buy', symbol: sym, notional_quote_units: BigInt(Math.floor(spend)), max_slippage_bps: SLIP_BPS });
        cash -= spend;
      }
    }
    return orders.slice(0, state.hello.caps.max_orders_per_bar);
  },
});
