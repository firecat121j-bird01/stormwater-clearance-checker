// Trees and foundations: non-utility features a trench can damage or undermine.
//
// They have no SOCC/authority separation matrix, so their "clearance" is
// calculated from the feature's own size instead of looked up:
//
// TREE  (AS 4970-2009 Protection of trees on development sites)
//   Tree protection zone (TPZ) radius = 12 x DBH            (s. 3.2)
//     DBH = trunk diameter at 1.4 m above ground. Not less than 2 m and not
//     more than 15 m.
//   Structural root zone (SRZ) radius = (D x 50)^0.42 x 0.64 (s. 3.3.5)
//     D = trunk diameter in metres just above the root buttress.
//   Encroachment of up to 10% of the TPZ area, outside the SRZ, is "minor"
//   (s. 3.3.2); more than 10%, or any SRZ encroachment, is "major" and needs
//   the project arborist to show the tree stays viable (s. 3.3.3).
//
// FOUNDATION (footing of a building, wall or other structure)
//   The trench must not undermine the footing. The footing's zone of influence
//   is bounded by a line from the underside edge of the footing, spreading down
//   and away at the load-spread angle (default 45 deg from horizontal). The
//   trench bottom must stay above that line:
//     required horizontal gap = (trench bottom depth - footing underside depth)
//                               / tan(angle)
//   Anything closer needs a structural/geotechnical assessment (shoring,
//   underpinning or staged works).

import treeRulesCsv from '../../csvData/tree_rules.csv?raw';
import structureRulesCsv from '../../csvData/structure_rules.csv?raw';
import { parseCsv } from './csv';
import { sourcesFor } from './sources';

export const FEATURE_TYPE = 'trees_structures';

export const FEATURE_GROUP = {
  type: FEATURE_TYPE,
  label: 'Trees & structures',
  subtypes: [
    { key: 'tree', label: 'Tree (root protection zones, AS 4970)' },
    { key: 'foundation', label: 'Building / structure (foundation or footing)' },
  ],
};

export const FEATURE_LABELS = {
  tree: 'Tree',
  foundation: 'Building / structure',
};

export const isFeatureKey = (key) => key === 'tree' || key === 'foundation';

// Trench assumed around the proposed pipe when checking undermining and root
// encroachment: working space each side of the pipe and bedding below it.
export const TRENCH_SIDE_MM = 300;
export const TRENCH_BEDDING_MM = 100;

export const DEFAULT_FOOTING_ANGLE = 45;
export const DEFAULT_ROOT_DEPTH_MM = 1000; // drawn depth of the root zone only

const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) && n > 0 ? n : null;
};

// ---- tree ------------------------------------------------------------------

export function tpzRadiusMm(dbhMm) {
  const d = num(dbhMm);
  if (d == null) return null;
  return Math.min(15000, Math.max(2000, 12 * d));
}

export function srzRadiusMm(drbMm) {
  const d = num(drbMm);
  if (d == null) return null;
  return Math.pow((d / 1000) * 50, 0.42) * 0.64 * 1000;
}

// Area of a circle of radius R lying at x > t (t measured from the centre).
function areaBeyond(t, R) {
  const c = Math.max(-R, Math.min(R, t));
  const seg = (s) => R * R * Math.acos(s / R) - s * Math.sqrt(R * R - s * s);
  return c >= 0 ? seg(c) : Math.PI * R * R - seg(-c);
}

// Fraction of the TPZ circle covered by a straight trench strip running past
// the tree, the strip occupying offsets [a, b] from the trunk.
export function stripFraction(a, b, R) {
  if (!(R > 0)) return 0;
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return Math.max(0, (areaBeyond(lo, R) - areaBeyond(hi, R)) / (Math.PI * R * R));
}

// ---- foundation ------------------------------------------------------------

export function requiredFootingGapMm(trenchBottomMm, footingDepthMm, angleDeg) {
  const drop = trenchBottomMm - footingDepthMm;
  if (drop <= 0) return 0;
  const a = (Math.min(80, Math.max(10, angleDeg || DEFAULT_FOOTING_ANGLE)) * Math.PI) / 180;
  return drop / Math.tan(a);
}

// ---- results-table summary (no geometry needed) ------------------------------

// What the clearance table shows for a feature, from the form inputs alone.
export function featureClearance(key, entry) {
  if (key === 'tree') {
    const tpz = tpzRadiusMm(entry?.tree?.dbh_mm);
    const srz = srzRadiusMm(entry?.tree?.drb_mm);
    return {
      h: tpz != null ? Math.round(tpz) : null,
      v: null,
      hNote: tpz != null ? 'TPZ radius from trunk' : 'Enter trunk diameter (DBH)',
      vNote: 'Excavation from the surface cuts roots at any depth',
      extra: srz != null ? { label: 'SRZ radius', mm: Math.round(srz) } : null,
      confidence: tpz != null ? 'high' : null,
      source: TREE_SOURCE,
      status: tpz != null ? 'calc' : 'none',
    };
  }
  const f = entry?.foundation ?? {};
  const angle = num(f.angle_deg) ?? DEFAULT_FOOTING_ANGLE;
  return {
    h: null,
    v: null,
    hNote: `Outside the ${angle}° zone of influence below the footing`,
    vNote: 'Depends on trench depth (see Section view)',
    extra: null,
    confidence: 'high',
    source: FOUNDATION_SOURCE,
    status: 'calc',
  };
}

export function featureRisk(key, entry) {
  const factors = [];
  if (key === 'tree') {
    factors.push('Base risk for trees: MEDIUM (root damage can kill or destabilise the tree; council tree-preservation controls apply).');
    if (!num(entry?.tree?.dbh_mm)) factors.push('No trunk diameter entered — TPZ cannot be calculated.');
    factors.push('Place the tree and the proposed service in the Section view to check TPZ / SRZ encroachment.');
    return { level: 'medium', factors };
  }
  factors.push('Base risk for foundations: HIGH (undermining a footing can cause settlement or structural failure).');
  factors.push('Place the footing and the proposed service in the Section view to check the zone of influence.');
  return { level: 'high', factors };
}

// ---- references --------------------------------------------------------------

export const TREE_SOURCE = {
  doc: 'AS 4970-2009 Protection of trees on development sites',
  ref: 's. 3.2 (TPZ), s. 3.3 (encroachment, SRZ)',
  url: null,
};

export const FOUNDATION_SOURCE = {
  doc: 'Sydney Water — Building Over/Adjacent to Stormwater Assets',
  ref: 's. 5.3 (45° zone of influence)',
  url: 'https://www.sydneywater.com.au/content/dam/sydneywater/documents/guidelines-for-building-over-adjacent-to-sydney-water-stormwater-assets.pdf',
};

// Excavation guidance in the same shape as CLEARANCE_DATA.excavation entries.
export const FEATURE_EXCAVATION = {
  [FEATURE_TYPE]: {
    authority: 'Council / project arborist / structural engineer',
    docs: [
      { authority: 'Standards Australia', title: 'AS 4970-2009 Protection of trees on development sites', ref: 'Sections 3.2-3.3, 4', url: null },
      { authority: 'Sydney Water', title: 'Guidelines for Building Over/Adjacent to Sydney Water Stormwater Assets', ref: 'Section 5.3', url: FOUNDATION_SOURCE.url },
    ],
    rows: [
      { process: 'Tree protection zone (TPZ)', distance: 'Radius = 12 × trunk diameter at 1.4 m (DBH); min 2 m, max 15 m', notes: 'Keep excavation, stockpiles and plant out of the TPZ unless an arborist approves.', section: 'AS 4970 s. 3.2' },
      { process: 'Minor encroachment', distance: 'Up to 10% of the TPZ area, and outside the SRZ', notes: 'Acceptable if the lost area is compensated elsewhere and the arborist agrees.', section: 'AS 4970 s. 3.3.2' },
      { process: 'Major encroachment', distance: 'More than 10% of the TPZ area, or inside the SRZ', notes: 'Arborist must show the tree stays viable — typically root investigation by non-destructive digging first.', section: 'AS 4970 s. 3.3.3' },
      { process: 'Structural root zone (SRZ)', distance: 'Radius = (D × 50)^0.42 × 0.64, D = diameter above root buttress (m)', notes: 'Cutting roots here risks the tree falling. Consider rerouting or boring beneath the roots.', section: 'AS 4970 s. 3.3.5' },
      { process: 'Excavation near a footing', distance: 'Trench bottom must stay above the zone of influence (default 45° from the footing underside edge)', notes: 'If inside the zone: structural/geotechnical assessment, shoring, underpinning or staged short lengths.', section: 'SW s. 5.3' },
      { process: 'Footing condition', distance: 'Before work near any structure', notes: 'Record a dilapidation survey of adjacent structures before excavating.', section: '' },
    ],
  },
};

// ---- authority tree rules (csvData/tree_rules.csv) -------------------------
//
// Asset-owner requirements between a tree and the proposed service:
//   canopy_fraction  minimum distance = value × the tree's mature canopy radius
//   min_distance     fixed minimum distance (mm), optionally for a gas-main material
//   barrier_gap      gap between the pipe and a root barrier (a condition)
//   barrier_within   a root barrier is needed when the tree is closer than value (mm)
// They apply when the proposed service is one of `proposed_assets` and its
// owner is the rule's authority (or the owner is not known).

export const TREE_RULES = parseCsv(treeRulesCsv).map((r) => ({
  ...r,
  value: Number(r.value),
  proposed_assets: r.proposed_assets.split(';').map((x) => x.trim()).filter(Boolean),
  sources: sourcesFor(r.source_ids.split(';').map((x) => x.trim()).filter(Boolean)),
}));

const mm = (v) => `${Math.round(v).toLocaleString('en-AU')} mm`;

/**
 * Authority tree rules for one tree and the proposed service, shaped like the
 * CSV authority rules so the results and report can show them.
 * @param {string} proposedKey
 * @param {object|null} proposedOwner owner record (from ownerOf) or null
 * @param {object} entry the tree entry (tree.canopy_radius_mm, tree.gas_material, measured_h)
 */
export function treeRulesFor(proposedKey, proposedOwner, entry) {
  const t = entry?.tree ?? {};
  const canopy = num(t.canopy_radius_mm);
  const material = t.gas_material || '';
  const dist = Number(entry?.measured_h?.mm);
  const haveDist = entry?.measured_h && Number.isFinite(dist);
  const ownerCode = proposedOwner?.rules ?? null;
  const knownOwner = proposedOwner && !['unknown', 'other'].includes(proposedOwner.id);

  return TREE_RULES
    .filter((r) => r.proposed_assets.includes(proposedKey))
    .filter((r) => !knownOwner || r.authority === ownerCode)
    // Gas material: use the matching rule; when not given, the stricter (steel).
    .filter((r) => !r.gas_material || r.gas_material === (material || 'steel'))
    .map((r) => {
      const notes = [r.notes];
      let h = null;
      let kind = 'condition';
      let requirement = r.requirement;
      if (r.kind === 'canopy_fraction') {
        kind = 'separation';
        if (canopy) {
          h = Math.round(r.value * canopy);
          requirement = `${r.requirement} Mature canopy radius ${mm(canopy)} → minimum ${mm(h)}.`;
          if (haveDist) {
            notes.push(dist < canopy
              ? `Pipe is under the future mature canopy (${mm(dist)} from the tree, canopy radius ${mm(canopy)}): ROOT BARRIER REQUIRED.`
              : `Pipe is outside the future mature canopy (${mm(dist)} from the tree): ${r.conditions}`);
          } else {
            notes.push(r.conditions);
          }
        } else {
          requirement = `${r.requirement} Enter the tree's mature canopy radius to calculate it.`;
          notes.push(r.conditions);
        }
      } else if (r.kind === 'min_distance') {
        kind = 'separation';
        h = r.value;
        notes.push(r.conditions);
        if (!material) notes.push('Gas main material not given — the steel value (stricter) is used.');
      } else if (r.kind === 'barrier_within') {
        if (haveDist) {
          notes.push(dist < r.value
            ? `Tree is ${mm(dist)} from the main (within ${mm(r.value)}): ROOT PROTECTION BARRIER REQUIRED. ${r.conditions}`
            : `Tree is ${mm(dist)} from the main (outside ${mm(r.value)}): no barrier required by this rule.`);
        } else {
          notes.push(`${r.conditions} Measure or enter the distance to the tree to check.`);
        }
      } else {
        notes.push(r.conditions);
      }
      return {
        id: r.id,
        authority: r.authority,
        displayAuthority: r.authority,
        relationship: 'any',
        work_method: 'any',
        kind,
        min_horizontal_mm: h,
        min_vertical_mm: null,
        base_risk: r.base_risk,
        requirement,
        notes: notes.filter(Boolean).join(' '),
        sources: r.sources,
        clause: r.clause,
        revision: r.revision,
        checked_by: r.checked_by,
        checked_date: r.checked_date,
        cited_as: r.sources?.[0]?.title ?? '',
        otherOwner: false,
        treeRule: r.kind,
      };
    });
}

// ---- authority structure rules (csvData/structure_rules.csv) ---------------
//
// How far the proposed service must be from a building, other structure or
// substation (logged as a "foundation" feature with a structure type):
//   min_h / min_v  minimum horizontal / vertical clearance (mm)
//   condition      a requirement shown as a condition (no distance to govern)
// Like the tree rules, they apply to matching proposed services whose owner is
// the rule's authority (or not known).

export const STRUCTURE_TYPES = [
  { value: 'building', label: 'Building' },
  { value: 'other', label: 'Other structure (incl. stormwater pit)' },
  { value: 'substation', label: 'Electrical substation' },
];

const splitList = (v) => (v ?? '').split(';').map((x) => x.trim()).filter(Boolean);

export const STRUCTURE_RULES = parseCsv(structureRulesCsv).map((r) => ({
  ...r,
  value: Number(r.value),
  proposed_assets: splitList(r.proposed_assets),
  structure_types: splitList(r.structure_types),
  sources: sourcesFor(splitList(r.source_ids)),
}));

export function structureRulesFor(proposedKey, proposedOwner, entry) {
  const f = entry?.foundation ?? {};
  const type = f.structure_type || 'building';
  const material = f.gas_material || '';
  const ownerCode = proposedOwner?.rules ?? null;
  const knownOwner = proposedOwner && !['unknown', 'other'].includes(proposedOwner.id);
  return STRUCTURE_RULES
    .filter((r) => r.proposed_assets.includes(proposedKey))
    .filter((r) => r.structure_types.includes(type))
    .filter((r) => !knownOwner || r.authority === ownerCode)
    // A steel-only rule still applies when the material is not known (stricter).
    .filter((r) => !r.gas_material || !material || r.gas_material === material)
    .map((r) => {
      const notes = [r.conditions, r.notes];
      if (r.gas_material && !material) notes.push(`Gas main material not given — assumed ${r.gas_material}.`);
      if (!f.structure_type) notes.push('Structure type not given — treated as a building.');
      return {
        id: r.id,
        authority: r.authority,
        displayAuthority: r.authority,
        relationship: 'any',
        work_method: 'any',
        kind: r.kind === 'condition' ? 'condition' : 'separation',
        min_horizontal_mm: r.kind === 'min_h' ? r.value : null,
        min_vertical_mm: r.kind === 'min_v' ? r.value : null,
        base_risk: r.base_risk,
        requirement: r.requirement,
        notes: notes.filter(Boolean).join(' '),
        sources: r.sources,
        clause: r.clause,
        revision: r.revision,
        checked_by: r.checked_by,
        checked_date: r.checked_date,
        cited_as: r.sources?.[0]?.title ?? '',
        otherOwner: false,
      };
    });
}
