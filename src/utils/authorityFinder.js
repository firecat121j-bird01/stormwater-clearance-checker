// Lookups over the authority rules (Condition -> Authority -> Service -> Rules).
// Data comes from the workbook sheet 'Website Rules (New)' via
// tools/generate_authority_rules.py.

import { AUTHORITY_RULES } from '../data/authorityRules';
import checksCsv from '../../csvData/authority_rule_checks.csv?raw';
import { parseCsv } from './csv';

// Revision and verification for each rule live in csvData/authority_rule_checks.csv
// (not in the generated rules file), so regenerating from the workbook keeps them.
const CHECKS = Object.fromEntries(parseCsv(checksCsv).map((c) => [c.id, c]));

const conditions = AUTHORITY_RULES.conditions;
const rules = AUTHORITY_RULES.rules.map((r) => ({
  ...r,
  revision: CHECKS[r.id]?.revision ?? '',
  checkedBy: CHECKS[r.id]?.checked_by ?? '',
  checkedDate: CHECKS[r.id]?.checked_date ?? '',
}));

export const CONDITIONS = conditions;

// A rule applies to a condition if it is filed under it, or lists it in
// "Also applies to" (e.g. a telco's vertical-boring limit also applies to a
// bored light pole footing). This avoids repeating the rule.
export function appliesTo(rule, condition) {
  return rule.condition === condition || rule.alsoAppliesTo.includes(condition);
}

function filtered(condition, { includeOther = false } = {}) {
  return rules.filter((r) => appliesTo(r, condition) && (includeOther || r.core));
}

const uniqSorted = (xs) => [...new Set(xs)].sort((a, b) => a.localeCompare(b));

export function authoritiesFor(condition, opts) {
  return uniqSorted(filtered(condition, opts).map((r) => r.authority));
}

export function servicesFor(condition, authority, opts) {
  return uniqSorted(
    filtered(condition, opts).filter((r) => r.authority === authority).map((r) => r.service),
  );
}

// Rules for the selection. Service '' means all services of that authority.
// Rules filed under the condition come first, then "also applies" rules.
export function rulesFor(condition, authority, service = '', opts) {
  return filtered(condition, opts)
    .filter((r) => r.authority === authority && (!service || r.service === service))
    .sort((a, b) => {
      const pa = a.condition === condition ? 0 : 1;
      const pb = b.condition === condition ? 0 : 1;
      return pa - pb || (a.core === b.core ? 0 : a.core ? -1 : 1) || a.id.localeCompare(b.id);
    });
}

// Largest numeric horizontal / vertical value among the rules shown: where
// several rules apply, the larger clearance governs.
export function governing(rulesShown) {
  const pick = (k) => {
    const vals = rulesShown.filter((r) => r.core && typeof r[k] === 'number');
    if (!vals.length) return null;
    return vals.reduce((best, r) => (r[k] > best[k] ? r : best));
  };
  return { h: pick('h'), v: pick('v') };
}

export function ruleCount() {
  return rules.length;
}
