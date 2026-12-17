"""Run python tools/import_audit.py workbook.xlsx with openpyxl installed."""
import json
import re
import sys
from pathlib import Path

import openpyxl

book = openpyxl.load_workbook(sys.argv[1], data_only=True)
audit = book['Full Clearances Audit']
headers = ['Proposed service', 'Proposed authority', 'Existing service', 'Existing authority',
           'Horizontal (mm)', 'Vertical (mm)', 'Confidence', 'Source document', 'Section / page']
if [c.value for c in audit[4][:9]] != headers:
    raise ValueError('Unexpected audit schema')


def clean(value):
    if not isinstance(value, str):
        return value
    # Keep document titles, dates and clauses without publishing project identifiers.
    value = re.sub(r', Sequence \d+ \([^)]+\)', '', value)
    value = re.sub(r'BYDA job \d+', 'BYDA', value, flags=re.I)
    return value.strip() or None


rows = []
seen = set()
# Only the nine labelled columns are data. Column L contains editorial comments.
for number, cells in enumerate(audit.iter_rows(min_row=5, max_col=9, values_only=True), 5):
    row = list(map(clean, cells))
    key = tuple(row[:4])
    feature = row[0] in ('New tree', 'Structure / Foundation', 'Light pole foundation')
    if (key in seen or not all([row[0], row[2], row[3], row[7], row[8]])
            or (row[1] is None) != feature or row[6] not in ('HIGH', 'MEDIUM', 'LOW')):
        raise ValueError(f'Invalid or duplicate audit row {number}')
    for distance in row[4:6]:
        if not (isinstance(distance, (float, int)) and distance > 0
                or distance == 'TBN' or feature and distance == '-'):
            raise ValueError(f'Invalid distance at row {number}')
    seen.add(key)
    rows.append(row)

proposed = {k[:2] for k in seen}
existing = {k[2:] for k in seen}
if len(rows) != len(proposed) * len(existing) or not existing.issubset(proposed):
    raise ValueError('Incomplete audit matrix')

references = {}
for sheet in book:
    if sheet == audit:
        continue
    grid = [list(map(clean, row)) for row in sheet.values]
    # Preserve Excel coordinates and make merged labels readable in filtered views.
    for area in sheet.merged_cells.ranges:
        for y, x in area.cells:
            grid[y-1][x-1] = grid[area.min_row-1][area.min_col-1]
    width = max(i for row in grid for i, v in enumerate(row, 1) if v is not None)
    references[sheet.title.strip()] = [row[:width] for row in grid]

folder = Path(__file__).resolve().parents[1] / 'src/data'
for name, data in [('fullAudit', rows), ('workbookReferences', references)]:
    (folder / f'{name}.json').write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
print(len(rows), 'audit rows,', len(references), 'reference sheets')
