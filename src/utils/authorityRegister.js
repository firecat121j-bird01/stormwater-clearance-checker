// Project A authority register (csvData/authorities.csv): every authority
// whose assets a Sydney job may meet, with the key rule, guideline edition,
// how the data is obtained, delivery phase and confidence.
//
// Columns added for the app:
//   id                       stable key
//   owner_id                 matching owner in src/data/assetOwners.js (blank:
//                            not an underground-service owner, e.g. rail)
//   rule_finder_authorities  authority names in src/data/authorityRules.js
//                            (the rule finder), ';'-separated

import rawCsv from '../../csvData/authorities.csv?raw';
import { parseCsv } from './csv';
import { AUTHORITY_RULES } from '../data/authorityRules';

export const AUTHORITY_RULE_NAMES = new Set(AUTHORITY_RULES.rules.map((r) => r.authority));

const split = (s) => (s ? s.split(';').map((x) => x.trim()).filter(Boolean) : []);

const ruleCountFor = (names) =>
  AUTHORITY_RULES.rules.filter((r) => names.includes(r.authority)).length;

export const AUTHORITIES = parseCsv(rawCsv).map((a) => {
  const finder = split(a.rule_finder_authorities);
  return {
    ...a,
    phase: Number(a.phase) || null,
    finder,
    ruleCount: ruleCountFor(finder),
    winter: winterStatus(a.in_winter_tool),
  };
});

export const CATEGORIES = [...new Set(AUTHORITIES.map((a) => a.category))];

export const PHASES = [
  { value: 1, label: 'Phase 1' },
  { value: 2, label: 'Phase 2' },
  { value: 3, label: 'Phase 3' },
];

// "Y" / "N" / "Partly (…)" -> { key, label, detail }.
export function winterStatus(v) {
  const s = (v ?? '').trim();
  if (/^y/i.test(s)) return { key: 'yes', label: 'In winter tool', detail: '' };
  if (/^partly/i.test(s)) {
    const detail = s.replace(/^partly\s*/i, '').replace(/^\(|\)$/g, '');
    return { key: 'partly', label: 'Partly in winter tool', detail };
  }
  return { key: 'no', label: 'New authority', detail: '' };
}

export function confidenceKey(c) {
  if (/^high/i.test(c)) return 'high';
  if (/^medium/i.test(c)) return 'medium';
  return 'low';
}

export function searchAuthorities({ q = '', category = '', phase = null, onlyNew = false } = {}) {
  const needle = q.trim().toLowerCase();
  return AUTHORITIES.filter(
    (a) =>
      (!category || a.category === category) &&
      (!phase || a.phase === phase) &&
      (!onlyNew || a.winter.key !== 'yes') &&
      (!needle ||
        [a.authority, a.assets, a.where, a.key_rule, a.guideline].some((t) =>
          t.toLowerCase().includes(needle),
        )),
  );
}

// Rule-finder authority for an owner id from the section form, if it has rules.
export function finderAuthorityForOwner(ownerId) {
  if (!ownerId) return '';
  const a = AUTHORITIES.find((x) => x.owner_id === ownerId && x.ruleCount > 0);
  return a?.finder.find((n) => ruleCountFor([n]) > 0) ?? '';
}
