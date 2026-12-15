// Excavation guide as a flat list of tagged items.
//
// CLEARANCE_DATA.excavation is grouped by service type and mixes hand-written
// rows with copies of whole tables: the SafeWork "minimum powered excavation"
// table and the Sydney Water stormwater building table are repeated under
// water, sewer AND stormwater, and several hand-written rows restate a table
// row. Listing it by type therefore showed sewer and gas pressure rows for a
// water-only section, building guidance with no building, and the same table
// three times.
//
// Here every row becomes one item tagged with:
//   assets    which existing assets it protects (elec_lv, gas, water, ...)
//   owner     whose requirement it is, from the source register
//   activity  what kind of work it controls (mechanical, boring, ...)
// Items are de-duplicated, and a section only shows the items for the assets
// that are actually in it. The rest stay available as optional references.

import { CLEARANCE_DATA } from '../data/clearanceData';
import { FEATURE_EXCAVATION, FEATURE_TYPE } from './featureRules';
import { matchSource, SOURCE_BY_ID } from './sources';
import { ownerOf, ownerIdForSource } from '../data/assetOwners';

// ---- vocabularies --------------------------------------------------------

export const ASSET_GROUPS = [
  { value: 'elec_lv', label: 'LV electricity' },
  { value: 'elec_hv', label: 'HV electricity' },
  { value: 'elec_tx', label: 'Transmission' },
  { value: 'gas', label: 'Gas' },
  { value: 'water', label: 'Water' },
  { value: 'sewer', label: 'Sewer' },
  { value: 'telecom', label: 'Telecoms' },
  { value: 'stormwater', label: 'Stormwater' },
  { value: 'tree', label: 'Tree' },
  { value: 'foundation', label: 'Foundation' },
];

export const ACTIVITIES = [
  { value: 'mechanical', label: 'Mechanical / powered digging' },
  { value: 'hand_vacuum', label: 'Hand / vacuum / potholing' },
  { value: 'heavy_plant', label: 'Heavy plant & vehicles' },
  { value: 'compaction_breaking', label: 'Compaction & breaking' },
  { value: 'boring_piling', label: 'Boring, drilling & piling' },
  { value: 'support', label: 'Exposing & support' },
  { value: 'blasting', label: 'Blasting' },
  { value: 'building_foundation', label: 'Building & foundations' },
  { value: 'tree_protection', label: 'Tree protection' },
  { value: 'general', label: 'General' },
];

// What the crew is doing on site, and which row activities apply to it.
// Every excavation row carries one ACTIVITIES tag; the construction activity
// picked in the guide shows the rows whose tag is in `applies`.
export const CONSTRUCTION_ACTIVITIES = [
  { value: 'trench', label: 'Trench excavation',
    applies: ['mechanical', 'hand_vacuum', 'support', 'heavy_plant', 'compaction_breaking', 'general'] },
  { value: 'boring', label: 'Boring / directional drilling',
    applies: ['boring_piling', 'hand_vacuum', 'support', 'general'] },
  { value: 'piling', label: 'Piling, piers and footings',
    applies: ['boring_piling', 'hand_vacuum', 'heavy_plant', 'building_foundation', 'general'] },
  { value: 'potholing', label: 'Potholing / locating only',
    applies: ['hand_vacuum', 'support', 'general'] },
  { value: 'reinstatement', label: 'Compaction and reinstatement',
    applies: ['compaction_breaking', 'heavy_plant', 'general'] },
  { value: 'tree', label: 'Tree planting or removal',
    applies: ['tree_protection', 'mechanical', 'hand_vacuum', 'general'] },
  { value: 'blasting', label: 'Blasting / rock breaking',
    applies: ['blasting', 'compaction_breaking', 'general'] },
  { value: 'all', label: 'All activities', applies: null },
];
export const DEFAULT_CONSTRUCTION = 'trench';
export function activityApplies(construction, activity) {
  const c = CONSTRUCTION_ACTIVITIES.find((x) => x.value === construction);
  return !c?.applies || c.applies.includes(activity);
}

// Existing service key -> asset group.
export function assetGroupForKey(key) {
  if (!key) return null;
  if (key === 'elec_lv') return 'elec_lv';
  if (key === 'elec_hv') return 'elec_hv';
  if (key === 'elec_ehv') return 'elec_tx';
  if (key.startsWith('gas')) return 'gas';
  if (key.startsWith('water')) return 'water';
  if (key.startsWith('sewer')) return 'sewer';
  if (key === 'telecom') return 'telecom';
  if (key === 'stormwater') return 'stormwater';
  if (key === 'tree') return 'tree';
  if (key === 'foundation') return 'foundation';
  return null;
}

// ---- tagging -------------------------------------------------------------

const ACTIVITY_PATTERNS = [
  ['tree_protection', /\b(TPZ|SRZ|tree protection|structural root|encroachment)\b/i],
  ['building_foundation', /build|foundation|footing|pier|zone of influence/i],
  ['blasting', /blast/i],
  ['boring_piling', /bor(e|ing)|drill|piling|auger|augur/i],
  ['compaction_breaking', /compact|wacker|jackhammer|breaker/i],
  ['heavy_plant', /heavy (equipment|vehicle|plant)|heavier than|tonnes/i],
  ['support', /undermin|expos/i],
  ['hand_vacuum', /hand excavation|vacuum|pothol/i],
  ['mechanical', /mechanical|powered|excavator|plough/i],
];

// The process name decides; the requirement and notes only when it is silent
// (a "mechanical excavation" row whose note says "use hand or vacuum digging
// inside the zone" is still about mechanical excavation).
function activityOf(process, rest = '') {
  for (const text of [process, rest]) {
    for (const [value, re] of ACTIVITY_PATTERNS) if (re.test(text)) return value;
  }
  return 'general';
}

function electricalAssets(process, requirement) {
  const p = process.toLowerCase();
  if (/transmission/.test(p)) return ['elec_tx'];
  if (/distribution/.test(p)) return ['elec_lv', 'elec_hv'];
  if (/\bhv\b/.test(p)) return ['elec_hv'];
  if (/\blv\b/.test(p)) return ['elec_lv'];
  if (/transmission/i.test(requirement)) return ['elec_tx'];
  return ['elec_lv', 'elec_hv', 'elec_tx'];
}

// SafeWork "minimum powered excavation" table rows name the asset.
function tableRowAssets(text) {
  if (/water/i.test(text)) return ['water'];
  if (/sewer/i.test(text)) return ['sewer'];
  if (/pressure|mains/i.test(text)) return ['gas'];
  return [];
}

const TYPE_ASSETS = {
  gas: ['gas'],
  water: ['water'],
  sewer: ['sewer'],
  stormwater: ['stormwater'],
  telecommunications: ['telecom'],
};

// "Work Near Underground Assets Guide (Section 5.2, p.g. 31)" -> "Section 5.2, p.g. 31"
const clauseFromTitle = (title) => title?.match(/\(([^)]*(section|s\.)[^)]*)\)/i)?.[1] ?? '';
const clauseOf = (section) => {
  if (!section) return '';
  return /^\d/.test(section) ? `s. ${section}` : section;
};

// Known problems with individual rows, kept visible rather than silently
// dropped so the dataset owner can resolve them.
const ROW_FLAGS = [
  {
    match: (it) => it.type === 'water' && /high-pressure water main/i.test(it.process),
    flag: 'Check: the cited SafeWork table (s. 5.2) gives 1000 mm for "high pressure services, mains and pipelines" (gas), not for water mains. Verify this row against the source before relying on it.',
  },
];

// ---- building the item list ---------------------------------------------

function sourceFor(guide, row, type) {
  // Rows that name their source in the notes (gas: "WorkCover — ...").
  if (/workcover|safework/i.test(row.notes ?? '')) return SOURCE_BY_ID.safework_wnua;
  if (type === 'telecommunications') {
    if (/^optus/i.test(row.process)) return SOURCE_BY_ID.optus_ug_manual_c;
    if (/^telstra/i.test(row.process)) return SOURCE_BY_ID.telstra_apl;
  }
  if (type === 'water' || type === 'sewer') return SOURCE_BY_ID.safework_wnua;
  if (type === FEATURE_TYPE) {
    if (/AS 4970/.test(row.section ?? '')) return SOURCE_BY_ID.as4970;
    if (/SW/.test(row.section ?? '')) return SOURCE_BY_ID.sw_stormwater;
    return null;
  }
  const doc = guide.docs?.[0];
  return matchSource({ url: doc?.url ?? guide.url, title: doc?.title ?? guide.doc });
}

function rowItem(type, guide, row, index) {
  const ownerPrefix = row.process.match(/^(Telstra|Optus)\s+—\s+/);
  const process = (ownerPrefix ? row.process.slice(ownerPrefix[0].length) : row.process).trim();
  const src = sourceFor(guide, row, type);
  let assets = TYPE_ASSETS[type] ?? [];
  if (type === 'electrical') assets = electricalAssets(process, row.distance ?? '');
  if (type === FEATURE_TYPE) assets = /tree|TPZ|SRZ|encroach/i.test(process) ? ['tree'] : ['foundation'];
  const notes = /^workcover/i.test(row.notes ?? '') ? '' : (row.notes ?? '');
  return {
    id: `${type}:row:${index}`,
    type,
    process,
    requirement: row.distance ?? '',
    notes,
    clause: clauseOf(row.section),
    source: src,
    owner: src?.owner ?? (ownerPrefix ? ownerPrefix[1] : 'No source recorded'),
    assets,
    activity: activityOf(process, `${row.distance ?? ''} ${row.notes ?? ''}`),
  };
}

function tableItems(table) {
  const src = matchSource({ url: table.source?.url, title: table.source?.title });
  const tableClause = clauseFromTitle(table.source?.title);
  const isBuilding = /building/i.test(table.title);
  return table.rows.map((cells, ri) => {
    const [first, second, third, fourth] = cells;
    const process = isBuilding ? first : `Powered excavation — ${first}`;
    return {
      // Same table + row = same item, however many types repeat the table.
      id: `table:${table.title}:${ri}`,
      type: null,
      process,
      requirement: second ?? '',
      notes: isBuilding ? (third ?? '') : (third ? `Typical depth: ${third}` : ''),
      clause: isBuilding ? (fourth ?? '') : tableClause,
      source: src,
      owner: src?.owner ?? table.source?.authority ?? 'No source recorded',
      assets: isBuilding ? ['stormwater'] : tableRowAssets(first),
      activity: isBuilding ? 'building_foundation' : activityOf(`powered ${first}`),
    };
  });
}

// Lengths in a requirement, in mm ("1.0m" -> 1000, "300mm" -> 300).
function lengthsMm(text) {
  const out = [];
  for (const m of (text ?? '').matchAll(/(\d+(?:\.\d+)?)\s*(mm|m)\b/gi)) {
    out.push(Math.round(Number(m[1]) * (m[2].toLowerCase() === 'm' ? 1000 : 1)));
  }
  return out.sort((a, b) => a - b).join(',');
}

const STOP = new Set(['a', 'an', 'the', 'and', 'to', 'of', 'near', 'powered', 'excavation',
  'dia', 'diameter', 'greater', 'than', 'mm']);
const words = (text) => new Set((text ?? '').toLowerCase()
  .replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/)
  .filter((w) => w && !STOP.has(w))
  .map((w) => (w.length > 3 ? w.replace(/s$/, '') : w)));
function similar(a, b) {
  const A = words(a); const B = words(b);
  const inter = [...A].filter((w) => B.has(w)).length;
  const union = new Set([...A, ...B]).size;
  return union ? inter / union : 0;
}

// Two items say the same thing if they come from the same document, protect
// the same assets, control the same activity, give the same distances and
// describe the same thing.
function sameRequirement(a, b) {
  return a.source?.id && a.source?.id === b.source?.id
    && a.assets.join() === b.assets.join()
    && a.activity === b.activity
    && lengthsMm(a.requirement) === lengthsMm(b.requirement)
    && similar(a.process, b.process) >= 0.5;
}

function buildItems() {
  const all = [];
  const seen = new Set();
  const guides = { ...CLEARANCE_DATA.excavation, ...FEATURE_EXCAVATION };
  // Tables first: they are the fuller statement (typical depth, clause).
  for (const guide of Object.values(guides)) {
    for (const table of guide.tables ?? []) {
      for (const it of tableItems(table)) {
        if (seen.has(it.id)) continue;
        seen.add(it.id);
        all.push(it);
      }
    }
  }
  for (const [type, guide] of Object.entries(guides)) {
    (guide.rows ?? []).forEach((row, i) => all.push(rowItem(type, guide, row, i)));
  }

  const items = [];
  const duplicates = [];
  for (const it of all) {
    const keep = items.find((x) => sameRequirement(x, it));
    if (keep) {
      keep.alsoListedAs = [...(keep.alsoListedAs ?? []), it.process];
      duplicates.push({ removed: it, keptId: keep.id });
      continue;
    }
    const flag = ROW_FLAGS.find((f) => f.match(it));
    items.push(flag ? { ...it, flag: flag.flag } : it);
  }
  return { items, duplicates };
}

export const { items: EXCAVATION_ITEMS, duplicates: EXCAVATION_DUPLICATES } = buildItems();

// Items for one section. `existing` is the section's existing entries (or
// plain keys). `relevant` protect an existing asset in the section, from that
// asset's owner when one was picked (a Telstra asset shows Telstra's rows, not
// Optus's), plus regulator and standard rows that apply to any owner.
// Building and foundation guidance only when a foundation is present.
// `other` are the remaining items for the service types involved, kept as
// optional references.
export function excavationForSection(proposedKey, existing) {
  const entries = (existing ?? []).map((e) => (typeof e === 'string' ? { existing_key: e } : e));
  // asset group -> owner ids whose rows apply ('*' = any owner: none picked,
  // or the picked owner has no verified requirements yet).
  const owners = new Map();
  const unverified = [];
  for (const e of entries) {
    const g = assetGroupForKey(e.existing_key);
    if (!g) continue;
    const o = ownerOf(e.existing_authority);
    const set = owners.get(g) ?? new Set();
    if (!o || !o.verified || g === 'tree' || g === 'foundation') set.add('*');
    else set.add(o.id);
    if (o && !o.verified && g !== 'tree' && g !== 'foundation') unverified.push({ group: g, owner: o });
    owners.set(g, set);
  }
  const groups = new Set(owners.keys());
  const involved = new Set([...groups, assetGroupForKey(proposedKey)].filter(Boolean));
  const hasFoundation = groups.has('foundation');
  const ownerFits = (it, g) => {
    const set = owners.get(g);
    const itemOwner = ownerIdForSource(it.source?.id);
    return set && (!itemOwner || set.has('*') || set.has(itemOwner));
  };

  const relevant = [];
  const other = [];
  for (const it of EXCAVATION_ITEMS) {
    const protectsPresent = it.assets.some((a) => ownerFits(it, a));
    const buildingOnly = it.activity === 'building_foundation' && !it.assets.includes('foundation');
    if (protectsPresent && (!buildingOnly || hasFoundation)) relevant.push(it);
    else if (it.assets.some((a) => involved.has(a))) other.push(it);
  }
  // Existing assets with nothing recorded, so the gap is visible.
  const missing = [...groups].filter((g) => !relevant.some((it) => it.assets.includes(g)));
  return { relevant, other, missing, unverified };
}
