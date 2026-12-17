import { useState } from 'react';
import { auditRows } from '../data/audit';
import references from '../data/workbookReferences.json';

const audit = 'Full Clearances Audit';
const fields = {
  proposedOwner: 'Proposed authority', proposed: 'Proposed service',
  existingOwner: 'Existing authority', existing: 'Existing service', confidence: 'Confidence',
};
const options = Object.fromEntries(Object.keys(fields).map(key => [
  key, [...new Set(auditRows.map(row => row[key]).filter(Boolean))].sort(),
]));

function ReferenceTable({ rows, matches }) {
  const visible = rows.map((cells, index) => ({ cells, index }))
    .filter(({ cells }) => cells.some(v => v != null) && matches(cells));
  if (!visible.length) return <p>No matching rows.</p>;
  return <table>
    <thead><tr><th>Row</th>{rows[0].map((_, i) => <th key={i}>{String.fromCharCode(65+i)}</th>)}</tr></thead>
    <tbody>{visible.map(({ cells, index }) => <tr key={index}>
      <th>{index+1}</th>
      {cells.map((v, i) => <td key={i}>{/^https?:\/\/\S+$/i.test(v)
        ? <a href={v} target="_blank" rel="noreferrer">{v}</a> : v}</td>)}
    </tr>)}</tbody>
  </table>;
}

export default function AuditPage({ onBack }) {
  const [sheet, setSheet] = useState(audit);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({});
  const reset = () => { setFilters({}); setQuery(''); };
  const matches = cells => cells.join(' ').toLowerCase().includes(query.trim().toLowerCase());
  const rows = auditRows.filter(row => Object.entries(filters).every(([k,v]) => !v || row[k] === v)
    && matches(Object.values(row)));
  return <section className="audit">
    <button className="linkish" onClick={onBack}>← Home</button>
    <h1>{sheet}</h1>
    <div className="audit-tools">
      <label className="form-field">Worksheet
        <select value={sheet} onChange={e => { setSheet(e.target.value); reset(); }}>
          {[audit, ...Object.keys(references)].map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label className="form-field">Search this sheet
        <input type="search" value={query} placeholder="Service, document or clause" onChange={e => setQuery(e.target.value)} />
      </label>
      <button className="btn btn--ghost" onClick={reset}>Reset filters</button>
    </div>
    {sheet === audit ? <>
      <div className="audit-tools">
        {Object.entries(fields).map(([key, label]) => <label className="form-field" key={key}>{label}
          <select value={filters[key] || ''} onChange={e => setFilters({...filters, [key]: e.target.value})}>
            <option value="">All</option>
            {options[key].map(v => <option key={v}>{v}</option>)}
          </select>
        </label>)}
      </div>
      <p role="status"><strong>{rows.length} of {auditRows.length} pairs</strong> · Workbook values in mm. TBN requires negotiation. A dash gives no numeric value. Check applicable rules before design.</p>
      {rows.length ? <div className="audit-scroll" tabIndex={0}>
        <table>
          <thead><tr>{['Row','Proposed','Existing','Horizontal (mm)','Vertical (mm)','Confidence','Source document & clause'].map(v => <th key={v}>{v}</th>)}</tr></thead>
          <tbody>{rows.map(r => <tr key={r.number}>
            <th>{r.number}</th>
            <td><strong>{r.proposedOwner}</strong>{r.proposed}</td>
            <td><strong>{r.existingOwner}</strong>{r.existing}</td>
            <td>{r.h}</td><td>{r.v}</td><td>{r.confidence}</td>
            <td>{r.doc}<small>{r.ref}</small></td>
          </tr>)}</tbody>
        </table>
      </div> : <p>No matching pairs. Try clearing a filter.</p>}
    </> : <>
      <p>Reference sheet · Rows and columns follow the workbook. Check units and conditions in the sheet headings.</p>
      <div className="audit-scroll" tabIndex={0}><ReferenceTable rows={references[sheet]} matches={matches} /></div>
    </>}
  </section>;
}
