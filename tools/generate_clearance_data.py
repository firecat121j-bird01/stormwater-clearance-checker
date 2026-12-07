#!/usr/bin/env python3
"""
Generate src/data/clearanceData.js from Revised_Excel.xlsx.

Revised_Excel is the numerical source of truth. The core is the SOCC
"Clearances Overview" matrix: for any (service A, service B) pair it gives the
desirable minimum HORIZONTAL and VERTICAL separation. Authority-specific sheets
(Jemena gas, Sydney Water) override those with higher-confidence values.

Output shape (consumed directly by the app, no runtime Excel parsing):

  SERVICE_TAXONOMY   proposed vs existing pickers, using the EXACT Excel labels
  CLEARANCES         { proposed_key: { existing_key: cell } }
                     cell = { h, v, confidence, source }  (h/v in mm or 'TBN')
  EXCAVATION         { service_key: [ {process, distance, notes, ref, url} ] }
  SOURCES            canonical document urls + page refs

Confidence:
  high   authority-specific value (Jemena gas, Sydney Water)
  medium SOCC overview fallback (used where no authority value exists — e.g.
         electrical & telecom clearances, whose authority sheets say
         "Query A data Not Available")

Run:  python3 tools/generate_clearance_data.py /path/to/Revised_Excel.xlsx
"""

from __future__ import annotations
import json, sys
from pathlib import Path
import openpyxl

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else "Revised_Excel.xlsx")
OUT = Path(__file__).resolve().parent.parent / "src" / "data" / "clearanceData.js"
wb = openpyxl.load_workbook(SRC, data_only=True)

# ---- canonical sources (from "Full List of Sources") ------------------------
URL_SOCC = "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
URL_AUSGRID = "https://aopt-p-001.sitecorecontenthub.cloud/api/public/content/a08d51ed3f104abcb948a917638dd6c1?v=5df4bb0f"
URL_JEMENA = "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
URL_WNUA = "https://majorprojects.planningportal.nsw.gov.au/prweb/PRRestService/mp/01/getContent?AttachRef=SUB-6849%2120191210T012418.480%20GMT"
URL_SW_TECH = "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
URL_SW_STORM = "https://www.sydneywater.com.au/content/dam/sydneywater/documents/guidelines-for-building-over-adjacent-to-sydney-water-stormwater-assets.pdf"
URL_BYDA = "https://www.byda.com.au/"
# From the workbook's "Full List of Sources" tab (B5 / B6)
URL_TELSTRA_LOCATORS = "https://lingering-feather-751.linkyhost.com"
URL_OPTUS_UG_MANUAL = "https://falling-haze-584.linkyhost.com/"

SOCC_SOURCE = {"doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
               "ref": "p. 23, s. 5.5", "url": URL_SOCC}

# ---- SOCC matrix column order (exact Excel labels) --------------------------
# Each SOCC row/col maps to a canonical service key used across the app.
# The SOCC matrix has a single "Sewer Mains" column; Sydney Water splits sewer
# into non-pressure and pressure/vacuum (handled in the override below).
SOCC_COLS = [
    ("B", "gas_le75",   "Gas mains up to 75mm diameter"),
    ("C", "gas_75_200", "Gas mains 75\u2013200mm diameter"),
    ("D", "gas_gt200",  "Gas mains greater than 200mm diameter"),
    ("E", "telecom",    "Telecommunication cables and/or conduits"),
    ("F", "elec_lv",    "Protected (2) low voltage electricity cables"),
    ("G", "elec_hv",    "Protected (2) high voltage electricity cables"),
    ("H", "elec_ehv",   "Extra High voltage electricity cables"),
    ("I", "water",      "Water Mains"),
    ("J", "sewer",      "Sewer Mains"),
    ("K", "stormwater", "Drainage / stormwater"),
]
KEY_BY_COL = {c: k for c, k, _ in SOCC_COLS}
ORDER = [k for _, k, _ in SOCC_COLS]

# Sewer is split for the Sydney Water data. These are the keys used across the
# app; the generic "sewer" key still exists for the SOCC matrix fallback.
SEWER_NP = "sewer_np"   # Non-pressure wastewater (sewer) pipes <=DN300
SEWER_PV = "sewer_pv"   # Pressure & vacuum wastewater (sewer) pipes <=DN200
# Sydney Water publishes two pressure-water bands with different figures.
WATER_LE200 = "water_le200"      # Pressure water pipes <=DN200
WATER_200_300 = "water_200_300"  # Pressure water pipes >DN200 to <=DN300
WATER_GT300 = "water_gt300"      # Larger mains: outside the SW table -> SOCC
EXTRA_KEYS = [SEWER_NP, SEWER_PV, WATER_LE200, WATER_200_300, WATER_GT300]

LABELS_EXTRA = {
    SEWER_NP: "Sewer main — non-pressure (gravity) \u2264DN300",
    SEWER_PV: "Sewer main — pressure / vacuum \u2264DN200",
    WATER_LE200: "Water main — pressure \u2264DN200",
    WATER_200_300: "Water main — pressure >DN200 to \u2264DN300",
    WATER_GT300: "Water main — >DN300",
}

def cell(ws, coord):
    v = ws[coord].value
    if v is None:
        return None
    if isinstance(v, (int, float)):
        return int(v)
    s = str(v).strip()
    return "TBN" if s.upper() == "TBN" else s

# ---- read SOCC horizontal (rows 4-13) & vertical (rows 18-27) ---------------
ws = wb["Clearances Overview"]
h_rows = {KEY_BY_COL[c]: r for c, r in zip("BCDEFGHIJK", range(4, 14))}
v_rows = {KEY_BY_COL[c]: r for c, r in zip("BCDEFGHIJK", range(18, 28))}

socc = {}  # socc[a][b] = {h, v}
for a in ORDER:
    socc[a] = {}
    hr, vr = h_rows[a], v_rows[a]
    for col, b, _ in SOCC_COLS:
        socc[a][b] = {"h": cell(ws, f"{col}{hr}"), "v": cell(ws, f"{col}{vr}")}

_SOCC_ALIAS = {SEWER_NP: "sewer", SEWER_PV: "sewer",
               WATER_LE200: "water", WATER_200_300: "water", WATER_GT300: "water"}

def socc_cell(a, b):
    # Sewer/water subtypes fall back to their generic SOCC row/column.
    a2 = _SOCC_ALIAS.get(a, a)
    b2 = _SOCC_ALIAS.get(b, b)
    hv = socc.get(a2, {}).get(b2) or {}
    return {"h": hv.get("h"), "v": hv.get("v"),
            "confidence": "medium", "source": SOCC_SOURCE}

# ---- authority overrides ----------------------------------------------------
JEMENA_SRC = {"doc": "Jemena GAS-9899-GL-CN-001 (AS4645)", "ref": "s. 4.5, p. 11", "url": URL_JEMENA}
SW_SRC = {"doc": "Sydney Water — Building Over/Adjacent to Pipe Assets", "ref": "s. 2.9, p. 21", "url": URL_SW_TECH}

# --- Authority scope-aware overrides ----------------------------------------
#
# A value is HIGH confidence ONLY when the authority's own sheet explicitly
# covers that PAIR of services. Where the authority does not address the pair,
# the SOCC "Clearances Overview" matrix is used at MEDIUM confidence.
#
# Sydney Water Clearances covers:  NEW UTILITY  x  SYDNEY WATER ASSET
#   new utilities (rows): gas (<=DN200 / >DN200), telecom, protected LV/HV
#                         electricity, EHV electricity, stormwater
#   SW assets (columns) : water, sewer non-pressure, sewer pressure/vacuum
#   Horizontal rows 3-8 : C=water<=DN200, D=water DN200-300,
#                         E=sewer non-pressure, F=sewer pressure/vacuum
#   Vertical  rows 12-17: C=water<=DN300, D=sewer non-pressure,
#                         E=sewer pressure/vacuum
#
# Jemena Gas Clearances names only ELECTRICAL as an interacting utility:
#   row 7 "Distance from Electrical Cables"            -> 500 mm (H and V)
#   row 8 "Extra High Voltage Electrical Cables >=100kV" -> 4000 H / 1500 V
#   (Rows 3-6 describe gas MAIN types, not the counterpart utility, so they do
#    not by themselves establish a published figure for any specific pair.)
#   Jemena therefore does NOT cover gas x telecom, gas x water, gas x sewer,
#   gas x stormwater or gas x gas -- those fall back to SOCC / Sydney Water.

sw = wb["Sydney Water Clearances"]

# Sydney Water new-utility rows -> our service keys
SW_ROWS = {                 # key -> (horizontal row, vertical row)
    "gas_le75":   (3, 12),
    "gas_75_200": (3, 12),  # sheet's "Gas pipes <=DN200" band
    "gas_gt200":  (4, 13),
    "telecom":    (5, 14),
    "elec_lv":    (6, 15),
    "elec_hv":    (6, 15),
    "elec_ehv":   (7, 16),
    "stormwater": (8, 17),
}
# Sydney Water asset columns -> our service keys
SW_ASSET_COLS = {
    WATER_LE200:   {"h": ("C",), "v": ("C",)},  # <=DN200
    WATER_200_300: {"h": ("D",), "v": ("C",)},  # >DN200 to <=DN300 (vertical col C covers <=DN300)
    SEWER_NP:      {"h": ("E",), "v": ("D",)},
    SEWER_PV:      {"h": ("F",), "v": ("E",)},
    # WATER_GT300 is outside the Sydney Water table -> SOCC fallback.
}

def _strictest(vals):
    """Strictest published value; TBN only if no number is published."""
    nums = [v for v in vals if isinstance(v, int)]
    if nums:
        return max(nums)
    if any(v == "TBN" for v in vals):
        return "TBN"
    return None

def sw_lookup(a, b):
    """Sydney Water value for the pair (either order), or None if out of scope."""
    for util, asset in ((a, b), (b, a)):
        if util in SW_ROWS and asset in SW_ASSET_COLS:
            hr, vr = SW_ROWS[util]
            cols = SW_ASSET_COLS[asset]
            h = _strictest([cell(sw, f"{c}{hr}") for c in cols["h"]])
            v = _strictest([cell(sw, f"{c}{vr}") for c in cols["v"]])
            if h is not None or v is not None:
                return {"h": h, "v": v}
    return None

GAS_KEYS = {"gas_le75", "gas_75_200", "gas_gt200"}
ELEC_DIST_KEYS = {"elec_lv", "elec_hv"}   # Jemena row 7
ELEC_EHV_KEYS = {"elec_ehv"}              # Jemena row 8

def jemena_lookup(a, b):
    """Jemena value for the pair (either order), or None if out of scope.

    Jemena only publishes figures against ELECTRICAL cables.
    """
    for gas, other in ((a, b), (b, a)):
        if gas in GAS_KEYS:
            if other in ELEC_EHV_KEYS:
                return {"h": 4000, "v": 1500}   # row 8
            if other in ELEC_DIST_KEYS:
                return {"h": 500, "v": 500}     # row 7
    return None

def resolve(proposed, existing):
    """Governing clearance for (proposed near existing).

    Precedence:
      1. Sydney Water Clearances  (HIGH)  - if the pair is in its table
      2. Jemena Gas Clearances    (HIGH)  - gas x electrical only
      3. SOCC Clearances Overview (MEDIUM) - everything else
    """
    swc = sw_lookup(proposed, existing)
    if swc is not None:
        return {"h": swc["h"], "v": swc["v"], "confidence": "high", "source": SW_SRC}
    jem = jemena_lookup(proposed, existing)
    if jem is not None:
        return {"h": jem["h"], "v": jem["v"], "confidence": "high", "source": JEMENA_SRC}
    return socc_cell(proposed, existing)

# Full key set includes the sewer subtypes.
ALL_KEYS = ORDER + EXTRA_KEYS

# Build the full clearance lookup for every proposed x existing pair.
CLEARANCES = {}
for p in ALL_KEYS:
    CLEARANCES[p] = {}
    for e in ALL_KEYS:
        CLEARANCES[p][e] = resolve(p, e)

# ---- excavation guide -------------------------------------------------------
def read_exc_block(ws, rows, cols=("A", "B", "C", "D")):
    out = []
    for r in rows:
        a = ws[f"{cols[0]}{r}"].value
        b = ws[f"{cols[1]}{r}"].value
        if not a and not b:
            continue
        out.append({
            "process": str(a).strip() if a else "",
            "distance": str(b).strip() if b else "",
            "notes": str(ws[f"{cols[2]}{r}"].value).strip() if len(cols) > 2 and ws[f"{cols[2]}{r}"].value else "",
            "section": str(ws[f"{cols[3]}{r}"].value).strip() if len(cols) > 3 and ws[f"{cols[3]}{r}"].value else "",
        })
    return out

EXCAVATION = {}

# Electrical -> Ausgrid Excavation (rows 2-14)
ws = wb["Ausgrid Excavation"]
EXCAVATION["electrical"] = {
    "authority": "Ausgrid",
    "doc": "Ausgrid — Excavating Near Underground Cables or Conduits (NS156)",
    "url": URL_AUSGRID,
    "docs": [
        {"authority": "Ausgrid",
         "title": "Excavating Near Underground Cables or Conduits (NS156)",
         "ref": "Sections 3.5.2-5.4, p.g. 8-10",
         "url": URL_AUSGRID},
    ],
    "rows": read_exc_block(ws, range(2, 15)),
}

# Telecom -> Tele Excavation (Telstra rows 4-8, Optus rows 13-17)
ws = wb["Tele Excavation"]
tel_rows = []
for r in range(4, 9):
    a, b = ws[f"A{r}"].value, ws[f"B{r}"].value
    if a or b:
        tel_rows.append({"process": f"Telstra — {a}", "distance": str(b or "").strip(), "notes": "", "section": ""})
for r in range(13, 18):
    a, b = ws[f"A{r}"].value, ws[f"B{r}"].value
    if a or b:
        tel_rows.append({"process": f"Optus — {a}", "distance": str(b or "").strip(), "notes": "", "section": ""})
EXCAVATION["telecommunications"] = {
    "authority": "Telstra & Optus",
    "doc": "Accredited Plant Locators (BYDA); Optus UG Manual Part C",
    "url": URL_TELSTRA_LOCATORS,
    "docs": [
        {"authority": "Telstra (BYDA)",
         "title": "Accredited Plant Locators PDF on BYDA",
         "ref": "",
         "url": URL_TELSTRA_LOCATORS},
        {"authority": "Optus",
         "title": "UG Manual Part C - Existing Asset Identification & Protection (OM10986)",
         "ref": "",
         "url": URL_OPTUS_UG_MANUAL},
    ],
    "rows": tel_rows,
}

# Gas -> Gas Excavation (WorkCover rows 2-3, Jemena rows 6-13)
ws = wb["Gas Excavation"]
gas_rows = []
for r in (2, 3):
    a, b = ws[f"A{r}"].value, ws[f"B{r}"].value
    if a or b:
        gas_rows.append({"process": a, "distance": str(b or "").strip(),
                         "notes": "WorkCover — Work Near Underground Assets, 2007", "section": ""})
for r in range(6, 14):
    a, b = ws[f"A{r}"].value, ws[f"B{r}"].value
    if a or b:
        gas_rows.append({"process": a, "distance": str(b or "").strip(), "notes": "", "section": ""})
EXCAVATION["gas"] = {
    "authority": "Jemena / WorkCover",
    "doc": "Jemena GAS-9899-GL-CN-001 (AS4645), s. 4.3, p. 10",
    "url": URL_JEMENA,
    "docs": [
        {"authority": "Jemena",
         "title": "GAS-9899-GL-CN-001 Guideline for Constructing Around AS4645 Assets",
         "ref": "Section 4.3, p.g. 10",
         "url": URL_JEMENA},
        {"authority": "SafeWork NSW (WorkCover)",
         "title": "Work Near Underground Assets Guide, 2007",
         "ref": "Section 5.2, p.g. 32",
         "url": URL_WNUA},
    ],
    "rows": gas_rows,
}

# Water/Sewer/Stormwater -> Sydney Water powered-excavation note (from WNUA)
# --- Full Sydney Water Excavation tab -----------------------------------------
# The sheet holds three distinct tables. When any water-domain asset (water,
# sewer or stormwater) is selected the app shows all of them, so the engineer
# gets the complete Sydney Water excavation picture rather than a summary.
_swx = wb["Sydney Water Excavation"]

def _txt(cell):
    v = _swx[cell].value
    return "" if v is None else str(v).strip()

# Table 1 - minimum powered excavation distances (rows 3-7)
_t_powered = {
    "title": "Minimum powered excavation distance from asset",
    "columns": ["Asset", "Minimum powered excavation distance", "Typical depth"],
    "rows": [[_txt(f"B{r}"), _txt(f"C{r}"), _txt(f"D{r}")] for r in range(3, 8)
             if _txt(f"B{r}")],
    "source": {"authority": "SafeWork NSW (WorkCover)",
               "title": _txt("F5") or "Work Near Underground Assets Guide",
               "url": _txt("F4") or URL_WNUA},
}

# Table 2 - building over / adjacent to stormwater assets (rows 11-14)
_t_storm = {
    "title": "Building over or adjacent to Sydney Water stormwater assets",
    "columns": ["Requirement", "Clearance / requirement", "Notes", "Section / page"],
    "rows": [[_txt(f"B{r}"), _txt(f"C{r}"), _txt(f"D{r}"), _txt(f"F{r}")]
             for r in range(11, 15) if _txt(f"B{r}")],
    "source": {"authority": "Sydney Water",
               "title": "Guidelines for Building Over/Adjacent to Stormwater Assets",
               "url": _txt("F10") or URL_SW_STORM},
}

# Table 3 of the sheet (building over/adjacent to pipe assets, 33 rows) is
# deliberately excluded - too lengthy for the excavation panel. It remains
# available via the Sydney Water technical guidelines link.
SW_TABLES = [_t_powered, _t_storm]

EXCAVATION["water"] = {
    "authority": "Sydney Water / SafeWork",
    "doc": "Work Near Underground Assets Guide",
    "url": URL_WNUA,
    "docs": [
        {"authority": "SafeWork NSW (WorkCover)",
         "title": "Work Near Underground Assets Guide",
         "ref": "Section 5.2, p.g. 31",
         "url": URL_WNUA},
        {"authority": "Sydney Water",
         "title": "Technical Guidelines: Building Over/Adjacent to Pipe Assets",
         "ref": "p.g. 26-50",
         "url": URL_SW_TECH},
    ],
    "tables": SW_TABLES,
    "rows": [
        {"process": "Powered excavation near a water pipeline (>200mm dia)", "distance": "Not within 300mm", "notes": "Typical cover 450mm+", "section": "s. 5.2"},
        {"process": "Powered excavation near high-pressure water main", "distance": "Not within 1000mm", "notes": "", "section": "s. 5.2"},
    ],
}
EXCAVATION["sewer"] = {
    "authority": "Sydney Water / SafeWork",
    "doc": "Work Near Underground Assets Guide",
    "url": URL_WNUA,
    "docs": [
        {"authority": "SafeWork NSW (WorkCover)",
         "title": "Work Near Underground Assets Guide",
         "ref": "Section 5.2, p.g. 31",
         "url": URL_WNUA},
        {"authority": "Sydney Water",
         "title": "Technical Guidelines: Building Over/Adjacent to Pipe Assets",
         "ref": "p.g. 26-50",
         "url": URL_SW_TECH},
    ],
    "tables": SW_TABLES,
    "rows": [
        {"process": "Powered excavation near a sewerage pipeline (>200mm dia)", "distance": "Not within 300mm", "notes": "Typical cover 600mm\u201310m", "section": "s. 5.2"},
    ],
}
EXCAVATION["stormwater"] = {
    "authority": "Sydney Water",
    "doc": "Building Over/Adjacent to Stormwater Assets",
    "url": URL_SW_STORM,
    "docs": [
        {"authority": "Sydney Water",
         "title": "Guidelines for Building Over/Adjacent to Sydney Water Stormwater Assets",
         "ref": "Sections 5.1-5.3, p.g. 6-8",
         "url": URL_SW_STORM},
    ],
    "tables": SW_TABLES,
    "rows": [
        {"process": "Building over a stormwater asset", "distance": "1.0m horizontal, 0.6m vertical clearance", "notes": "Cannot build above when adjacent", "section": "s. 5.1\u20135.3"},
        {"process": "Foundations / piers near a stormwater asset", "distance": "Extend \u22651.0m below the 45\u00b0 zone of influence; bored not driven", "notes": "", "section": "s. 5.3"},
    ],
}

# ---- taxonomy (proposed limited to electrical/water/gas/telecom) ------------
# Four service types for BOTH pickers. "Water" groups Water Mains, Sewer and
# Stormwater as its three assets (they share the water/wastewater domain).
_SERVICE_GROUPS = [
    {"type": "electrical", "label": "Electrical", "subtypes": [
        {"key": "elec_lv",  "label": "Protected (2) low voltage electricity cables"},
        {"key": "elec_hv",  "label": "Protected (2) high voltage electricity cables"},
        {"key": "elec_ehv", "label": "Extra High voltage electricity cables"},
    ]},
    {"type": "gas", "label": "Gas", "subtypes": [
        {"key": "gas_le75",   "label": "Gas mains up to 75mm diameter"},
        {"key": "gas_75_200", "label": "Gas mains 75\u2013200mm diameter"},
        {"key": "gas_gt200",  "label": "Gas mains greater than 200mm diameter"},
    ]},
    {"type": "water", "label": "Water", "subtypes": [
        {"key": WATER_LE200,   "label": "Water main — pressure \u2264DN200"},
        {"key": WATER_200_300, "label": "Water main — pressure >DN200 to \u2264DN300"},
        {"key": WATER_GT300,   "label": "Water main — >DN300"},
        {"key": SEWER_NP,      "label": "Sewer main — non-pressure (gravity) \u2264DN300"},
        {"key": SEWER_PV,      "label": "Sewer main — pressure / vacuum \u2264DN200"},
        {"key": "stormwater",  "label": "Drainage / stormwater"},
    ]},
    {"type": "telecommunications", "label": "Telecommunications", "subtypes": [
        {"key": "telecom", "label": "Telecommunication cables and/or conduits"},
    ]},
]

SERVICE_TAXONOMY = {
    "proposed": _SERVICE_GROUPS,
    "existing": _SERVICE_GROUPS,
}

# service type of a given key (for grouping the EXCAVATION guide). Sewer and
# stormwater keep their own excavation guidance even though the picker groups
# them under Water, so keep them mapped to their specific types here.
KEY_TO_TYPE = {
    "elec_lv": "electrical", "elec_hv": "electrical", "elec_ehv": "electrical",
    "gas_le75": "gas", "gas_75_200": "gas", "gas_gt200": "gas",
    "water": "water", "telecom": "telecommunications",
    "sewer": "sewer", "stormwater": "stormwater",
    SEWER_NP: "sewer", SEWER_PV: "sewer",
    WATER_LE200: "water", WATER_200_300: "water", WATER_GT300: "water",
}
LABELS = {k: lbl for _, k, lbl in SOCC_COLS}
LABELS.update(LABELS_EXTRA)

# ---- nominal depth of cover (Depth of Cover Overview) -----------------------
# Prefills the Section View "Y (depth)" per service. We take the CARRIAGEWAY
# nominal cover range and use its midpoint (mm) as the prefill; ranges like
# "750 - 1200" or "1200 +" are handled. Depth is to the TOP of the asset (cover),
# which is what the sheet publishes.
# The reference is published on the sheet itself (G4), with the source URL in
# G3 and the underlying standard in B3 — read them rather than hardcoding.
_dc_sheet = wb["Depth of Cover Overview"]
_dc_ref = (str(_dc_sheet["G4"].value).strip() if _dc_sheet["G4"].value else "Section 4, p.g. 18-19")
_dc_url = (str(_dc_sheet["G3"].value).strip() if _dc_sheet["G3"].value else URL_SOCC)
_dc_std = (str(_dc_sheet["B3"].value).strip() if _dc_sheet["B3"].value else "")
_dc_title = (str(_dc_sheet["B2"].value).strip() if _dc_sheet["B2"].value else
             "Nominal Depth of Cover of Utility Services in Road Reserves")

DOC_SRC = {
    "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
    "title": _dc_title,
    "ref": _dc_ref,          # e.g. "Section 4, p.g. 18-19"
    "standard": _dc_std,     # e.g. "(Ref. Sec. 5.1 & 5.2, ... 2009)"
    "url": _dc_url,
}

def _range_mid(text):
    if text is None:
        return None
    s = str(text).strip()
    if s in ("", "N/A"):
        return None
    s = s.replace("+", "")
    parts = [p.strip() for p in s.split("-")]
    try:
        nums = [float(p) for p in parts if p]
    except ValueError:
        return None
    if not nums:
        return None
    return int(round(sum(nums) / len(nums)))

dcw = wb["Depth of Cover Overview"]
# Map each service key to a (carriageway) cover cell in the sheet.
# Electricity rows 8-11 (col E), Gas 16-18 (col E), Telecom 23-24 (col E), Water 29 (col E).
DEPTH_CELLS = {
    "elec_lv":    "E9",    # LV cables carriageway 750-1200 -> ~975
    "elec_hv":    "E10",   # HV to 22kV 750-1200
    "elec_ehv":   "E11",   # HV 33kV+ 750-1200
    "gas_le75":   "E16",   # <=400 kPa 600-750
    "gas_75_200": "E17",   # >=1000 kPa 900-1200
    "gas_gt200":  "E17",
    "telecom":    "E24",   # other network 600-1200
    "water":      "E29",   # 63mm–750mm dia: 500-800
    # Sewer and stormwater share the water-domain depth of cover row per the
    # 63mm–750mm diameter band (500-800 mm).
    "sewer":      "E29",
    "stormwater": "E29",
    SEWER_NP:     "E29",
    SEWER_PV:     "E29",
    WATER_LE200:   "E29",
    WATER_200_300: "E29",
    WATER_GT300:   "E29",
}
DEPTHS = {}
for key, cell_ref in DEPTH_CELLS.items():
    mid = _range_mid(dcw[cell_ref].value) if cell_ref else None
    if mid is not None:
        raw = str(dcw[cell_ref].value).strip()
        DEPTHS[key] = {"nominalMm": mid, "rangeText": raw, "source": DOC_SRC}

# ---- reviewed audit overlay -------------------------------------------------
# tools/data/clearance-audit-reviewed.xlsx is the human-reviewed, signed-off
# clearance matrix. Where it covers a pair it is AUTHORITATIVE and overrides the
# values derived above, so engineering review is never silently lost on a
# re-run. Any pair it does not cover keeps the derived value.
AUDIT_PATH = Path(__file__).resolve().parent / "data" / "clearance-audit-reviewed.xlsx"

_SRC_BY_DOC = {
    "SOCC Guide to Codes & Practices 2018 Rev 5.5": SOCC_SOURCE,
    "Jemena GAS-9899-GL-CN-001 (AS4645)": JEMENA_SRC,
    "Sydney Water — Building Over/Adjacent to Pipe Assets": SW_SRC,
}

def _num_or_tbn(v):
    if v is None:
        return None
    if isinstance(v, (int, float)):
        return int(v)
    t = str(v).strip()
    return "TBN" if t.upper() == "TBN" else (int(t) if t.isdigit() else None)

applied = skipped = 0
if AUDIT_PATH.exists():
    key_by_label = {lbl: k for k, lbl in LABELS.items()}
    awb = openpyxl.load_workbook(AUDIT_PATH, data_only=True)
    aws = awb["Clearance Audit"]
    for r in range(5, aws.max_row + 1):
        la, lb = aws.cell(row=r, column=1).value, aws.cell(row=r, column=2).value
        if not la or not lb:
            continue
        ka, kb = key_by_label.get(str(la).strip()), key_by_label.get(str(lb).strip())
        if ka is None or kb is None or ka not in CLEARANCES or kb not in CLEARANCES[ka]:
            skipped += 1
            continue
        conf = str(aws.cell(row=r, column=5).value or "").strip().lower()
        doc = str(aws.cell(row=r, column=6).value or "").strip()
        CLEARANCES[ka][kb] = {
            "h": _num_or_tbn(aws.cell(row=r, column=3).value),
            "v": _num_or_tbn(aws.cell(row=r, column=4).value),
            "confidence": "high" if conf == "high" else "medium",
            "source": _SRC_BY_DOC.get(doc, {"doc": doc,
                                            "ref": str(aws.cell(row=r, column=7).value or "").strip(),
                                            "url": None}),
        }
        applied += 1
    print(f"Reviewed audit applied to {applied} pairs" + (f" ({skipped} unmatched)" if skipped else ""))
else:
    print("WARNING: reviewed audit not found — using derived values only.")


data = {
    "meta": {"workbook": SRC.name, "source": "Revised_Excel.xlsx (SOCC matrix + authority sheets)"},
    "taxonomy": SERVICE_TAXONOMY,
    "labels": LABELS,
    "keyToType": KEY_TO_TYPE,
    "clearances": CLEARANCES,
    "excavation": EXCAVATION,
    "depths": DEPTHS,
}

banner = (
    "// GENERATED FILE — do not edit by hand.\n"
    "// Source: %s (SOCC Clearances Overview matrix + Jemena/Sydney Water\n"
    "// authority sheets + excavation sheets). Regenerate with\n"
    "// tools/generate_clearance_data.py after editing the workbook.\n\n" % SRC.name
)
OUT.write_text(banner + "export const CLEARANCE_DATA = " +
               json.dumps(data, indent=1, ensure_ascii=False) + ";\n", encoding="utf-8")

# quick stats
_pairs = [(p, e) for p in ALL_KEYS for e in ALL_KEYS]
tbn = sum(1 for p, e in _pairs
          if CLEARANCES[p][e]["h"] == "TBN" or CLEARANCES[p][e]["v"] == "TBN")
high = sum(1 for p, e in _pairs if CLEARANCES[p][e]["confidence"] == "high")
print(f"Wrote {OUT}")
print(f"pairs={len(_pairs)} high-confidence={high} medium={len(_pairs)-high} TBN-cells={tbn}")
