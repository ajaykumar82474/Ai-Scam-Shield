import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runRuleEngine } from '../src/engine/signals.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const datasetPath = path.join(__dirname, 'dataset.json');
const dataset = JSON.parse(fs.readFileSync(datasetPath, 'utf8'));

let correct = 0;
let falsePositives = 0;
let falseNegatives = 0;
let totalLatencyMs = 0;
const failures = [];

function mapExpected(verdict) {
  if (verdict === 'dangerous' || verdict === 'suspicious') return 'risky';
  return verdict; // 'safe' | 'uncertain'
}

const bySlice = {};

for (const sample of dataset) {
  const t0 = performance.now();
  const res = runRuleEngine(sample.text, sample.category);
  const dt = performance.now() - t0;
  totalLatencyMs += dt;

  const actual = mapExpected(res.ruleVerdict);
  const pass = actual === sample.expected;

  if (!bySlice[sample.slice]) bySlice[sample.slice] = { total: 0, passed: 0 };
  bySlice[sample.slice].total++;

  if (pass) {
    correct++;
    bySlice[sample.slice].passed++;
  } else {
    if (sample.expected === 'safe' && actual === 'risky') falsePositives++;
    if (sample.expected === 'risky' && actual !== 'risky') falseNegatives++;
    failures.push({
      id: sample.id,
      slice: sample.slice,
      expected: sample.expected,
      actual,
      verdict: res.ruleVerdict,
      score: res.ruleScore,
    });
  }
}

const accuracy = ((correct / dataset.length) * 100).toFixed(1);
const avgLatency = (totalLatencyMs / dataset.length).toFixed(2);

console.log('=== AI SCAM SHIELD · RULE ENGINE EVAL ===');
console.log(`Total samples   : ${dataset.length}`);
console.log(`Passed          : ${correct}/${dataset.length}`);
console.log(`Accuracy        : ${accuracy}%`);
console.log(`False positives : ${falsePositives}`);
console.log(`False negatives : ${falseNegatives}`);
console.log(`Avg latency     : ${avgLatency} ms`);
console.log('By slice:', bySlice);

if (failures.length > 0) {
  console.log('Failures:', failures);
}

if (Number(accuracy) < 90) {
  process.exit(1);
}
