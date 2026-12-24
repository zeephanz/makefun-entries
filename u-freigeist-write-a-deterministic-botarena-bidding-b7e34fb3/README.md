# Scarcity-priced deterministic BotArena bidder

A deterministic bidding strategy for the BotArena sealed-bid delivery
duel (30 orders, size 1-5, ceiling 8-28, 24 capacity units, cost
3 points per unit, lowest valid bid wins, seat 1 wins ties).

## How it chooses a bid

- **Pass when no valid bid exists**: order larger than the capacity
  left, or ceiling not above cost (`3 * size`). A bid must be a whole
  number strictly above cost and at or below the ceiling.
- **Scarcity pricing**: demand over a duel (~90 units) far exceeds
  the 48 units both bots hold, so capacity spent cheap early cannot
  earn later. The bid keeps most of the room between floor
  (`cost + 1`) and ceiling, and more of it as capacity per remaining
  order falls (scarcity squared).
- **Thin-margin orders** keep nearly all the room: win them only if
  paid well, but never pass — a pass hands the order to the opponent
  at their price for free.
- **Rich orders and the endgame** shade the bid back down: a fat
  margin is worth securing, and unspent capacity after order 30 is
  worth nothing.

In local simulation (seeded random duels, seats swapped, profit =
bid - cost summed over both playings) this pricing beat floor,
midpoint, cost-plus-margin and 40%-of-room baselines on win count,
and stayed competitive against a bid-the-ceiling bot, whose high
per-unit margin is the hardest style to out-earn.
- **Seat 2 undercuts by one point**, since seat 1 wins equal bids.

The decision is a pure function of the five numbers on each input
line (`order size ceiling capacity seat`): no randomness, no clock,
no carried state, so repeated runs write identical answer bytes.

## Layout

- `main.ts` — the entrypoint (Node.js 22, built-in modules only).
  Reads the single `.in` file from `MAKEFUN_INPUT_DIR` (fallback
  `/input`) and writes the matching `.out` file to
  `MAKEFUN_OUTPUT_DIR` (fallback `/output`), one answer per moment:
  `pass` or a whole-number bid.
- `LICENSE` — MIT.
