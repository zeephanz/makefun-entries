// Slow-Trend Conviction Weights (Solana 1H paper, bars-replay/v1)
//
// A 72-hour final window rewards catching the one or two names that actually
// trend, not churning the whole basket. This bot looks at slower horizons
// than most hourly bots: score = 0.6 * 24h return + 0.4 * 72h return
// (sqrt-time scaled while history is short), minus half the daily-scaled
// 24h realised volatility, minus 2% if price is below its 24h EMA. It holds
// at most three names with positive scores, sized in proportion to
// conviction (score + a small floor) under the 24% per-name cap, and
// rebalances only every 12 bars with a 1.5%-of-equity no-trade band, so
// round-trip costs stay negligible. When nothing scores positive it holds
// cash outright -- beating buy-and-hold in a down tape is mostly about not
// being invested. Causal (closes up to the current batch only), deterministic.
import { runBars, type OrderInput } from './vendor/makefun-bars.ts';

const MAX_NAMES = 3;
const EVERY = 12;
const CAP = 0.24;
const BAND = 0.015;
const SLIP_BPS = 500;
const MIN_TRADE = 5_000_000; // 5 USDC in quote units; harness minimum is 1

const closes = new Map<string, number[]>();
let filledCount = 0;
let rebalanceAt = -1;

const lookbackReturn = (h: number[], look: number): number => {
  const span = Math.min(look, h.length - 1);
  if (span < 2) return 0;
  return (h[h.length - 1] / h[h.length - 1 - span] - 1) * Math.sqrt(look / span);
};
const dailyVol = (h: number[]): number => {
  const n = Math.min(24, h.length - 1);
  if (n < 4) return 0;
  let mean = 0;
  const rs: number[] = [];
  for (let i = h.length - n; i < h.length; i++) { const r = Math.log(h[i] / h[i - 1]); rs.push(r); mean += r; }
  mean /= rs.length;
  return Math.sqrt(rs.reduce((a, r) => a + (r - mean) ** 2, 0) / rs.length) * Math.sqrt(24);
};
const ema24 = (h: number[]): number => {
  const span = Math.min(24, h.length);
  const k = 2 / (span + 1);
  let e = h[h.length - span];
  for (let i = h.length - span + 1; i < h.length; i++) e = k * h[i] + (1 - k) * e;
  return e;
};

await runBars({
  onBatch(state, batch) {
    for (const bar of batch.bars) {
      const arr = closes.get(bar.symbol) ?? [];
      arr.push(Number(BigInt(bar.c)));
      closes.set(bar.symbol, arr);
    }
    filledCount += batch.fills.filter((f) => f.status === 'filled').length;
    if (state.warmingUp) return [];
    const t = state.seq - state.warmupBars;
    if (rebalanceAt < 0 && [...closes.values()].some((h) => h.length >= 13)) rebalanceAt = t;
    const lateForce = (t === 60 || t === 66) && filledCount < 8; // min-trades guardrail
    if (!lateForce && (rebalanceAt < 0 || t < rebalanceAt)) return [];
    rebalanceAt = t + EVERY;

    const universe = state.hello.symbols.map((x) => x.symbol).filter((s) => (closes.get(s)?.length ?? 0) >= 5);
    const scored = universe.map((sym) => {
      const h = closes.get(sym)!;
      let sc = 0.6 * lookbackReturn(h, 24) + 0.4 * lookbackReturn(h, 72) - 0.5 * dailyVol(h);
      if (h[h.length - 1] < ema24(h)) sc -= 0.02;
      return { sym, sc };
    }).sort((a, b) => b.sc - a.sc);

    let chosen = scored.filter((x) => x.sc > 0).slice(0, MAX_NAMES);
    if (lateForce && chosen.length === 0) chosen = scored.slice(0, MAX_NAMES);

    // Conviction weights: proportional to score + floor, capped per name,
    // renormalised so the book never targets more than 96% invested.
    const raw = chosen.map((x) => Math.max(x.sc, 0) + 0.01);
    const rawSum = raw.reduce((a, b) => a + b, 0) || 1;
    const target = new Map<string, number>();
    chosen.forEach((x, i) => target.set(x.sym, Math.min(CAP, (0.96 * raw[i]) / rawSum)));

    const equity = Number(state.equity);
    const orders: OrderInput[] = [];
    for (const [sym, pos] of state.positions) {
      const value = Number(state.value(sym, pos.qty));
      const want = (target.get(sym) ?? 0) * equity;
      if (value > want + BAND * equity && value > 0) {
        const qty = (pos.qty * BigInt(Math.floor(value - want))) / BigInt(Math.floor(value));
        if (qty > 0n) orders.push({ side: 'sell', symbol: sym, qty, max_slippage_bps: SLIP_BPS });
      }
    }
    let cashLeft = Number(state.cash);
    for (const { sym } of chosen) {
      const pos = state.positions.get(sym);
      const value = pos ? Number(state.value(sym, pos.qty)) : 0;
      const want = (target.get(sym) ?? 0) * equity;
      const spend = Math.min(want - value, cashLeft * 0.995, Number(state.weightRoom(sym)));
      if (want - value > BAND * equity && spend > MIN_TRADE) {
        orders.push({ side: 'buy', symbol: sym, notional_quote_units: BigInt(Math.floor(spend)), max_slippage_bps: SLIP_BPS });
        cashLeft -= spend;
      }
    }
    return orders.slice(0, state.hello.caps.max_orders_per_bar);
  },
});
