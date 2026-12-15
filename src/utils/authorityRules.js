// Authority rules from csvData/clearance_rules.csv.
//
// The CSV is imported as raw text at build time, so editing the CSV and
// rebuilding is all that is needed to change a rule. Each row says: for this
// AUTHORITY, near this EXISTING ASSET, for this RELATIONSHIP (crossing,
// parallel, above, below, unknown or any) and WORK METHOD (mechanical, vacuum,
// heavy plant or any), keep these minimum distances and follow this requirement.
//
// Rules are sorted into three kinds, because they mean different things:
//   separation  work_method "any", known relationship: a minimum distance
//               between the assets. Feeds the governing clearance.
//   method      a specific work method: an exclusion zone for that method
//               (e.g. "no machine digging within 1000 mm"). Not a separation.
//   hold        relationship "unknown": stop until the asset is located.

import rawCsv from '../../csvData/clearance_rules.csv?raw';
import { parseCsv } from './csv';
import { sourcesFor, strongestRefType } from './sources';

export { parseCsv };

const splitIds = (s) => (s ? s.split(';').map((x) => x.trim()).filter(Boolean) : []);
const toMm = (s) => (s === '' || s == null ? null : Number(s));

export const RULES = parseCsv(rawCsv).map((r) => ({
  ...r,
  min_horizontal_mm: toMm(r.min_horizontal_mm),
  min_vertical_mm: toMm(r.min_vertical_mm),
  source_ids: splitIds(r.source_ids),
  // Proposed service keys the rule is limited to (blank: any proposed service).
  proposed_assets: splitIds(r.proposed_assets),
  // Register entries for the cited documents (title, version, link, type).
  sources: sourcesFor(splitIds(r.source_ids)),
  refType: strongestRefType(sourcesFor(splitIds(r.source_ids))),
  kind:
    r.relationship === 'unknown' ? 'hold'
      : r.work_method !== 'any' ? 'method'
        : 'separation',
}));

// App service key -> CSV existing_asset values it is covered by.
const ASSETS_FOR_KEY = {
  elec_lv: ['lv_cable_protected', 'ausgrid_distribution', 'endeavour_distribution'],
  elec_hv: ['hv_cable_protected', 'ausgrid_distribution', 'endeavour_distribution'],
  elec_ehv: ['ehv_cable'],
  gas_le75: ['gas_main'],
  gas_75_200: ['gas_main'],
  gas_gt200: ['gas_main'],
  water: ['water_main'],
  water_le200: ['water_main'],
  water_200_300: ['water_main'],
  water_gt300: ['water_main'],
  sewer: ['sewer'],
  sewer_np: ['sewer'],
  sewer_pv: ['sewer'],
  telecom: ['telecommunications'],
  stormwater: ['existing_stormwater_pipe', 'existing_stormwater_pit'],
};

// Which authority owns an existing asset (for the authority filter). Trees and
// foundations are handled in featureRules.js and use 'council' / 'other'.
const AUTHORITY_FOR_TYPE = {
  electrical: 'ausgrid',
  gas: 'jemena',
  water: 'sydney_water',
  sewer: 'sydney_water',
  telecommunications: 'telecoms',
  stormwater: 'council',
};

export function authorityForType(type) {
  return AUTHORITY_FOR_TYPE[type] ?? 'other';
}

// The interaction between the proposed service and one existing service, as
// the set of CSV relationship values it satisfies. Orientation comes from the
// form (parallel / perpendicular); position (above / below / beside / unknown)
// is optional and absent on sections saved before it existed.
export function relationshipsFor(existingEntry) {
  const rels = new Set();
  const o = existingEntry?.orientation;
  if (o === 'perpendicular') rels.add('crossing');
  else if (o === 'skew') { rels.add('crossing'); rels.add('skew'); }
  else if (o === 'connection') rels.add('connection');
  else if (o === 'parallel') rels.add('parallel');
  const p = existingEntry?.position;
  if (p && p !== 'unspecified') rels.add(p);
  return rels;
}

// Every CSV rule that applies to this existing service and interaction,
// regardless of work method. A rule for authority "any" applies whatever the
// authority. Pairs without a published position still match "unknown" rules
// only when the user said the location is unknown.
//
// ownerRules: the rule authority code of the asset owner picked in the form
// (e.g. 'telstra', 'nbn'). When given, only that owner's rules and general
// ('any') rules apply: another owner's requirement is not used for this asset.
// Pass null for an unknown or unrecorded owner: every owner's rules for the
// asset type then apply (the conservative choice).
export function rulesForPair(existingKey, existingEntry, proposedKey = null, ownerRules = null) {
  const assets = ASSETS_FOR_KEY[existingKey] ?? [];
  if (!assets.length) return [];
  const rels = relationshipsFor(existingEntry);
  return RULES.filter(
    (r) =>
      assets.includes(r.existing_asset) &&
      (r.relationship === 'any' || rels.has(r.relationship)) &&
      (!r.proposed_assets.length || !proposedKey || r.proposed_assets.includes(proposedKey)) &&
      (ownerRules == null || r.authority === 'any' || r.authority === ownerRules),
  );
}

// Rule authority for filtering/display. "any" rules (SafeWork general rules)
// count as the authority of the asset they protect.
export function ruleAuthority(rule, assetAuthority) {
  return rule.authority === 'any' ? assetAuthority : rule.authority;
}

// Positions (above / below / beside / unknown) that change which rules apply to
// this existing service. The form only asks for position when this is not
// empty, and only offers these values.
const POSITION_RELS = ['above', 'below', 'beside', 'unknown'];
export function positionOptionsFor(existingKey) {
  const assets = ASSETS_FOR_KEY[existingKey] ?? [];
  const used = new Set(
    RULES.filter((r) => assets.includes(r.existing_asset) && POSITION_RELS.includes(r.relationship))
      .map((r) => r.relationship),
  );
  return POSITION_RELS.filter((p) => used.has(p));
}
