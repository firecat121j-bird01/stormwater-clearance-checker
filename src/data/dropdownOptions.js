// Single source of truth for form dropdowns.
// Values are stable IDs used for rule matching; labels are what the user sees.

export const PROPOSED_ASSETS = [
  { value: 'stormwater_pipe', label: 'Stormwater pipe' },
  { value: 'stormwater_pit', label: 'Stormwater pit' },
  { value: 'drainage_trench', label: 'Drainage trench' },
  { value: 'kerb_inlet_pit', label: 'Kerb inlet pit' },
  { value: 'culvert', label: 'Culvert' },
  { value: 'mechanical_excavation', label: 'Mechanical excavation' },
  { value: 'heavy_plant_movement', label: 'Heavy plant movement' },
];

export const EXISTING_ASSETS = [
  { value: 'lv_cable_protected', label: 'Protected LV electricity cable' },
  { value: 'hv_cable_protected', label: 'Protected HV electricity cable' },
  { value: 'ehv_cable', label: 'Extra high voltage electricity cable' },
  { value: 'ausgrid_distribution', label: 'Ausgrid distribution cable' },
  { value: 'gas_main', label: 'Gas main' },
  { value: 'water_main', label: 'Water main' },
  { value: 'sewer', label: 'Sewer' },
  { value: 'telecommunications', label: 'Telecommunications' },
  { value: 'existing_stormwater_pipe', label: 'Existing stormwater pipe' },
  { value: 'existing_stormwater_pit', label: 'Existing stormwater pit' },
];

export const AUTHORITIES = [
  { value: 'ausgrid', label: 'Ausgrid' },
  { value: 'sydney_water', label: 'Sydney Water' },
  { value: 'jemena', label: 'Jemena' },
  { value: 'telecoms', label: 'Telecoms (owner not recorded)' },
  { value: 'telstra', label: 'Telstra' },
  { value: 'nbn', label: 'nbn' },
  { value: 'pipe', label: 'PIPE Networks' },
  { value: 'transgrid', label: 'Transgrid' },
  { value: 'endeavour', label: 'Endeavour Energy' },
  { value: 'jemena_hp', label: 'Jemena high-pressure' },
  { value: 'council', label: 'Council' },
  { value: 'other', label: 'Other' },
];

export const RELATIONSHIPS = [
  { value: 'beside', label: 'Beside' },
  { value: 'above', label: 'Above' },
  { value: 'below', label: 'Below' },
  { value: 'crossing', label: 'Crossing' },
  { value: 'parallel', label: 'Parallel' },
  { value: 'unknown', label: 'Unknown' },
];

export const WORK_METHODS = [
  { value: 'mechanical_excavation', label: 'Mechanical excavation' },
  { value: 'hand_excavation', label: 'Hand excavation' },
  { value: 'vacuum_excavation', label: 'Vacuum excavation' },
  { value: 'heavy_plant', label: 'Heavy plant' },
  { value: 'installation_only', label: 'Installation only' },
];

export const labelFor = (options, value) =>
  options.find((o) => o.value === value)?.label ?? value;
