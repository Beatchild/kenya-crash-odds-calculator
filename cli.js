#!/usr/bin/env node
import {
  computeCrashMultiplier,
  calculateHitOdds,
  estimateKenyaNetPayout,
} from './index.js';

const [command, ...args] = process.argv.slice(2);

if (command === 'verify' && args.length >= 2) {
  const [serverSeed, clientSeed, edge] = args;
  const result = computeCrashMultiplier(
    serverSeed,
    clientSeed,
    edge !== undefined ? Number(edge) : 0.03
  );
  console.log(JSON.stringify({ serverSeed, clientSeed, crashMultiplier: result }, null, 2));
} else if (command === 'odds' && args.length >= 1) {
  const target = Number(args[0]);
  const rtp = args[1] !== undefined ? Number(args[1]) : 97;
  console.log(JSON.stringify(calculateHitOdds(target, rtp), null, 2));
} else if (command === 'tax' && args.length >= 2) {
  const stakeKsh = Number(args[0]);
  const multiplier = Number(args[1]);
  const exciseRate = args[2] !== undefined ? Number(args[2]) : 0.15;
  const withholdingRate = args[3] !== undefined ? Number(args[3]) : 0.2;
  const mpesaFeeKsh = args[4] !== undefined ? Number(args[4]) : 0;
  console.log(
    JSON.stringify(
      estimateKenyaNetPayout({ stakeKsh, multiplier, exciseRate, withholdingRate, mpesaFeeKsh }),
      null,
      2
    )
  );
} else {
  console.log(`Kenya Crash Odds, SHA-256 Verifier & KRA Tax CLI (https://kenyacrash.com)

Usage:
  node cli.js odds <targetMultiplier> [rtpPercent=97]
  node cli.js tax <stakeKsh> <multiplier> [exciseRate=0.15] [withholdingRate=0.20] [mpesaFeeKsh=0]
  node cli.js verify <serverSeed> <clientSeed> [houseEdge=0.03]`);
}
