// Excavation tab: the requirements that protect the existing assets in the
// section, filterable by asset, owner and activity. Repeated rows are merged
// (see utils/excavationGuide.js). Everything else for the service types in
// the section stays available, collapsed, under "Other references".

import { useMemo, useState } from 'react';
import ChipFilter, { pass } from './ChipFilter';
import {
  ASSET_GROUPS, ACTIVITIES, excavationForSection, EXCAVATION_DUPLICATES,
} from '../utils/excavationGuide';
import { citeText, isUnofficialUrl, refTypeLabel } from '../utils/sources';
import { labelFor } from '../data/dropdownOptions';

const assetText = (it) => it.assets.map((a) => labelFor(ASSET_GROUPS, a)).join(', ');

function ItemTable({ items }) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Owner</th>
            <th>Process</th>
            <th>Minimum distance / requirement</th>
            <th>Notes</th>
            <th>Reference</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.id}>
              <td className="exc-owner">{it.owner}</td>
              <td>
                {it.process}
                <span className="exc-item__src"><br />{assetText(it)} · {labelFor(ACTIVITIES, it.activity)}</span>
              </td>
              <td className="strong">{it.requirement || '—'}</td>
              <td>
                {it.notes || (it.alsoListedAs || it.flag ? '' : '—')}
                {it.alsoListedAs && (
                  <span className="exc-item__src">
                    {it.notes ? <br /> : null}Also listed as: {it.alsoListedAs.join('; ')} (merged)
                  </span>
                )}
                {it.flag && <span className="exc-flag">{it.flag}</span>}
              </td>
              <td className="exc-item__src">
                {it.source ? citeText(it.source, it.clause) : 'No source recorded'}
                {it.source && !it.clause && <span className="src-warn"> · clause not recorded</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ExcavationGuide({ proposedKey, existing }) {
  const [assetF, setAssetF] = useState(() => new Set());
  const [ownerF, setOwnerF] = useState(() => new Set());
  const [activityF, setActivityF] = useState(() => new Set());

  const { relevant, other, missing, unverified } = useMemo(
    () => excavationForSection(proposedKey, existing),
    [proposedKey, existing],
  );

  const counts = useMemo(() => {
    const asset = {}; const owner = {}; const activity = {};
    const add = (o, k) => { o[k] = (o[k] ?? 0) + 1; };
    for (const it of relevant) {
      it.assets.forEach((a) => add(asset, a));
      add(owner, it.owner);
      add(activity, it.activity);
    }
    return { asset, owner, activity };
  }, [relevant]);

  const matches = (it) => (assetF.size === 0 || it.assets.some((a) => assetF.has(a)))
    && pass(ownerF, it.owner) && pass(activityF, it.activity);
  const shown = relevant.filter(matches);
  const hiddenByFilters = relevant.filter((it) => !matches(it));
  const filtersOn = assetF.size + ownerF.size + activityF.size > 0;
  const merged = EXCAVATION_DUPLICATES.filter((d) => shown.some((it) => it.id === d.keptId)).length;

  // Reference pack: each document behind the listed items once, with version.
  const refs = [...new Map(shown.filter((it) => it.source).map((it) => [it.source.id, it.source])).values()];

  return (
    <>
      <h3 className="section-title">
        Excavation requirements
        <span className="section-title__sub">for the existing assets in this section</span>
      </h3>
      {relevant.length > 0 && (
        <div className="filters">
          <ChipFilter label="Asset" selected={assetF} onChange={setAssetF} counts={counts.asset}
            options={ASSET_GROUPS.filter((o) => counts.asset[o.value])} />
          <ChipFilter label="Owner" selected={ownerF} onChange={setOwnerF} counts={counts.owner}
            options={Object.keys(counts.owner).sort().map((o) => ({ value: o, label: o }))} />
          <ChipFilter label="Activity" selected={activityF} onChange={setActivityF} counts={counts.activity}
            options={ACTIVITIES.filter((o) => counts.activity[o.value])} />
          {filtersOn && (
            <button type="button" className="filters__clear"
              onClick={() => { setAssetF(new Set()); setOwnerF(new Set()); setActivityF(new Set()); }}>
              Clear filters
            </button>
          )}
        </div>
      )}

      {missing.length > 0 && (
        <p className="callout callout--warn">
          No excavation requirements are recorded for{' '}
          <strong>{missing.map((g) => labelFor(ASSET_GROUPS, g)).join(', ')}</strong>
          {missing.includes('stormwater') ? ' (Sydney Water only publishes building and foundation guidance for stormwater, listed under Other references)' : ''}.
          Use the clearances tab and confirm the method with the asset owner or council.
        </p>
      )}

      {unverified.length > 0 && (
        <p className="callout callout--warn">
          No excavation requirements are recorded for{' '}
          <strong>{[...new Set(unverified.map((u) => u.owner.name))].join(', ')}</strong>. The rows
          below are other owners&apos; requirements for the same asset type, shown for reference —
          confirm the owner&apos;s own requirements.
        </p>
      )}

      {shown.length > 0 && <ItemTable items={shown} />}
      {relevant.length > 0 && shown.length === 0 && (
        <p className="filters__none">No requirements match these filters.</p>
      )}
      {merged > 0 && (
        <p className="exc-dupes">
          {merged} repeated {merged === 1 ? 'row was' : 'rows were'} merged into the rows above
          (marked &quot;Also listed as&quot;).
        </p>
      )}

      {refs.length > 0 && (
        <>
          <div className="group-h">References</div>
          <ul className="ref-pack">
            {refs.map((src) => (
              <li key={src.id}>
                {src.url ? <a href={src.url} target="_blank" rel="noreferrer">{citeText(src)}</a> : citeText(src)}
                {' '}— {refTypeLabel(src.reference_type)}
                {!src.url && <span className="src-warn"> · no link recorded</span>}
                {isUnofficialUrl(src.url) && <span className="src-warn"> · unofficial link, replace with the owner&apos;s URL</span>}
              </li>
            ))}
          </ul>
        </>
      )}

      {(other.length > 0 || hiddenByFilters.length > 0) && (
        <details className="exc-other">
          <summary>
            Other references ({other.length + hiddenByFilters.length}
            {hiddenByFilters.length ? `, ${hiddenByFilters.length} hidden by filters` : ''})
          </summary>
          <p className="exc-item__src">
            Requirements for the proposed service type, building and foundation guidance
            (shown above only when a foundation is in the section), other owners' requirements, and rows hidden by filters.
          </p>
          <ItemTable items={[...hiddenByFilters, ...other]} />
        </details>
      )}
    </>
  );
}
