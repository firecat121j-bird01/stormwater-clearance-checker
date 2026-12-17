import rows from './fullAudit.json' with { type: 'json' };
import { CLEARANCE_DATA } from './clearanceData.js';
import { OWNERS } from './assetOwners.js';

const services = new Map(Object.entries(CLEARANCE_DATA.labels).map(([key, label]) => [label, key]));
const authorities = new Map(OWNERS.map(o => [o.short ?? o.name, o.id]));
const index = new Map();
const pairKey = (...ids) => ids.join('|');

export const auditRows = rows.map(([proposed, proposedOwner, existing, existingOwner, h, v, confidence, doc, ref], i) => {
  const row = { proposed, proposedOwner, existing, existingOwner, h, v, confidence, doc, ref, number: i + 5 };
  // Non-service proposals have no authority. Never reverse them into existing features.
  if (proposedOwner) {
    const ids = [services.get(proposed), authorities.get(proposedOwner), services.get(existing), authorities.get(existingOwner)];
    const key = pairKey(...ids);
    if (ids.some(id => !id) || index.has(key)) throw new Error(`Invalid clearance audit mapping at row ${row.number}`);
    index.set(key, row);
  }
  return row;
});

export function findAudit(proposedKey, proposedOwner, existingKey, existingOwner) {
  return index.get(pairKey(proposedKey, proposedOwner, existingKey, existingOwner));
}
