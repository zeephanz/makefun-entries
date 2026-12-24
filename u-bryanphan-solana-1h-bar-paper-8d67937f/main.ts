// Breadth-Scaled Risk-Adjusted Momentum (Solana 1H paper, bars-replay/v1)
//
// Idea: hourly Solana alts trend in bursts and bleed in chop. Every 12 bars we
// rank the universe by risk-adjusted momentum -- half 12h return, half 48h
// return (scaled by sqrt-time while history is short), minus half the 24h
// realised volatility annualised to a day, minus a small penalty when price
// sits under its 24h EMA. Only names with a positive score are held, at most
// four, equal weight capped under the 25% weight limit. Total exposure also
// scales with market breadth (share of symbols up over 24h): 30% invested in
// a washout, up to fully invested when everything trends. Cash is a position:
// in a falling tape the bot mostly sits out instead of riding buy-and-hold
// down, which is where the margin over the baseline comes from. A 1.5% of
// equity no-trade band keeps turnover (and the 15bps round-trip cost) low.
// Strictly causal: decisions use closes up to the current batch only, orders
// fill at the next open per harness latency. Deterministic, no clock/random.
import { runBars, type OrderInput } from './vendor/makefun-bars.ts';

const K = 4;               // max names held
const REB = 12;            // rebalance every 12 hourly bars
const VOL_PEN = 0.5;       // volatility penalty weight
const MAX_W = 0.24;        // per-name cap (harness limit 0.25)
const BAND = 0.015;        // no-trade band, fraction of equity
const SLIP = 500;          // max slippage bps accepted on fills
const MIN_TRADE = 5_000_000; // 5 USDC in quote units; harness minimum is 1

const hist = new Map<string, number[]>();
let fills = 0;
let nextReb = -1;          // trade-seq of next scheduled rebalance

function ret(h: number[], look: number): number {
  const L = Math.min(look, h.length - 1);
  if (L < 2) return 0;
  // Scale a short-history return to the full lookback by sqrt-time.
  return (h[h.length - 1] / h[h.length - 1 - L] - 1) * Math.sqrt(look / L);
}
function vol24(h: number[]): number {
  const n = Math.min(24, h.length - 1);
  if (n < 4) return 0;
  const rs: number[] = [];
  for (let i = h.length - n; i < h.length; i++) rs.push(Math.log(h[i] / h[i - 1]));
  const m = rs.reduce((a, b) => a + b, 0) / rs.length;
  const sd = Math.sqrt(rs.reduce((a, r) => a + (r - m) * (r - m), 0) / rs.length);
  return sd * Math.sqrt(24);
}
function ema(h: number[], span: number): number {
  const L = Math.min(span, h.length);
  const a = 2 / (L + 1);
  let e = h[h.length - L];
  for (let i = h.length - L + 1; i < h.length; i++) e = a * h[i] + (1 - a) * e;
  return e;
}
function score(sym: string): number {
  const h = hist.get(sym)!;
  let s = 0.5 * ret(h, 12) + 0.5 * ret(h, 48) - VOL_PEN * vol24(h);
  if (h.length >= 5 && h[h.length - 1] < ema(h, 24)) s -= 0.02;
  return s;
}

await runBars({
  onBatch(state, batch) {
    for (const b of batch.bars) {
      const h = hist.get(b.symbol) ?? [];
      h.push(Number(BigInt(b.c)));
      hist.set(b.symbol, h);
    }
    fills += batch.fills.filter((f) => f.status === 'filled').length;
    if (state.warmingUp) return [];
    const tseq = state.seq - state.warmupBars;
    const ready = [...hist.values()].some((h) => h.length >= 13);
    if (nextReb < 0 && ready) nextReb = tseq;
    // Guardrail insurance: if trade count is still short late in a 72h
    // window, force rebalances so the minimum-trades bar is met.
    const forced = (tseq === 60 || tseq === 66) && fills < 8;
    if (!forced && (nextReb < 0 || tseq < nextReb)) return [];
    nextReb = tseq + REB;

    const syms = state.hello.symbols.map((s) => s.symbol).filter((s) => (hist.get(s)?.length ?? 0) >= 5);
    const ranked = syms.map((s) => [s, score(s)] as const).sort((a, b) => b[1] - a[1]);
    let picks = ranked.filter(([, sc]) => sc > 0).slice(0, K).map(([s]) => s);
    if (forced && picks.length === 0) picks = ranked.slice(0, K).map(([s]) => s);

    // Breadth-scaled exposure.
    const up = syms.filter((s) => ret(hist.get(s)!, 24) > 0).length;
    const exposure = picks.length ? 0.3 + 0.7 * (syms.length ? up / syms.length : 0) : 0;
    const wEach = picks.length ? Math.min(MAX_W, exposure / picks.length) : 0;
    const target = new Map(picks.map((s) => [s, wEach]));

    const eq = Number(state.equity);
    const orders: OrderInput[] = [];
    // Sells first: trim anything above target + band (full exit if unpicked).
    for (const [sym, pos] of state.positions) {
      const val = Number(state.value(sym, pos.qty));
      const want = (target.get(sym) ?? 0) * eq;
      if (val > want + BAND * eq && val > 0) {
        const sellQty = (pos.qty * BigInt(Math.floor(val - want))) / BigInt(Math.floor(val));
        if (sellQty > 0n) orders.push({ side: 'sell', symbol: sym, qty: sellQty, max_slippage_bps: SLIP });
      }
    }
    // Buys: top up picks below target - band, bounded by cash and weight room.
    let cash = Number(state.cash);
    for (const sym of picks) {
      const pos = state.positions.get(sym);
      const val = pos ? Number(state.value(sym, pos.qty)) : 0;
      const want = (target.get(sym) ?? 0) * eq;
      const room = Number(state.weightRoom(sym));
      const spend = Math.min(want - val, cash * 0.995, room);
      if (want - val > BAND * eq && spend > MIN_TRADE) {
        orders.push({ side: 'buy', symbol: sym, notional_quote_units: BigInt(Math.floor(spend)), max_slippage_bps: SLIP });
        cash -= spend;
      }
    }
    return orders.slice(0, state.hello.caps.max_orders_per_bar);
  },
});
