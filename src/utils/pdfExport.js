// Generates a PDF clearance report for a selected highlight using jsPDF.
//
// Layout:
//   1. Header + the plan image with the highlighted section drawn on it
//   2. Clearance summary table (H/V separation, confidence, reference)
//   3. Excavation references — one line + link per service type present
//   4. The Section View diagram (if the user has drawn one), rasterised
//
// Everything is rendered client-side; no data leaves the browser.

import { jsPDF } from 'jspdf';
import { labelForKey, assessSection } from './clearanceEngine';
import { citeText, versionText, refTypeLabel, isUnofficialUrl } from './sources';
import { excavationForSection, ASSET_GROUPS } from './excavationGuide';
import { ownerName } from '../data/assetOwners';
import { getPageImage, cropHighlight } from './planPages';
import { measurementsFor } from '../components/HighlightCloseUp';

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 16;
const CONTENT_W = PAGE_W - MARGIN * 2;

const RISK_COLORS = {
  low: [46, 125, 67],
  medium: [185, 137, 0],
  high: [209, 98, 10],
  critical: [194, 37, 37],
};

// jsPDF's standard fonts use WinAnsi encoding, so characters outside Latin-1
// (<=, >=, em dashes, bullets, the crossing glyph) render as garbage. Map the
// ones we actually use and drop anything else non-encodable.
const GLYPHS = {
  '\u2264': '<=', '\u2265': '>=', '\u2013': '-', '\u2014': '-',
  '\u00b7': '-', '\u2022': '-', '\u2026': '...', '\u2192': '->',
  '\u2197': '', '\u271b': '+', '\u25c7': '', '\u00b1': '+/-',
  '\u2018': "'", '\u2019': "'", '\u201c': '"', '\u201d': '"',
  '\u00a0': ' ',
};

export function T(value) {
  if (value == null) return '';
  let out = String(value);
  for (const [from, to] of Object.entries(GLYPHS)) out = out.split(from).join(to);
  // strip anything still outside the printable Latin-1 range
  return out.replace(/[^\x20-\xFF]/g, '');
}

const fmtVal = (v) => (v === 'TBN' ? 'TBN' : v == null ? '—' : `${v} mm`);

// ---- image helpers ---------------------------------------------------------

// Load an image URL into an <img> element.
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// Draw the plan image onto a canvas with the highlight rectangle burned in.
// `annotations` each carry `points` (fractional polygon) or a `rect`. Draws
// every section as a numbered filled polygon so the designer can trace them.
function pointsOf(a) {
  if (a.points && a.points.length >= 2) return a.points;
  if (a.rect) {
    const { x, y, w, h } = a.rect;
    return [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }];
  }
  return [];
}

async function planWithHighlights(imgSrc, annotations, highlightId, numbers) {
  const img = await loadImage(imgSrc);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const S = Math.max(canvas.width, canvas.height);

  annotations.forEach((a, i) => {
    const pts = pointsOf(a);
    if (pts.length < 2) return;
    const isSel = a.id === highlightId;
    ctx.save();
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const x = p.x * canvas.width;
      const y = p.y * canvas.height;
      if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = isSel ? 'rgba(31,79,156,0.16)' : 'rgba(194,37,37,0.12)';
    ctx.strokeStyle = isSel ? '#1f4f9c' : '#c22525';
    ctx.lineWidth = S * (isSel ? 0.005 : 0.0035);
    ctx.fill();
    ctx.stroke();
    // number badge at centroid
    const c = pts.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }), { x: 0, y: 0 });
    const bx = (c.x / pts.length) * canvas.width;
    const by = (c.y / pts.length) * canvas.height;
    const rad = S * 0.016;
    ctx.beginPath();
    ctx.arc(bx, by, rad, 0, Math.PI * 2);
    ctx.fillStyle = isSel ? '#1f4f9c' : '#283b7d';
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${rad * 1.3}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(numbers?.[i] ?? i + 1), bx, by);
    ctx.restore();
  });
  return { dataUrl: canvas.toDataURL('image/png'), w: canvas.width, h: canvas.height };
}

// Rasterise an on-screen <svg> element to a PNG data URL.
// The on-screen SVG gets its colours from CSS classes; those don't survive
// serialisation, so we copy the *computed* paint styles inline onto every node
// (otherwise the raster falls back to defaults — black fill).
const STYLE_PROPS = [
  'fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity',
  'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity',
  'font-family', 'font-size', 'font-weight', 'text-anchor', 'paint-order',
];

function inlineStyles(srcEl, cloneEl) {
  const cs = window.getComputedStyle(srcEl);
  let decl = '';
  for (const prop of STYLE_PROPS) {
    const val = cs.getPropertyValue(prop);
    if (val) decl += `${prop}:${val};`;
  }
  if (decl) cloneEl.setAttribute('style', decl);
  const srcKids = srcEl.children;
  const cloneKids = cloneEl.children;
  for (let i = 0; i < srcKids.length; i++) {
    if (cloneKids[i]) inlineStyles(srcKids[i], cloneKids[i]);
  }
}

export async function svgElementToPng(svgEl, scale = 2) {
  return svgToPng(svgEl, scale);
}

async function svgToPng(svgEl, scale = 2) {
  const clone = svgEl.cloneNode(true);
  inlineStyles(svgEl, clone); // copy computed paint styles onto the clone tree

  const vb = svgEl.viewBox.baseVal;
  const w = vb && vb.width ? vb.width : svgEl.clientWidth || 680;
  const h = vb && vb.height ? vb.height : svgEl.clientHeight || 420;
  clone.setAttribute('width', w);
  clone.setAttribute('height', h);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  // Inline a white background so transparent areas don't render black.
  const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bg.setAttribute('x', 0); bg.setAttribute('y', 0);
  bg.setAttribute('width', w); bg.setAttribute('height', h);
  bg.setAttribute('fill', '#ffffff');
  clone.insertBefore(bg, clone.firstChild);

  const xml = new XMLSerializer().serializeToString(clone);
  const svg64 = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  const img = await loadImage(svg64);
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return { dataUrl: canvas.toDataURL('image/png'), w: canvas.width, h: canvas.height };
}

// ---- PDF assembly ----------------------------------------------------------

const REL_LABELS = {
  crossing: 'Cross', skew: 'Skewed', connection: 'Connects', parallel: 'Parallel', above: 'Above', below: 'Below',
  beside: 'Beside', unknown: 'Unknown loc.',
};

export async function generateReport({ plan, annotations, planImgSrc, sectionImages, sectionAssets }) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  let y = MARGIN;
  const list = annotations ?? [];

  // ---- Title ----
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(40, 59, 125);
  doc.text(T('Underground Clearance Report'), MARGIN, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(90, 100, 112);
  doc.text(T(`Plan: ${plan?.name ?? 'Untitled'}`), MARGIN, y);
  doc.text(T(new Date().toLocaleString()), PAGE_W - MARGIN, y, { align: 'right' });
  y += 4;
  doc.text(T(`${list.length} section${list.length === 1 ? '' : 's'} logged on this plan.`), MARGIN, y);
  y += 6;
  doc.setDrawColor(207, 214, 220);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 6;

  // ---- Plan overview: each page that has sections, with its numbered sections ----
  const planPages = [...new Set(list.map((a) => a.page ?? 1))].sort((p1, p2) => p1 - p2);
  for (const pg of planPages) {
    const onPage = list.filter((a) => (a.page ?? 1) === pg);
    const numbers = onPage.map((a) => list.indexOf(a) + 1);
    try {
      const src = plan ? (await getPageImage(plan, pg)).dataUrl : planImgSrc;
      const { dataUrl, w, h } = await planWithHighlights(src, onPage, null, numbers);
      const maxH = 112;
      if (y + 40 > PAGE_H - 18) { doc.addPage(); y = MARGIN; }
      let imgW = CONTENT_W;
      let imgH = (h / w) * imgW;
      if (imgH > maxH) { imgH = maxH; imgW = (w / h) * imgH; }
      if (y + imgH + 10 > PAGE_H - 12) { doc.addPage(); y = MARGIN; }
      doc.addImage(dataUrl, 'PNG', MARGIN + (CONTENT_W - imgW) / 2, y, imgW, imgH);
      y += imgH + 4;
      doc.setFontSize(7.5);
      doc.setTextColor(120, 130, 140);
      doc.text(T(`${planPages.length > 1 || pg > 1 ? `Plan page ${pg}: ` : ''}numbered sections correspond to the details below.`), PAGE_W / 2, y, { align: 'center' });
      y += 6;
    } catch {
      doc.setFontSize(8); doc.setTextColor(150, 0, 0);
      doc.text(T(`(Plan page ${pg} could not be embedded.)`), MARGIN, y); y += 6;
    }
  }

  // Documents cited anywhere in the report, for the reference list at the end.
  const usedSources = new Map();

  // ---- One block per section: SECTION VIEW FIRST, then clearances ----
  for (let si = 0; si < list.length; si++) {
    const annotation = list[si];
    const proposedKey = annotation.proposed_key;
    const assessment = assessSection(annotation, sectionAssets?.[annotation.id]);

    // each section starts on a fresh page so the diagram leads cleanly
    if (si > 0 || y > PAGE_H - 120) { doc.addPage(); y = MARGIN; }

    doc.setFillColor(40, 59, 125);
    doc.rect(MARGIN, y, CONTENT_W, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(T(`Section ${si + 1}  -  Proposed: ${labelForKey(proposedKey)}`), MARGIN + 3, y + 5.4);
    y += 12;
    if (annotation.proposed_authority) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(60, 70, 82);
      doc.text(T(`Proposed asset owner / authority: ${ownerName(annotation.proposed_authority)}`), MARGIN, y);
      y += 5;
    }

    // Close-up of the highlighted area, with measured separations.
    try {
      const pageImg = plan ? await getPageImage(plan, annotation.page ?? 1) : null;
      if (pageImg) {
        const crop = await cropHighlight(pageImg.dataUrl, annotation, {
          measurements: measurementsFor(annotation), maxPx: 1200,
        });
        const maxH = 72;
        let imgW = CONTENT_W;
        let imgH = (crop.h / crop.w) * imgW;
        if (imgH > maxH) { imgH = maxH; imgW = (crop.w / crop.h) * imgH; }
        doc.addImage(crop.dataUrl, 'PNG', MARGIN + (CONTENT_W - imgW) / 2, y, imgW, imgH);
        doc.setDrawColor(207, 214, 220);
        doc.rect(MARGIN + (CONTENT_W - imgW) / 2, y, imgW, imgH);
        y += imgH + 3.5;
        doc.setFontSize(7);
        doc.setTextColor(120, 130, 140);
        doc.text(T(`Close-up of the highlighted area${(annotation.page ?? 1) > 1 ? ` (plan page ${annotation.page})` : ''}.`), PAGE_W / 2, y, { align: 'center' });
        y += 5;
      }
    } catch { /* close-up is optional */ }

    // 1. Section view — the main point
    const secImg = sectionImages?.[annotation.id];
    if (secImg) {
      try {
        const { dataUrl, w, h } = secImg;
        const maxH = 128;
        let imgW = CONTENT_W;
        let imgH = (h / w) * imgW;
        if (imgH > maxH) { imgH = maxH; imgW = (w / h) * imgH; }
        doc.addImage(dataUrl, 'PNG', MARGIN + (CONTENT_W - imgW) / 2, y, imgW, imgH);
        y += imgH + 6;
      } catch { /* optional */ }
    } else {
      doc.setFontSize(8);
      doc.setTextColor(140, 150, 160);
      doc.text(T('(No section view drawn for this section.)'), MARGIN, y);
      y += 6;
    }

    // 2. Clearances beneath — slender table, wide reference column
    y = sectionHeading(doc, 'Minimum separation summary', y);
    const cols = [
      { key: 'existing', label: 'Existing service', w: 40, align: 'left' },
      { key: 'orient',   label: 'Interact.',        w: 18, align: 'center' },
      { key: 'h',        label: 'Horiz.',           w: 17, align: 'center', bold: true },
      { key: 'v',        label: 'Vert.',            w: 16, align: 'center', bold: true },
      { key: 'conf',     label: 'Basis',            w: 18, align: 'center' },
      { key: 'risk',     label: 'Risk',             w: 13, align: 'center', bold: true },
      { key: 'ref',      label: 'Reference',        w: 56, align: 'left' },
    ];
    // Authority rules that set a governing value (cited instead of the published source).
    const governingRules = (p) => [...new Set([p.governing.hBasis, p.governing.vBasis])]
      .map((b) => p.rules.find((r) => r.id === b)).filter(Boolean);
    const ruleTag = (b, p) => {
      if (b === 'published' && p.values?.general) return ' [SOCC]';
      return b && b !== 'published' && b !== 'calc' ? ` [${b}]` : '';
    };
    const rows = assessment.pairs.map((p) => {
      const c = p.published;
      return {
        existing: `${labelForKey(p.key)}${p.owner ? ` / ${p.owner.name}${p.ownerVerified === false ? ' (not verified)' : ''}` : ''}`,
        orient: p.relationships
          .filter((r) => !(r === 'crossing' && p.relationships.includes('skew')))
          .map((r) => (r === 'skew' && p.entry?.skew_angle_deg ? `Skewed ${p.entry.skew_angle_deg} deg` : REL_LABELS[r] ?? r))
          .join(', ') || '-',
        h: p.governing.status === 'connection' ? 'Junction' : fmtVal(p.governing.h) + ruleTag(p.governing.hBasis, p),
        v: p.governing.status === 'connection' ? 'n/a' : fmtVal(p.governing.v) + ruleTag(p.governing.vBasis, p),
        conf: c.auditRow ? `Audit #${c.auditRow} ${c.confidence}`
          : c.status === 'calc' ? 'Calculated'
          : p.secondaryOnly ? 'SOCC only'
            : p.ownerVerified === false ? 'Owner unverif.'
            : p.values?.owner?.present ? 'Asset owner' : '-',
        risk: (p.risk.level || '').toUpperCase(),
        riskLevel: p.risk.level,
        ref: governingRules(p).length
          ? governingRules(p).map((r) => `${r.id} - ${r.sources?.[0] ? citeText(r.sources[0], r.clause) : r.cited_as}`).join('; ')
          : c.source ? `${c.source.doc}${c.source.ref ? ` (${c.source.ref})` : ''}${c.register ? `, ${versionText(c.register)}` : ''}` : '-',
        refUrl: governingRules(p).length ? (governingRules(p)[0].sources?.[0]?.url || null) : c.source?.url ?? null,
      };
    });
    y = drawTable(doc, cols, rows, y);
    y += 3;

    // Separations measured on the plan (or entered), checked against the requirement.
    const measured = assessment.pairs.filter((p) => p.measured && (p.measured.status === 'ok' || p.measured.status === 'fail'));
    if (measured.length) {
      y += 3;
      y = sectionHeading(doc, 'Measured separations', y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.4);
      for (const p of measured) {
        const m = p.measured, mh = p.entry.measured_h ?? {};
        const how = mh.method === 'plan' ? `measured on the plan, scale ${mh.scale}` : 'entered by the engineer';
        const ok = m.status === 'ok';
        doc.setTextColor(...(ok ? [29, 122, 58] : [194, 37, 37]));
        y = wrapText(doc, `${ok ? 'MEETS' : 'DOES NOT MEET'} - ${labelForKey(p.key)}${p.owner ? ` / ${p.owner.name}` : ''}: ${(m.mm / 1000).toFixed(2)} m horizontal (${how}); required ${(m.required / 1000).toFixed(2)} m${ok ? '' : `, short by ${(m.shortfall / 1000).toFixed(2)} m`}.`, MARGIN, y, CONTENT_W, 3.4);
        y += 0.6;
      }
      doc.setFontSize(6.6);
      doc.setTextColor(120, 130, 140);
      y = wrapText(doc, 'Plan measurements are between drawn lines and depend on the drawing scale; they are approximate. Confirm clear distances by survey or potholing before construction.', MARGIN, y, CONTENT_W, 3.1);
      y += 3;
    }

    // Section-view clashes and the authority rules behind each pair.
    const clashes = assessment.model.conflicts;
    const ruleLines = [];
    assessment.pairs.forEach((p) => {
      for (const r of p.rules) {
        const cite = r.sources?.length ? ` Source: ${r.sources.map((src) => citeText(src)).join('; ')}${r.clause ? `, ${r.clause}` : ''}.` : '';
        ruleLines.push(`${r.id} (${labelForKey(p.key)}, ${r.base_risk}): ${r.requirement}${cite}`);
      }
      // Owner requirement and general SOCC guidance, kept apart.
      if (p.ownerVerified === false) {
        ruleLines.push(`${labelForKey(p.key)} / ${p.owner.name}: no requirements recorded for this owner; values are for the asset type and must be confirmed with ${p.owner.name}.`);
      }
      if (p.values?.general) {
        const o = p.values.owner;
        ruleLines.push(`${labelForKey(p.key)}: asset owner / authority H ${o.present ? fmtVal(o.h) : 'not recorded'}, V ${o.present ? fmtVal(o.v) : 'not recorded'}; general guidance (SOCC, secondary) H ${fmtVal(p.values.general.h)}, V ${fmtVal(p.values.general.v)}. The stricter governs.`);
      }
      for (const src of p.rules.flatMap((r) => r.sources ?? [])) usedSources.set(src.id, src);
      if (p.published?.register) usedSources.set(p.published.register.id, p.published.register);
    });
    if (clashes.length || ruleLines.length) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      if (clashes.length) {
        doc.setTextColor(194, 37, 37);
        for (const c of clashes) y = wrapText(doc, `Clash: ${c.message}`, MARGIN, y, CONTENT_W, 3.4);
        y += 1.5;
      }
      if (ruleLines.length) {
        y = sectionHeading(doc, 'Authority rules applied', y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(60, 70, 82);
        for (const ln of ruleLines) { y = wrapText(doc, ln, MARGIN, y, CONTENT_W, 3.3); y += 0.8; }
        doc.setFontSize(6.6);
        doc.setTextColor(120, 130, 140);
        y = wrapText(doc, 'A rule ID in brackets next to a clearance means that authority rule governs; [SOCC] means the value is general guidance from the SOCC guide (secondary reference).', MARGIN, y, CONTENT_W, 3.1);
      }
      y += 3;
    }

    // Excavation requirements for the existing assets in this section only.
    const exc = excavationForSection(proposedKey, annotation.existing ?? []);
    if (exc.relevant.length || exc.missing.length) {
      y = sectionHeading(doc, 'Excavation requirements', y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(60, 70, 82);
      for (const it of exc.relevant) {
        if (it.source) usedSources.set(it.source.id, it.source);
        y = wrapText(doc, `${it.owner} - ${it.process}: ${it.requirement || '-'}${it.clause ? ` (${it.clause})` : ''}${it.flag ? ` CHECK: ${it.flag}` : ''}`,
          MARGIN, y, CONTENT_W, 3.3);
        y += 0.6;
      }
      if (exc.unverified.length) {
        doc.setTextColor(150, 90, 0);
        y = wrapText(doc, `No excavation requirements recorded for ${[...new Set(exc.unverified.map((u) => u.owner.name))].join(', ')}; other owners' requirements are listed for reference.`, MARGIN, y, CONTENT_W, 3.3);
        doc.setTextColor(60, 70, 82);
      }
      if (exc.missing.length) {
        doc.setTextColor(150, 90, 0);
        y = wrapText(doc, `No excavation requirements recorded for: ${exc.missing.map((g) => ASSET_GROUPS.find((x) => x.value === g)?.label ?? g).join(', ')}. Confirm with the asset owner or council.`, MARGIN, y, CONTENT_W, 3.3);
      }
      y += 3;
    }
  }

  // ---- References at the very bottom ----
  // Every document behind a value, rule or excavation requirement in this
  // report, once, with its version from the source register.
  const refs = [...usedSources.values()].map((src) => ({
    authority: `${src.owner} - ${refTypeLabel(src.reference_type)}`,
    title: `${src.doc_number && !src.title.includes(src.doc_number) ? `${src.doc_number} ` : ''}${src.title}`,
    ref: `${versionText(src)}${isUnofficialUrl(src.url) ? ' - unofficial link' : ''}`,
    url: src.url || null,
  }));

  if (refs.length) {
    if (y + 22 > PAGE_H - 18) { doc.addPage(); y = MARGIN; }
    y = sectionHeading(doc, 'References', y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(90, 100, 112);
    y = wrapText(doc, 'Documents cited in this report, with the version recorded in the source register.',
      MARGIN, y, CONTENT_W, 3.8);
    y += 2.5;

    const INDENT = 4;
    const BODY_W = CONTENT_W - INDENT;

    for (const d of refs) {
      // Measure the whole entry first, then page-break — entries can never be
      // clipped by the footer part-way through.
      doc.setFontSize(7.6);
      const titleLines = doc.splitTextToSize(
        T(`${d.title}${d.ref ? ` - ${d.ref}` : ''}`), BODY_W);
      doc.setFontSize(6.4);
      const urlLines = d.url ? doc.splitTextToSize(T(d.url), BODY_W) : [];
      const entryH = 3.6 + titleLines.length * 3.2 + urlLines.length * 2.9 + 2.6;

      if (y + entryH > PAGE_H - 16) { doc.addPage(); y = MARGIN; }

      // authority on its own line so long names never collide with the title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(40, 59, 125);
      doc.text(T(d.authority), MARGIN, y);
      y += 3.6;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.6);
      doc.setTextColor(60, 70, 82);
      doc.text(titleLines, MARGIN + INDENT, y);
      y += titleLines.length * 3.2;

      if (urlLines.length) {
        doc.setFontSize(6.4);
        doc.setTextColor(23, 96, 200);
        doc.text(urlLines, MARGIN + INDENT, y);
        doc.link(MARGIN + INDENT, y - 2.4, BODY_W, urlLines.length * 2.9 + 1, { url: d.url });
        y += urlLines.length * 2.9;
      }
      y += 2.6;
    }
  }

  // ---- footer on every page ----
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(140, 150, 160);
    doc.text(
      T('Design reference only. Verify against current authority standards and the BYDA response before construction.'),
      PAGE_W / 2, PAGE_H - 8, { align: 'center' });
    doc.text(T(`Page ${i} of ${pages}`), PAGE_W - MARGIN, PAGE_H - 8, { align: 'right' });
  }

  const safeName = (plan?.name ?? 'plan').replace(/\.[^.]+$/, '').replace(/[^\w.\-]+/g, '_');
  doc.save(`clearance-report-${safeName}.pdf`);
}

// ---- small drawing helpers -------------------------------------------------

function sectionHeading(doc, text, y) {
  if (y > PAGE_H - 20) { doc.addPage(); y = MARGIN; }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(40, 59, 125);
  doc.text(T(text), MARGIN, y);
  y += 1.8;
  doc.setDrawColor(68, 156, 212);
  doc.setLineWidth(0.4);
  doc.line(MARGIN, y, MARGIN + 34, y);
  doc.setLineWidth(0.2);
  return y + 4.5;
}

function wrapText(doc, text, x, y, maxW, lh) {
  const lines = doc.splitTextToSize(T(text), maxW);
  for (const ln of lines) {
    if (y > PAGE_H - 14) { doc.addPage(); y = MARGIN; }
    doc.text(ln, x, y);
    y += lh;
  }
  return y;
}

// Generic column-driven table. Every cell is positioned from the column
// definitions, so headers and values can never drift out of alignment.
function drawTable(doc, cols, rows, y) {
  const startX = MARGIN;
  const headH = 6;
  const lineH = 3.2;
  const padY = 2.4;

  const xOf = (i) => startX + cols.slice(0, i).reduce((a, c) => a + c.w, 0);

  const drawHeader = (yy) => {
    doc.setFillColor(236, 238, 240);
    doc.rect(startX, yy, CONTENT_W, headH, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.6);
    doc.setTextColor(40, 59, 125);
    cols.forEach((c, i) => {
      const cx = c.align === 'center' ? xOf(i) + c.w / 2 : xOf(i) + 1.5;
      doc.text(T(c.label.toUpperCase()), cx, yy + 4,
        c.align === 'center' ? { align: 'center' } : undefined);
    });
    return yy + headH;
  };

  y = drawHeader(y);

  for (const r of rows) {
    // wrap every cell against its own column width, then size the row
    doc.setFontSize(7);
    const wrapped = cols.map((c) => {
      const raw = r[c.key] == null ? '-' : String(r[c.key]);
      doc.setFontSize(c.key === 'ref' ? 6.2 : 7);
      return doc.splitTextToSize(T(raw), c.w - 3);
    });
    const maxLines = Math.max(...wrapped.map((w) => w.length));
    const cellH = Math.max(6.5, maxLines * lineH + padY);

    if (y + cellH > PAGE_H - 16) {
      doc.addPage();
      y = MARGIN;
      y = drawHeader(y);
    }

    doc.setDrawColor(224, 228, 232);
    doc.line(startX, y + cellH, startX + CONTENT_W, y + cellH);

    cols.forEach((c, i) => {
      const lines = wrapped[i];
      const centred = c.align === 'center';
      const cx = centred ? xOf(i) + c.w / 2 : xOf(i) + 1.5;
      doc.setFont('helvetica', c.bold ? 'bold' : 'normal');
      doc.setFontSize(c.key === 'ref' ? 6.2 : 7);

      if (c.key === 'risk') {
        const rc = RISK_COLORS[r.riskLevel] ?? [90, 100, 112];
        doc.setTextColor(rc[0], rc[1], rc[2]);
      } else if (c.key === 'ref' && r.refUrl) {
        doc.setTextColor(23, 96, 200);
      } else {
        doc.setTextColor(40, 45, 55);
      }

      doc.text(lines, cx, y + padY + 1.4, centred ? { align: 'center' } : undefined);

      if (c.key === 'ref' && r.refUrl) {
        doc.link(xOf(i), y + 0.5, c.w, cellH - 1, { url: r.refUrl });
      }
    });

    y += cellH;
  }
  return y;
}
