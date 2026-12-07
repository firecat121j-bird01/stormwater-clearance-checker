// GENERATED FILE — do not edit by hand.
// Source: Revised_Excel.xlsx (SOCC Clearances Overview matrix + Jemena/Sydney Water
// authority sheets + excavation sheets). Regenerate with
// tools/generate_clearance_data.py after editing the workbook.

export const CLEARANCE_DATA = {
 "meta": {
  "workbook": "Revised_Excel.xlsx",
  "source": "Revised_Excel.xlsx (SOCC matrix + authority sheets)"
 },
 "taxonomy": {
  "proposed": [
   {
    "type": "electrical",
    "label": "Electrical",
    "subtypes": [
     {
      "key": "elec_lv",
      "label": "Protected (2) low voltage electricity cables"
     },
     {
      "key": "elec_hv",
      "label": "Protected (2) high voltage electricity cables"
     },
     {
      "key": "elec_ehv",
      "label": "Extra High voltage electricity cables"
     }
    ]
   },
   {
    "type": "gas",
    "label": "Gas",
    "subtypes": [
     {
      "key": "gas_le75",
      "label": "Gas mains up to 75mm diameter"
     },
     {
      "key": "gas_75_200",
      "label": "Gas mains 75–200mm diameter"
     },
     {
      "key": "gas_gt200",
      "label": "Gas mains greater than 200mm diameter"
     }
    ]
   },
   {
    "type": "water",
    "label": "Water",
    "subtypes": [
     {
      "key": "water_le200",
      "label": "Water main — pressure ≤DN200"
     },
     {
      "key": "water_200_300",
      "label": "Water main — pressure >DN200 to ≤DN300"
     },
     {
      "key": "water_gt300",
      "label": "Water main — >DN300"
     },
     {
      "key": "sewer_np",
      "label": "Sewer main — non-pressure (gravity) ≤DN300"
     },
     {
      "key": "sewer_pv",
      "label": "Sewer main — pressure / vacuum ≤DN200"
     },
     {
      "key": "stormwater",
      "label": "Drainage / stormwater"
     }
    ]
   },
   {
    "type": "telecommunications",
    "label": "Telecommunications",
    "subtypes": [
     {
      "key": "telecom",
      "label": "Telecommunication cables and/or conduits"
     }
    ]
   }
  ],
  "existing": [
   {
    "type": "electrical",
    "label": "Electrical",
    "subtypes": [
     {
      "key": "elec_lv",
      "label": "Protected (2) low voltage electricity cables"
     },
     {
      "key": "elec_hv",
      "label": "Protected (2) high voltage electricity cables"
     },
     {
      "key": "elec_ehv",
      "label": "Extra High voltage electricity cables"
     }
    ]
   },
   {
    "type": "gas",
    "label": "Gas",
    "subtypes": [
     {
      "key": "gas_le75",
      "label": "Gas mains up to 75mm diameter"
     },
     {
      "key": "gas_75_200",
      "label": "Gas mains 75–200mm diameter"
     },
     {
      "key": "gas_gt200",
      "label": "Gas mains greater than 200mm diameter"
     }
    ]
   },
   {
    "type": "water",
    "label": "Water",
    "subtypes": [
     {
      "key": "water_le200",
      "label": "Water main — pressure ≤DN200"
     },
     {
      "key": "water_200_300",
      "label": "Water main — pressure >DN200 to ≤DN300"
     },
     {
      "key": "water_gt300",
      "label": "Water main — >DN300"
     },
     {
      "key": "sewer_np",
      "label": "Sewer main — non-pressure (gravity) ≤DN300"
     },
     {
      "key": "sewer_pv",
      "label": "Sewer main — pressure / vacuum ≤DN200"
     },
     {
      "key": "stormwater",
      "label": "Drainage / stormwater"
     }
    ]
   },
   {
    "type": "telecommunications",
    "label": "Telecommunications",
    "subtypes": [
     {
      "key": "telecom",
      "label": "Telecommunication cables and/or conduits"
     }
    ]
   }
  ]
 },
 "labels": {
  "gas_le75": "Gas mains up to 75mm diameter",
  "gas_75_200": "Gas mains 75–200mm diameter",
  "gas_gt200": "Gas mains greater than 200mm diameter",
  "telecom": "Telecommunication cables and/or conduits",
  "elec_lv": "Protected (2) low voltage electricity cables",
  "elec_hv": "Protected (2) high voltage electricity cables",
  "elec_ehv": "Extra High voltage electricity cables",
  "water": "Water Mains",
  "sewer": "Sewer Mains",
  "stormwater": "Drainage / stormwater",
  "sewer_np": "Sewer main — non-pressure (gravity) ≤DN300",
  "sewer_pv": "Sewer main — pressure / vacuum ≤DN200",
  "water_le200": "Water main — pressure ≤DN200",
  "water_200_300": "Water main — pressure >DN200 to ≤DN300",
  "water_gt300": "Water main — >DN300"
 },
 "keyToType": {
  "elec_lv": "electrical",
  "elec_hv": "electrical",
  "elec_ehv": "electrical",
  "gas_le75": "gas",
  "gas_75_200": "gas",
  "gas_gt200": "gas",
  "water": "water",
  "telecom": "telecommunications",
  "sewer": "sewer",
  "stormwater": "stormwater",
  "sewer_np": "sewer",
  "sewer_pv": "sewer",
  "water_le200": "water",
  "water_200_300": "water",
  "water_gt300": "water"
 },
 "clearances": {
  "gas_le75": {
   "gas_le75": {
    "h": 150,
    "v": 150,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "gas_75_200": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "gas_gt200": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "telecom": {
    "h": 150,
    "v": 150,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_lv": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "elec_hv": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "elec_ehv": {
    "h": 4000,
    "v": 1500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "water": {
    "h": 150,
    "v": 150,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "stormwater": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_np": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "sewer_pv": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_le200": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_200_300": {
    "h": 600,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_gt300": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   }
  },
  "gas_75_200": {
   "gas_le75": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "gas_75_200": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "gas_gt200": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "telecom": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_lv": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "elec_hv": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "elec_ehv": {
    "h": 4000,
    "v": 1500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "water": {
    "h": 150,
    "v": 150,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "stormwater": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_np": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "sewer_pv": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_le200": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_200_300": {
    "h": 600,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_gt300": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   }
  },
  "gas_gt200": {
   "gas_le75": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "gas_75_200": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "gas_gt200": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "telecom": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_lv": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "elec_hv": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "elec_ehv": {
    "h": 4000,
    "v": 1500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "water": {
    "h": 150,
    "v": 150,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "stormwater": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_np": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "sewer_pv": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_le200": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_200_300": {
    "h": 600,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_gt300": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   }
  },
  "telecom": {
   "gas_le75": {
    "h": 150,
    "v": 150,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "gas_75_200": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "gas_gt200": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "telecom": {
    "h": 100,
    "v": 100,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_lv": {
    "h": 100,
    "v": 100,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_hv": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_ehv": {
    "h": 1000,
    "v": 600,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water": {
    "h": 150,
    "v": 150,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "stormwater": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_np": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "sewer_pv": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_le200": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_200_300": {
    "h": 600,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_gt300": {
    "h": 150,
    "v": 150,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   }
  },
  "elec_lv": {
   "gas_le75": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "gas_75_200": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "gas_gt200": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "telecom": {
    "h": 100,
    "v": 100,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_lv": {
    "h": "TBN",
    "v": "TBN",
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_hv": {
    "h": "TBN",
    "v": "TBN",
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_ehv": {
    "h": 1000,
    "v": "TBN",
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water": {
    "h": 1000,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer": {
    "h": 500,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "stormwater": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_np": {
    "h": 500,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "sewer_pv": {
    "h": 1000,
    "v": 600,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_le200": {
    "h": 1000,
    "v": 600,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_200_300": {
    "h": 1000,
    "v": 600,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_gt300": {
    "h": 1000,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   }
  },
  "elec_hv": {
   "gas_le75": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "gas_75_200": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "gas_gt200": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "telecom": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_lv": {
    "h": "TBN",
    "v": "TBN",
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_hv": {
    "h": "TBN",
    "v": "TBN",
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_ehv": {
    "h": "TBN",
    "v": "TBN",
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water": {
    "h": 1000,
    "v": 600,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer": {
    "h": 500,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "stormwater": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_np": {
    "h": 500,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "sewer_pv": {
    "h": 1000,
    "v": 600,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_le200": {
    "h": 1000,
    "v": 600,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_200_300": {
    "h": 1000,
    "v": 600,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_gt300": {
    "h": 1000,
    "v": 600,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   }
  },
  "elec_ehv": {
   "gas_le75": {
    "h": 4000,
    "v": 1500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "gas_75_200": {
    "h": 4000,
    "v": 1500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "gas_gt200": {
    "h": 4000,
    "v": 1500,
    "confidence": "high",
    "source": {
     "doc": "Jemena GAS-9899-GL-CN-001 (AS4645)",
     "ref": "s. 4.5, p. 11",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    }
   },
   "telecom": {
    "h": 1000,
    "v": 600,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_lv": {
    "h": 1000,
    "v": "TBN",
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_hv": {
    "h": "TBN",
    "v": "TBN",
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_ehv": {
    "h": "TBN",
    "v": "TBN",
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water": {
    "h": 2000,
    "v": 1000,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer": {
    "h": 1000,
    "v": 600,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "stormwater": {
    "h": 1000,
    "v": 600,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_np": {
    "h": "TBN",
    "v": "TBN",
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "sewer_pv": {
    "h": "TBN",
    "v": "TBN",
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_le200": {
    "h": "TBN",
    "v": "TBN",
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_200_300": {
    "h": "TBN",
    "v": "TBN",
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_gt300": {
    "h": 2000,
    "v": 1000,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   }
  },
  "water": {
   "gas_le75": {
    "h": 150,
    "v": 150,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "gas_75_200": {
    "h": 150,
    "v": 150,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "gas_gt200": {
    "h": 150,
    "v": 150,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "telecom": {
    "h": 150,
    "v": 150,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_lv": {
    "h": 1000,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_hv": {
    "h": 1000,
    "v": 600,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_ehv": {
    "h": 2000,
    "v": 1000,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "stormwater": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_np": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_pv": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_le200": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_200_300": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_gt300": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   }
  },
  "sewer": {
   "gas_le75": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "gas_75_200": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "gas_gt200": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "telecom": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_lv": {
    "h": 500,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_hv": {
    "h": 500,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_ehv": {
    "h": 1000,
    "v": 600,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "stormwater": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_np": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_pv": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_le200": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_200_300": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_gt300": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   }
  },
  "stormwater": {
   "gas_le75": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "gas_75_200": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "gas_gt200": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "telecom": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_lv": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_hv": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_ehv": {
    "h": 1000,
    "v": 600,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "stormwater": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_np": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "sewer_pv": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_le200": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_200_300": {
    "h": 600,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water_gt300": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   }
  },
  "sewer_np": {
   "gas_le75": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "gas_75_200": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "gas_gt200": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "telecom": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "elec_lv": {
    "h": 500,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "elec_hv": {
    "h": 500,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "elec_ehv": {
    "h": "TBN",
    "v": "TBN",
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "stormwater": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "sewer_np": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_pv": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_le200": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_200_300": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_gt300": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   }
  },
  "sewer_pv": {
   "gas_le75": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "gas_75_200": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "gas_gt200": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "telecom": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "elec_lv": {
    "h": 1000,
    "v": 600,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "elec_hv": {
    "h": 1000,
    "v": 600,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "elec_ehv": {
    "h": "TBN",
    "v": "TBN",
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "stormwater": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "sewer_np": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_pv": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_le200": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_200_300": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_gt300": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   }
  },
  "water_le200": {
   "gas_le75": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "gas_75_200": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "gas_gt200": {
    "h": 500,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "telecom": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "elec_lv": {
    "h": 1000,
    "v": 600,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "elec_hv": {
    "h": 1000,
    "v": 600,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "elec_ehv": {
    "h": "TBN",
    "v": "TBN",
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "stormwater": {
    "h": 300,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "sewer_np": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_pv": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_le200": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_200_300": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_gt300": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   }
  },
  "water_200_300": {
   "gas_le75": {
    "h": 600,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "gas_75_200": {
    "h": 600,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "gas_gt200": {
    "h": 600,
    "v": 500,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "telecom": {
    "h": 600,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "elec_lv": {
    "h": 1000,
    "v": 600,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "elec_hv": {
    "h": 1000,
    "v": 600,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "elec_ehv": {
    "h": "TBN",
    "v": "TBN",
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "water": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "stormwater": {
    "h": 600,
    "v": 300,
    "confidence": "high",
    "source": {
     "doc": "Sydney Water — Building Over/Adjacent to Pipe Assets",
     "ref": "s. 2.9, p. 21",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   },
   "sewer_np": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_pv": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_le200": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_200_300": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_gt300": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   }
  },
  "water_gt300": {
   "gas_le75": {
    "h": 150,
    "v": 150,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "gas_75_200": {
    "h": 150,
    "v": 150,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "gas_gt200": {
    "h": 150,
    "v": 150,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "telecom": {
    "h": 150,
    "v": 150,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_lv": {
    "h": 1000,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_hv": {
    "h": 1000,
    "v": 600,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "elec_ehv": {
    "h": 2000,
    "v": 1000,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "stormwater": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_np": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "sewer_pv": {
    "h": 500,
    "v": 500,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_le200": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_200_300": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   },
   "water_gt300": {
    "h": 300,
    "v": 300,
    "confidence": "medium",
    "source": {
     "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
     "ref": "p. 23, s. 5.5",
     "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
    }
   }
  }
 },
 "excavation": {
  "electrical": {
   "authority": "Ausgrid",
   "doc": "Ausgrid — Excavating Near Underground Cables or Conduits (NS156)",
   "url": "https://aopt-p-001.sitecorecontenthub.cloud/api/public/content/a08d51ed3f104abcb948a917638dd6c1?v=5df4bb0f",
   "docs": [
    {
     "authority": "Ausgrid",
     "title": "Excavating Near Underground Cables or Conduits (NS156)",
     "ref": "Sections 3.5.2-5.4, p.g. 8-10",
     "url": "https://aopt-p-001.sitecorecontenthub.cloud/api/public/content/a08d51ed3f104abcb948a917638dd6c1?v=5df4bb0f"
    }
   ],
   "rows": [
    {
     "process": "Mechanical excavation (Distribution Cable)",
     "distance": "Not permitted within 150 mm above the cover strip, 300 mm to the side of the cable, or 300 mm underneath the cable.",
     "notes": "All excavation work inside this zone shall be by hand or aero/hydro vacuum excavation.",
     "section": "3.5.3"
    },
    {
     "process": "Mechanical excavation (Transmission cable, including pilot and fibre optic cables)",
     "distance": "Not permitted directly above the cover strip or within the following distances:, 2m to the side of the cable and 2m underneath the cable.",
     "notes": "All excavation work inside this zone shall be approved in writing by Ausgrid before work can commence.",
     "section": "3.5.2"
    },
    {
     "process": "Potholing",
     "distance": "Within 2 m of any transmission cable or conduit only with written consent from Ausgrid.",
     "notes": "Mechanical excavation is permitted only to lift the road or footpath surface before commencing.",
     "section": "3.2"
    },
    {
     "process": "Aero/hydro vacuum excavation (Underground cable or conduit)",
     "distance": "Pressure wand tip must stay at least 200 mm from the cable or cable cover strips/tiles. Maximum working pressure is 13,800 kPa / 2,000 psi.",
     "notes": "",
     "section": "3.4"
    },
    {
     "process": "Undermining or exposing cables/conduits",
     "distance": "Unsupported distance greater than 1 m.",
     "notes": "Lower distances require an engineered cable support design approved by Ausgrid.",
     "section": "3.1.3"
    },
    {
     "process": "Heavy equipment (HV cable or conduit with no cover strip)",
     "distance": "Minimum operating distance of 600 mm to top of cable or conduit.",
     "notes": "",
     "section": "4.4"
    },
    {
     "process": "Heavy equipment (HV cable or conduit with cover strip)",
     "distance": "Minimum operating distance of 300 mm to top of cover strip or marker tape.",
     "notes": "",
     "section": "4.4"
    },
    {
     "process": "Heavy equipment (LV cable or conduit with no cover strip)",
     "distance": "450 mm to top of cable or conduit",
     "notes": "",
     "section": "4.4"
    },
    {
     "process": "Heavy equipment (LV cable or conduit with cover strip)",
     "distance": "300 mm to top of cover strip or marker tape",
     "notes": "",
     "section": "4.4"
    },
    {
     "process": "Heavy equipment (transmission cable)",
     "distance": "As directed by Ausgrid",
     "notes": "",
     "section": "4.4"
    },
    {
     "process": "Directional drilling / boring near transmission cables",
     "distance": "Not permitted within 2 m of transmission cable",
     "notes": "",
     "section": "5.2"
    },
    {
     "process": "Directional drilling / boring parallel to distribution cables",
     "distance": "Minimum 2 m separation from cable to bore head; may reduce to 1 m if laser guided with daily survey calibration",
     "notes": "Potholes shall be excavated every 10 metres along the cable route to confirm the cable location.",
     "section": "5.3"
    },
    {
     "process": "Directional drilling / boring under distribution cables",
     "distance": "Minimum 2 m separation from cable to bore head",
     "notes": "",
     "section": "5.4"
    }
   ]
  },
  "telecommunications": {
   "authority": "Telstra & Optus",
   "doc": "Accredited Plant Locators (BYDA); Optus UG Manual Part C",
   "url": "https://lingering-feather-751.linkyhost.com",
   "docs": [
    {
     "authority": "Telstra (BYDA)",
     "title": "Accredited Plant Locators PDF on BYDA",
     "ref": "",
     "url": "https://lingering-feather-751.linkyhost.com"
    },
    {
     "authority": "Optus",
     "title": "UG Manual Part C - Existing Asset Identification & Protection (OM10986)",
     "ref": "",
     "url": "https://falling-haze-584.linkyhost.com/"
    }
   ],
   "rows": [
    {
     "process": "Telstra — Mechanical Excavators, Farm Ploughing, Tree Removal",
     "distance": "Not within 1.0m",
     "notes": "",
     "section": ""
    },
    {
     "process": "Telstra — Vibrating Plate or Wacker Packer Compactor",
     "distance": "Not within 0.5m",
     "notes": "",
     "section": ""
    },
    {
     "process": "Telstra — Heavy Vehicle Traffic (over 3 tonnes) ",
     "distance": "Not to be driven across Telstra ducts or plants with cover less than 0.6m",
     "notes": "",
     "section": ""
    },
    {
     "process": "Telstra — Jackhammers/Pneumatic Breakers",
     "distance": "Not within 1.0m",
     "notes": "",
     "section": ""
    },
    {
     "process": "Telstra — Boring Equipment (in-line, horizontal and vertical",
     "distance": "Not within 2.0m",
     "notes": "",
     "section": ""
    },
    {
     "process": "Optus — Mechanical Excavators, Farm Ploughing, Tree Removal",
     "distance": "Not within 1.0m of actual location",
     "notes": "",
     "section": ""
    },
    {
     "process": "Optus — Vibrating Plate or Wacker Packer Compactor",
     "distance": "500mm compact clearance cover before a light duty compactor can be used over any Optus conduit. No compaction permitted over Optus direct buried cable without prior approval from Optus.",
     "notes": "",
     "section": ""
    },
    {
     "process": "Optus — Heavy Vehicle Traffic (over 3 tonnes) ",
     "distance": "Not to be driven across Optus conduits with cover less than 0.6m. Not to be driven across Optus direct buried cable with less than 1200mm of cover. One of crossings permitted, multiple require approval.",
     "notes": "",
     "section": ""
    },
    {
     "process": "Optus — Jackhammers/Pneumatic Breakers",
     "distance": "Not within 1.0m of physical location.",
     "notes": "",
     "section": ""
    },
    {
     "process": "Optus — Boring Equipment (in-line, horizontal and vertical",
     "distance": "Not within 5.0m parallel of the Optus asset location and not to cross without an Accredited Optus Asset Locator physically exposing the Optus asset and with an Optus representative onsite.",
     "notes": "",
     "section": ""
    }
   ]
  },
  "gas": {
   "authority": "Jemena / WorkCover",
   "doc": "Jemena GAS-9899-GL-CN-001 (AS4645), s. 4.3, p. 10",
   "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf",
   "docs": [
    {
     "authority": "Jemena",
     "title": "GAS-9899-GL-CN-001 Guideline for Constructing Around AS4645 Assets",
     "ref": "Section 4.3, p.g. 10",
     "url": "https://www.jemena.com.au/siteassets/asset-folder/documents/gas/gas-9899-gl-cn-001-guideline-for-constructing-around-as4645-assets-rev-1__3.pdf"
    },
    {
     "authority": "SafeWork NSW (WorkCover)",
     "title": "Work Near Underground Assets Guide, 2007",
     "ref": "Section 5.2, p.g. 32",
     "url": "https://majorprojects.planningportal.nsw.gov.au/prweb/PRRestService/mp/01/getContent?AttachRef=SUB-6849%2120191210T012418.480%20GMT"
    }
   ],
   "rows": [
    {
     "process": "Powered Excavation (Low and Medium Pressure Mains)",
     "distance": "300mm",
     "notes": "WorkCover — Work Near Underground Assets, 2007",
     "section": ""
    },
    {
     "process": "Powered Excavation (High Pressure Mains)",
     "distance": "1000mm",
     "notes": "WorkCover — Work Near Underground Assets, 2007",
     "section": ""
    },
    {
     "process": "Mechanical Excavation (Without Jemena permit/standay approval)",
     "distance": "600mm",
     "notes": "",
     "section": ""
    },
    {
     "process": "Piling/Auguring (Without Jemena permit/standay approval)",
     "distance": "1000mm",
     "notes": "",
     "section": ""
    },
    {
     "process": "Powered Excavation (Require Asset Owner permit) ",
     "distance": "300-1000mm",
     "notes": "",
     "section": ""
    },
    {
     "process": "Piling Works (Require mandatory continuous vibration monitoring)",
     "distance": "Within 5m",
     "notes": "",
     "section": ""
    },
    {
     "process": "Excavating/Potholing near Secondary/Critical Mains (Require Jemena standby/representative)",
     "distance": "Within 3m",
     "notes": "",
     "section": ""
    },
    {
     "process": "Excavator Operation (Heavier than 20 tonnes; Require Jemena standby/representative)",
     "distance": "Within 3m",
     "notes": "",
     "section": ""
    },
    {
     "process": "Hand Excavation (Guage point loading)",
     "distance": "1m either side",
     "notes": "",
     "section": ""
    },
    {
     "process": "Blasting Exclusion Zone",
     "distance": "50m",
     "notes": "",
     "section": ""
    }
   ]
  },
  "water": {
   "authority": "Sydney Water / SafeWork",
   "doc": "Work Near Underground Assets Guide",
   "url": "https://majorprojects.planningportal.nsw.gov.au/prweb/PRRestService/mp/01/getContent?AttachRef=SUB-6849%2120191210T012418.480%20GMT",
   "docs": [
    {
     "authority": "SafeWork NSW (WorkCover)",
     "title": "Work Near Underground Assets Guide",
     "ref": "Section 5.2, p.g. 31",
     "url": "https://majorprojects.planningportal.nsw.gov.au/prweb/PRRestService/mp/01/getContent?AttachRef=SUB-6849%2120191210T012418.480%20GMT"
    },
    {
     "authority": "Sydney Water",
     "title": "Technical Guidelines: Building Over/Adjacent to Pipe Assets",
     "ref": "p.g. 26-50",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   ],
   "tables": [
    {
     "title": "Minimum powered excavation distance from asset",
     "columns": [
      "Asset",
      "Minimum powered excavation distance",
      "Typical depth"
     ],
     "rows": [
      [
       "Water Pipelines (Diameter Greater Than 200mm)",
       "Not within 300mm",
       "Min 450mm"
      ],
      [
       "Sewerage Pipelines (Diameter Greater Than 200mm)",
       "Not within 300mm",
       "Between 600mm and 10m"
      ],
      [
       "Low and Medium Pressure services",
       "Not within 300mm",
       "300mm – 4500 mm"
      ],
      [
       "Medium mains",
       "Not within 300mm",
       "450mm – 750 mm"
      ],
      [
       "High Pressure services, mains and pipelines",
       "Not within 1000mm",
       "750mm – 1200 mm"
      ]
     ],
     "source": {
      "authority": "SafeWork NSW (WorkCover)",
      "title": "Work Near Underground Assets Guide (Section 5.2, p.g. 31)",
      "url": "https://majorprojects.planningportal.nsw.gov.au/prweb/PRRestService/mp/01/getContent?AttachRef=SUB-6849%2120191210T012418.480%20GMT"
     }
    },
    {
     "title": "Building over or adjacent to Sydney Water stormwater assets",
     "columns": [
      "Requirement",
      "Clearance / requirement",
      "Notes",
      "Section / page"
     ],
     "rows": [
      [
       "Building over stormwater asset",
       "1.0 m horizontal and 0.6 m vertical",
       "Measured from the outside edge of the asset to the adjacent or overlying structure.",
       "Section 5.2, p.g. 7"
      ],
      [
       "Building adjacent to stormwater asset",
       "1.0 m horizontal",
       "Measured from the outside edge of the asset. Cannot build above asset.",
       "Section 5.3, p.g. 8"
      ],
      [
       "Foundation / pier near stormwater asset",
       "1.0 m below the zone of influence",
       "Foundations and piers must extend at least 1.0 m below the zone of influence. Piers must be bored, not driven.",
       "Section 5.3, p.g. 8"
      ],
      [
       "Zone of influence",
       "45 degrees",
       "Starts at the minimum horizontal clearance and extends upwards to ground surface.",
       "Section 5.1, p.g. 6"
      ]
     ],
     "source": {
      "authority": "Sydney Water",
      "title": "Guidelines for Building Over/Adjacent to Stormwater Assets",
      "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/guidelines-for-building-over-adjacent-to-sydney-water-stormwater-assets.pdf"
     }
    }
   ],
   "rows": [
    {
     "process": "Powered excavation near a water pipeline (>200mm dia)",
     "distance": "Not within 300mm",
     "notes": "Typical cover 450mm+",
     "section": "s. 5.2"
    },
    {
     "process": "Powered excavation near high-pressure water main",
     "distance": "Not within 1000mm",
     "notes": "",
     "section": "s. 5.2"
    }
   ]
  },
  "sewer": {
   "authority": "Sydney Water / SafeWork",
   "doc": "Work Near Underground Assets Guide",
   "url": "https://majorprojects.planningportal.nsw.gov.au/prweb/PRRestService/mp/01/getContent?AttachRef=SUB-6849%2120191210T012418.480%20GMT",
   "docs": [
    {
     "authority": "SafeWork NSW (WorkCover)",
     "title": "Work Near Underground Assets Guide",
     "ref": "Section 5.2, p.g. 31",
     "url": "https://majorprojects.planningportal.nsw.gov.au/prweb/PRRestService/mp/01/getContent?AttachRef=SUB-6849%2120191210T012418.480%20GMT"
    },
    {
     "authority": "Sydney Water",
     "title": "Technical Guidelines: Building Over/Adjacent to Pipe Assets",
     "ref": "p.g. 26-50",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/tech-guidelines-building-over-adjacent-pipe-assets.pdf"
    }
   ],
   "tables": [
    {
     "title": "Minimum powered excavation distance from asset",
     "columns": [
      "Asset",
      "Minimum powered excavation distance",
      "Typical depth"
     ],
     "rows": [
      [
       "Water Pipelines (Diameter Greater Than 200mm)",
       "Not within 300mm",
       "Min 450mm"
      ],
      [
       "Sewerage Pipelines (Diameter Greater Than 200mm)",
       "Not within 300mm",
       "Between 600mm and 10m"
      ],
      [
       "Low and Medium Pressure services",
       "Not within 300mm",
       "300mm – 4500 mm"
      ],
      [
       "Medium mains",
       "Not within 300mm",
       "450mm – 750 mm"
      ],
      [
       "High Pressure services, mains and pipelines",
       "Not within 1000mm",
       "750mm – 1200 mm"
      ]
     ],
     "source": {
      "authority": "SafeWork NSW (WorkCover)",
      "title": "Work Near Underground Assets Guide (Section 5.2, p.g. 31)",
      "url": "https://majorprojects.planningportal.nsw.gov.au/prweb/PRRestService/mp/01/getContent?AttachRef=SUB-6849%2120191210T012418.480%20GMT"
     }
    },
    {
     "title": "Building over or adjacent to Sydney Water stormwater assets",
     "columns": [
      "Requirement",
      "Clearance / requirement",
      "Notes",
      "Section / page"
     ],
     "rows": [
      [
       "Building over stormwater asset",
       "1.0 m horizontal and 0.6 m vertical",
       "Measured from the outside edge of the asset to the adjacent or overlying structure.",
       "Section 5.2, p.g. 7"
      ],
      [
       "Building adjacent to stormwater asset",
       "1.0 m horizontal",
       "Measured from the outside edge of the asset. Cannot build above asset.",
       "Section 5.3, p.g. 8"
      ],
      [
       "Foundation / pier near stormwater asset",
       "1.0 m below the zone of influence",
       "Foundations and piers must extend at least 1.0 m below the zone of influence. Piers must be bored, not driven.",
       "Section 5.3, p.g. 8"
      ],
      [
       "Zone of influence",
       "45 degrees",
       "Starts at the minimum horizontal clearance and extends upwards to ground surface.",
       "Section 5.1, p.g. 6"
      ]
     ],
     "source": {
      "authority": "Sydney Water",
      "title": "Guidelines for Building Over/Adjacent to Stormwater Assets",
      "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/guidelines-for-building-over-adjacent-to-sydney-water-stormwater-assets.pdf"
     }
    }
   ],
   "rows": [
    {
     "process": "Powered excavation near a sewerage pipeline (>200mm dia)",
     "distance": "Not within 300mm",
     "notes": "Typical cover 600mm–10m",
     "section": "s. 5.2"
    }
   ]
  },
  "stormwater": {
   "authority": "Sydney Water",
   "doc": "Building Over/Adjacent to Stormwater Assets",
   "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/guidelines-for-building-over-adjacent-to-sydney-water-stormwater-assets.pdf",
   "docs": [
    {
     "authority": "Sydney Water",
     "title": "Guidelines for Building Over/Adjacent to Sydney Water Stormwater Assets",
     "ref": "Sections 5.1-5.3, p.g. 6-8",
     "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/guidelines-for-building-over-adjacent-to-sydney-water-stormwater-assets.pdf"
    }
   ],
   "tables": [
    {
     "title": "Minimum powered excavation distance from asset",
     "columns": [
      "Asset",
      "Minimum powered excavation distance",
      "Typical depth"
     ],
     "rows": [
      [
       "Water Pipelines (Diameter Greater Than 200mm)",
       "Not within 300mm",
       "Min 450mm"
      ],
      [
       "Sewerage Pipelines (Diameter Greater Than 200mm)",
       "Not within 300mm",
       "Between 600mm and 10m"
      ],
      [
       "Low and Medium Pressure services",
       "Not within 300mm",
       "300mm – 4500 mm"
      ],
      [
       "Medium mains",
       "Not within 300mm",
       "450mm – 750 mm"
      ],
      [
       "High Pressure services, mains and pipelines",
       "Not within 1000mm",
       "750mm – 1200 mm"
      ]
     ],
     "source": {
      "authority": "SafeWork NSW (WorkCover)",
      "title": "Work Near Underground Assets Guide (Section 5.2, p.g. 31)",
      "url": "https://majorprojects.planningportal.nsw.gov.au/prweb/PRRestService/mp/01/getContent?AttachRef=SUB-6849%2120191210T012418.480%20GMT"
     }
    },
    {
     "title": "Building over or adjacent to Sydney Water stormwater assets",
     "columns": [
      "Requirement",
      "Clearance / requirement",
      "Notes",
      "Section / page"
     ],
     "rows": [
      [
       "Building over stormwater asset",
       "1.0 m horizontal and 0.6 m vertical",
       "Measured from the outside edge of the asset to the adjacent or overlying structure.",
       "Section 5.2, p.g. 7"
      ],
      [
       "Building adjacent to stormwater asset",
       "1.0 m horizontal",
       "Measured from the outside edge of the asset. Cannot build above asset.",
       "Section 5.3, p.g. 8"
      ],
      [
       "Foundation / pier near stormwater asset",
       "1.0 m below the zone of influence",
       "Foundations and piers must extend at least 1.0 m below the zone of influence. Piers must be bored, not driven.",
       "Section 5.3, p.g. 8"
      ],
      [
       "Zone of influence",
       "45 degrees",
       "Starts at the minimum horizontal clearance and extends upwards to ground surface.",
       "Section 5.1, p.g. 6"
      ]
     ],
     "source": {
      "authority": "Sydney Water",
      "title": "Guidelines for Building Over/Adjacent to Stormwater Assets",
      "url": "https://www.sydneywater.com.au/content/dam/sydneywater/documents/guidelines-for-building-over-adjacent-to-sydney-water-stormwater-assets.pdf"
     }
    }
   ],
   "rows": [
    {
     "process": "Building over a stormwater asset",
     "distance": "1.0m horizontal, 0.6m vertical clearance",
     "notes": "Cannot build above when adjacent",
     "section": "s. 5.1–5.3"
    },
    {
     "process": "Foundations / piers near a stormwater asset",
     "distance": "Extend ≥1.0m below the 45° zone of influence; bored not driven",
     "notes": "",
     "section": "s. 5.3"
    }
   ]
  }
 },
 "depths": {
  "elec_lv": {
   "nominalMm": 975,
   "rangeText": "750 - 1200",
   "source": {
    "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
    "title": "Nominal Depth of Cover of Utility Services in Road Reserves",
    "ref": "Section 4, p.g. 18-19",
    "standard": "(Ref. Sec. 5.1 & 5.2, Guide to Codes & Practices, Streets Opening Conference, 2009)",
    "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
   }
  },
  "elec_hv": {
   "nominalMm": 975,
   "rangeText": "750 - 1200",
   "source": {
    "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
    "title": "Nominal Depth of Cover of Utility Services in Road Reserves",
    "ref": "Section 4, p.g. 18-19",
    "standard": "(Ref. Sec. 5.1 & 5.2, Guide to Codes & Practices, Streets Opening Conference, 2009)",
    "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
   }
  },
  "elec_ehv": {
   "nominalMm": 975,
   "rangeText": "750 - 1200",
   "source": {
    "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
    "title": "Nominal Depth of Cover of Utility Services in Road Reserves",
    "ref": "Section 4, p.g. 18-19",
    "standard": "(Ref. Sec. 5.1 & 5.2, Guide to Codes & Practices, Streets Opening Conference, 2009)",
    "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
   }
  },
  "gas_le75": {
   "nominalMm": 675,
   "rangeText": "600 - 750",
   "source": {
    "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
    "title": "Nominal Depth of Cover of Utility Services in Road Reserves",
    "ref": "Section 4, p.g. 18-19",
    "standard": "(Ref. Sec. 5.1 & 5.2, Guide to Codes & Practices, Streets Opening Conference, 2009)",
    "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
   }
  },
  "gas_75_200": {
   "nominalMm": 1050,
   "rangeText": "900 - 1200",
   "source": {
    "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
    "title": "Nominal Depth of Cover of Utility Services in Road Reserves",
    "ref": "Section 4, p.g. 18-19",
    "standard": "(Ref. Sec. 5.1 & 5.2, Guide to Codes & Practices, Streets Opening Conference, 2009)",
    "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
   }
  },
  "gas_gt200": {
   "nominalMm": 1050,
   "rangeText": "900 - 1200",
   "source": {
    "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
    "title": "Nominal Depth of Cover of Utility Services in Road Reserves",
    "ref": "Section 4, p.g. 18-19",
    "standard": "(Ref. Sec. 5.1 & 5.2, Guide to Codes & Practices, Streets Opening Conference, 2009)",
    "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
   }
  },
  "telecom": {
   "nominalMm": 900,
   "rangeText": "600 - 1200",
   "source": {
    "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
    "title": "Nominal Depth of Cover of Utility Services in Road Reserves",
    "ref": "Section 4, p.g. 18-19",
    "standard": "(Ref. Sec. 5.1 & 5.2, Guide to Codes & Practices, Streets Opening Conference, 2009)",
    "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
   }
  },
  "water": {
   "nominalMm": 650,
   "rangeText": "500 - 800",
   "source": {
    "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
    "title": "Nominal Depth of Cover of Utility Services in Road Reserves",
    "ref": "Section 4, p.g. 18-19",
    "standard": "(Ref. Sec. 5.1 & 5.2, Guide to Codes & Practices, Streets Opening Conference, 2009)",
    "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
   }
  },
  "sewer": {
   "nominalMm": 650,
   "rangeText": "500 - 800",
   "source": {
    "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
    "title": "Nominal Depth of Cover of Utility Services in Road Reserves",
    "ref": "Section 4, p.g. 18-19",
    "standard": "(Ref. Sec. 5.1 & 5.2, Guide to Codes & Practices, Streets Opening Conference, 2009)",
    "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
   }
  },
  "stormwater": {
   "nominalMm": 650,
   "rangeText": "500 - 800",
   "source": {
    "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
    "title": "Nominal Depth of Cover of Utility Services in Road Reserves",
    "ref": "Section 4, p.g. 18-19",
    "standard": "(Ref. Sec. 5.1 & 5.2, Guide to Codes & Practices, Streets Opening Conference, 2009)",
    "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
   }
  },
  "sewer_np": {
   "nominalMm": 650,
   "rangeText": "500 - 800",
   "source": {
    "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
    "title": "Nominal Depth of Cover of Utility Services in Road Reserves",
    "ref": "Section 4, p.g. 18-19",
    "standard": "(Ref. Sec. 5.1 & 5.2, Guide to Codes & Practices, Streets Opening Conference, 2009)",
    "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
   }
  },
  "sewer_pv": {
   "nominalMm": 650,
   "rangeText": "500 - 800",
   "source": {
    "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
    "title": "Nominal Depth of Cover of Utility Services in Road Reserves",
    "ref": "Section 4, p.g. 18-19",
    "standard": "(Ref. Sec. 5.1 & 5.2, Guide to Codes & Practices, Streets Opening Conference, 2009)",
    "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
   }
  },
  "water_le200": {
   "nominalMm": 650,
   "rangeText": "500 - 800",
   "source": {
    "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
    "title": "Nominal Depth of Cover of Utility Services in Road Reserves",
    "ref": "Section 4, p.g. 18-19",
    "standard": "(Ref. Sec. 5.1 & 5.2, Guide to Codes & Practices, Streets Opening Conference, 2009)",
    "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
   }
  },
  "water_200_300": {
   "nominalMm": 650,
   "rangeText": "500 - 800",
   "source": {
    "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
    "title": "Nominal Depth of Cover of Utility Services in Road Reserves",
    "ref": "Section 4, p.g. 18-19",
    "standard": "(Ref. Sec. 5.1 & 5.2, Guide to Codes & Practices, Streets Opening Conference, 2009)",
    "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
   }
  },
  "water_gt300": {
   "nominalMm": 650,
   "rangeText": "500 - 800",
   "source": {
    "doc": "SOCC Guide to Codes & Practices 2018 Rev 5.5",
    "title": "Nominal Depth of Cover of Utility Services in Road Reserves",
    "ref": "Section 4, p.g. 18-19",
    "standard": "(Ref. Sec. 5.1 & 5.2, Guide to Codes & Practices, Streets Opening Conference, 2009)",
    "url": "https://streetsopening.com.au/wp-content/uploads/2024/05/210222-SOCC-Guide-2018-Rev-5.5-Vert-Sep.pdf"
   }
  }
 }
};
