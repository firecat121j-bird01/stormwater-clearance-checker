import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
try {
  const { auditRows } = await server.ssrLoadModule('/src/data/audit.js');
  const { OWNERS, ownersFor, assetsFor } = await server.ssrLoadModule('/src/data/assetOwners.js');
  const { CLEARANCE_DATA } = await server.ssrLoadModule('/src/data/clearanceData.js');
  const { assessPair, lookupClearance } = await server.ssrLoadModule('/src/utils/clearanceEngine.js');
  function selection(side, service, name) {
    const owner = OWNERS.find(o => (o.short ?? o.name) === name);
    const group = CLEARANCE_DATA.taxonomy[side].find(g => g.subtypes.some(s => s.label === service));
    assert(ownersFor(group).includes(owner), name);
    return [assetsFor(group, owner.id).find(s => s.label === service).key, owner.id];
  }
  const numbers = new Set();
  for (const row of auditRows) {
    const [key, owner] = selection('existing', row.existing, row.existingOwner);
    if (!row.proposedOwner) continue;
    const [proposed, proposedOwner] = selection('proposed', row.proposed, row.proposedOwner);
    const pair = assessPair(proposed, { existing_key: key, existing_authority: owner, orientation: 'parallel' }, { proposedOwner });
    const c = pair.published;
    assert.deepEqual([c.auditRow, c.h, c.v, c.confidence, c.source.doc, c.source.ref],
      [row.number, row.h, row.v, row.confidence, row.doc, row.ref]);
    for (const axis of ['h', 'v']) {
      if (row[axis] === 'TBN') assert.equal(pair.governing[axis], 'TBN');
      else assert(pair.governing[axis] >= row[axis]);
    }
    numbers.add(c.auditRow);
  }
  assert.equal(numbers.size, 361);
  assert.equal(auditRows.length, 418);
  assert.equal(lookupClearance('gas_gt200', 'telecom', 'jemena', 'unknown').auditRow, undefined);
  assert.equal(lookupClearance('gas_gt200', 'telecom', 'jemena', 'tpg').h, 500);
  console.log('Checked 361 ordered service pairs, 57 feature rows and unknown-owner fallback.');
} finally {
  await server.close();
}
