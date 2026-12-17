import rows from './fullAudit.json' with { type: 'json' };
import { CLEARANCE_DATA } from './clearanceData.js';
import { OWNERS } from './assetOwners.js';

import { assetLabels, featureKeys, proposalGroups } from './serviceOptions.js';

const services = new Map(Object.entries(CLEARANCE_DATA.labels).map(([key, label]) => [label, key]));
const authorities = new Map(OWNERS.map(o => [o.short ?? o.name, o.id]));
const index = new Map();
const pairKey = (...ids) => ids.join('|');

export const auditRows = rows.map(([proposed, proposedOwner, existing, existingOwner, h, v, confidence, doc, ref], i) => {
  const proposedKey = proposedOwner ? services.get(proposed) : featureKeys.get(proposed);
  const existingKey = services.get(existing);
  const groupFor = key => proposalGroups.find(g => g.subtypes.some(s => s.key === key));
  const ids = [proposedKey, proposedOwner ? authorities.get(proposedOwner) : null, existingKey, authorities.get(existingOwner)];
  const key = pairKey(...ids);
  if (!proposedKey || !existingKey || (proposedOwner && !ids[1]) || !ids[3] || index.has(key)) {
    throw new Error(`Invalid clearance audit mapping at row ${i + 5}`);
  }
  const row = {
    proposed: assetLabels[proposedKey], proposedCategory: groupFor(proposedKey).label, proposedOwner,
    existing: assetLabels[existingKey], existingCategory: groupFor(existingKey).label, existingOwner,
    h, v, confidence, doc, ref, number: i + 5,
  };
  index.set(key, row);
  return row;
});

export function findAudit(proposedKey, proposedOwner, existingKey, existingOwner) {
  return index.get(pairKey(proposedKey, proposedOwner, existingKey, existingOwner));
}
