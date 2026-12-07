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

export const FEATURE_TYPE = 'trees_structures';

export const FEATURE_GROUP = {
  type: FEATURE_TYPE,
  label: 'Trees & structures',
  subtypes: [
    { key: 'tree', label: 'Tree (root protection zones, AS 4970)' },
    { key: 'foundation', label: 'Foundation / footing of a structure' },
  ],
};

export const FEATURE_LABELS = {
  tree: 'Tree',
  foundation: 'Foundation / footing',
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
