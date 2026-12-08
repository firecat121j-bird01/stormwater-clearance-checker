// Source register (csvData/sources.csv): one row per reference document with
// its owner, document number, version and date, link and reference type.
//
// Every clearance value and rule points at register IDs instead of free text,
// so the version a value came from is recorded once and shown everywhere, and
// general (secondary) guidance such as the SOCC guide can be told apart from
// an asset owner's own requirement.

import rawSources from '../../csvData/sources.csv?raw';
import { parseCsv } from './csv';

export const SOURCES = parseCsv(rawSources);
export const SOURCE_BY_ID = Object.fromEntries(SOURCES.map((s) => [s.id, s]));

// Reference types, strongest first. "secondary" is general industry guidance
// (SOCC, BYDA) that an owner's own requirement overrides.
export const REF_TYPES = [
  { value: 'owner', label: 'Asset owner' },
  { value: 'regulator', label: 'Regulator' },
  { value: 'standard', label: 'Standard' },
  { value: 'legislation', label: 'Legislation' },
  { value: 'local', label: 'Council' },
  { value: 'secondary', label: 'General guidance (secondary)' },
];
const RANK = Object.fromEntries(REF_TYPES.map((t, i) => [t.value, i]));

export const refTypeLabel = (t) => REF_TYPES.find((x) => x.value === t)?.label ?? t ?? '';

export function sourcesFor(ids) {
  return (ids ?? []).map((id) => SOURCE_BY_ID[id]).filter(Boolean);
}

// Strongest reference type among a set of sources (owner beats SOCC).
export function strongestRefType(sources) {
  let best = null;
  for (const s of sources ?? []) {
    if (best == null || (RANK[s.reference_type] ?? 99) < (RANK[best] ?? 99)) best = s.reference_type;
  }
  return best;
}

export const isSecondary = (src) => src?.reference_type === 'secondary';

// File-sharing hosts are not an official source location.
export const isUnofficialUrl = (url) => /linkyhost\.com/i.test(url ?? '');

// "Revision 6, 2024-05-06" / "version not recorded".
export function versionText(src) {
  if (!src) return '';
  const parts = [src.version, src.version_date && src.version_date !== src.version ? src.version_date : null]
    .filter(Boolean);
  return parts.length ? parts.join(', ') : 'version not recorded';
}

// Short citation: "Ausgrid NS156 (Revision 6, 2024-05-06), s. 3.5.3".
export function citeText(src, clause) {
  if (!src) return '';
  const name = src.doc_number && !src.title.includes(src.doc_number)
    ? `${src.owner} ${src.doc_number}` : `${src.owner} — ${src.title}`;
  return `${name} (${versionText(src)})${clause ? `, ${clause}` : ''}`;
}

// Older data (clearanceData.js, excavation guide) cites documents by title and
// URL. Map those to register entries: URL first, then the document name.
const NAME_PATTERNS = [
  [/SOCC|Streets Opening/i, 'socc_guide'],
  [/GAS-9899|AS ?4645 Assets/i, 'jemena_gas_9899'],
  [/Stormwater Assets/i, 'sw_stormwater'],
  [/Pipe Assets/i, 'sw_pipe_assets'],
  [/NS156|Underground Cables or Conduits/i, 'ausgrid_ns156'],
  [/Work Near Underground Assets/i, 'safework_wnua'],
  [/Plant ?Locators/i, 'telstra_apl'],
  [/OM ?10986|UG Manual/i, 'optus_ug_manual_c'],
  [/AS ?4970/i, 'as4970'],
];
export function matchSource({ url, doc, title } = {}) {
  if (url) {
    const byUrl = SOURCES.find((s) => s.url && s.url === url);
    if (byUrl) return byUrl;
  }
  const text = `${doc ?? ''} ${title ?? ''}`;
  for (const [re, id] of NAME_PATTERNS) if (re.test(text)) return SOURCE_BY_ID[id] ?? null;
  return null;
}
