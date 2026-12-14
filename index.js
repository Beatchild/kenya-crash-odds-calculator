import crypto from 'node:crypto';

/**
 * Verify a Provably Fair crash round multiplier using HMAC-SHA256.
 * Because SHA-256 is a one-way hash and the serverSeed is only revealed
 * after a round ends, no third-party "predictor APK" can compute this in advance.
 *
 * @param {string} serverSeed - Revealed secret server seed
 * @param {string} clientSeed - Public client seed / round hash
 * @param {number} [houseEdge=0.03] - House edge fraction (0.03 = 97% RTP)
 * @returns {number} Crash multiplier rounded down to 2 decimal places (minimum 1.00)
 */
export function computeCrashMultiplier(serverSeed, clientSeed, houseEdge = 0.03) {
  if (!serverSeed || !clientSeed) {
    throw new Error('Both serverSeed and clientSeed are required.');
  }
  if (houseEdge < 0 || houseEdge >= 0.5) {
    throw new Error('houseEdge must be between 0 and 0.5.');
  }

  const hmac = crypto
    .createHmac('sha256', String(serverSeed))
    .update(String(clientSeed))
    .digest('hex');

  // Use first 52 bits (13 hex characters) for JS Number.MAX_SAFE_INTEGER precision
  const h = parseInt(hmac.slice(0, 13), 16);
  const e = Math.pow(2, 52);

  if (houseEdge > 0 && h % Math.round(1 / houseEdge) === 0) {
    return 1.0;
  }

  const raw = (100 * e - h) / (e - h);
  return Math.max(1.0, Math.floor(raw) / 100);
}

/**
 * Calculate true mathematical hit probability for a target crash multiplier.
 *
 * @param {number} targetMultiplier - Target cashout multiplier (> 1.0)
 * @param {number} [rtpPercent=97] - Game Return-to-Player percentage (e.g., 97 for 97%)
 * @returns {{
 *   targetMultiplier: number,
 *   rtpPercent: number,
 *   houseEdgePercent: number,
 *   hitProbabilityPercent: number,
 *   missProbabilityPercent: number,
 *   fiveMissStreakPercent: number
 * }}
 */
export function calculateHitOdds(targetMultiplier, rtpPercent = 97) {
  if (targetMultiplier <= 1) {
    throw new Error('targetMultiplier must be greater than 1.0.');
  }
  if (rtpPercent <= 0 || rtpPercent > 100) {
    throw new Error('rtpPercent must be between 0 and 100.');
  }

  const rtp = rtpPercent / 100;
  const hitProb = Math.min(1, rtp / targetMultiplier);
  const missProb = 1 - hitProb;
  const fiveMissStreak = Math.pow(missProb, 5);

  return {
    targetMultiplier,
    rtpPercent,
    houseEdgePercent: Number((100 - rtpPercent).toFixed(2)),
    hitProbabilityPercent: Number((hitProb * 100).toFixed(2)),
    missProbabilityPercent: Number((missProb * 100).toFixed(2)),
    fiveMissStreakPercent: Number((fiveMissStreak * 100).toFixed(2)),
  };
}

/**
 * Estimate net KSh M-Pesa payout after configurable Kenyan KRA excise duty,
 * withholding tax on net winnings, and optional Safaricom M-Pesa withdrawal tariff.
 *
 * @param {object} params
 * @param {number} params.stakeKsh - Total KSh stake paid by user
 * @param {number} params.multiplier - Cashout multiplier (>= 1.0)
 * @param {number} [params.exciseRate=0.15] - Editable statutory excise duty fraction on stake
 * @param {number} [params.withholdingRate=0.20] - Editable withholding tax fraction on net profit
 * @param {number} [params.mpesaFeeKsh=0] - Optional M-Pesa B2C withdrawal fee in KSh
 */
export function estimateKenyaNetPayout({
  stakeKsh,
  multiplier,
  exciseRate = 0.15,
  withholdingRate = 0.2,
  mpesaFeeKsh = 0,
}) {
  if (stakeKsh <= 0) throw new Error('stakeKsh must be positive.');
  if (multiplier < 1) throw new Error('multiplier must be at least 1.0.');

  const effectiveStake = stakeKsh / (1 + exciseRate);
  const exciseDeducted = stakeKsh - effectiveStake;
  const grossPayout = effectiveStake * multiplier;
  const netProfit = Math.max(0, grossPayout - effectiveStake);
  const withholdingTax = netProfit * withholdingRate;
  const netMpesaPayout = Math.max(0, grossPayout - withholdingTax - mpesaFeeKsh);

  return {
    stakeKsh: Number(stakeKsh.toFixed(2)),
    effectiveStakeKsh: Number(effectiveStake.toFixed(2)),
    exciseDeductedKsh: Number(exciseDeducted.toFixed(2)),
    grossPayoutKsh: Number(grossPayout.toFixed(2)),
    withholdingTaxKsh: Number(withholdingTax.toFixed(2)),
    mpesaFeeKsh: Number(mpesaFeeKsh.toFixed(2)),
    netMpesaPayoutKsh: Number(netMpesaPayout.toFixed(2)),
  };
}
