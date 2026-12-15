#!/usr/bin/env node
// Data checker: catches data-entry mistakes in the clearance dataset before a
// build. Run with `npm run check-data` (it also runs before every build).
//
//   ERRORS (stop the build)   broken structure: unknown IDs, bad enum values,
//                             duplicate IDs, non-numeric distances, rules that
//                             cite a document missing from the source register.
//   WARNINGS (reported only)  things to review: documents with no version or
//                             link, unofficial links, rules with no clause,
//                             clearances that differ by direction, and larger
//                             pipes with a smaller clearance than smaller ones.
//
// Usage: node tools/check-data.mjs [--strict]   (--strict fails on warnings)

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { parseCsv } from '../src/utils/csv.js';
import { CLEARANCE_DATA } from '../src/data/clearanceData.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

// ---- vocabularies (keep in step with the app) ------------------------------
const REF_TYPES = ['owner', 'regulator', 'standard', 'legislation', 'local', 'secondary'];
const AUTHORITIES = ['ausgrid', 'sydney_water', 'jemena', 'telstra', 'nbn', 'pipe', 'transgrid', 'endeavour', 'jemena_hp', 'council', 'other', 'any'];
const EXISTING_ASSETS = ['lv_cable_protected', 'hv_cable_protected', 'ehv_cable', 'ausgrid_distribution', 'endeavour_distribution',
  'gas_main', 'water_main', 'sewer', 'telecommunications', 'existing_stormwater_pipe', 'existing_stormwater_pit'];
const RELATIONSHIPS = ['any', 'crossing', 'parallel', 'above', 'below', 'beside', 'unknown', 'skew', 'connection'];
const WORK_METHODS = ['any', 'mechanical_excavation', 'hand_excavation', 'vacuum_excavation', 'heavy_plant', 'installation_only'];
const RISKS = ['low', 'medium', 'high', 'critical'];

// ---- source register --------------------------------------------------------
const sources = parseCsv(read('csvData/sources.csv'));
const sourceIds = new Set();
sources.forEach((s, i) => {
  const at = `sources.csv row ${i + 2} (${s.id || 'no id'})`;
  if (!s.id) err(at, 'missing id');
  else if (!/^[a-z0-9_]+$/.test(s.id)) err(at, 'id must be lower-case letters, digits and _');
  else if (sourceIds.has(s.id)) err(at, 'duplicate id');
  sourceIds.add(s.id);
  if (!s.owner) err(at, 'missing owner');
  if (!s.title) err(at, 'missing title');
  if (!REF_TYPES.includes(s.reference_type)) err(at, `reference_type "${s.reference_type}" is not one of ${REF_TYPES.join(', ')}`);
  if (s.url && !/^https?:\/\//.test(s.url)) err(at, 'url must start with http:// or https://');
  const gaps = [
    !s.version && !s.version_date ? 'no version or date recorded' : null,
    !s.url ? 'no link recorded' : null,
    /linkyhost\.com/i.test(s.url) ? 'link is a file-sharing host, not the owner\'s site' : null,
  ].filter(Boolean);
  if (gaps.length) warn(at, gaps.join('; '));
  if (s.version_date && !/^\d{4}(-\d{2}(-\d{2})?)?$/.test(s.version_date)) err(at, `version_date "${s.version_date}" must be YYYY, YYYY-MM or YYYY-MM-DD`);
});

// ---- authority rules -----------------------------------------------------------
const rules = parseCsv(read('csvData/clearance_rules.csv'));
const ruleIds = new Set();
const noClause = [];
rules.forEach((r, i) => {
  const at = `clearance_rules.csv row ${i + 2} (${r.id || 'no id'})`;
  if (!/^[A-Z]{2}-\d{2,}$/.test(r.id ?? '')) err(at, 'id must look like AG-01');
  else if (ruleIds.has(r.id)) err(at, 'duplicate id');
  ruleIds.add(r.id);
  if (!AUTHORITIES.includes(r.authority)) err(at, `authority "${r.authority}" not recognised`);
  if (!EXISTING_ASSETS.includes(r.existing_asset)) err(at, `existing_asset "${r.existing_asset}" not recognised`);
  if (!RELATIONSHIPS.includes(r.relationship)) err(at, `relationship "${r.relationship}" not recognised`);
  if (!WORK_METHODS.includes(r.work_method)) err(at, `work_method "${r.work_method}" not recognised`);
  if (!RISKS.includes(r.base_risk)) err(at, `base_risk "${r.base_risk}" not recognised`);
  for (const f of ['min_horizontal_mm', 'min_vertical_mm']) {
    const v = r[f];
    if (v !== '' && !(/^\d+$/.test(v))) err(at, `${f} "${v}" must be a whole number of millimetres or blank`);
    else if (v !== '' && Number(v) > 20000) warn(at, `${f} ${v} mm looks too large — metres entered as mm?`);
    else if (v !== '' && Number(v) > 0 && Number(v) < 10) warn(at, `${f} ${v} mm looks too small — metres entered instead of mm?`);
  }
  const isSeparation = r.relationship !== 'unknown' && r.work_method === 'any';
  if (isSeparation && r.min_horizontal_mm === '' && r.min_vertical_mm === '') {
    err(at, 'separation rule with no horizontal or vertical distance');
  }
  if (!r.requirement) err(at, 'missing requirement text');
  const ids = (r.source_ids ?? '').split(';').map((x) => x.trim()).filter(Boolean);
  if (!ids.length) err(at, 'no source_ids');
  for (const id of ids) if (!sourceIds.has(id)) err(at, `source_id "${id}" is not in sources.csv`);
  if (!r.clause) noClause.push(r.id);
});
if (noClause.length) {
  warn('clearance_rules.csv', `${noClause.length} of ${rules.length} rules have no clause/section recorded (${noClause.join(', ')})`);
}

// ---- tree rules (asset-owner tree clearances) --------------------------------
{
  const treeRules = parseCsv(read('csvData/tree_rules.csv'));
  const KINDS = ['canopy_fraction', 'min_distance', 'barrier_gap', 'barrier_within'];
  const proposedKeys = new Set(CLEARANCE_DATA.taxonomy.proposed.flatMap((g) => g.subtypes.map((x) => x.key)));
  const seen = new Set();
  const noClauseT = [];
  treeRules.forEach((r, i) => {
    const at = `tree_rules.csv row ${i + 2} (${r.id || 'no id'})`;
    if (!/^TR-\d{2,}$/.test(r.id ?? '')) err(at, 'id must look like TR-01');
    else if (seen.has(r.id)) err(at, 'duplicate id');
    seen.add(r.id);
    if (!AUTHORITIES.includes(r.authority)) err(at, `authority "${r.authority}" not recognised`);
    if (!KINDS.includes(r.kind)) err(at, `kind "${r.kind}" is not one of ${KINDS.join(', ')}`);
    if (r.gas_material && !['steel', 'plastic'].includes(r.gas_material)) err(at, `gas_material "${r.gas_material}" must be steel, plastic or blank`);
    const v = Number(r.value);
    if (!Number.isFinite(v) || v <= 0) err(at, `value "${r.value}" must be a positive number`);
    else if (r.kind === 'canopy_fraction' && v > 1) warn(at, `canopy fraction ${v} is more than 1 — enter 0.5 for half`);
    else if (r.kind !== 'canopy_fraction' && v < 10) warn(at, `value ${v} mm looks too small — metres entered instead of mm?`);
    for (const k of (r.proposed_assets ?? '').split(';').map((x) => x.trim()).filter(Boolean)) {
      if (!proposedKeys.has(k)) err(at, `proposed asset "${k}" is not a proposed service key`);
    }
    if (!RISKS.includes(r.base_risk)) err(at, `base_risk "${r.base_risk}" not recognised`);
    if (!r.requirement) err(at, 'missing requirement text');
    const ids = (r.source_ids ?? '').split(';').map((x) => x.trim()).filter(Boolean);
    if (!ids.length) err(at, 'no source_ids');
    for (const id of ids) if (!sourceIds.has(id)) err(at, `source_id "${id}" is not in sources.csv`);
    if (!r.clause) noClauseT.push(r.id);
  });
  if (noClauseT.length) warn('tree_rules.csv', `${noClauseT.length} of ${treeRules.length} tree rules have no clause recorded (${noClauseT.join(', ')})`);
}

// ---- structure rules (asset-owner clearances to buildings and structures) ----
{
  const rows = parseCsv(read('csvData/structure_rules.csv'));
  const KINDS = ['min_h', 'min_v', 'condition'];
  const TYPES = ['building', 'other', 'substation'];
  const proposedKeys = new Set(CLEARANCE_DATA.taxonomy.proposed.flatMap((g) => g.subtypes.map((x) => x.key)));
  const seen = new Set();
  const noClauseS = [];
  rows.forEach((r, i) => {
    const at = `structure_rules.csv row ${i + 2} (${r.id || 'no id'})`;
    if (!/^ST-\d{2,}$/.test(r.id ?? '')) err(at, 'id must look like ST-01');
    else if (seen.has(r.id)) err(at, 'duplicate id');
    seen.add(r.id);
    if (!AUTHORITIES.includes(r.authority)) err(at, `authority "${r.authority}" not recognised`);
    if (!KINDS.includes(r.kind)) err(at, `kind "${r.kind}" is not one of ${KINDS.join(', ')}`);
    for (const t of (r.structure_types ?? '').split(';').map((x) => x.trim()).filter(Boolean)) {
      if (!TYPES.includes(t)) err(at, `structure type "${t}" is not one of ${TYPES.join(', ')}`);
    }
    if (r.gas_material && !['steel', 'plastic'].includes(r.gas_material)) err(at, `gas_material "${r.gas_material}" must be steel, plastic or blank`);
    const v = Number(r.value);
    if (!Number.isFinite(v) || v <= 0) err(at, `value "${r.value}" must be a positive number of mm`);
    else if (v < 10) warn(at, `value ${v} mm looks too small — metres entered instead of mm?`);
    else if (v > 20000) warn(at, `value ${v} mm looks too large`);
    for (const k of (r.proposed_assets ?? '').split(';').map((x) => x.trim()).filter(Boolean)) {
      if (!proposedKeys.has(k)) err(at, `proposed asset "${k}" is not a proposed service key`);
    }
    if (!RISKS.includes(r.base_risk)) err(at, `base_risk "${r.base_risk}" not recognised`);
    if (!r.requirement) err(at, 'missing requirement text');
    const ids = (r.source_ids ?? '').split(';').map((x) => x.trim()).filter(Boolean);
    if (!ids.length) err(at, 'no source_ids');
    for (const id of ids) if (!sourceIds.has(id)) err(at, `source_id "${id}" is not in sources.csv`);
    if (!r.clause) noClauseS.push(r.id);
  });
  if (noClauseS.length) warn('structure_rules.csv', `${noClauseS.length} of ${rows.length} structure rules have no clause recorded (${noClauseS.join(', ')})`);
}

// ---- published clearance table ------------------------------------------------

// ---- authority register (Project A: csvData/authorities.csv) ----
{
  const rows = parseCsv(read('csvData/authorities.csv'));
  const ownersSrc = read('src/data/assetOwners.js');
  const ownerIds = new Set([...ownersSrc.matchAll(/id: '([a-z_]+)'/g)].map((m) => m[1]));
  const ruleSrc = read('src/data/authorityRules.js');
  const finderNames = new Set([...ruleSrc.matchAll(/"authority": "([^"]+)"/g)].map((m) => m[1]));
  const seen = new Set();
  const noLink = [];
  rows.forEach((r, i) => {
    const at = `authorities.csv row ${i + 2} (${r.id || 'no id'})`;
    if (!/^[a-z0-9_]+$/.test(r.id ?? '')) err(at, 'id must be lower_snake_case');
    else if (seen.has(r.id)) err(at, 'duplicate id');
    seen.add(r.id);
    for (const f of ['category', 'authority', 'key_rule', 'guideline']) if (!r[f]) err(at, `missing ${f}`);
    if (!['1', '2', '3'].includes(r.phase)) err(at, `phase "${r.phase}" must be 1, 2 or 3`);
    if (!/^(y|n|partly)/i.test(r.in_winter_tool ?? '')) err(at, `in_winter_tool "${r.in_winter_tool}" must start with Y, N or Partly`);
    if (r.owner_id && !ownerIds.has(r.owner_id)) err(at, `owner_id "${r.owner_id}" is not in src/data/assetOwners.js`);
    for (const n of (r.rule_finder_authorities ?? '').split(';').map((x) => x.trim()).filter(Boolean)) {
      if (!finderNames.has(n)) err(at, `rule finder authority "${n}" has no rules in src/data/authorityRules.js`);
    }
    if (!r.url) noLink.push(r.id);
    else if (!/^https:\/\//.test(r.url)) warn(at, `link "${r.url}" is not https`);
  });
  if (noLink.length) warn('authorities.csv', `no guideline link for ${noLink.join(', ')}`);
}

const { clearances, labels } = CLEARANCE_DATA;
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const KNOWN_DOCS = sources.map((s) => s.url).filter(Boolean);
for (const [a, row] of Object.entries(clearances)) {
  for (const [b, c] of Object.entries(row)) {
    const at = `clearanceData ${a} x ${b}`;
    for (const f of ['h', 'v']) {
      if (!(isNum(c[f]) || c[f] === 'TBN' || c[f] == null)) err(at, `${f} "${c[f]}" must be a number, "TBN" or empty`);
    }
    if (!labels[a]) err(at, `no label for key ${a}`);
    if (!c.source) warn(at, 'no source');
    else if (c.source.url && !KNOWN_DOCS.includes(c.source.url)) warn(at, `source "${c.source.doc}" is not in sources.csv`);
  }
}

// Same pair, other direction: the values should normally agree.
const asym = [];
for (const [a, row] of Object.entries(clearances)) {
  for (const [b, c] of Object.entries(row)) {
    if (a >= b) continue;
    const r = clearances[b]?.[a];
    if (r && (r.h !== c.h || r.v !== c.v)) asym.push(`${a}/${b} (${c.h}/${c.v} vs ${r.h}/${r.v})`);
  }
}
if (asym.length) warn('clearanceData', `${asym.length} pairs differ by direction: ${asym.slice(0, 8).join('; ')}${asym.length > 8 ? '; …' : ''}`);

// Size classes: a larger pipe should not need less clearance than a smaller one.
const FAMILIES = [
  ['water_le200', 'water_200_300', 'water_gt300'],
  ['gas_le75', 'gas_75_200', 'gas_gt200'],
];
for (const fam of FAMILIES) {
  const others = new Set(fam.flatMap((k) => Object.keys(clearances[k] ?? {})));
  for (const o of others) {
    for (const f of ['h', 'v']) {
      for (let i = 1; i < fam.length; i++) {
        const small = clearances[fam[i - 1]]?.[o]?.[f];
        const large = clearances[fam[i]]?.[o]?.[f];
        if (isNum(small) && isNum(large) && large < small) {
          warn(`clearanceData ${fam[i]} x ${o}`, `${f.toUpperCase()} ${large} mm is less than ${fam[i - 1]} (${small} mm) — check the size class`);
        }
      }
    }
  }
}

// ---- report -----------------------------------------------------------------------
// ---- revision / verification columns on every rule ----
{
  const ISO = /^\d{4}-\d{2}-\d{2}$/;
  const proposedKeys = new Set(CLEARANCE_DATA.taxonomy.proposed.flatMap((g) => g.subtypes.map((x) => x.key)));
  const files = ['clearance_rules.csv', 'tree_rules.csv', 'structure_rules.csv', 'authority_rule_checks.csv'];
  const counts = [];
  for (const f of files) {
    const rows = parseCsv(read(`csvData/${f}`));
    let checked = 0;
    rows.forEach((r, i) => {
      const at = `${f} row ${i + 2} (${r.id || 'no id'})`;
      for (const col of ['revision', 'checked_by', 'checked_date']) if (!(col in r)) err(at, `missing column ${col}`);
      if (r.checked_date && !ISO.test(r.checked_date)) err(at, `checked_date "${r.checked_date}" must be YYYY-MM-DD`);
      if (r.checked_date && !r.checked_by) warn(at, 'checked_date without checked_by');
      if (r.checked_by && !r.checked_date) warn(at, 'checked_by without checked_date');
      if (r.checked_by && r.checked_date) checked++;
      if (f === 'clearance_rules.csv') {
        for (const k of (r.proposed_assets ?? '').split(';').map((x) => x.trim()).filter(Boolean)) {
          if (!proposedKeys.has(k)) err(at, `proposed asset "${k}" is not a proposed service key`);
        }
      }
    });
    if (f === 'authority_rule_checks.csv') {
      const ids = new Set([...read('src/data/authorityRules.js').matchAll(/"id": "([^"]+)"/g)].map((m) => m[1]));
      const have = new Set(rows.map((r) => r.id));
      for (const r of rows) if (!ids.has(r.id)) err(`${f} (${r.id})`, 'rule id not in src/data/authorityRules.js');
      const missing = [...ids].filter((id) => !have.has(id));
      if (missing.length) warn(f, `no row for ${missing.length} rule(s): ${missing.slice(0, 8).join(', ')}${missing.length > 8 ? '…' : ''}`);
    }
    counts.push(`${f} ${checked}/${rows.length}`);
  }
  warn('verification', `rules checked against source (checked_by and date filled): ${counts.join('; ')}`);
}

const strict = process.argv.includes('--strict');
console.log(`Checked ${sources.length} sources, ${rules.length} rules, ${Object.keys(clearances).length} clearance rows.`);
if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`);
  for (const w of warnings) console.log(`  ! ${w}`);
}
if (errors.length) {
  console.log(`\n${errors.length} error(s):`);
  for (const e of errors) console.log(`  x ${e}`);
}
if (errors.length || (strict && warnings.length)) {
  console.log('\nData check failed.');
  process.exit(1);
}
console.log(errors.length || warnings.length ? '\nData check passed with warnings.' : '\nData check passed.');
