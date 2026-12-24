// Clean Inverse-Vol Momentum with Trailing Exit (Solana 1H paper)
//
// Clean, low-turnover design for a 72h forward window:
//  - Signal (every 12 bars): 0.5*12h + 0.5*24h return, minus 0.65x the
//    daily-scaled 24h realised volatility, minus 2% under the 24h EMA.
//    Shorter lookbacks than a daily bot because the whole final is 3 days.
//  - Hold at most 3 positive-score names, weighted by inverse volatility
//    (calmer names get more size) under a 24% per-name cap; the rest is cash.
//    Sitting in cash through a falling tape is the main edge over the
//    buy-and-hold baseline, which is fully invested from bar one.
//  - Risk exit between rebalances: if a held name closes more than 7% below
//    its highest close since entry, sell it all next open -- hourly alts
//    that crack that hard rarely recover inside 72h.
//  - 1.5%-of-equity no-trade band keeps fees (10bps + 5bps slippage a side)
//    from eating the signal. Causal and deterministic throughout.
import { runBars, type OrderInput } from './vendor/makefun-bars.ts';

const NAMES = 3;
const CADENCE = 12;
const VOL_WEIGHT = 0.65;
const NAME_CAP = 0.24;
const BAND = 0.015;
const TRAIL = 0.07;
const SLIP = 500;
const MIN_TRADE = 5_000_000; // 5 USDC in quote units; harness minimum is 1

const series = new Map<string, number[]>();
const peakSinceEntry = new Map<string, number>();
let fillsSeen = 0;
let nextDecision = -1;

function horizonReturn(h: number[], look: number): number {
  const span = Math.min(look, h.length - 1);
  if (span < 2) return 0;
  return (h[h.length - 1] / h[h.length - 1 - span] - 1) * Math.sqrt(look / span);
}
function realisedVol(h: number[]): number {
  const n = Math.min(24, h.length - 1);
  if (n < 4) return 0.01;
  const rs: number[] = [];
  for (let i = h.length - n; i < h.length; i++) rs.push(Math.log(h[i] / h[i - 1]));
  const m = rs.reduce((a, b) => a + b, 0) / rs.length;
  return Math.max(0.002, Math.sqrt(rs.reduce((a, r) => a + (r - m) ** 2, 0) / rs.length) * Math.sqrt(24));
}
function trendLine(h: number[]): number {
  const span = Math.min(24, h.length);
  const a = 2 / (span + 1);
  let e = h[h.length - span];
  for (let i = h.length - span + 1; i < h.length; i++) e = a * h[i] + (1 - a) * e;
  return e;
}

await runBars({
  onBatch(state, batch) {
    for (const bar of batch.bars) {
      const h = series.get(bar.symbol) ?? [];
      h.push(Number(BigInt(bar.c)));
      series.set(bar.symbol, h);
      if (state.positions.has(bar.symbol)) {
        const last = h[h.length - 1];
        peakSinceEntry.set(bar.symbol, Math.max(peakSinceEntry.get(bar.symbol) ?? last, last));
      }
    }
    fillsSeen += batch.fills.filter((f) => f.status === 'filled').length;
    if (state.warmingUp) return [];
    const tseq = state.seq - state.warmupBars;

    // Trailing exit first: cracked positions leave immediately, not at the
    // next scheduled rebalance.
    const exits: OrderInput[] = [];
    for (const [sym, pos] of state.positions) {
      const h = series.get(sym);
      const peak = peakSinceEntry.get(sym);
      if (h && peak && h[h.length - 1] < peak * (1 - TRAIL)) {
        exits.push({ side: 'sell', symbol: sym, qty: pos.qty, max_slippage_bps: SLIP });
        peakSinceEntry.delete(sym);
      }
    }
    if (exits.length) return exits;

    if (nextDecision < 0 && [...series.values()].some((h) => h.length >= 13)) nextDecision = tseq;
    const force = (tseq === 60 || tseq === 66) && fillsSeen < 8; // min-trades guardrail
    if (!force && (nextDecision < 0 || tseq < nextDecision)) return [];
    nextDecision = tseq + CADENCE;

    const universe = state.hello.symbols.map((s) => s.symbol).filter((s) => (series.get(s)?.length ?? 0) >= 5);
    const ranked = universe.map((sym) => {
      const h = series.get(sym)!;
      const vol = realisedVol(h);
      let sc = 0.5 * horizonReturn(h, 12) + 0.5 * horizonReturn(h, 24) - VOL_WEIGHT * vol;
      if (h[h.length - 1] < trendLine(h)) sc -= 0.02;
      return { sym, sc, vol };
    }).sort((a, b) => b.sc - a.sc);

    let picks = ranked.filter((x) => x.sc > 0).slice(0, NAMES);
    if (force && picks.length === 0) picks = ranked.slice(0, NAMES);

    // Inverse-volatility weights, capped, book targets at most 96% invested.
    const inv = picks.map((p) => 1 / p.vol);
    const invSum = inv.reduce((a, b) => a + b, 0) || 1;
    const target = new Map<string, number>();
    picks.forEach((p, i) => target.set(p.sym, Math.min(NAME_CAP, (0.96 * inv[i]) / invSum)));

    const equity = Number(state.equity);
    const orders: OrderInput[] = [];
    for (const [sym, pos] of state.positions) {
      const value = Number(state.value(sym, pos.qty));
      const want = (target.get(sym) ?? 0) * equity;
      if (value > want + BAND * equity && value > 0) {
        const qty = (pos.qty * BigInt(Math.floor(value - want))) / BigInt(Math.floor(value));
        if (qty > 0n) orders.push({ side: 'sell', symbol: sym, qty, max_slippage_bps: SLIP });
        if (want === 0) peakSinceEntry.delete(sym);
      }
    }
    let cash = Number(state.cash);
    for (const p of picks) {
      const pos = state.positions.get(p.sym);
      const value = pos ? Number(state.value(p.sym, pos.qty)) : 0;
      const want = (target.get(p.sym) ?? 0) * equity;
      const spend = Math.min(want - value, cash * 0.995, Number(state.weightRoom(p.sym)));
      if (want - value > BAND * equity && spend > MIN_TRADE) {
        orders.push({ side: 'buy', symbol: p.sym, notional_quote_units: BigInt(Math.floor(spend)), max_slippage_bps: SLIP });
        cash -= spend;
        const h = series.get(p.sym)!;
        if (!peakSinceEntry.has(p.sym)) peakSinceEntry.set(p.sym, h[h.length - 1]);
      }
    }
    return orders.slice(0, state.hello.caps.max_orders_per_bar);
  },
});
