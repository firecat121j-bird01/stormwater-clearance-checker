// Clearance engine over the Revised_Excel-sourced data. Given a proposed
// service key and an existing service key it returns the governing horizontal &
// vertical separation, confidence and source. Risk is derived from service
// criticality and whether the published value is "to be negotiated" (TBN).

import { CLEARANCE_DATA } from '../data/clearanceData';

const { clearances, labels, keyToType, excavation } = CLEARANCE_DATA;

export function labelForKey(key) {
  return labels[key] ?? key;
}

export function typeForKey(key) {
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
