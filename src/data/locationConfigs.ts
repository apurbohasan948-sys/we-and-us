import { LocationConfig } from '../types';

export const LOCATION_CONFIGS: LocationConfig[] = [
  {
    id: 'river_bazaar_village',
    name: 'Padma River & Fishing Bazaar',
    subtitle: 'River Port, Docks, Mosque & Tea Tong Stalls',
    iconName: 'Anchor',
    position: [-85, 0, 70],
    color: '#0284c7',
    villageZone: 'South-West River Region',
    description: 'Bustling riverbank with wooden fishing boats (nao), fish markets, riverside mosque minaret, tea stalls, and brick-paved piers.',
  },
  {
    id: 'shonali_paddy_village',
    name: 'Shonali Paddy & Mustard Plains',
    subtitle: 'Vast Crops, Tube Wells, School & Courtyards',
    iconName: 'Sprout',
    position: [-15, 0, -85],
    color: '#eab308',
    villageZone: 'Central Agricultural Heartland',
    description: 'Sprawling golden rice paddies and yellow mustard fields, tube wells, earthen mud huts (matir ghor), primary school, and haystacks.',
  },
  {
    id: 'srimangal_tea_village',
    name: 'Srimangal Hill & Bamboo Thickets',
    subtitle: 'Tea Slopes, Ancient Banyan & Water Lily Pond',
    iconName: 'Trees',
    position: [90, 0, 45],
    color: '#16a34a',
    villageZone: 'North-East Hill & Rainforest Zone',
    description: 'Rolling tea garden hills, bamboo footbridge (sanko), lotus pond (shapla dighi), and a centuries-old Bot Gach Banyan canopy.',
  },
];
