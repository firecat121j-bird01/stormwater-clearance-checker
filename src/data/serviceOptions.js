import { CLEARANCE_DATA } from './clearanceData.js';

// Display labels are independent of the original Excel text used for matching.
export const assetLabels = {
  ...CLEARANCE_DATA.labels,
  gas_le75: 'Gas mains up to 75 mm diameter',
  gas_75_200: 'Gas mains 75–200 mm diameter',
  gas_gt200: 'Gas mains greater than 200 mm diameter',
  elec_lv: 'Protected low voltage electricity cables',
  elec_hv: 'Protected high voltage electricity cables',
  elec_ehv: 'Extra high voltage electricity cables',
  sewer_pv: 'Sewer main — pressure/vacuum ≤DN200',
  new_tree: 'New Tree',
  new_structure: 'Structure / Foundation',
  new_light_pole: 'Light Pole Foundation',
};

function group(type, label, owners, keys) {
  return { type, label, owners, subtypes: keys.map(key => ({ key, label: assetLabels[key] })) };
}

export const serviceGroups = [
  group('gas', 'Gas', ['jemena'], ['gas_le75', 'gas_75_200', 'gas_gt200']),
  group('electrical', 'Electricity', ['ausgrid', 'endeavour'], ['elec_lv', 'elec_hv', 'elec_ehv']),
  group('telecommunications', 'Telecommunications', ['telstra', 'optus', 'tpg', 'uecomm', 'primus'], ['telecom']),
  group('water', 'Water', ['sydney_water'], ['water_le200', 'water_200_300', 'water_gt300']),
  group('sewer', 'Sewer', ['sydney_water'], ['sewer_np', 'sewer_pv']),
];

export const featureKeys = new Map([
  ['New tree', 'new_tree'],
  ['Structure / Foundation', 'new_structure'],
  ['Light pole foundation', 'new_light_pole'],
]);
export const proposalGroups = [
  ...serviceGroups,
  ...Array.from(featureKeys.values(), key => group(key, assetLabels[key], [], [key])),
];
export const isNewFeature = key => proposalGroups.some(g => g.type === key && !g.owners.length);
