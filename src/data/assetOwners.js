// Asset owners (authorities) the user can pick for the proposed service and
// for each nearby service.
//
// `rules` is the authority code used in csvData/clearance_rules.csv when the
// dataset holds requirements for this owner. When an owner is picked, only its
// own rules (and general 'any' rules) apply; where it has none for a pair, the
// SOCC general figure is the fallback. Owners with `verified: false`
// are candidates for identification only: no owner-specific requirements have
// been recorded for them yet, so the app keeps the asset-type values (never a
// lower figure) and flags the pair "owner not verified".

export const OWNERS = [
  { id: 'telstra', name: 'Telstra', rules: 'telstra', verified: true },
  { id: 'optus', name: 'Optus', rules: null, verified: false },
  { id: 'nbn', name: 'nbn', rules: 'nbn', verified: true },
  { id: 'pipe', name: 'PIPE Networks (TPG legacy, now Vocus)', short: 'PIPE Networks', rules: 'pipe', verified: true },
  { id: 'uecomm', name: 'Uecomm', rules: null, verified: false },
  { id: 'primus', name: 'Primus', rules: null, verified: false },
  { id: 'aarnet', name: 'AARNet / other fibre carrier', rules: null, verified: false },
  { id: 'vocus', name: 'Vocus (incl. former TPG fibre, PIPE, AAPT, Nextgen)', short: 'Vocus', rules: null, verified: false },
  { id: 'tpg', name: 'TPG', rules: null, verified: false },
  { id: 'ausgrid', name: 'Ausgrid', rules: 'ausgrid', verified: true },
  { id: 'endeavour', name: 'Endeavour Energy', rules: 'endeavour', verified: true },
  { id: 'transgrid', name: 'Transgrid', rules: 'transgrid', verified: true },
  { id: 'essential', name: 'Essential Energy', rules: null, verified: false },
  { id: 'private_network', name: 'Private / embedded network', rules: null, verified: false },
  { id: 'jemena', name: 'Jemena', rules: 'jemena', verified: true },
  { id: 'jemena_hp', name: 'Jemena high-pressure pipeline', rules: 'jemena_hp', verified: true },
  { id: 'apa', name: 'APA Group', rules: null, verified: false },
  { id: 'fuel_pipelines', name: 'Fuel pipeline operator', rules: null, verified: false },
  { id: 'sydney_water', name: 'Sydney Water', rules: 'sydney_water', verified: true },
  { id: 'waternsw', name: 'WaterNSW', rules: null, verified: false },
  { id: 'private_recycled', name: 'Private recycled water scheme', rules: null, verified: false },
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
  telecommunications: ['telstra', 'nbn', 'optus', 'vocus', 'pipe', 'aarnet', 'tpg', 'uecomm', 'primus'],
  electrical: ['ausgrid', 'endeavour', 'transgrid', 'essential', 'private_network'],
  gas: ['jemena', 'jemena_hp', 'apa', 'fuel_pipelines'],
  water: ['sydney_water', 'waternsw', 'private_recycled', 'hunter_water'],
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
  if (group.owners) return group.owners.map(id => OWNER_BY_ID[id]);
  const ids = new Set(group.subtypes.flatMap(({ key }) => ownerIds(group.type, key)));
  return [...ids, 'unknown', 'other'].map((id) => OWNER_BY_ID[id]);
}

export function assetsFor(group, owner) {
  if (!group || !owner) return [];
  if (group.owners) return group.owners.includes(owner) ? group.subtypes : [];
  if (owner === 'unknown' || owner === 'other') return group.subtypes;
  return group.subtypes.filter(({ key }) => ownerIds(group.type, key).includes(owner));
}

// Saved value -> owner. Accepts an id or, for notes saved by the earlier
// prototype, the owner's name.
export function ownerOf(value) {
  if (!value) return null;
  if (value === 'Optus (incl. Uecomm)') return OWNER_BY_ID.optus;
  if (value === 'TPG Telecom (mobile sites)') return OWNER_BY_ID.tpg;
  return OWNER_BY_ID[value]
    ?? OWNERS.find((o) => o.name.toLowerCase() === String(value).toLowerCase())
    ?? (/council/i.test(value) ? OWNER_BY_ID.council : OWNER_BY_ID.other);
}

export const ownerName = (value) => ownerOf(value)?.name ?? 'Not recorded';
export const shortName = (o) => o?.short ?? o?.name ?? '';

// Owner of the document behind an excavation requirement (source register id).
export function ownerIdForSource(sourceId) {
  if (!sourceId) return null;
  if (sourceId.startsWith('ausgrid')) return 'ausgrid';
  if (sourceId === 'jemena_gas_960') return 'jemena_hp';
  if (sourceId.startsWith('jemena')) return 'jemena';
  if (sourceId.startsWith('transgrid')) return 'transgrid';
  if (sourceId.startsWith('endeavour')) return 'endeavour';
  if (sourceId.startsWith('sw_')) return 'sydney_water';
  if (sourceId.startsWith('telstra')) return 'telstra';
  if (sourceId.startsWith('optus')) return 'optus';
  return null; // regulator, standard or general guidance: applies to any owner
}
