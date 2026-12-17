// Clearance engine over the Revised_Excel-sourced data. Given a proposed
// service key and an existing service key it returns the governing horizontal &
// vertical separation, confidence and source. Risk is derived from service
// criticality and whether the published value is "to be negotiated" (TBN).

import { CLEARANCE_DATA } from '../data/clearanceData';
import {
  rulesForPair, relationshipsFor, authorityForType, ruleAuthority,
} from './authorityRules';
import {
  FEATURE_LABELS, FEATURE_TYPE, isFeatureKey,
  featureClearance, featureRisk, treeRulesFor, structureRulesFor,
} from './featureRules';
import { buildSectionModel } from './sectionGeometry';
import { matchSource, isSecondary, citeText } from './sources';
import { assetLabels, isNewFeature } from '../data/serviceOptions';
import { findAudit } from '../data/audit';
import { ownerOf } from '../data/assetOwners';

const { clearances, keyToType } = CLEARANCE_DATA;

export function labelForKey(key) {
  return assetLabels[key] ?? FEATURE_LABELS[key] ?? key;
}

export function typeForKey(key) {
  if (isFeatureKey(key)) return FEATURE_TYPE;
  return keyToType[key] ?? key;
}

// Governing clearance for a proposed service near one existing service.
export function lookupClearance(proposedKey, existingKey, proposedOwner, existingOwner) {
  const audit = findAudit(proposedKey, proposedOwner, existingKey, existingOwner);
  const cell = audit ? {
    ...audit,
    source: { doc: audit.doc, ref: audit.ref },
  } : clearances?.[proposedKey]?.[existingKey];
  if (!cell) {
    return {
      proposedKey, existingKey,
      h: null, v: null, confidence: null, source: null, status: 'none',
    };
  }
  const isTbn = cell.h === 'TBN' || cell.v === 'TBN';
  // Register entry for the cited document (version, reference type).
  // Avoid assigning a combined citation to just its first source.
  const register = audit?.doc.includes(';') ? null : matchSource(cell.source);
  return {
    auditRow: audit?.number,
    register,
    refType: register?.reference_type ?? null,
    proposedKey,
    existingKey,
    h: cell.h === '-' ? null : cell.h,
    v: cell.v === '-' ? null : cell.v,
    hNote: cell.h === '-' ? 'No numeric horizontal clearance in the audit. Check the cited conditions.' : undefined,
    vNote: cell.v === '-' ? 'No numeric vertical clearance in the audit. Check the cited conditions.' : undefined,
    confidence: cell.confidence,
    source: cell.source,
    status: isTbn ? 'tbn' : cell.h === '-' && cell.v === '-' ? 'none' : 'ok',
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

  if (isSecondary(clearance?.register)) {
    factors.push(`Published value is general guidance from a secondary reference (${citeText(clearance.register)}), not the asset owner's own requirement.`);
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

// Excavation guidance lives in excavationGuide.js (tagged, de-duplicated).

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
// Horizontal separation measured on the plan (entry.measured_h = { mm, ... }),
// compared with the governing horizontal clearance. Crossings and connections
// have no horizontal separation to measure.
export function measurementCheck(pair) {
  const m = pair.entry?.measured_h;
  const mm = Number(m?.mm);
  if (!m || !Number.isFinite(mm)) return null;
  const req = pair.governing?.h;
  const orient = pair.entry?.orientation;
  if (orient === 'perpendicular' || orient === 'skew' || orient === 'connection') {
    return { mm, required: null, status: 'na' };
  }
  if (typeof req !== 'number' || !Number.isFinite(req)) return { mm, required: null, status: 'no_requirement' };
  return { mm, required: req, status: mm >= req ? 'ok' : 'fail', shortfall: Math.max(0, req - mm) };
}

const fmtM = (mm) => `${(mm / 1000).toFixed(2)} m`;

function withMeasurement(pair) {
  const check = measurementCheck(pair);
  if (!check) return pair;
  pair.measured = check;
  if (check.status === 'fail') {
    if (ORDER.indexOf(pair.risk.level) < ORDER.indexOf('high')) pair.risk.level = 'high';
    pair.risk.factors.push(`Measured on plan: ${fmtM(check.mm)} horizontal separation, below the required ${fmtM(check.required)} (short by ${fmtM(check.shortfall)}). Risk raised to at least HIGH — redesign, or confirm the clear distance by survey or potholing.`);
  } else if (check.status === 'ok') {
    pair.risk.factors.push(`Measured on plan: ${fmtM(check.mm)} horizontal separation, meets the required ${fmtM(check.required)}. Plan measurements are approximate — confirm on site.`);
  }
  return pair;
}

// ctx.proposedOwner: the proposed service's owner id (selects owner-specific
// tree rules). Optional.
export function assessPair(proposedKey, entry, ctx = {}) {
  return withMeasurement(assessPairBase(proposedKey, entry, ctx));
}

function assessPairBase(proposedKey, entry, ctx = {}) {
  const key = entry.existing_key;
  // Asset owner picked in the form (null for notes saved before owners existed).
  // The authority filter groups by owner when one was picked.
  const owner = ownerOf(entry.existing_authority);
  const typeAuthority = authorityForKey(key);
  const authority = owner?.id ?? typeAuthority;
  const relationships = [...relationshipsFor(entry)];

  if (isFeatureKey(key)) {
    const c = featureClearance(key, entry);
    // Asset-owner tree rules for the proposed service (Sydney Water, Jemena).
    const pOwner = ownerOf(ctx.proposedOwner);
    const rules = key === 'tree' ? treeRulesFor(proposedKey, pOwner, entry)
      : structureRulesFor(proposedKey, pOwner, entry);
    const risk = featureRisk(key, entry);
    let gh = c.h, hBasis = 'calc', gv = c.v, vBasis = 'calc';
    for (const r of rules) {
      if (r.kind === 'separation' && isNum(r.min_horizontal_mm) && (!isNum(gh) || r.min_horizontal_mm > gh)) {
        gh = r.min_horizontal_mm; hBasis = r.id;
      }
      if (r.kind === 'separation' && isNum(r.min_vertical_mm) && (!isNum(gv) || r.min_vertical_mm > gv)) {
        gv = r.min_vertical_mm; vBasis = r.id;
      }
      if (ORDER.indexOf(r.base_risk) > ORDER.indexOf(risk.level)) {
        risk.level = r.base_risk;
        risk.factors.push(`Asset-owner tree rule ${r.id} rates this interaction ${r.base_risk.toUpperCase()}.`);
      }
      if (/REQUIRED/.test(r.notes)) risk.factors.push(`${r.id}: ${r.notes.match(/[^.]*REQUIRED[^.]*\./)?.[0] ?? 'root barrier required.'}`);
    }
    if (hBasis !== 'calc') {
      risk.factors.push(`Horizontal clearance governed by asset-owner ${key === 'tree' ? 'tree' : 'structure'} rule ${hBasis} (${gh} mm${isNum(c.h) ? `, stricter than the ${c.h} mm ${key === 'tree' ? 'tree protection zone' : 'calculated value'}` : ''}).`);
    }
    if (vBasis !== 'calc') {
      risk.factors.push(`Vertical clearance governed by asset-owner structure rule ${vBasis} (${gv} mm).`);
    }
    return {
      // Trees and footings sit beside the trench; orientation does not apply.
      key, entry, authority, owner, ownerVerified: true, relationships: ['beside'],
      published: c,
      governing: { h: gh, v: gv, hBasis, vBasis, status: isNum(gh) || isNum(gv) ? 'calc' : c.status },
      rules,
      values: { owner: { h: gh, v: gv, hBasis, vBasis, present: true }, general: null },
      secondaryOnly: false,
      risk,
    };
  }

  const published = lookupClearance(proposedKey, key, ownerOf(ctx.proposedOwner)?.id, owner?.id);
  // A specific owner picked in the form: only its own rules (and general
  // 'any' rules) apply. Unknown / other / not recorded: every owner's rules
  // for this asset type apply, the conservative choice.
  const specificOwner = owner && owner.id !== 'unknown' && owner.id !== 'other';
  const ruleOwner = owner?.rules ?? typeAuthority;
  const rules = rulesForPair(key, entry, proposedKey, specificOwner ? (owner.rules ?? '__none__') : null).map((r) => ({
    ...r,
    displayAuthority: ruleAuthority(r, ruleOwner),
  }));
  // The owner's own requirement for this pair (not a general 'any' rule).
  const ownRules = specificOwner ? rules.filter((r) => r.authority === owner.rules) : [];
  // Pipe-to-pipe distances do not apply to a proposed tree, footing or pole.
  const separation = isNewFeature(proposedKey) ? [] : rules.filter((r) => r.kind === 'separation');
  // Keep the two datasets apart: the asset owner's / authority requirement
  // (owner-published figure and CSV authority rules) and general secondary
  // guidance (the SOCC matrix). The stricter of the two governs.
  const secondary = isSecondary(published.register);
  const ownerH = governAxis(secondary ? null : published.h, separation, 'min_horizontal_mm');
  const ownerV = governAxis(secondary ? null : published.v, separation, 'min_vertical_mm');
  const values = {
    owner: {
      h: ownerH.value, v: ownerV.value, hBasis: ownerH.basis, vBasis: ownerV.basis,
      present: ownerH.basis != null || ownerV.basis != null,
    },
    general: secondary ? {
      h: published.h, v: published.v, register: published.register, source: published.source,
    } : null,
  };
  // Governing: the stricter of the two; on a tie the owner requirement is cited.
  const pick = (own, gen) => {
    // A numeric rule alone cannot resolve an explicitly negotiated clearance.
    if (published.auditRow && gen === 'TBN') return { value: gen, basis: 'published' };
    if (!secondary) return own;
    if (isNum(own.value) && (!isNum(gen) || own.value >= gen)) return own;
    if (isNum(gen) || gen === 'TBN') return { value: gen, basis: 'published' };
    return own;
  };
  const h = pick(ownerH, published.h);
  const v = pick(ownerV, published.v);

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
  // Whether the picked owner's own requirement is behind this pair.
  //   true   the owner has a rule for this pair
  //   false  owner unknown, or no rule of that owner's for this pair
  //   null   no owner recorded (sections saved before owners existed)
  const ownerVerified = !owner ? null : specificOwner ? ownRules.length > 0 : false;
  const confText = published.confidence ? `${String(published.confidence).toLowerCase()} confidence` : 'confidence not rated';
  if (published.auditRow) {
    risk.factors.push(`Full Clearances Audit row ${published.auditRow} · ${confText}. Confirm applicable conditions with the asset owners before design sign-off.`);
  } else if (owner && !specificOwner) {
    risk.factors.push('Asset owner not confirmed — values are for this asset type, from any owner\'s rules and general guidance. Confirm the owner (BYDA response) and their requirements before relying on them.');
  } else if (specificOwner && !ownRules.length) {
    risk.factors.push(isSecondary(published.register)
      ? `No ${owner.name} requirement is recorded for this pair — the SOCC general figure is used as a fallback (${confText}). Confirm the clearance with ${owner.short ?? owner.name}.`
      : `No ${owner.name} requirement is recorded for this pair — the published figure for this asset type is used. Confirm the clearance with ${owner.name}.`);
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

  const pubName = secondary ? 'the general SOCC figure' : 'the published figure';
  if (h.basis && h.basis !== 'published' && !(isNum(published.h) && h.value <= published.h)) {
    risk.factors.push(`Horizontal clearance governed by authority rule ${h.basis} (${h.value} mm, stricter than ${pubName}${isNum(published.h) ? ` of ${published.h} mm` : ''}).`);
  }
  if (v.basis && v.basis !== 'published' && !(isNum(published.v) && v.value <= published.v)) {
    risk.factors.push(`Vertical clearance governed by authority rule ${v.basis} (${v.value} mm, stricter than ${pubName}${isNum(published.v) ? ` of ${published.v} mm` : ''}).`);
  }
  // Only secondary guidance behind the value: the owner must confirm it.
  const secondaryOnly = secondary && !values.owner.present && published.status !== 'none';
  if (secondaryOnly && !(specificOwner && !ownRules.length)) {
    risk.factors.push('No asset-owner requirement is recorded for this pair — the value is general guidance only. Confirm the owner-specific clearance before design sign-off.');
  }

  return {
    key, entry, authority, owner, ownerVerified, ownRules, relationships, published, rules, risk, values, secondaryOnly,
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
    if (e.existing_key === 'tree') return { ...e, tree: { ...e.tree, dbh_mm: a.dbh, drb_mm: a.drb } };
    if (e.existing_key === 'foundation') {
      return { ...e, foundation: { ...e.foundation, width_mm: a.width, depth_mm: a.depth, angle_deg: a.angle } };
    }
    return e;
  });
  const pairs = entries.map((e) => assessPair(proposedKey, e, { proposedOwner: annotation?.proposed_authority }));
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
