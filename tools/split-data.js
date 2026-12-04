#!/usr/bin/env node
/*
 * split-data.js - split the app's merged dictionaries into per-source files.
 *
 * "Mr. English's students" builds its dictionaries by merging two sources:
 *   - FreeDict eng-ara / ara-eng 0.6.3 (GPL-2.0-or-later)
 *   - Wiktionary, through the kaikki.org extract (CC BY-SA 4.0)
 *
 * The two licences do not mix in one file, so this script puts the
 * FreeDict-derived glosses in one file and the Wiktionary-derived glosses in
 * another, per direction. It matches each gloss of the merged entry against the
 * FreeDict TEI source; unmatched glosses are treated as Wiktionary-derived.
 * Gloss order is preserved exactly with an index array (`i`) on entries whose
 * glosses come from both sources; index.html joins the files again at load
 * time (mergeSources).
 *
 * Usage:
 *   node tools/split-data.js \
 *     --merged-en dict_en_ar.js --merged-ar dict_ar_en.js \
 *     --eng-ara-tei eng-ara.tei --ara-eng-tei ara-eng.tei \
 *     --out data
 *
 * The merged files are the ones that were published before the split
 * (window.DICT_EN_AR / window.DICT_AR_EN). The TEI files come from the FreeDict
 * release archives in sources/freedict/.
 */

const fs = require("fs");
const path = require("path");

function arg(name, fallback) {
  const i = process.argv.indexOf("--" + name);
  if (i === -1) {
    if (fallback !== undefined) return fallback;
    throw new Error("missing --" + name);
  }
  return process.argv[i + 1];
}

const MERGED_EN = arg("merged-en");
const MERGED_AR = arg("merged-ar");
const TEI_ENG_ARA = arg("eng-ara-tei");
const TEI_ARA_ENG = arg("ara-eng-tei");
const OUT = arg("out", "data");

const FD_HEADER = [
  "FreeDict-derived data file - part of \"Mr. English's students\".",
  "Source: FreeDict eng-ara / ara-eng dictionary 0.6.3 (https://freedict.org/),",
  "originally by Arabeyes.org (https://www.arabeyes.org/), Copyright (C) 1999-2017",
  "by various authors. Licensed under the GNU General Public License, version 2",
  "or (at your option) any later version. Full text: licenses/GPL-2.0.txt.",
  "Upstream source archive: sources/freedict/",
  "Modified 2026-12-04: orth/quote pairs extracted from the TEI files, headwords",
  "normalised (lowercased for English; Arabic diacritics, tatweel and alef forms",
  "unified), merged with Wiktionary entries, then split back into this",
  "FreeDict-only file. See ATTRIBUTION.md for the full change list.",
];

const WK_HEADER = [
  "Wiktionary-derived data file - part of \"Mr. English's students\".",
  "Source: English Wiktionary (https://en.wiktionary.org/), machine-readable",
  "extract published by kaikki.org / Wiktextract (https://kaikki.org/).",
  "Text from Wiktionary is licensed CC BY-SA 4.0; this file is an adaptation of",
  "that text (translation glosses only) and is offered under the same licence.",
  "Full text: licenses/CC-BY-SA-4.0.txt.",
  "Modified 2026-12-04: glosses extracted from the kaikki.org extract, merged",
  "with FreeDict entries, then split back into this Wiktionary-only file.",
  "See ATTRIBUTION.md for the full change list.",
];

function loadMerged(file) {
  const src = fs.readFileSync(file, "utf8");
  const m = src.match(/=(\{[\s\S]*\});?\s*$/);
  if (!m) throw new Error("cannot parse " + file);
  return JSON.parse(m[1]);
}

function unescapeXml(s) {
  return s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
          .replace(/&apos;/g, "'").replace(/&amp;/g, "&");
}

function teiEntries(file) {
  const xml = fs.readFileSync(file, "utf8");
  const entries = [];
  const entryRe = /<entry[^>]*>([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = entryRe.exec(xml))) {
    const orth = m[1].match(/<orth[^>]*>([^<]*)<\/orth>/);
    if (!orth) continue;
    const glosses = [];
    const quoteRe = /<quote[^>]*>([\s\S]*?)<\/quote>/g;
    let q;
    while ((q = quoteRe.exec(m[1]))) {
      glosses.push(unescapeXml(q[1].replace(/<[^>]+>/g, "")).trim());
    }
    entries.push({ orth: unescapeXml(orth[1]), glosses });
  }
  return entries;
}

const AR_DIACRITICS = /[\u064B-\u065F\u0670\u0640]/g;
const normAr = s => s.trim().replace(/\s+/g, " ").replace(AR_DIACRITICS, "").replace(/[أإآ]/g, "ا");
const normEn = s => s.trim().replace(/\s+/g, " ").toLowerCase();

function fdMap(file, normFn) {
  const map = new Map();
  for (const e of teiEntries(file)) {
    const k = normFn(e.orth);
    if (!map.has(k)) map.set(k, []);
    for (const g of e.glosses) map.get(k).push(g);
  }
  return map;
}

function split(merged, map, normFn, label) {
  const fd = {}, wk = {};
  const stats = { label, entries: Object.keys(merged).length, freedictOnly: 0, wiktionaryOnly: 0, mixed: 0, freedictGlosses: 0, wiktionaryGlosses: 0 };
  for (const key of Object.keys(merged)) {
    const entry = merged[key];
    const candidates = map.get(normFn(key)) || [];
    const used = new Array(candidates.length).fill(false);
    const glosses = entry.t || [];
    const fdT = [], fdI = [], wkT = [], wkI = [];
    for (let i = 0; i < glosses.length; i++) {
      const g = glosses[i];
      let hit = -1;
      for (let j = 0; j < candidates.length; j++) {
        if (!used[j] && candidates[j] === g.trim()) { hit = j; break; }
      }
      if (hit < 0) {
        for (let j = 0; j < candidates.length; j++) {
          if (!used[j] && normFn(candidates[j]) === normFn(g)) { hit = j; break; }
        }
      }
      if (hit >= 0) { used[hit] = true; fdT.push(g); fdI.push(i); }
      else { wkT.push(g); wkI.push(i); }
    }
    if (fdT.length && wkT.length) {
      stats.mixed++;
      fd[key] = { d: entry.d, t: fdT, i: fdI };
      wk[key] = { d: entry.d, t: wkT, i: wkI };
    } else if (fdT.length) {
      stats.freedictOnly++;
      fd[key] = { d: entry.d, t: fdT };
    } else {
      stats.wiktionaryOnly++;
      wk[key] = { d: entry.d, t: wkT };
    }
    stats.freedictGlosses += fdT.length;
    stats.wiktionaryGlosses += wkT.length;
  }
  console.log(stats);
  return { fd, wk };
}

function mergeBack(fd, wk) {
  const out = {};
  const place = (e) => {
    const arr = [];
    for (let j = 0; j < e.t.length; j++) arr[e.i ? e.i[j] : j] = e.t[j];
    return arr;
  };
  for (const k of Object.keys(fd)) out[k] = { d: fd[k].d, t: place(fd[k]) };
  for (const k of Object.keys(wk)) {
    const e = wk[k];
    if (!out[k]) { out[k] = { d: e.d, t: place(e) }; continue; }
    const target = out[k].t;
    for (let j = 0; j < e.t.length; j++) {
      const p = e.i ? e.i[j] : target.length;
      if (target[p] !== undefined) throw new Error("slot collision for " + k);
      target[p] = e.t[j];
    }
  }
  return out;
}

function verify(original, rebuilt, label) {
  const keys = Object.keys(original);
  if (keys.length !== Object.keys(rebuilt).length) throw new Error(label + ": key count differs");
  for (const k of keys) {
    const a = original[k], b = rebuilt[k];
    if (!b || a.d !== b.d || a.t.length !== b.t.length) throw new Error(label + ": entry differs at " + k);
    for (let i = 0; i < a.t.length; i++) {
      if (a.t[i] !== b.t[i]) throw new Error(label + ": gloss order differs at " + k);
    }
  }
  console.log(label + ": round-trip identical, " + keys.length + " entries");
}

function write(file, varName, obj, header) {
  const text = "/*\n" + header.map(l => "   " + l).join("\n") + "\n*/\n" + varName + "=" + JSON.stringify(obj) + ";\n";
  fs.writeFileSync(file, text);
  console.log("wrote " + file + " (" + Object.keys(obj).length + " entries, " + (text.length / 1048576).toFixed(2) + " MB)");
}

const fdEn = fdMap(TEI_ENG_ARA, normEn);
const fdAr = fdMap(TEI_ARA_ENG, normAr);
const en = loadMerged(MERGED_EN);
const ar = loadMerged(MERGED_AR);
const enSplit = split(en, fdEn, normEn, "en-ar");
const arSplit = split(ar, fdAr, normAr, "ar-en");

verify(en, mergeBack(enSplit.fd, enSplit.wk), "en-ar");
verify(ar, mergeBack(arSplit.fd, arSplit.wk), "ar-en");

fs.mkdirSync(OUT, { recursive: true });
write(path.join(OUT, "freedict_en_ar.js"), "window.DICT_EN_AR_FREEDICT", enSplit.fd, FD_HEADER);
write(path.join(OUT, "wiktionary_en_ar.js"), "window.DICT_EN_AR_WIKTIONARY", enSplit.wk, WK_HEADER);
write(path.join(OUT, "freedict_ar_en.js"), "window.DICT_AR_EN_FREEDICT", arSplit.fd, FD_HEADER);
write(path.join(OUT, "wiktionary_ar_en.js"), "window.DICT_AR_EN_WIKTIONARY", arSplit.wk, WK_HEADER);
