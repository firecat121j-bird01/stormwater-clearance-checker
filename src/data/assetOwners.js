// Asset owners (authorities) the user can pick for the proposed service and
// for each nearby service.
//
// `rules` is the authority code used in csvData/clearance_rules.csv when the
// dataset holds requirements for this owner. Owners with `verified: false`
// are candidates for identification only: no owner-specific requirements have
// been recorded for them yet, so the app keeps the asset-type values (never a
// lower figure) and flags the pair "owner not verified".

export const OWNERS = [
  { id: 'telstra', name: 'Telstra', rules: 'telecoms', verified: true },
  { id: 'optus', name: 'Optus', rules: 'telecoms', verified: true },
  { id: 'nbn', name: 'NBN Co', rules: null, verified: false },
  { id: 'aarnet', name: 'AARNet', rules: null, verified: false },
  { id: 'ausgrid', name: 'Ausgrid', rules: 'ausgrid', verified: true },
  { id: 'endeavour', name: 'Endeavour Energy', rules: null, verified: false },
  { id: 'jemena', name: 'Jemena', rules: 'jemena', verified: true },
  { id: 'apa', name: 'APA Group', rules: null, verified: false },
  { id: 'sydney_water', name: 'Sydney Water', rules: 'sydney_water', verified: true },
  { id: 'hunter_water', name: 'Hunter Water', rules: null, verified: false },
  { id: 'council', name: 'Local council', rules: 'council', verified: true },
  { id: 'private', name: 'Private property owner', rules: null, verified: false },
  { id: 'unknown', name: 'Unknown / not confirmed', rules: null, verified: false },
  { id: 'other', name: 'Other authority', rules: null, verified: false },
];

export const OWNER_BY_ID = Object.fromEntries(OWNERS.map((o) => [o.id, o]));

// Owners offered for a service type / asset key, most likely first. Unknown
// and Other are always offered.
const BY_TYPE = {
  telecommunications: ['telstra', 'optus', 'nbn', 'aarnet'],
  electrical: ['ausgrid', 'endeavour'],
  gas: ['jemena', 'apa'],
  water: ['sydney_water', 'hunter_water'],
  trees_structures: ['council', 'private'],
};
const BY_KEY = {
  stormwater: ['council', 'sydney_water'],
};

function ownerIds(type, key) {
  return BY_KEY[key] ?? BY_TYPE[type] ?? [];
}

// Include owners specific to individual assets, e.g. council for stormwater.
export function ownersFor(group) {
  if (!group) return [];
  const ids = new Set(group.subtypes.flatMap(({ key }) => ownerIds(group.type, key)));
  return [...ids, 'unknown', 'other'].map((id) => OWNER_BY_ID[id]);
}

export function assetsFor(group, owner) {
  if (!group || !owner) return [];
  if (owner === 'unknown' || owner === 'other') return group.subtypes;
  return group.subtypes.filter(({ key }) => ownerIds(group.type, key).includes(owner));
}

// Saved value -> owner. Accepts an id or, for notes saved by the earlier
// prototype, the owner's name.
export function ownerOf(value) {
  if (!value) return null;
  return OWNER_BY_ID[value]
    ?? OWNERS.find((o) => o.name.toLowerCase() === String(value).toLowerCase())
    ?? (/council/i.test(value) ? OWNER_BY_ID.council : OWNER_BY_ID.other);
}

export const ownerName = (value) => ownerOf(value)?.name ?? 'Not recorded';

// Owner of the document behind an excavation requirement (source register id).
export function ownerIdForSource(sourceId) {
  if (!sourceId) return null;
  if (sourceId.startsWith('ausgrid')) return 'ausgrid';
  if (sourceId.startsWith('jemena')) return 'jemena';
  if (sourceId.startsWith('sw_')) return 'sydney_water';
  if (sourceId.startsWith('telstra')) return 'telstra';
  if (sourceId.startsWith('optus')) return 'optus';
  return null; // regulator, standard or general guidance: applies to any owner
}
