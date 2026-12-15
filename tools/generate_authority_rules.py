"""Generate src/data/authorityRules.js from the 'Website Rules (New)' sheet.

The workbook (02-01-Services Clearance Database-vC.xlsx or later) holds one row
per rule. The website shows them as  Condition -> Authority -> Service -> Rules.

Run:  python3 tools/generate_authority_rules.py "/path/to/02-01-Services Clearance Database-vC.xlsx"

The winter sheets are still read by tools/generate_clearance_data.py; run both
after editing the workbook.
"""
import json
import sys
from pathlib import Path

import openpyxl

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else "02-01-Services Clearance Database-vC.xlsx")
OUT = Path(__file__).resolve().parent.parent / "src" / "data" / "authorityRules.js"
SHEET = "Website Rules (New)"
HEADER_ROW = 4

CONDITIONS = [
    ("Tree", "New tree", "A new tree being planted near existing services."),
    ("Structure", "New structure / foundation", "A new footing, pier, pile, pit, wall or building near existing services."),
    ("Light pole", "New light pole foundation", "A new street light or pole footing near existing services."),
    ("Clearance", "New service (separation)", "Separation between a new service and existing services."),
    ("Excavation", "Excavation near a service", "Digging, boring or compaction near existing services."),
]

REQUIRED = ["Rule ID", "Authority", "Service (existing asset)", "Asset type / size", "Condition",
            "Proposed work / structure", "Interaction", "Requirement", "Horizontal (mm)", "Vertical (mm)",
            "Rule type", "Conditions / notes", "Section / page", "Status", "Scope (brief)",
            "Also applies to", "Source document", "Source link"]


def clean(v):
    if v is None:
        return ""
    return str(v).strip()


def num(v):
    if v in (None, ""):
        return None
    try:
        f = float(v)
    except (TypeError, ValueError):
        raise SystemExit(f"Non-numeric clearance value: {v!r}")
    return int(f) if f.is_integer() else f


def main():
    wb = openpyxl.load_workbook(SRC, data_only=True)
    if SHEET not in wb.sheetnames:
        raise SystemExit(f"Sheet '{SHEET}' not found in {SRC}")
    ws = wb[SHEET]
    header = [clean(c.value) for c in ws[HEADER_ROW]]
    missing = [h for h in REQUIRED if h not in header]
    if missing:
        raise SystemExit(f"Missing columns in '{SHEET}': {missing}")
    col = {h: header.index(h) for h in header}
    valid_conditions = {c[0] for c in CONDITIONS}

    rules, seen = [], set()
    for row in ws.iter_rows(min_row=HEADER_ROW + 1, values_only=True):
        rid = clean(row[col["Rule ID"]])
        if not rid:
            continue
        if rid in seen:
            raise SystemExit(f"Duplicate Rule ID {rid}")
        seen.add(rid)
        cond = clean(row[col["Condition"]])
        if cond not in valid_conditions:
            raise SystemExit(f"{rid}: unknown condition {cond!r}")
        also = [a.strip() for a in clean(row[col["Also applies to"]]).split(";") if a.strip()]
        bad = [a for a in also if a not in valid_conditions]
        if bad:
            raise SystemExit(f"{rid}: unknown 'Also applies to' value(s) {bad}")
        rules.append({
            "id": rid,
            "authority": clean(row[col["Authority"]]),
            "service": clean(row[col["Service (existing asset)"]]),
            "assetType": clean(row[col["Asset type / size"]]),
            "condition": cond,
            "alsoAppliesTo": also,
            "proposedWork": clean(row[col["Proposed work / structure"]]),
            "interaction": clean(row[col["Interaction"]]),
            "requirement": clean(row[col["Requirement"]]),
            "h": num(row[col["Horizontal (mm)"]]),
            "v": num(row[col["Vertical (mm)"]]),
            "ruleType": clean(row[col["Rule type"]]),
            "notes": clean(row[col["Conditions / notes"]]),
            "clause": clean(row[col["Section / page"]]),
            "status": clean(row[col["Status"]]),
            "core": clean(row[col["Scope (brief)"]]).lower().startswith("core"),
            "source": {
                "doc": clean(row[col["Source document"]]),
                "url": clean(row[col["Source link"]]),
            },
        })

    data = {
        "meta": {"workbook": SRC.name, "sheet": SHEET, "ruleCount": len(rules)},
        "conditions": [{"key": k, "label": l, "help": h} for k, l, h in CONDITIONS],
        "rules": rules,
    }
    OUT.write_text(
        "// GENERATED FILE - do not edit by hand.\n"
        f"// Source: {SRC.name}, sheet '{SHEET}'.\n"
        "// Regenerate with tools/generate_authority_rules.py after editing the workbook.\n\n"
        "export const AUTHORITY_RULES = " + json.dumps(data, indent=1, ensure_ascii=False) + ";\n",
        encoding="utf-8",
    )
    print(f"Wrote {OUT} ({len(rules)} rules, {sum(r['core'] for r in rules)} core)")


if __name__ == "__main__":
    main()
