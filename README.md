# Kenya Crash Odds Calculator & SHA-256 Provably Fair Verifier

Zero-dependency Node.js toolkit for consumer transparency in Kenyan crash and instant games:

1. **Provably Fair SHA-256 Verifier** — demonstrates why third-party Android "Aviator Predictor APKs" and paid Telegram signal bots are mathematically impossible.
2. **True Hit-Probability Calculator** — computes exact hit odds and losing-streak risk for any target multiplier and RTP (96.5%–99%).
3. **Kenya KSh / KRA Net M-Pesa Payout Estimator** — models configurable Kenyan excise duty on stakes, withholding tax on net winnings, and Safaricom M-Pesa B2C fees.

> Built as an open-source companion to the interactive web calculators and consumer guides at **[KenyaCrash.com](https://kenyacrash.com/)**.

---

## Why "Predictor APKs" Cannot Work

Certified Provably Fair games commit to a secret `serverSeed` by publishing `SHA256(serverSeed)` before a round starts. The crash point is derived from `HMAC-SHA256(serverSeed, clientSeed)` and the secret seed is only disclosed **after** the round resolves. Because SHA-256 is a one-way cryptographic function, no mobile app or bot can forecast the next multiplier.

Read the full non-technical consumer breakdown:
- **[How Provably Fair Crash Games Really Work](https://kenyacrash.com/guides/how-crash-games-work/)**
- **[BCLB License Verification Checklist (Kenya)](https://kenyacrash.com/guides/bclb-licensed-sites/)**

---

## Real Odds Table (97% RTP Example)

| Target Multiplier | True Hit Probability | Miss Probability | Chance of 5 Misses in a Row |
|---:|---:|---:|---:|
| `1.50x` | 64.67% | 35.33% | 0.55% |
| `2.00x` | 48.50% | 51.50% | 3.62% |
| `3.00x` | 32.33% | 67.67% | 14.19% |
| `5.00x` | 19.40% | 80.60% | 34.01% |
| `10.00x` | 9.70% | 90.30% | 60.04% |

Test any custom KSh stake interactively online: **[KSh Crash Payout & Real Odds Calculator](https://kenyacrash.com/#calculator)**.

---

## Quick Start (Node.js 18+)

```bash
# Run built-in test suite
npm test

# Calculate real hit probability for 2.00x on a 97% RTP game
node cli.js odds 2.0 97

# Estimate KSh net M-Pesa payout (KSh 500 stake at 3.00x, 15% excise, 20% withholding)
node cli.js tax 500 3.0 0.15 0.20 0

# Verify a revealed Provably Fair SHA-256 round
node cli.js verify revealed-server-seed public-client-seed:1 0.03
```

## JavaScript API

```js
import {
  computeCrashMultiplier,
  calculateHitOdds,
  estimateKenyaNetPayout,
} from './index.js';

console.log(calculateHitOdds(2.0, 97));
console.log(estimateKenyaNetPayout({ stakeKsh: 500, multiplier: 3.0 }));
console.log(computeCrashMultiplier('demo-server-seed', 'public-client-seed:1'));
```

---

## Related Kenyan Consumer Resources

- [Kenya KSh Betting Tax & Net Payout Estimator](https://kenyacrash.com/guides/kra-betting-tax-calculator-kenya/)
- [6 Fixes for Pending M-Pesa Withdrawals in Kenya](https://kenyacrash.com/guides/mpesa-withdrawal-pending-kenya/)
- [Responsible Gambling & 18+ Support Resources (Kenya)](https://kenyacrash.com/responsible-gambling/)

*18+ informational & mathematical transparency toolkit only. MIT License.*
