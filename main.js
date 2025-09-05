// sss-verify.js
// Node >= 14 required (BigInt)

import fs from "fs";

const data = JSON.parse(fs.readFileSync("shares.json", "utf8"));
const k = parseInt(data.keys.k, 10);

// ---------- helpers ----------
const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";

function isValidForBase(s, base) {
  if (typeof s !== "string") return false;
  s = s.trim().toLowerCase();
  if (s.length === 0) return false;
  if (!(base >= 2 && base <= 36)) return false;
  const allowed = new Set(DIGITS.slice(0, base).split(""));
  for (const ch of s) if (!allowed.has(ch)) return false;
  return true;
}

function parseBigIntFromBase(s, base) {
  s = String(s).trim().toLowerCase();
  let res = 0n;
  for (const ch of s) {
    const idx = DIGITS.indexOf(ch);
    if (idx === -1 || idx >= base) throw new Error(`invalid digit '${ch}' for base ${base}`);
    res = res * BigInt(base) + BigInt(idx);
  }
  return res;
}

function bigGCD(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}

function combinations(arr, r) {
  const out = [];
  const n = arr.length;
  const combo = [];
  function backtrack(start) {
    if (combo.length === r) {
      out.push(combo.slice());
      return;
    }
    for (let i = start; i < n; i++) {
      combo.push(arr[i]);
      backtrack(i + 1);
      combo.pop();
    }
  }
  backtrack(0);
  return out;
}

// ---------- parse shares ----------
const rawEntries = Object.entries(data).filter(([key]) => key !== "keys");
let shares = [];

for (const [kx, v] of rawEntries) {
  try {
    const base = parseInt(v.base, 10);
    const valueStr = String(v.value).trim();
    if (!isValidForBase(valueStr, base)) continue;
    const x = BigInt(kx);                 // x coordinate
    const y = parseBigIntFromBase(valueStr, base);
    shares.push([x, y, kx]);
  } catch {}
}

if (shares.length < k) process.exit(0);

// ---------- exact rational Lagrange interpolation at 0 ----------
function rationalF0(subset) {
  const m = subset.length;
  const denoms = [];
  const nums = [];
  for (let i = 0; i < m; i++) {
    const xi = subset[i][0];
    const yi = subset[i][1];
    let den = 1n;
    let num = yi;
    for (let j = 0; j < m; j++) {
      if (i === j) continue;
      const xj = subset[j][0];
      const diff = xi - xj;
      den *= diff;
      num *= (-xj);
    }
    denoms.push(den);
    nums.push(num);
  }
  let commonDen = 1n;
  for (const d of denoms) commonDen *= d;
  let totalNum = 0n;
  for (let i = 0; i < m; i++) {
    const mul = commonDen / denoms[i];
    totalNum += nums[i] * mul;
  }
  const g = bigGCD(totalNum < 0n ? -totalNum : totalNum, commonDen < 0n ? -commonDen : commonDen);
  let num = totalNum / g;
  let den = commonDen / g;
  if (den < 0n) { den = -den; num = -num; }
  return { num, den };
}

// ---------- compute rational f(0) for each k-subset ----------
const subsets = combinations(shares, k);
const rationals = [];

for (const sub of subsets) {
  try {
    const { num, den } = rationalF0(sub);
    const key = `${num.toString()}/${den.toString()}`;
    rationals.push({ key, num, den, subset: sub });
  } catch {}
}

if (rationals.length === 0) process.exit(0);

// ---------- majority vote ----------
const freq = new Map();
for (const r of rationals) freq.set(r.key, (freq.get(r.key) || 0) + 1);

let bestKey = null;
let bestCount = 0;
for (const [kstr, cnt] of freq.entries()) {
  if (cnt > bestCount) { bestKey = kstr; bestCount = cnt; }
}
const [bestNumStr, bestDenStr] = bestKey.split("/");
const bestNum = BigInt(bestNumStr);
const bestDen = BigInt(bestDenStr);

// ---------- mark shares consistent/wrong ----------
function shareIsConsistent(shareKey) {
  for (const r of rationals) {
    if (r.key !== bestKey) continue;
    for (const s of r.subset) if (s[2] === shareKey) return true;
  }
  return false;
}

const wrong = [];
for (const s of shares) if (!shareIsConsistent(s[2])) wrong.push(s[2]);

// ---------- final output ----------
const result = {
  secret: bestDen === 1n ? bestNum.toString() : `${bestNum.toString()}/${bestDen.toString()}`,
  wrongShares: wrong
};

// If you just want the variable:



// ---------- final output ----------
if (bestDen === 1n) {
  console.log(`Secret: ${bestNum.toString()}`);
} else {
  console.log(`Secret: ${bestNum.toString()}/${bestDen.toString()}`);
}

if (wrong.length > 0) {
  console.log(`Wrong shares: ${wrong.join(", ")}`);
} else {
  console.log("Wrong shares: none");
}

export default result;