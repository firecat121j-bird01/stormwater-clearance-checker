// Clearance engine over the Revised_Excel-sourced data. Given a proposed
// service key and an existing service key it returns the governing horizontal &
// vertical separation, confidence and source. Risk is derived from service
// criticality and whether the published value is "to be negotiated" (TBN).

import { CLEARANCE_DATA } from '../data/clearanceData';
import {
  rulesForPair, relationshipsFor, authorityForType, ruleAuthority,
} from './authorityRules';
import {
  FEATURE_LABELS, FEATURE_TYPE, FEATURE_EXCAVATION, isFeatureKey,
  featureClearance, featureRisk,
} from './featureRules';
import { buildSectionModel } from './sectionGeometry';

const { clearances, labels, keyToType } = CLEARANCE_DATA;
const excavation = { ...CLEARANCE_DATA.excavation, ...FEATURE_EXCAVATION };

export function labelForKey(key) {
  return labels[key] ?? FEATURE_LABELS[key] ?? key;
}

export function typeForKey(key) {
  if (isFeatureKey(key)) return FEATURE_TYPE;
  return keyToType[key] ?? key;
}

// Governing clearance for a proposed service near one existing service.
export function lookupClearance(proposedKey, existingKey) {
  const cell = clearances?.[proposedKey]?.[existingKey];
  if (!cell) {
    return {
      proposedKey, existingKey,
      h: null, v: null, confidence: null, source: null, status: 'none',
    };
  }
  const isTbn = cell.h === 'TBN' || cell.v === 'TBN';
  return {
    proposedKey,
    existingKey,
    h: cell.h,
    v: cell.v,
    confidence: cell.confidence,
    source: cell.source,
    status: isTbn ? 'tbn' : 'ok',
  };
}

// Criticality by service type — drives the derived risk rating.
const TYPE_RISK = {
  electrical: 'high',      // EHV/HV escalated below
  gas: 'high',
  water: 'medium',
  sewer: 'medium',
  stormwater: 'low',
  telecommunications: 'medium',
};

const ORDER = ['low', 'medium', 'high', 'critical'];
const bump = (level, by = 1) =>
  ORDER[Math.min(ORDER.length - 1, Math.max(0, ORDER.indexOf(level) + by))];

// Risk for a single proposed-vs-existing pairing.
export function riskForPair(proposedKey, existingKey, clearance) {
  const factors = [];
  const et = typeForKey(existingKey);
  let level = TYPE_RISK[et] ?? 'medium';
  factors.push(`Base risk from existing service type (${et}): ${level.toUpperCase()}`);

  if (existingKey === 'elec_ehv') {
    level = 'critical';
    factors.push('Extra-high-voltage cable present — critical consequence of contact.');
  } else if (existingKey === 'elec_hv' || existingKey === 'gas_gt200') {
    level = bump(level);
    factors.push('High-voltage cable or large gas main — elevated consequence.');
  }

  if (clearance?.status === 'tbn') {
    level = bump(level);
    factors.push('Separation is "to be negotiated" (TBN) — must confirm with the authority.');
  } else if (clearance?.status === 'none') {
    factors.push('No published separation found for this pair — verify directly.');
  }

  if (clearance?.confidence === 'medium') {
    factors.push('Value is SOCC overview guidance (medium confidence) — no authority-specific figure published.');
  }

  return { level, factors };
}

// Worst risk across a set of pairings (for the highlight box colour).
export function worstLevel(levels) {
  levels = levels.filter(Boolean);
  return levels.reduce(
    (worst, l) => (ORDER.indexOf(l) > ORDER.indexOf(worst) ? l : worst),
    'low',
  );
}

// Excavation guide for a service type (electrical, gas, …).
export function excavationForType(type) {
  return excavation?.[type] ?? null;
}

// Every excavation source document across all service types, deduplicated by
// URL with their section/page references merged. The report lists the complete
// set so a designer always has the full reference pack.
export function allExcavationDocs() {
  const byDoc = new Map();
  for (const guide of Object.values(excavation ?? {})) {
    for (const d of guide.docs ?? []) {
      const key = d.url || `${d.authority}|${d.title}`;
      const hit = byDoc.get(key);
      if (!hit) {
        byDoc.set(key, { ...d, refs: d.ref ? [d.ref] : [] });
      } else if (d.ref && !hit.refs.includes(d.ref)) {
        hit.refs.push(d.ref);
      }
    }
  }
  return [...byDoc.values()].map((d) => ({ ...d, ref: d.refs.join('; ') }));
}

// Nominal depth of cover (mm) for a service key, or null if none published.
export function nominalDepthFor(key) {
  return CLEARANCE_DATA.depths?.[key] ?? null;
}

// ---------------------------------------------------------------------------
// Full assessment: published clearance + CSV authority rules + trees and
// foundations + section-view clash checks.
// ---------------------------------------------------------------------------

const maxLevel = (a, b) => (ORDER.indexOf(b) > ORDER.indexOf(a) ? b : a);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

// Stricter of the published value and the CSV separation rules for one axis.
// The published value is kept so the UI can show both figures.
function governAxis(published, rules, field) {
  let value = published;
  let basis = isNum(published) || published === 'TBN' ? 'published' : null;
  for (const r of rules) {
    const v = r[field];
    if (!isNum(v)) continue;
    if (!isNum(value) || v > value) { value = v; basis = r.id; }
  }
  return { value, basis };
}

// Authority of the asset behind one existing entry, for the authority filter.
export function authorityForKey(key) {
  if (key === 'tree') return 'council';
  if (key === 'foundation') return 'other';
  return authorityForType(typeForKey(key));
}

// One proposed-vs-existing pair. `entry` is the saved existing entry
// ({ existing_key, orientation, position, tree, foundation }).
export function assessPair(proposedKey, entry) {
  const key = entry.existing_key;
  const authority = authorityForKey(key);
  const relationships = [...relationshipsFor(entry)];

  if (isFeatureKey(key)) {
    const c = featureClearance(key, entry);
    return {
      // Trees and footings sit beside the trench; orientation does not apply.
      key, entry, authority, relationships: ['beside'],
      published: c,
      governing: { h: c.h, v: c.v, hBasis: 'calc', vBasis: 'calc', status: c.status },
      rules: [],
      risk: featureRisk(key, entry),
    };
  }

  const published = lookupClearance(proposedKey, key);
  const rules = rulesForPair(key, entry).map((r) => ({
    ...r, displayAuthority: ruleAuthority(r, authority),
  }));
  const separation = rules.filter((r) => r.kind === 'separation');
  const h = governAxis(published.h, separation, 'min_horizontal_mm');
  const v = governAxis(published.v, separation, 'min_vertical_mm');

  const risk = riskForPair(proposedKey, key, published);
  for (const r of rules) {
    if (ORDER.indexOf(r.base_risk) > ORDER.indexOf(risk.level)) {
      risk.level = r.base_risk;
      risk.factors.push(`Authority rule ${r.id} rates this interaction ${r.base_risk.toUpperCase()}.`);
    }
  }
  if (rules.some((r) => r.kind === 'hold')) {
    risk.factors.push('Location is unknown — a hold point applies until the asset is potholed.');
  }
  // Interaction types beyond parallel / perpendicular.
  if (entry.orientation === 'skew') {
    const deg = Number(entry.skew_angle_deg);
    if (Number.isFinite(deg) && deg > 0 && deg < 90) {
      const factor = 1 / Math.sin((deg * Math.PI) / 180);
      risk.factors.push(`Skewed crossing at ${deg}° — the trench exposes about ${factor.toFixed(1)}× the length of a square crossing. Authorities require crossings as close to perpendicular as practicable (e.g. AG-07, JM-03).`);
      if (deg < 45) {
        risk.level = bump(risk.level);
        risk.factors.push('Crossing angle under 45° — risk raised one level. Consider realigning to cross closer to 90°.');
      }
    }
  }
  if (entry.orientation === 'connection') {
    risk.factors.push('Connection into existing drainage: separation does not apply at the junction. Design the junction (pit or approved connection), keep the existing grade and bedding, and obtain council approval (s.138 Roads Act permit in the road reserve) — see CO-01.');
  }

  if (h.basis && h.basis !== 'published') {
    risk.factors.push(`Horizontal clearance governed by authority rule ${h.basis} (stricter than the published figure).`);
  }
  if (v.basis && v.basis !== 'published') {
    risk.factors.push(`Vertical clearance governed by authority rule ${v.basis} (stricter than the published figure).`);
  }

  return {
    key, entry, authority, relationships, published, rules, risk,
    governing: entry.orientation === 'connection' ? {
      h: null, v: null, hBasis: null, vBasis: null, status: 'connection',
    } : {
      h: h.value, v: v.value, hBasis: h.basis, vBasis: v.basis,
      status: published.status === 'tbn' ? 'tbn'
        : isNum(h.value) || isNum(v.value) ? 'ok' : published.status,
    },
  };
}

// Every pair in a section, plus clash checks when section-view placements are
// given. Placement assets carry `entryIndex` pointing at their existing entry.
export function assessSection(annotation, sectionAssets) {
  const proposedKey = annotation?.proposed_key;
  const assets = sectionAssets ?? [];
  // Tree / footing dimensions can be edited in the section view: prefer those.
  const entries = (annotation?.existing ?? []).map((e, i) => {
    const a = assets.find((x) => x.entryIndex === i);
    if (!a) return e;
    if (e.existing_key === 'tree') return { ...e, tree: { dbh_mm: a.dbh, drb_mm: a.drb } };
    if (e.existing_key === 'foundation') {
      return { ...e, foundation: { width_mm: a.width, depth_mm: a.depth, angle_deg: a.angle } };
    }
    return e;
  });
  const pairs = entries.map((e) => assessPair(proposedKey, e));
  const model = buildSectionModel(assets, (a) => {
    const pr = pairs[a.entryIndex];
    const g = pr?.governing ?? {};
    return { h: g.h, v: g.v, tbn: g.status === 'tbn' };
  });

  for (const c of model.conflicts) {
    const asset = assets.find((a) => a.id === c.id);
    const pr = asset ? pairs[asset.entryIndex] : null;
    if (!pr) continue;
    pr.conflicts = [...(pr.conflicts ?? []), c];
    pr.risk = {
      level: maxLevel(pr.risk.level, c.severity),
      factors: [...pr.risk.factors, `Section view: ${c.message}`],
    };
  }

  const worst = pairs.length ? worstLevel(pairs.map((p) => p.risk.level)) : 'low';
  return { pairs, model, worst };
}
