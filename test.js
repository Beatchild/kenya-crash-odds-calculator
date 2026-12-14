import assert from 'node:assert/strict';
import {
  computeCrashMultiplier,
  calculateHitOdds,
  estimateKenyaNetPayout,
} from './index.js';

// 1. Deterministic SHA-256 Provably Fair check
const m1 = computeCrashMultiplier('demo-server-seed-2026', 'public-client-seed:42', 0.03);
const m2 = computeCrashMultiplier('demo-server-seed-2026', 'public-client-seed:42', 0.03);
assert.equal(m1, m2, 'Same seeds must always reproduce identical multiplier');
assert.ok(m1 >= 1.0, 'Crash multiplier must be >= 1.00');

// 2. Real hit odds check (97% RTP at 2.00x = 48.5%)
const odds2x = calculateHitOdds(2.0, 97);
assert.equal(odds2x.hitProbabilityPercent, 48.5);
assert.equal(odds2x.houseEdgePercent, 3);

const odds10x = calculateHitOdds(10.0, 97);
assert.equal(odds10x.hitProbabilityPercent, 9.7);

// 3. KSh net payout tax estimator check
const payout = estimateKenyaNetPayout({
  stakeKsh: 500,
  multiplier: 3.0,
  exciseRate: 0.15,
  withholdingRate: 0.2,
  mpesaFeeKsh: 0,
});
assert.ok(payout.effectiveStakeKsh < 500);
assert.ok(payout.netMpesaPayoutKsh < 1500);
assert.equal(payout.stakeKsh, 500);

console.log('All tests passed:', { m1, odds2x, payout });
