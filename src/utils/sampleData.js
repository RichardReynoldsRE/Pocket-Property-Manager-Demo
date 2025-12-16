/**
 * Comprehensive sample data for demonstration
 * Covers January 2020 through December 2025 with realistic scenarios
 * Includes: property purchase, property sale, tenant turnover, repairs, and more
 */

// Helper to generate unique IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

// ============================================
// INSPECTION GENERATOR HELPERS
// ============================================

const INSPECTOR_NAME = 'John Smith';

/**
 * Generate a property inspection (seasonal, 35 items across 5 sections)
 */
function generatePropertyInspection(season, year, inspectionDate, findings = {}) {
  const sections = {
    'roof-exterior': {
      id: 'roof-exterior',
      name: 'Roof & Exterior',
      items: {
        'roof': { status: findings.roof || 'ok', actionNeeded: '', photos: [] },
        'gutters': { status: findings.gutters || 'ok', actionNeeded: findings.guttersNote || '', photos: [] },
        'chimney': { status: findings.chimney || 'ok', actionNeeded: '', photos: [] },
        'siding': { status: findings.siding || 'ok', actionNeeded: findings.sidingNote || '', photos: [] },
        'foundation': { status: findings.foundation || 'ok', actionNeeded: '', photos: [] },
        'grading': { status: findings.grading || 'ok', actionNeeded: '', photos: [] }
      }
    },
    'doors-windows': {
      id: 'doors-windows',
      name: 'Doors & Windows',
      items: {
        'entry-doors': { status: findings.entryDoors || 'ok', actionNeeded: '', photos: [] },
        'common-doors': { status: findings.commonDoors || 'ok', actionNeeded: '', photos: [] },
        'storm-doors': { status: findings.stormDoors || 'ok', actionNeeded: '', photos: [] },
        'windows-exterior': { status: findings.windowsExterior || 'ok', actionNeeded: '', photos: [] },
        'weather-stripping': { status: findings.weatherStripping || 'ok', actionNeeded: findings.weatherStrippingNote || '', photos: [] }
      }
    },
    'grounds-parking': {
      id: 'grounds-parking',
      name: 'Grounds & Parking',
      items: {
        'driveway': { status: findings.driveway || 'ok', actionNeeded: findings.drivewayNote || '', photos: [] },
        'walkways': { status: findings.walkways || 'ok', actionNeeded: '', photos: [] },
        'steps-handrails': { status: findings.stepsHandrails || 'ok', actionNeeded: '', photos: [] },
        'fencing': { status: findings.fencing || 'ok', actionNeeded: '', photos: [] },
        'landscaping': { status: findings.landscaping || 'ok', actionNeeded: findings.landscapingNote || '', photos: [] },
        'lawn-snow': { status: findings.lawnSnow || 'ok', actionNeeded: '', photos: [] },
        'exterior-lighting': { status: findings.exteriorLighting || 'ok', actionNeeded: '', photos: [] },
        'mailboxes': { status: findings.mailboxes || 'ok', actionNeeded: '', photos: [] },
        'signage': { status: findings.signage || 'ok', actionNeeded: '', photos: [] },
        'trash-area': { status: findings.trashArea || 'ok', actionNeeded: '', photos: [] }
      }
    },
    'common-areas': {
      id: 'common-areas',
      name: 'Common Areas',
      items: {
        'hallways': { status: findings.hallways || 'ok', actionNeeded: '', photos: [] },
        'common-lighting': { status: findings.commonLighting || 'ok', actionNeeded: '', photos: [] },
        'entry-foyer': { status: findings.entryFoyer || 'ok', actionNeeded: '', photos: [] },
        'laundry-room': { status: findings.laundryRoom || 'ok', actionNeeded: '', photos: [] },
        'storage-areas': { status: findings.storageAreas || 'ok', actionNeeded: '', photos: [] },
        'basement': { status: findings.basement || 'ok', actionNeeded: '', photos: [] },
        'fire-extinguishers': { status: findings.fireExtinguishers || 'ok', actionNeeded: findings.fireExtinguishersNote || '', photos: [] },
        'exit-signs': { status: findings.exitSigns || 'ok', actionNeeded: '', photos: [] },
        'smoke-co-common': { status: findings.smokeCoCommon || 'ok', actionNeeded: '', photos: [] }
      }
    },
    'building-systems': {
      id: 'building-systems',
      name: 'Building Systems',
      items: {
        'hvac-filter': { status: findings.hvacFilter || 'ok', actionNeeded: '', photos: [] },
        'water-heater-main': { status: findings.waterHeaterMain || 'ok', actionNeeded: '', photos: [] },
        'sump-pump': { status: findings.sumpPump || 'ok', actionNeeded: '', photos: [] },
        'hose-bibs': { status: findings.hoseBibs || 'ok', actionNeeded: '', photos: [] },
        'boiler-furnace': { status: findings.boilerFurnace || 'ok', actionNeeded: findings.boilerFurnaceNote || '', photos: [] }
      }
    }
  };

  return {
    id: `prop-insp-${season}-${year}-${generateId()}`,
    type: 'seasonal-property',
    season,
    inspectionDate,
    inspectorName: INSPECTOR_NAME,
    sections,
    maintenanceNotes: findings.maintenanceNotes || '',
    signatures: {
      inspector: { signed: true, signatureImage: null, date: inspectionDate }
    },
    createdAt: `${inspectionDate}T10:00:00.000Z`,
    editHistory: []
  };
}

/**
 * Generate a unit inspection (annual, 26 items across 5 sections)
 */
function generateUnitInspection(tenantName, inspectionDate, findings = {}) {
  const sections = {
    'safety': {
      id: 'safety',
      name: 'Safety',
      items: {
        'smoke-detector': { status: findings.smokeDetector || 'ok', notes: findings.smokeDetectorNote || '', photos: [] },
        'co-detector': { status: findings.coDetector || 'ok', notes: '', photos: [] },
        'fire-extinguisher': { status: findings.fireExtinguisher || 'ok', notes: '', photos: [] }
      }
    },
    'plumbing': {
      id: 'plumbing',
      name: 'Plumbing',
      items: {
        'kitchen-sink-leaks': { status: findings.kitchenSinkLeaks || 'ok', notes: '', photos: [] },
        'bathroom-sink-leaks': { status: findings.bathroomSinkLeaks || 'ok', notes: '', photos: [] },
        'toilet': { status: findings.toilet || 'ok', notes: '', photos: [] },
        'faucets': { status: findings.faucets || 'ok', notes: '', photos: [] },
        'caulking': { status: findings.caulking || 'ok', notes: findings.caulkingNote || '', photos: [] },
        'water-heater-unit': { status: findings.waterHeaterUnit || 'ok', notes: '', photos: [] }
      }
    },
    'hvac': {
      id: 'hvac',
      name: 'HVAC',
      items: {
        'hvac-filter-unit': { status: findings.hvacFilterUnit || 'ok', notes: findings.hvacFilterNote || '', photos: [] },
        'vents': { status: findings.vents || 'ok', notes: '', photos: [] },
        'thermostat': { status: findings.thermostat || 'ok', notes: '', photos: [] }
      }
    },
    'appliances': {
      id: 'appliances',
      name: 'Appliances',
      items: {
        'refrigerator': { status: findings.refrigerator || 'ok', notes: '', photos: [] },
        'stove': { status: findings.stove || 'ok', notes: '', photos: [] },
        'exhaust-fan': { status: findings.exhaustFan || 'ok', notes: '', photos: [] },
        'dishwasher': { status: findings.dishwasher || 'ok', notes: '', photos: [] },
        'garbage-disposal': { status: findings.garbageDisposal || 'ok', notes: '', photos: [] },
        'washer-dryer': { status: findings.washerDryer || 'ok', notes: '', photos: [] },
        'dryer-vent': { status: findings.dryerVent || 'ok', notes: findings.dryerVentNote || '', photos: [] }
      }
    },
    'general-condition': {
      id: 'general-condition',
      name: 'General Condition',
      items: {
        'windows': { status: findings.windows || 'ok', notes: '', photos: [] },
        'doors': { status: findings.doors || 'ok', notes: '', photos: [] },
        'outlets': { status: findings.outlets || 'ok', notes: '', photos: [] },
        'pests': { status: findings.pests || 'ok', notes: findings.pestsNote || '', photos: [] },
        'mold': { status: findings.mold || 'ok', notes: '', photos: [] },
        'ceiling-walls': { status: findings.ceilingWalls || 'ok', notes: '', photos: [] },
        'floors': { status: findings.floors || 'ok', notes: '', photos: [] }
      }
    }
  };

  return {
    id: `unit-insp-${generateId()}`,
    type: 'annual-unit',
    inspectionDate,
    inspectorName: INSPECTOR_NAME,
    tenantName,
    tenantPresent: true,
    sections,
    maintenanceNotes: findings.maintenanceNotes || '',
    signatures: {
      inspector: { signed: true, signatureImage: null, date: inspectionDate },
      tenant: { signed: true, signatureImage: null, date: inspectionDate }
    },
    createdAt: `${inspectionDate}T14:00:00.000Z`,
    editHistory: []
  };
}

/**
 * Generate a move-in/move-out checklist inspection
 */
function generateMoveInOutInspection(type, beds, baths, inspectionDate, tenantName, overallCondition = 'G', itemOverrides = {}) {
  // Map condition letter to value
  const conditionMap = { E: 'E', G: 'G', F: 'F', P: 'P', NA: 'NA' };
  const baseCondition = conditionMap[overallCondition] || 'G';

  // Generate dynamic sections based on beds/baths
  const sections = {};

  // Kitchen section
  sections['kitchen'] = {
    id: 'kitchen',
    name: 'Kitchen',
    type: 'kitchen',
    items: {}
  };
  const kitchenItems = ['kitchen-floors', 'kitchen-walls-ceiling', 'kitchen-light-fixtures', 'kitchen-outlets',
    'kitchen-windows', 'kitchen-window-coverings', 'kitchen-countertops', 'kitchen-cabinets',
    'kitchen-sink', 'kitchen-disposal', 'kitchen-dishwasher', 'kitchen-refrigerator',
    'kitchen-freezer', 'kitchen-stove', 'kitchen-range-hood', 'kitchen-microwave'];
  kitchenItems.forEach(id => {
    sections['kitchen'].items[id] = {
      condition: itemOverrides[id]?.condition || baseCondition,
      notes: itemOverrides[id]?.notes || '',
      photos: []
    };
  });

  // Living/Dining section
  sections['living-dining'] = {
    id: 'living-dining',
    name: 'Living Room / Dining Area',
    type: 'living',
    items: {}
  };
  const livingItems = ['living-floors', 'living-walls-ceiling', 'living-light-fixtures', 'living-outlets',
    'living-windows', 'living-window-coverings', 'living-doors', 'living-closet', 'living-fireplace'];
  livingItems.forEach(id => {
    sections['living-dining'].items[id] = {
      condition: id === 'living-fireplace' ? 'NA' : (itemOverrides[id]?.condition || baseCondition),
      notes: itemOverrides[id]?.notes || '',
      photos: []
    };
  });

  // Bedrooms (dynamic based on count)
  for (let i = 1; i <= beds; i++) {
    const sectionId = `bedroom-${i}`;
    sections[sectionId] = {
      id: sectionId,
      name: `Bedroom ${i}`,
      type: 'bedroom',
      items: {}
    };
    const bedroomItems = ['floors', 'walls-ceiling', 'light-fixtures', 'outlets', 'windows', 'window-coverings', 'doors', 'closet'];
    bedroomItems.forEach(item => {
      const itemId = `bedroom-${item}-${i}`;
      sections[sectionId].items[itemId] = {
        condition: itemOverrides[itemId]?.condition || baseCondition,
        notes: itemOverrides[itemId]?.notes || '',
        photos: []
      };
    });
  }

  // Bathrooms (dynamic based on count)
  const fullBaths = Math.floor(baths);
  const hasHalfBath = baths % 1 !== 0;
  for (let i = 1; i <= fullBaths + (hasHalfBath ? 1 : 0); i++) {
    const sectionId = `bathroom-${i}`;
    sections[sectionId] = {
      id: sectionId,
      name: i <= fullBaths ? `Bathroom ${i}` : 'Half Bath',
      type: 'bathroom',
      items: {}
    };
    const bathroomItems = ['floors', 'walls-ceiling', 'light-fixtures', 'outlets', 'exhaust-fan', 'mirror',
      'sink', 'countertop', 'toilet', 'tub-shower', 'shower-door', 'towel-bars', 'tp-holder'];
    bathroomItems.forEach(item => {
      const itemId = `bathroom-${item}-${i}`;
      // Half baths don't have tub-shower or shower-door
      if (hasHalfBath && i > fullBaths && (item === 'tub-shower' || item === 'shower-door')) {
        sections[sectionId].items[itemId] = { condition: 'NA', notes: '', photos: [] };
      } else {
        sections[sectionId].items[itemId] = {
          condition: itemOverrides[itemId]?.condition || baseCondition,
          notes: itemOverrides[itemId]?.notes || '',
          photos: []
        };
      }
    });
  }

  // Exterior section
  sections['exterior'] = {
    id: 'exterior',
    name: 'Exterior / Garage',
    type: 'exterior',
    items: {}
  };
  const exteriorItems = ['exterior-entry-door', 'exterior-doorbell', 'exterior-porch-deck', 'exterior-patio-balcony',
    'exterior-yard', 'exterior-garage-door', 'exterior-garage-floor', 'exterior-driveway', 'exterior-mailbox', 'exterior-lighting'];
  exteriorItems.forEach(id => {
    // Many exterior items may be NA for apartments
    const isAptNA = ['exterior-yard', 'exterior-garage-door', 'exterior-garage-floor', 'exterior-driveway'].includes(id);
    sections['exterior'].items[id] = {
      condition: itemOverrides[id]?.condition || (isAptNA ? 'NA' : baseCondition),
      notes: itemOverrides[id]?.notes || '',
      photos: []
    };
  });

  // General/Safety section
  sections['general-safety'] = {
    id: 'general-safety',
    name: 'General / Safety',
    type: 'general',
    items: {}
  };
  const generalItems = ['general-smoke-detectors', 'general-co-detectors', 'general-thermostat', 'general-hvac-filter',
    'general-water-heater', 'general-washer', 'general-washer-hookups', 'general-keys', 'general-garage-remotes', 'general-other'];
  generalItems.forEach(id => {
    const isNA = ['general-water-heater', 'general-washer', 'general-garage-remotes'].includes(id);
    sections['general-safety'].items[id] = {
      condition: itemOverrides[id]?.condition || (isNA ? 'NA' : baseCondition),
      notes: itemOverrides[id]?.notes || '',
      photos: []
    };
  });

  return {
    id: `insp-${type}-${generateId()}`,
    type,
    inspectionDate,
    conductedBy: INSPECTOR_NAME,
    tenantPresent: true,
    sections,
    meterReadings: {
      electric: type === 'move-in' ? `${Math.floor(Math.random() * 50000) + 10000}` : `${Math.floor(Math.random() * 60000) + 15000}`,
      gas: `${Math.floor(Math.random() * 5000) + 1000}`,
      water: `${Math.floor(Math.random() * 100000) + 50000}`
    },
    signatures: {
      tenant: { signed: true, signatureImage: null, date: inspectionDate, name: tenantName },
      landlord: { signed: true, signatureImage: null, date: inspectionDate, name: INSPECTOR_NAME }
    },
    generalNotes: '',
    createdAt: `${inspectionDate}T09:00:00.000Z`,
    moveInInspectionId: null,
    comparisonSummary: null
  };
}

// ============================================
// PROPERTIES - Active Properties
// ============================================
export const SAMPLE_PROPERTIES = [
  {
    id: 'PIER-126-L',
    address: '126-130 Pierce St',
    city: 'Lewiston',
    state: 'ME',
    zip: '04240',
    type: 'Multi-Family',
    status: 'Active',
    photos: [],
    featuredPhotoIndex: 0,
    purchasePrice: 425000,
    purchaseDate: '2020-03-15',
    buildings: ['Main Building'],
    expenses: {
      taxes: 458,
      insurance: 175,
      water: 125,
      sewer: 0,
      gas: 0,
      electric: 0,
      trash: 50,
      maintenance: 200,
      management: 0,
      vacancy: 150,
      other: 0
    },
    loan: {
      balance: 298000,
      rate: 4.5,
      payment: 1723
    },
    capitalImprovements: [
      {
        id: 'ci-1',
        date: '2021-06-15',
        description: 'New roof - Main building',
        cost: 18500,
        category: 'Roof'
      },
      {
        id: 'ci-2',
        date: '2023-03-20',
        description: 'Updated electrical panels all units',
        cost: 8200,
        category: 'Electrical'
      }
    ],
    inspections: [
      generatePropertyInspection('spring', 2024, '2024-04-15', { maintenanceNotes: 'Schedule parking lot crack repairs for summer' }),
      generatePropertyInspection('summer', 2024, '2024-07-20', {}),
      generatePropertyInspection('fall', 2024, '2024-10-12', {
        gutters: 'action-needed',
        guttersNote: 'Need cleaning before winter - leaves accumulating',
        maintenanceNotes: 'Schedule gutter cleaning service'
      })
      // Winter 2024 intentionally missing - creates dashboard action item
    ],
    units: [
      {
        id: 'PIER-126-L-A1',
        building: 'Main Building',
        unit: 'Apt 1',
        rent: 1050,
        beds: 2,
        baths: 1,
        sqft: 850,
        photos: [],
        featuredPhotoIndex: 0,
        floorplan: null,
        features: ['Hardwood Floors', 'Updated Kitchen', 'Off-street Parking'],
        inspections: [
          generateUnitInspection('Sarah Mitchell', '2025-01-15', { maintenanceNotes: 'Exemplary unit - tenant keeps it immaculate' })
        ]
      },
      {
        id: 'PIER-126-L-A2',
        building: 'Main Building',
        unit: 'Apt 2',
        rent: 995,
        beds: 2,
        baths: 1,
        sqft: 800,
        photos: [],
        featuredPhotoIndex: 0,
        floorplan: null,
        features: ['Hardwood Floors', 'Laundry Hookups'],
        inspections: [
          generateUnitInspection('Michael Thompson', '2025-02-10', {
            hvacFilterUnit: 'needs-attention',
            hvacFilterNote: 'Replaced during inspection',
            maintenanceNotes: 'Replaced HVAC filter - recommend quarterly reminders'
          })
        ]
      },
      {
        id: 'PIER-126-L-A3',
        building: 'Main Building',
        unit: 'Apt 3',
        rent: 1150,
        beds: 3,
        baths: 1,
        sqft: 1000,
        photos: [],
        featuredPhotoIndex: 0,
        floorplan: null,
        features: ['Large Living Room', 'Backyard Access', 'Pet Friendly'],
        inspections: [
          generateUnitInspection('Jennifer Davis', '2024-03-20', {
            caulking: 'needs-attention',
            caulkingNote: 'Minor re-caulk needed around tub',
            maintenanceNotes: 'Schedule bathroom caulking touch-up'
          })
        ]
      }
    ]
  },
  {
    id: 'MAIN-245-A',
    address: '245 Main St',
    city: 'Auburn',
    state: 'ME',
    zip: '04210',
    type: 'Multi-Family',
    status: 'Active',
    photos: [],
    featuredPhotoIndex: 0,
    purchasePrice: 285000,
    purchaseDate: '2021-06-20',
    buildings: ['Main Building'],
    expenses: {
      taxes: 325,
      insurance: 125,
      water: 100,
      sewer: 0,
      gas: 0,
      electric: 0,
      trash: 40,
      maintenance: 150,
      management: 0,
      vacancy: 100,
      other: 0
    },
    loan: {
      balance: 198000,
      rate: 3.75,
      payment: 1056
    },
    capitalImprovements: [
      {
        id: 'ci-3',
        date: '2022-09-10',
        description: 'New furnace Unit 1',
        cost: 4500,
        category: 'HVAC'
      }
    ],
    inspections: [
      generatePropertyInspection('summer', 2024, '2024-07-08', {}),
      generatePropertyInspection('fall', 2024, '2024-10-20', {
        siding: 'action-needed',
        sidingNote: 'Paint peeling on south side - exterior painting needed',
        maintenanceNotes: 'Schedule exterior painting for spring 2025'
      })
      // Winter 2024 intentionally missing
    ],
    units: [
      {
        id: 'MAIN-245-A-1',
        building: 'Main Building',
        unit: 'Unit 1',
        rent: 950,
        beds: 2,
        baths: 1,
        sqft: 750,
        photos: [],
        featuredPhotoIndex: 0,
        floorplan: null,
        features: ['Updated Bathroom', 'On-site Parking'],
        inspections: [
          generateUnitInspection('Robert Anderson', '2024-12-01', {
            smokeDetector: 'needs-attention',
            smokeDetectorNote: 'Battery replaced during inspection',
            maintenanceNotes: 'All smoke detector batteries replaced'
          })
        ]
      },
      {
        id: 'MAIN-245-A-2',
        building: 'Main Building',
        unit: 'Unit 2',
        rent: 925,
        beds: 1,
        baths: 1,
        sqft: 650,
        photos: [],
        featuredPhotoIndex: 0,
        floorplan: null,
        features: ['First Floor', 'Heat Included'],
        inspections: [
          generateUnitInspection('Linda Garcia', '2024-08-15', { maintenanceNotes: 'All OK - tenant moving out soon' })
        ]
      }
    ]
  },
  {
    id: 'ELM-89-P',
    address: '89 Elm Street',
    city: 'Portland',
    state: 'ME',
    zip: '04101',
    type: 'Multi-Family',
    status: 'Active',
    photos: [],
    featuredPhotoIndex: 0,
    purchasePrice: 595000,
    purchaseDate: '2022-08-10',
    buildings: ['Main Building'],
    expenses: {
      taxes: 625,
      insurance: 225,
      water: 150,
      sewer: 75,
      gas: 125,
      electric: 0,
      trash: 65,
      maintenance: 250,
      management: 0,
      vacancy: 200,
      other: 50
    },
    loan: {
      balance: 448000,
      rate: 5.25,
      payment: 2629
    },
    capitalImprovements: [
      {
        id: 'ci-4',
        date: '2024-05-01',
        description: 'Complete bathroom renovations units 1A and 2A',
        cost: 22000,
        category: 'Bathroom'
      }
    ],
    inspections: [
      generatePropertyInspection('summer', 2024, '2024-06-25', {
        fireExtinguishers: 'action-needed',
        fireExtinguishersNote: 'Hallway extinguisher expired - replaced',
        maintenanceNotes: 'Fire extinguisher replaced in common hallway'
      }),
      generatePropertyInspection('fall', 2024, '2024-09-30', {})
      // Winter 2024 intentionally missing
    ],
    units: [
      {
        id: 'ELM-89-P-1A',
        building: 'Main Building',
        unit: '1A',
        rent: 1350,
        beds: 2,
        baths: 1.5,
        sqft: 950,
        photos: [],
        featuredPhotoIndex: 0,
        floorplan: null,
        features: ['Modern Kitchen', 'In-unit Laundry', 'Balcony'],
        inspections: [
          generateUnitInspection('Amanda Foster', '2025-03-01', { maintenanceNotes: 'All OK - excellent condition' })
        ]
      },
      {
        id: 'ELM-89-P-1B',
        building: 'Main Building',
        unit: '1B',
        rent: 1275,
        beds: 2,
        baths: 1,
        sqft: 900,
        photos: [],
        featuredPhotoIndex: 0,
        floorplan: null,
        features: ['Updated Appliances', 'Hardwood Floors'],
        inspections: [
          generateUnitInspection('James Watson', '2024-11-15', {
            dryerVent: 'needs-attention',
            dryerVentNote: 'Lint buildup - cleaned during inspection',
            maintenanceNotes: 'Dryer vent cleaned - add to annual maintenance checklist'
          })
        ]
      },
      {
        id: 'ELM-89-P-2A',
        building: 'Main Building',
        unit: '2A',
        rent: 1400,
        beds: 3,
        baths: 1.5,
        sqft: 1100,
        photos: [],
        featuredPhotoIndex: 0,
        floorplan: null,
        features: ['Corner Unit', 'Extra Storage', 'City Views'],
        inspections: [
          // OVERDUE - last inspection April 2024 (>12 months)
          generateUnitInspection('Patricia Kim', '2024-04-10', { maintenanceNotes: 'All OK' })
        ]
      },
      {
        id: 'ELM-89-P-2B',
        building: 'Main Building',
        unit: '2B',
        rent: 1250,
        beds: 2,
        baths: 1,
        sqft: 875,
        photos: [],
        featuredPhotoIndex: 0,
        floorplan: null,
        features: ['Quiet Side', 'Updated Kitchen'],
        inspections: [
          // OVERDUE - last inspection Jan 2024 (>12 months)
          generateUnitInspection('Carlos Rodriguez', '2024-01-20', {
            caulking: 'needs-attention',
            caulkingNote: 'Minor touch-up recommended',
            maintenanceNotes: 'Schedule caulking maintenance'
          })
        ]
      }
    ]
  },
  {
    id: 'MAPLE-18-W',
    address: '18 Maple Drive',
    city: 'Westbrook',
    state: 'ME',
    zip: '04092',
    type: 'Multi-Family',
    status: 'Active',
    photos: [],
    featuredPhotoIndex: 0,
    purchasePrice: 475000,
    purchaseDate: '2023-10-01',
    buildings: ['Main Building'],
    expenses: {
      taxes: 485,
      insurance: 195,
      water: 110,
      sewer: 55,
      gas: 0,
      electric: 0,
      trash: 55,
      maintenance: 175,
      management: 0,
      vacancy: 125,
      other: 25
    },
    loan: {
      balance: 380000,
      rate: 6.75,
      payment: 2464
    },
    capitalImprovements: [],
    inspections: [
      // First year of ownership - purchased Oct 2023
      generatePropertyInspection('summer', 2024, '2024-07-15', { maintenanceNotes: 'First full inspection - all systems OK' }),
      generatePropertyInspection('fall', 2024, '2024-10-05', {})
      // Winter 2024 intentionally missing
    ],
    units: [
      {
        id: 'MAPLE-18-W-1',
        building: 'Main Building',
        unit: 'Unit 1',
        rent: 1100,
        beds: 2,
        baths: 1,
        sqft: 825,
        photos: [],
        featuredPhotoIndex: 0,
        floorplan: null,
        features: ['Ground Floor', 'Private Entrance', 'Patio'],
        inspections: [
          // OVERDUE - first annual inspection May 2024 (>12 months)
          generateUnitInspection('Nicole Stewart', '2024-05-15', { maintenanceNotes: 'First annual inspection - baseline documented' })
        ]
      },
      {
        id: 'MAPLE-18-W-2',
        building: 'Main Building',
        unit: 'Unit 2',
        rent: 1075,
        beds: 2,
        baths: 1,
        sqft: 800,
        photos: [],
        featuredPhotoIndex: 0,
        floorplan: null,
        features: ['Second Floor', 'Vaulted Ceilings'],
        inspections: [
          // OVERDUE - first annual inspection June 2024 (>12 months)
          generateUnitInspection('Andrew Peters', '2024-06-01', { maintenanceNotes: 'All OK' })
        ]
      },
      {
        id: 'MAPLE-18-W-3',
        building: 'Main Building',
        unit: 'Unit 3',
        rent: 1200,
        beds: 3,
        baths: 1.5,
        sqft: 1050,
        photos: [],
        featuredPhotoIndex: 0,
        floorplan: null,
        features: ['Top Floor', 'Skylight', 'Extra Closet Space'],
        inspections: [
          // OVERDUE - first annual inspection July 2024 (>12 months)
          generateUnitInspection('Rachel Murphy', '2024-07-10', {
            pests: 'needs-attention',
            pestsNote: 'Minor ant activity near kitchen - treated',
            maintenanceNotes: 'Pest control treatment applied - monitor'
          })
        ]
      }
    ]
  },
  // Property 5: Cedar Lane - Single Family (purchased Jan 2021)
  {
    id: 'CEDAR-42-S',
    address: '42 Cedar Lane',
    city: 'Scarborough',
    state: 'ME',
    zip: '04074',
    type: 'Single Family',
    status: 'Active',
    photos: [],
    featuredPhotoIndex: 0,
    purchasePrice: 285000,
    purchaseDate: '2021-01-15',
    buildings: ['Main House'],
    expenses: {
      taxes: 385,
      insurance: 145,
      water: 65,
      sewer: 35,
      gas: 0,
      electric: 0,
      trash: 35,
      maintenance: 175,
      management: 0,
      vacancy: 150,
      other: 25
    },
    loan: {
      balance: 228000,
      rate: 3.5,
      payment: 1024
    },
    capitalImprovements: [
      {
        id: 'ci-cedar-1',
        date: '2021-08-15',
        description: 'Fence installation - backyard',
        cost: 4500,
        category: 'Exterior'
      },
      {
        id: 'ci-cedar-2',
        date: '2023-04-10',
        description: 'Garage door replacement',
        cost: 2200,
        category: 'Exterior'
      }
    ],
    inspections: [
      generatePropertyInspection('spring', 2021, '2021-04-10', { maintenanceNotes: 'First inspection after purchase - baseline documented' }),
      generatePropertyInspection('summer', 2021, '2021-07-15', {}),
      generatePropertyInspection('fall', 2021, '2021-10-20', {}),
      generatePropertyInspection('winter', 2021, '2022-01-12', {}),
      generatePropertyInspection('spring', 2022, '2022-04-18', {}),
      generatePropertyInspection('summer', 2022, '2022-07-22', {}),
      generatePropertyInspection('fall', 2022, '2022-10-15', { gutters: 'action-needed', guttersNote: 'Leaves accumulating', maintenanceNotes: 'Schedule gutter cleaning' }),
      generatePropertyInspection('winter', 2022, '2023-01-10', {}),
      generatePropertyInspection('spring', 2023, '2023-04-12', {}),
      generatePropertyInspection('summer', 2023, '2023-07-18', {}),
      generatePropertyInspection('fall', 2023, '2023-10-22', {}),
      generatePropertyInspection('winter', 2023, '2024-01-15', {}),
      generatePropertyInspection('spring', 2024, '2024-04-10', {}),
      generatePropertyInspection('summer', 2024, '2024-07-20', {}),
      generatePropertyInspection('fall', 2024, '2024-10-18', {})
      // Winter 2024 intentionally missing
    ],
    units: [
      {
        id: 'CEDAR-42-S-MAIN',
        building: 'Main House',
        unit: 'Main',
        rent: 1800,
        beds: 3,
        baths: 2,
        sqft: 1650,
        photos: [],
        featuredPhotoIndex: 0,
        floorplan: null,
        features: ['Garage', 'Fenced Yard', 'Updated Kitchen', 'Central AC', 'Finished Basement'],
        inspections: [
          generateUnitInspection('Kevin & Lisa Martinez', '2021-03-15', { maintenanceNotes: 'Initial inspection - all systems verified working' }),
          generateUnitInspection('Kevin Martinez', '2022-03-10', {}),
          generateUnitInspection('Kevin Martinez', '2022-12-20', { maintenanceNotes: 'Final inspection before move-out scheduled' }),
          generateUnitInspection('Daniel & Amy Wright', '2023-04-15', { maintenanceNotes: 'New tenant move-in baseline' }),
          generateUnitInspection('Daniel Wright', '2024-04-12', {})
        ]
      }
    ]
  },
  // Property 6: River Road - Duplex (purchased May 2022)
  {
    id: 'RIVER-88-G',
    address: '88 River Road',
    city: 'Gorham',
    state: 'ME',
    zip: '04038',
    type: 'Multi-Family',
    status: 'Active',
    photos: [],
    featuredPhotoIndex: 0,
    purchasePrice: 345000,
    purchaseDate: '2022-05-15',
    buildings: ['Main Building'],
    expenses: {
      taxes: 425,
      insurance: 165,
      water: 95,
      sewer: 45,
      gas: 0,
      electric: 0,
      trash: 45,
      maintenance: 200,
      management: 0,
      vacancy: 115,
      other: 30
    },
    loan: {
      balance: 276000,
      rate: 5.0,
      payment: 1481
    },
    capitalImprovements: [
      {
        id: 'ci-river-1',
        date: '2022-07-20',
        description: 'New water heater - Unit A',
        cost: 1800,
        category: 'Plumbing'
      },
      {
        id: 'ci-river-2',
        date: '2024-03-15',
        description: 'Driveway resurfacing',
        cost: 3500,
        category: 'Exterior'
      }
    ],
    inspections: [
      generatePropertyInspection('summer', 2022, '2022-07-10', { maintenanceNotes: 'First inspection after purchase' }),
      generatePropertyInspection('fall', 2022, '2022-10-18', {}),
      generatePropertyInspection('winter', 2022, '2023-01-20', { driveway: 'action-needed', drivewayNote: 'Cracks forming, monitor for spring repair', maintenanceNotes: 'Budget for driveway work' }),
      generatePropertyInspection('spring', 2023, '2023-04-15', {}),
      generatePropertyInspection('summer', 2023, '2023-07-12', {}),
      generatePropertyInspection('fall', 2023, '2023-10-20', {}),
      generatePropertyInspection('winter', 2023, '2024-01-18', {}),
      generatePropertyInspection('spring', 2024, '2024-04-20', { maintenanceNotes: 'Driveway resurfacing completed' }),
      generatePropertyInspection('summer', 2024, '2024-07-15', {}),
      generatePropertyInspection('fall', 2024, '2024-10-12', {})
      // Winter 2024 intentionally missing
    ],
    units: [
      {
        id: 'RIVER-88-G-A',
        building: 'Main Building',
        unit: 'Unit A',
        rent: 1150,
        beds: 2,
        baths: 1,
        sqft: 875,
        photos: [],
        featuredPhotoIndex: 0,
        floorplan: null,
        features: ['Ground Floor', 'Private Entrance', 'Updated Bathroom', 'Off-street Parking'],
        inspections: [
          generateUnitInspection('Marcus Johnson', '2022-07-15', { maintenanceNotes: 'Initial inspection - good condition' }),
          generateUnitInspection('Marcus Johnson', '2023-07-10', { maintenanceNotes: 'Tenant falling behind on rent - monitoring situation' }),
          generateUnitInspection('Samantha Cole', '2024-01-15', { maintenanceNotes: 'New tenant after eviction - unit cleaned and repaired' }),
          // OVERDUE
          generateUnitInspection('Samantha Cole', '2024-06-10', {})
        ]
      },
      {
        id: 'RIVER-88-G-B',
        building: 'Main Building',
        unit: 'Unit B',
        rent: 1150,
        beds: 2,
        baths: 1,
        sqft: 875,
        photos: [],
        featuredPhotoIndex: 0,
        floorplan: null,
        features: ['Upper Floor', 'Deck', 'In-unit Laundry', 'Off-street Parking'],
        inspections: [
          generateUnitInspection('Gregory & Beth Palmer', '2022-07-18', { maintenanceNotes: 'Initial inspection' }),
          generateUnitInspection('Gregory Palmer', '2023-07-15', {}),
          generateUnitInspection('Gregory Palmer', '2024-07-12', {})
        ]
      }
    ]
  }
];

// ============================================
// SOLD PROPERTY - Property sold in 2023
// ============================================
export const SAMPLE_SOLD_PROPERTIES = [
  {
    id: 'OAK-52-B-SOLD',
    // Property data (the original property)
    property: {
      id: 'OAK-52-B',
      address: '52 Oak Avenue',
      city: 'Brunswick',
      state: 'ME',
      zip: '04011',
      type: 'Single Family',
      status: 'Active',
      photos: [],
      featuredPhotoIndex: 0,
      purchasePrice: 195000,
      purchaseDate: '2020-01-15',
      buildings: ['Main House'],
      expenses: {
        taxes: 275,
        insurance: 95,
        water: 45,
        sewer: 25,
        gas: 0,
        electric: 0,
        trash: 30,
        maintenance: 100,
        management: 0,
        vacancy: 75,
        other: 0
      },
      loan: {
        balance: 138000,
        rate: 4.25,
        payment: 768
      },
      capitalImprovements: [
        {
          id: 'ci-sold-1',
          date: '2020-08-15',
          description: 'Kitchen renovation',
          cost: 12500,
          category: 'Kitchen'
        },
        {
          id: 'ci-sold-2',
          date: '2022-04-10',
          description: 'New water heater',
          cost: 1800,
          category: 'Plumbing'
        }
      ],
      units: [
        {
          id: 'OAK-52-B-1',
          building: 'Main House',
          unit: 'Main',
          rent: 1500,
          beds: 3,
          baths: 2,
          sqft: 1450,
          photos: [],
          featuredPhotoIndex: 0,
          floorplan: null,
          features: ['Fenced Yard', 'Garage', 'Basement']
        }
      ]
    },
    // Sale details
    sale: {
      saleDate: '2023-06-30',
      salePrice: 275000,
      closingCosts: 8250,
      improvements: 14300, // Kitchen + water heater
      netProceeds: 266750, // salePrice - closingCosts
      grossProfit: 80000, // salePrice - purchasePrice
      netProfit: 57450, // netProceeds - purchasePrice - improvements
      holdingPeriodDays: 1262, // ~3.5 years
      holdingPeriodYears: '3.5',
      roi: 0.295, // 29.5% total ROI
      monthlyRoi: 0.007, // ~0.7% per month
      notes: 'Sold to first-time homebuyer. Good appreciation in Brunswick market.'
    },
    // Tenant records at time of sale
    tenants: {
      'OAK-52-B-1': {
        id: 'tenant-oak-final',
        name: 'David & Lisa Chen',
        phone: '(207) 555-0188',
        email: 'chen.family@email.com',
        moveInDate: '2021-07-01',
        moveOutDate: '2023-06-15',
        hasLease: true,
        leaseType: 'fixed',
        leaseEnd: '2023-06-30',
        rent: 1500,
        securityDeposit: 1500,
        notes: 'Great tenants, always paid on time. Moved out when property was sold.'
      }
    },
    // Historical payments (summarized)
    payments: [],
    // Historical repairs
    repairs: [
      {
        id: 'repair-sold-1',
        propertyId: 'OAK-52-B',
        unitId: 'OAK-52-B-1',
        title: 'Garbage disposal replacement',
        description: 'Old disposal failed, replaced with new unit',
        category: 'Appliances',
        priority: 'Medium',
        status: 'Completed',
        dateReported: '2021-03-10',
        dateCompleted: '2021-03-12',
        cost: 185,
        vendor: 'Handyman Services',
        photos: [],
        notes: ''
      },
      {
        id: 'repair-sold-2',
        propertyId: 'OAK-52-B',
        unitId: null,
        title: 'Exterior trim painting',
        description: 'Touch up exterior trim before sale',
        category: 'Exterior',
        priority: 'Low',
        status: 'Completed',
        dateReported: '2023-05-01',
        dateCompleted: '2023-05-15',
        cost: 450,
        vendor: 'Local Painters',
        photos: [],
        notes: 'Pre-sale prep'
      }
    ]
  }
];

// ============================================
// TENANTS - Current tenants
// ============================================
export const SAMPLE_TENANTS = {
  // Pierce St, Lewiston - Apt 1 (Long-term tenant since 2020)
  'PIER-126-L-A1': {
    id: 'tenant-pierce-1',
    name: 'Sarah Mitchell',
    phone: '(207) 555-0123',
    email: 'sarah.mitchell@email.com',
    moveInDate: '2020-04-01',
    hasLease: true,
    leaseType: 'month-to-month',
    leaseEnd: null,
    rent: 1050,
    securityDeposit: 950,
    notes: 'Excellent long-term tenant. Original tenant when property was purchased. Rent increased from $850 to $1050 over time.',
    inspections: [
      generateMoveInOutInspection('move-in', 2, 1, '2020-03-28', 'Sarah Mitchell', 'E', {})
    ]
  },
  // Pierce St, Lewiston - Apt 2 (Tenant since 2022, replaced previous tenant)
  'PIER-126-L-A2': {
    id: 'tenant-pierce-2',
    name: 'Michael Thompson',
    phone: '(207) 555-0145',
    email: 'm.thompson@email.com',
    moveInDate: '2022-09-01',
    hasLease: true,
    leaseType: 'fixed',
    leaseEnd: '2025-08-31',
    rent: 995,
    securityDeposit: 995,
    notes: 'Quiet tenant, works from home. Previous tenant moved out after 2 years.',
    inspections: [
      generateMoveInOutInspection('move-in', 2, 1, '2022-08-28', 'Michael Thompson', 'G', {})
    ]
  },
  // Pierce St, Lewiston - Apt 3 (Recent tenant, lease expiring soon)
  'PIER-126-L-A3': {
    id: 'tenant-pierce-3',
    name: 'Jennifer & Mark Davis',
    phone: '(207) 555-0167',
    email: 'davis.family@email.com',
    moveInDate: '2024-03-01',
    hasLease: true,
    leaseType: 'fixed',
    leaseEnd: '2025-02-28',
    rent: 1150,
    securityDeposit: 1150,
    notes: 'Young couple with one child. Lease expiring soon - discuss renewal.',
    inspections: [
      generateMoveInOutInspection('move-in', 3, 1, '2024-02-25', 'Jennifer Davis', 'G', {
        'kitchen-countertops': { condition: 'E', notes: 'Newly refinished' },
        'kitchen-cabinets': { condition: 'E', notes: '' }
      })
    ]
  },
  // Main St, Auburn - Unit 1 (Long-term tenant)
  'MAIN-245-A-1': {
    id: 'tenant-main-1',
    name: 'Robert Anderson',
    phone: '(207) 555-0189',
    email: 'r.anderson@email.com',
    moveInDate: '2021-08-01',
    hasLease: true,
    leaseType: 'month-to-month',
    leaseEnd: null,
    rent: 950,
    securityDeposit: 850,
    notes: 'Retired teacher. Reliable tenant since property purchase.',
    inspections: [
      generateMoveInOutInspection('move-in', 2, 1, '2021-07-28', 'Robert Anderson', 'G', {})
    ]
  },
  // Main St, Auburn - Unit 2 (VACANT - previous tenant moved out)
  // No tenant entry - unit is vacant

  // Elm St, Portland - 1A (Tenant since purchase)
  'ELM-89-P-1A': {
    id: 'tenant-elm-1a',
    name: 'Amanda Foster',
    phone: '(207) 555-0201',
    email: 'a.foster@email.com',
    moveInDate: '2022-09-01',
    hasLease: true,
    leaseType: 'fixed',
    leaseEnd: '2025-08-31',
    rent: 1350,
    securityDeposit: 1350,
    notes: 'Software developer. Excellent tenant, always early with rent.',
    inspections: [
      generateMoveInOutInspection('move-in', 2, 1.5, '2022-08-28', 'Amanda Foster', 'E', {})
    ]
  },
  // Elm St, Portland - 1B
  'ELM-89-P-1B': {
    id: 'tenant-elm-1b',
    name: 'James & Emily Watson',
    phone: '(207) 555-0223',
    email: 'watson.j@email.com',
    moveInDate: '2023-06-01',
    hasLease: true,
    leaseType: 'fixed',
    leaseEnd: '2025-05-31',
    rent: 1275,
    securityDeposit: 1275,
    notes: 'Newlyweds. Replaced previous tenant who relocated for work.',
    inspections: [
      generateMoveInOutInspection('move-in', 2, 1, '2023-05-28', 'James Watson', 'G', {
        'living-floors': { condition: 'E', notes: 'Refinished hardwoods' }
      })
    ]
  },
  // Elm St, Portland - 2A
  'ELM-89-P-2A': {
    id: 'tenant-elm-2a',
    name: 'Dr. Patricia Kim',
    phone: '(207) 555-0245',
    email: 'p.kim.md@email.com',
    moveInDate: '2022-10-01',
    hasLease: true,
    leaseType: 'month-to-month',
    leaseEnd: null,
    rent: 1400,
    securityDeposit: 1400,
    notes: 'Physician at Maine Medical Center. Very quiet, travels frequently.',
    inspections: [
      generateMoveInOutInspection('move-in', 3, 1.5, '2022-09-28', 'Patricia Kim', 'E', {})
    ]
  },
  // Elm St, Portland - 2B (Lease expiring soon)
  'ELM-89-P-2B': {
    id: 'tenant-elm-2b',
    name: 'Carlos Rodriguez',
    phone: '(207) 555-0267',
    email: 'c.rodriguez@email.com',
    moveInDate: '2024-01-15',
    hasLease: true,
    leaseType: 'fixed',
    leaseEnd: '2025-01-14',
    rent: 1250,
    securityDeposit: 1250,
    notes: 'Graduate student at USM. Lease expiring - confirmed renewal.',
    inspections: [
      generateMoveInOutInspection('move-in', 2, 1, '2024-01-12', 'Carlos Rodriguez', 'G', {})
    ]
  },
  // Maple Dr, Westbrook - Unit 1
  'MAPLE-18-W-1': {
    id: 'tenant-maple-1',
    name: 'Nicole & Brian Stewart',
    phone: '(207) 555-0289',
    email: 'stewart.family@email.com',
    moveInDate: '2023-11-01',
    hasLease: true,
    leaseType: 'fixed',
    leaseEnd: '2024-10-31',
    rent: 1100,
    securityDeposit: 1100,
    notes: 'First tenants after purchase. Both work in Portland.',
    inspections: [
      generateMoveInOutInspection('move-in', 2, 1, '2023-10-28', 'Nicole Stewart', 'G', {
        'kitchen-refrigerator': { condition: 'E', notes: 'Brand new appliance' },
        'kitchen-stove': { condition: 'E', notes: 'Brand new appliance' }
      })
    ]
  },
  // Maple Dr, Westbrook - Unit 2
  'MAPLE-18-W-2': {
    id: 'tenant-maple-2',
    name: 'Andrew Peters',
    phone: '(207) 555-0301',
    email: 'a.peters@email.com',
    moveInDate: '2023-12-01',
    hasLease: true,
    leaseType: 'fixed',
    leaseEnd: '2025-11-30',
    rent: 1075,
    securityDeposit: 1075,
    notes: 'Remote worker for tech company. Signed 2-year lease.',
    inspections: [
      generateMoveInOutInspection('move-in', 2, 1, '2023-11-28', 'Andrew Peters', 'G', {})
    ]
  },
  // Maple Dr, Westbrook - Unit 3 (No lease yet)
  'MAPLE-18-W-3': {
    id: 'tenant-maple-3',
    name: 'Rachel & Tom Murphy',
    phone: '(207) 555-0323',
    email: 'murphys@email.com',
    moveInDate: '2024-02-01',
    hasLease: false,
    leaseType: 'month-to-month',
    leaseEnd: null,
    rent: 1200,
    securityDeposit: 1200,
    notes: 'Waiting on signed lease documents. Follow up needed.',
    inspections: [
      generateMoveInOutInspection('move-in', 3, 1.5, '2024-01-28', 'Rachel Murphy', 'G', {})
    ]
  },
  // Cedar Lane, Scarborough - Main (Single Family)
  'CEDAR-42-S-MAIN': {
    id: 'tenant-cedar-1',
    name: 'Daniel & Amy Wright',
    phone: '(207) 555-0345',
    email: 'd.wright@email.com',
    moveInDate: '2023-03-01',
    hasLease: true,
    leaseType: 'fixed',
    leaseEnd: '2025-02-28',
    rent: 1800,
    securityDeposit: 1800,
    notes: 'Professional couple with two kids. Excellent references. Lease expiring soon - discuss renewal.',
    inspections: [
      generateMoveInOutInspection('move-in', 3, 2, '2023-02-25', 'Daniel Wright', 'G', {
        'kitchen-refrigerator': { condition: 'E', notes: 'New stainless steel' },
        'kitchen-dishwasher': { condition: 'E', notes: 'New' }
      })
    ]
  },
  // River Road, Gorham - Unit A (after eviction)
  'RIVER-88-G-A': {
    id: 'tenant-river-a',
    name: 'Samantha Cole',
    phone: '(207) 555-0367',
    email: 's.cole@email.com',
    moveInDate: '2023-12-15',
    hasLease: true,
    leaseType: 'fixed',
    leaseEnd: '2024-12-14',
    rent: 1150,
    securityDeposit: 1150,
    notes: 'New tenant after eviction of previous occupant. Thoroughly screened. Lease expiring - discuss renewal.',
    inspections: [
      generateMoveInOutInspection('move-in', 2, 1, '2023-12-12', 'Samantha Cole', 'G', {
        'living-walls-ceiling': { condition: 'E', notes: 'Freshly painted after previous tenant' },
        'kitchen-floors': { condition: 'E', notes: 'New LVP flooring installed' }
      })
    ]
  },
  // River Road, Gorham - Unit B (long-term tenant)
  'RIVER-88-G-B': {
    id: 'tenant-river-b',
    name: 'Gregory & Beth Palmer',
    phone: '(207) 555-0389',
    email: 'palmers@email.com',
    moveInDate: '2022-06-15',
    hasLease: true,
    leaseType: 'month-to-month',
    leaseEnd: null,
    rent: 1150,
    securityDeposit: 1150,
    notes: 'Original tenants when property purchased. Very reliable, never late. Converted to month-to-month after first year.',
    inspections: [
      generateMoveInOutInspection('move-in', 2, 1, '2022-06-12', 'Gregory Palmer', 'G', {})
    ]
  }
};

// ============================================
// TENANT HISTORY - Past tenants (Array format)
// ============================================
export const SAMPLE_TENANT_HISTORY = [
  // Previous tenant at Pierce Apt 2 (2020-2022)
  {
    id: 'tenant-pierce-2-old',
    unitId: 'PIER-126-L-A2',
    propertyId: 'PIER-126-L',
    name: 'Jessica Williams',
    phone: '(207) 555-0134',
    email: 'j.williams@email.com',
    moveInDate: '2020-04-01',
    moveOutDate: '2022-08-15',
    endDate: '2022-08-15',
    archivedAt: '2022-08-16T00:00:00.000Z',
    hasLease: true,
    leaseType: 'month-to-month',
    rent: 900,
    securityDeposit: 900,
    securityDepositReturned: 850,
    notes: 'Good tenant. Moved out to buy a house. Minor cleaning deduction from deposit.',
    inspections: [
      generateMoveInOutInspection('move-in', 2, 1, '2020-03-28', 'Jessica Williams', 'G', {}),
      generateMoveInOutInspection('move-out', 2, 1, '2022-08-12', 'Jessica Williams', 'G', {
        'kitchen-stove': { condition: 'F', notes: 'Heavy grease buildup behind stove' },
        'bathroom-tub-shower-1': { condition: 'F', notes: 'Needs deep cleaning' }
      })
    ],
    moveOut: {
      reason: 'Purchased home',
      depositDeductions: [
        { item: 'Professional deep cleaning - kitchen and bathroom', amount: 50, reason: 'Excessive grease and grime beyond normal wear' }
      ],
      depositReturned: 850,
      returnDate: '2022-09-10',
      finalWalkDate: '2022-08-12'
    }
  },
  // Previous tenant at Pierce Apt 3 (2020-2024)
  {
    id: 'tenant-pierce-3-old',
    unitId: 'PIER-126-L-A3',
    propertyId: 'PIER-126-L',
    name: 'Thomas & Karen Brown',
    phone: '(207) 555-0156',
    email: 'browns@email.com',
    moveInDate: '2020-05-01',
    moveOutDate: '2024-02-15',
    endDate: '2024-02-15',
    archivedAt: '2024-02-16T00:00:00.000Z',
    hasLease: true,
    leaseType: 'fixed',
    rent: 1050,
    securityDeposit: 1050,
    securityDepositReturned: 1050,
    notes: 'Long-term tenants. Relocated for job opportunity. Full deposit returned.',
    inspections: [
      generateMoveInOutInspection('move-in', 3, 1, '2020-04-28', 'Thomas Brown', 'G', {}),
      generateMoveInOutInspection('move-out', 3, 1, '2024-02-12', 'Thomas Brown', 'G', {})
    ],
    moveOut: {
      reason: 'Job relocation',
      depositDeductions: [],
      depositReturned: 1050,
      returnDate: '2024-03-10',
      finalWalkDate: '2024-02-12'
    }
  },
  // Previous tenant at Main St Unit 2
  {
    id: 'tenant-main-2-old',
    unitId: 'MAIN-245-A-2',
    propertyId: 'MAIN-245-A',
    name: 'Linda Garcia',
    phone: '(207) 555-0178',
    email: 'l.garcia@email.com',
    moveInDate: '2021-07-01',
    moveOutDate: '2025-10-31',
    endDate: '2025-10-31',
    archivedAt: '2025-11-01T00:00:00.000Z',
    hasLease: true,
    leaseType: 'fixed',
    rent: 925,
    securityDeposit: 825,
    securityDepositReturned: 825,
    notes: 'Moved to be closer to family. Unit currently vacant.',
    inspections: [
      generateMoveInOutInspection('move-in', 1, 1, '2021-06-28', 'Linda Garcia', 'G', {}),
      generateMoveInOutInspection('move-out', 1, 1, '2025-10-28', 'Linda Garcia', 'G', {})
    ],
    moveOut: {
      reason: 'Moving closer to family',
      depositDeductions: [],
      depositReturned: 825,
      returnDate: '2025-11-25',
      finalWalkDate: '2025-10-28'
    }
  },
  // Previous tenant at Elm 1B
  {
    id: 'tenant-elm-1b-old',
    unitId: 'ELM-89-P-1B',
    propertyId: 'ELM-89-P',
    name: 'Steven Clark',
    phone: '(207) 555-0212',
    email: 's.clark@email.com',
    moveInDate: '2022-09-01',
    moveOutDate: '2023-05-15',
    endDate: '2023-05-15',
    archivedAt: '2023-05-16T00:00:00.000Z',
    hasLease: true,
    leaseType: 'fixed',
    rent: 1150,
    securityDeposit: 1150,
    securityDepositReturned: 1000,
    notes: 'Transferred to Boston for work. Some wall damage deducted from deposit.',
    inspections: [
      generateMoveInOutInspection('move-in', 2, 1, '2022-08-28', 'Steven Clark', 'G', {}),
      generateMoveInOutInspection('move-out', 2, 1, '2023-05-12', 'Steven Clark', 'G', {
        'living-walls-ceiling': { condition: 'P', notes: 'Multiple large nail holes and anchor damage in living room walls' },
        'bedroom-walls-ceiling-1': { condition: 'F', notes: 'Several picture hanging holes' }
      })
    ],
    moveOut: {
      reason: 'Job transfer to Boston',
      depositDeductions: [
        { item: 'Wall repair and repainting - living room', amount: 120, reason: 'Excessive wall damage from mounting hardware' },
        { item: 'Wall touch-up - bedroom', amount: 30, reason: 'Multiple holes beyond normal wear' }
      ],
      depositReturned: 1000,
      returnDate: '2023-06-10',
      finalWalkDate: '2023-05-12'
    }
  },
  // Original tenant at Pierce Apt 2 (before Jessica Williams)
  {
    id: 'tenant-pierce-2-original',
    unitId: 'PIER-126-L-A2',
    propertyId: 'PIER-126-L',
    name: 'David Morrison',
    phone: '(207) 555-0401',
    email: 'd.morrison@email.com',
    moveInDate: '2020-03-15',
    moveOutDate: '2021-03-31',
    endDate: '2021-03-31',
    archivedAt: '2021-04-01T00:00:00.000Z',
    hasLease: true,
    leaseType: 'fixed',
    rent: 850,
    securityDeposit: 850,
    securityDepositReturned: 850,
    notes: 'Lost job during COVID. Gave proper notice. Full deposit returned.',
    inspections: [
      generateMoveInOutInspection('move-in', 2, 1, '2020-03-12', 'David Morrison', 'G', {}),
      generateMoveInOutInspection('move-out', 2, 1, '2021-03-28', 'David Morrison', 'G', {})
    ],
    moveOut: {
      reason: 'Job loss - COVID impact',
      depositDeductions: [],
      depositReturned: 850,
      returnDate: '2021-04-25',
      finalWalkDate: '2021-03-28'
    }
  },
  // First tenant at Main St Unit 2 (Jul 2021 - Dec 2022)
  {
    id: 'tenant-main-2-first',
    unitId: 'MAIN-245-A-2',
    propertyId: 'MAIN-245-A',
    name: 'Michelle Torres',
    phone: '(207) 555-0412',
    email: 'm.torres@email.com',
    moveInDate: '2021-07-15',
    moveOutDate: '2022-12-31',
    endDate: '2022-12-31',
    archivedAt: '2023-01-01T00:00:00.000Z',
    hasLease: true,
    leaseType: 'fixed',
    rent: 825,
    securityDeposit: 825,
    securityDepositReturned: 825,
    notes: 'Relocated out of state for new job. Good tenant.',
    inspections: [
      generateMoveInOutInspection('move-in', 1, 1, '2021-07-12', 'Michelle Torres', 'G', {}),
      generateMoveInOutInspection('move-out', 1, 1, '2022-12-28', 'Michelle Torres', 'G', {})
    ],
    moveOut: {
      reason: 'Job relocation out of state',
      depositDeductions: [],
      depositReturned: 825,
      returnDate: '2023-01-28',
      finalWalkDate: '2022-12-28'
    }
  },
  // Second tenant at Main St Unit 2 (eviction - Jan 2023 - Jun 2024)
  {
    id: 'tenant-main-2-evict',
    unitId: 'MAIN-245-A-2',
    propertyId: 'MAIN-245-A',
    name: 'Brian Hoffman',
    phone: '(207) 555-0423',
    email: 'b.hoffman@email.com',
    moveInDate: '2023-01-15',
    moveOutDate: '2024-06-30',
    endDate: '2024-06-30',
    archivedAt: '2024-07-01T00:00:00.000Z',
    hasLease: true,
    leaseType: 'fixed',
    rent: 875,
    securityDeposit: 875,
    securityDepositReturned: 0,
    notes: 'EVICTION: Stopped paying rent March 2024. 7-day notice April, court May, eviction June. Deposit applied to unpaid rent.',
    inspections: [
      generateMoveInOutInspection('move-in', 1, 1, '2023-01-12', 'Brian Hoffman', 'G', {}),
      generateMoveInOutInspection('move-out', 1, 1, '2024-06-28', 'Brian Hoffman', 'F', {
        'kitchen-floors': { condition: 'F', notes: 'Stains and damage from neglect' },
        'living-walls-ceiling': { condition: 'F', notes: 'Multiple holes, dirty marks' },
        'bathroom-toilet-1': { condition: 'F', notes: 'Heavy staining' }
      })
    ],
    moveOut: {
      reason: 'Eviction - non-payment of rent',
      depositDeductions: [
        { item: 'Unpaid rent - March 2024', amount: 875, reason: 'Applied deposit to outstanding balance' }
      ],
      depositReturned: 0,
      returnDate: null,
      finalWalkDate: '2024-06-28'
    }
  },
  // First tenant at Elm 2A (Sep 2022 - Mar 2023, broke lease)
  {
    id: 'tenant-elm-2a-first',
    unitId: 'ELM-89-P-2A',
    propertyId: 'ELM-89-P',
    name: 'Christina Nguyen',
    phone: '(207) 555-0434',
    email: 'c.nguyen@email.com',
    moveInDate: '2022-09-15',
    moveOutDate: '2023-03-15',
    endDate: '2023-03-15',
    archivedAt: '2023-03-16T00:00:00.000Z',
    hasLease: true,
    leaseType: 'fixed',
    rent: 1300,
    securityDeposit: 1300,
    securityDepositReturned: 650,
    notes: 'Broke lease early (family emergency). Deposit used for re-rental costs per lease terms.',
    inspections: [
      generateMoveInOutInspection('move-in', 3, 1.5, '2022-09-12', 'Christina Nguyen', 'E', {}),
      generateMoveInOutInspection('move-out', 3, 1.5, '2023-03-12', 'Christina Nguyen', 'G', {})
    ],
    moveOut: {
      reason: 'Broke lease - family emergency',
      depositDeductions: [
        { item: 'Early lease termination fee', amount: 650, reason: 'Per lease agreement - 2 weeks rent for early termination' }
      ],
      depositReturned: 650,
      returnDate: '2023-04-10',
      finalWalkDate: '2023-03-12'
    }
  },
  // First tenant at Elm 2B (Oct 2022 - Aug 2023, non-renewal)
  {
    id: 'tenant-elm-2b-first',
    unitId: 'ELM-89-P-2B',
    propertyId: 'ELM-89-P',
    name: 'Ryan & Megan Foster',
    phone: '(207) 555-0445',
    email: 'fosters@email.com',
    moveInDate: '2022-10-01',
    moveOutDate: '2023-09-30',
    endDate: '2023-09-30',
    archivedAt: '2023-10-01T00:00:00.000Z',
    hasLease: true,
    leaseType: 'fixed',
    rent: 1200,
    securityDeposit: 1200,
    securityDepositReturned: 1200,
    notes: 'Did not renew lease. Purchased their first home. Excellent tenants.',
    inspections: [
      generateMoveInOutInspection('move-in', 2, 1, '2022-09-28', 'Ryan Foster', 'G', {}),
      generateMoveInOutInspection('move-out', 2, 1, '2023-09-27', 'Ryan Foster', 'G', {})
    ],
    moveOut: {
      reason: 'Purchased first home',
      depositDeductions: [],
      depositReturned: 1200,
      returnDate: '2023-10-25',
      finalWalkDate: '2023-09-27'
    }
  },
  // First tenant at Cedar Lane (Feb 2021 - Jan 2023)
  {
    id: 'tenant-cedar-first',
    unitId: 'CEDAR-42-S-MAIN',
    propertyId: 'CEDAR-42-S',
    name: 'Kevin & Lisa Martinez',
    phone: '(207) 555-0456',
    email: 'martinez.family@email.com',
    moveInDate: '2021-02-15',
    moveOutDate: '2023-01-31',
    endDate: '2023-01-31',
    archivedAt: '2023-02-01T00:00:00.000Z',
    hasLease: true,
    leaseType: 'fixed',
    rent: 1650,
    securityDeposit: 1650,
    securityDepositReturned: 1550,
    notes: 'Non-renewal - landlord planned rent increase, tenants found cheaper option. Minor carpet cleaning deduction.',
    inspections: [
      generateMoveInOutInspection('move-in', 3, 2, '2021-02-12', 'Kevin Martinez', 'G', {}),
      generateMoveInOutInspection('move-out', 3, 2, '2023-01-28', 'Kevin Martinez', 'G', {
        'living-floors': { condition: 'F', notes: 'Carpet needs professional cleaning - pet odor' }
      })
    ],
    moveOut: {
      reason: 'Non-renewal - rent increase',
      depositDeductions: [
        { item: 'Professional carpet cleaning', amount: 100, reason: 'Pet odor removal required' }
      ],
      depositReturned: 1550,
      returnDate: '2023-02-28',
      finalWalkDate: '2023-01-28'
    }
  },
  // EVICTION CASE: Marcus Johnson at River Road Unit A (Jun 2022 - Nov 2023)
  {
    id: 'tenant-river-evict',
    unitId: 'RIVER-88-G-A',
    propertyId: 'RIVER-88-G',
    name: 'Marcus Johnson',
    phone: '(207) 555-0467',
    email: 'm.johnson@email.com',
    moveInDate: '2022-06-15',
    moveOutDate: '2023-11-30',
    endDate: '2023-11-30',
    archivedAt: '2023-12-01T00:00:00.000Z',
    hasLease: true,
    leaseType: 'fixed',
    rent: 1100,
    securityDeposit: 1100,
    securityDepositReturned: 0,
    notes: 'EVICTION: Stopped paying Aug 2023. 7-Day Notice Sept 1. Court filing Oct. Sheriff eviction Nov 15. Deposit forfeited - applied to unpaid rent and damages.',
    inspections: [
      generateMoveInOutInspection('move-in', 2, 1, '2022-06-12', 'Marcus Johnson', 'G', {}),
      generateMoveInOutInspection('move-out', 2, 1, '2023-11-28', 'Marcus Johnson', 'P', {
        'kitchen-floors': { condition: 'P', notes: 'Burn marks, heavy staining' },
        'living-walls-ceiling': { condition: 'P', notes: 'Large holes in drywall, graffiti' },
        'bathroom-toilet-1': { condition: 'P', notes: 'Broken, needs replacement' },
        'bedroom-floors-1': { condition: 'F', notes: 'Carpet heavily stained' }
      })
    ],
    moveOut: {
      reason: 'Eviction - non-payment of rent',
      depositDeductions: [
        { item: 'Unpaid rent - August 2023', amount: 1100, reason: 'Full month unpaid' },
        { item: 'Additional damages beyond deposit', amount: 2500, reason: 'Sent to collections: wall repair, toilet replacement, flooring' }
      ],
      depositReturned: 0,
      returnDate: null,
      finalWalkDate: '2023-11-28'
    }
  },
  // First tenant at Oak Ave (sold property) - Feb 2020 - Jun 2021
  {
    id: 'tenant-oak-first',
    unitId: 'OAK-52-B-1',
    propertyId: 'OAK-52-B',
    name: 'Maria & Jose Santos',
    phone: '(207) 555-0478',
    email: 'santos.family@email.com',
    moveInDate: '2020-02-01',
    moveOutDate: '2021-06-30',
    endDate: '2021-06-30',
    archivedAt: '2021-07-01T00:00:00.000Z',
    hasLease: true,
    leaseType: 'fixed',
    rent: 1350,
    securityDeposit: 1350,
    securityDepositReturned: 1350,
    notes: 'Non-renewal. Good tenants, decided not to renew to look for larger home.',
    inspections: [
      generateMoveInOutInspection('move-in', 3, 2, '2020-01-28', 'Jose Santos', 'G', {}),
      generateMoveInOutInspection('move-out', 3, 2, '2021-06-27', 'Jose Santos', 'G', {})
    ],
    moveOut: {
      reason: 'Non-renewal - seeking larger home',
      depositDeductions: [],
      depositReturned: 1350,
      returnDate: '2021-07-28',
      finalWalkDate: '2021-06-27'
    }
  },
  // David Chen at Oak Ave (sold property) - already referenced in sold property
  {
    id: 'tenant-oak-chen',
    unitId: 'OAK-52-B-1',
    propertyId: 'OAK-52-B',
    name: 'David & Lisa Chen',
    phone: '(207) 555-0188',
    email: 'chen.family@email.com',
    moveInDate: '2021-07-01',
    moveOutDate: '2023-06-15',
    endDate: '2023-06-15',
    archivedAt: '2023-06-16T00:00:00.000Z',
    hasLease: true,
    leaseType: 'fixed',
    rent: 1500,
    securityDeposit: 1500,
    securityDepositReturned: 1500,
    notes: 'Great tenants. Moved out when property was sold to new owner.',
    inspections: [
      generateMoveInOutInspection('move-in', 3, 2, '2021-06-28', 'David Chen', 'G', {}),
      generateMoveInOutInspection('move-out', 3, 2, '2023-06-12', 'David Chen', 'G', {})
    ],
    moveOut: {
      reason: 'Property sold',
      depositDeductions: [],
      depositReturned: 1500,
      returnDate: '2023-07-10',
      finalWalkDate: '2023-06-12'
    }
  },
  // Additional historical tenants for more variety
  // Pierce Apt 1 - Sarah was first tenant, so no history needed

  // Elm 1A - Amanda was first tenant after purchase

  // Additional tenant for Main St Unit 1 area coverage
  {
    id: 'tenant-main-1-prev',
    unitId: 'MAIN-245-A-1',
    propertyId: 'MAIN-245-A',
    name: 'William & Janet Harper',
    phone: '(207) 555-0489',
    email: 'harpers@email.com',
    moveInDate: '2021-07-01',
    moveOutDate: '2021-07-31',
    endDate: '2021-07-31',
    archivedAt: '2021-08-01T00:00:00.000Z',
    hasLease: true,
    leaseType: 'fixed',
    rent: 800,
    securityDeposit: 800,
    securityDepositReturned: 800,
    notes: 'Inherited tenants with property purchase. Left within first month - had already planned to move.',
    inspections: [
      generateMoveInOutInspection('move-in', 2, 1, '2021-06-20', 'William Harper', 'G', {}),
      generateMoveInOutInspection('move-out', 2, 1, '2021-07-28', 'William Harper', 'G', {})
    ],
    moveOut: {
      reason: 'Pre-planned move (inherited tenant)',
      depositDeductions: [],
      depositReturned: 800,
      returnDate: '2021-08-25',
      finalWalkDate: '2021-07-28'
    }
  },
  // Additional Maple Dr history - previous owner's tenants (brief)
  {
    id: 'tenant-maple-1-prev',
    unitId: 'MAPLE-18-W-1',
    propertyId: 'MAPLE-18-W',
    name: 'Sandra Wilson',
    phone: '(207) 555-0490',
    email: 's.wilson@email.com',
    moveInDate: '2023-10-01',
    moveOutDate: '2023-10-31',
    endDate: '2023-10-31',
    archivedAt: '2023-11-01T00:00:00.000Z',
    hasLease: false,
    leaseType: 'month-to-month',
    rent: 1050,
    securityDeposit: 1050,
    securityDepositReturned: 1050,
    notes: 'Inherited tenant. Left same month as purchase - did not want new landlord.',
    inspections: [
      generateMoveInOutInspection('move-in', 2, 1, '2023-09-25', 'Sandra Wilson', 'G', {}),
      generateMoveInOutInspection('move-out', 2, 1, '2023-10-28', 'Sandra Wilson', 'G', {})
    ],
    moveOut: {
      reason: 'Did not want new landlord',
      depositDeductions: [],
      depositReturned: 1050,
      returnDate: '2023-11-25',
      finalWalkDate: '2023-10-28'
    }
  }
];

// ============================================
// PAYMENTS - Generate comprehensive payment history
// ============================================
function generatePayments() {
  const payments = [];
  const startDate = new Date('2020-01-01');
  const endDate = new Date('2025-12-14');

  // Payment configurations for each unit over time
  const paymentConfigs = [
    // Pierce St - Apt 1 (Sarah Mitchell - since April 2020)
    { unitId: 'PIER-126-L-A1', propertyId: 'PIER-126-L', startMonth: '2020-04', rents: [
      { until: '2021-03', amount: 850 },
      { until: '2022-03', amount: 900 },
      { until: '2023-03', amount: 950 },
      { until: '2025-12', amount: 1050 }
    ], tenantName: 'Sarah Mitchell', lateMonths: ['2021-08', '2023-01'] },

    // Pierce St - Apt 2 (David Morrison Mar 2020 - Mar 2021, Jessica Williams Apr 2021 - Aug 2022, Michael Thompson Sep 2022+)
    { unitId: 'PIER-126-L-A2', propertyId: 'PIER-126-L', startMonth: '2020-03', endMonth: '2021-03', rents: [
      { until: '2021-03', amount: 850 }
    ], tenantName: 'David Morrison', lateMonths: ['2020-11', '2021-01', '2021-02', '2021-03'] },
    { unitId: 'PIER-126-L-A2', propertyId: 'PIER-126-L', startMonth: '2021-04', endMonth: '2022-08', rents: [
      { until: '2022-08', amount: 900 }
    ], tenantName: 'Jessica Williams', lateMonths: [] },
    { unitId: 'PIER-126-L-A2', propertyId: 'PIER-126-L', startMonth: '2022-09', rents: [
      { until: '2024-08', amount: 950 },
      { until: '2025-12', amount: 995 }
    ], tenantName: 'Michael Thompson', lateMonths: ['2023-12'] },

    // Pierce St - Apt 3 (Thomas Brown May 2020 - Feb 2024, then Davis family Mar 2024+)
    { unitId: 'PIER-126-L-A3', propertyId: 'PIER-126-L', startMonth: '2020-05', endMonth: '2024-02', rents: [
      { until: '2021-04', amount: 950 },
      { until: '2023-04', amount: 1000 },
      { until: '2024-02', amount: 1050 }
    ], tenantName: 'Thomas Brown', lateMonths: ['2022-07'] },
    { unitId: 'PIER-126-L-A3', propertyId: 'PIER-126-L', startMonth: '2024-03', rents: [
      { until: '2025-12', amount: 1150 }
    ], tenantName: 'Jennifer Davis', lateMonths: [] },

    // Main St - Unit 1 (Robert Anderson Aug 2021+)
    { unitId: 'MAIN-245-A-1', propertyId: 'MAIN-245-A', startMonth: '2021-08', rents: [
      { until: '2023-07', amount: 850 },
      { until: '2024-07', amount: 900 },
      { until: '2025-12', amount: 950 }
    ], tenantName: 'Robert Anderson', lateMonths: ['2022-01', '2024-06'] },

    // Main St - Unit 2 (Michelle Torres Jul 2021 - Dec 2022, Brian Hoffman Jan 2023 - Jun 2024 EVICTED, Linda Garcia Jul 2024 - Oct 2025, then vacant)
    { unitId: 'MAIN-245-A-2', propertyId: 'MAIN-245-A', startMonth: '2021-07', endMonth: '2022-12', rents: [
      { until: '2022-12', amount: 800 }
    ], tenantName: 'Michelle Torres', lateMonths: ['2022-09'] },
    { unitId: 'MAIN-245-A-2', propertyId: 'MAIN-245-A', startMonth: '2023-01', endMonth: '2024-06', rents: [
      { until: '2024-06', amount: 850 }
    ], tenantName: 'Brian Hoffman', lateMonths: ['2023-11', '2023-12', '2024-01', '2024-02', '2024-03', '2024-04'] },
    { unitId: 'MAIN-245-A-2', propertyId: 'MAIN-245-A', startMonth: '2024-07', endMonth: '2025-10', rents: [
      { until: '2025-10', amount: 925 }
    ], tenantName: 'Linda Garcia', lateMonths: [] },

    // Elm St - 1A (Amanda Foster Sep 2022+)
    { unitId: 'ELM-89-P-1A', propertyId: 'ELM-89-P', startMonth: '2022-09', rents: [
      { until: '2023-08', amount: 1200 },
      { until: '2024-08', amount: 1275 },
      { until: '2025-12', amount: 1350 }
    ], tenantName: 'Amanda Foster', lateMonths: [] },

    // Elm St - 1B (Steven Clark Sep 2022 - May 2023, then Watsons Jun 2023+)
    { unitId: 'ELM-89-P-1B', propertyId: 'ELM-89-P', startMonth: '2022-09', endMonth: '2023-05', rents: [
      { until: '2023-05', amount: 1150 }
    ], tenantName: 'Steven Clark', lateMonths: ['2023-03'] },
    { unitId: 'ELM-89-P-1B', propertyId: 'ELM-89-P', startMonth: '2023-06', rents: [
      { until: '2024-05', amount: 1200 },
      { until: '2025-12', amount: 1275 }
    ], tenantName: 'James Watson', lateMonths: [] },

    // Elm St - 2A (Christina Nguyen Sep 2022 - Mar 2023 broke lease, Dr. Kim Apr 2023+)
    { unitId: 'ELM-89-P-2A', propertyId: 'ELM-89-P', startMonth: '2022-09', endMonth: '2023-03', rents: [
      { until: '2023-03', amount: 1250 }
    ], tenantName: 'Christina Nguyen', lateMonths: ['2023-02', '2023-03'] },
    { unitId: 'ELM-89-P-2A', propertyId: 'ELM-89-P', startMonth: '2023-04', rents: [
      { until: '2024-03', amount: 1300 },
      { until: '2025-03', amount: 1350 },
      { until: '2025-12', amount: 1400 }
    ], tenantName: 'Patricia Kim', lateMonths: [] },

    // Elm St - 2B (Ryan Foster Oct 2022 - Aug 2023 bought home, vacant Sep-Dec 2023, Carlos Rodriguez Jan 2024+)
    { unitId: 'ELM-89-P-2B', propertyId: 'ELM-89-P', startMonth: '2022-10', endMonth: '2023-08', rents: [
      { until: '2023-08', amount: 1150 }
    ], tenantName: 'Ryan Foster', lateMonths: [] },
    { unitId: 'ELM-89-P-2B', propertyId: 'ELM-89-P', startMonth: '2024-01', rents: [
      { until: '2025-12', amount: 1250 }
    ], tenantName: 'Carlos Rodriguez', lateMonths: ['2024-09'] },

    // Maple Dr - Unit 1 (Stewarts Nov 2023+)
    { unitId: 'MAPLE-18-W-1', propertyId: 'MAPLE-18-W', startMonth: '2023-11', rents: [
      { until: '2025-12', amount: 1100 }
    ], tenantName: 'Nicole Stewart', lateMonths: [] },

    // Maple Dr - Unit 2 (Andrew Peters Dec 2023+)
    { unitId: 'MAPLE-18-W-2', propertyId: 'MAPLE-18-W', startMonth: '2023-12', rents: [
      { until: '2025-12', amount: 1075 }
    ], tenantName: 'Andrew Peters', lateMonths: ['2024-04'] },

    // Maple Dr - Unit 3 (Murphys Feb 2024+)
    { unitId: 'MAPLE-18-W-3', propertyId: 'MAPLE-18-W', startMonth: '2024-02', rents: [
      { until: '2025-12', amount: 1200 }
    ], tenantName: 'Rachel Murphy', lateMonths: [] },

    // Oak Ave (SOLD) - David Chen Jul 2021 - Jun 2023
    { unitId: 'OAK-52-B-1', propertyId: 'OAK-52-B', startMonth: '2021-07', endMonth: '2023-06', rents: [
      { until: '2022-06', amount: 1400 },
      { until: '2023-06', amount: 1500 }
    ], tenantName: 'David Chen', lateMonths: [], isSold: true },
    // Oak Ave previous tenant Jan 2020 - Jun 2021
    { unitId: 'OAK-52-B-1', propertyId: 'OAK-52-B', startMonth: '2020-02', endMonth: '2021-06', rents: [
      { until: '2021-06', amount: 1350 }
    ], tenantName: 'Maria Santos', lateMonths: ['2020-12', '2021-03'], isSold: true },

    // Cedar Lane - Single Family (Kevin Martinez Feb 2021 - Jan 2023, Daniel Wright Mar 2023+)
    { unitId: 'CEDAR-42-S-MAIN', propertyId: 'CEDAR-42-S', startMonth: '2021-02', endMonth: '2023-01', rents: [
      { until: '2022-01', amount: 1650 },
      { until: '2023-01', amount: 1750 }
    ], tenantName: 'Kevin Martinez', lateMonths: ['2022-06'] },
    { unitId: 'CEDAR-42-S-MAIN', propertyId: 'CEDAR-42-S', startMonth: '2023-03', rents: [
      { until: '2024-02', amount: 1800 },
      { until: '2025-12', amount: 1850 }
    ], tenantName: 'Daniel Wright', lateMonths: [] },

    // River Road - Unit A (Marcus Johnson Jun 2022 - Nov 2023 EVICTED, Samantha Cole Dec 2023+)
    { unitId: 'RIVER-88-G-A', propertyId: 'RIVER-88-G', startMonth: '2022-06', endMonth: '2023-07', rents: [
      { until: '2023-07', amount: 1100 }
    ], tenantName: 'Marcus Johnson', lateMonths: ['2023-04', '2023-05', '2023-06', '2023-07'] },
    // Marcus Johnson stopped paying Aug-Nov 2023 - no payments during eviction
    { unitId: 'RIVER-88-G-A', propertyId: 'RIVER-88-G', startMonth: '2023-12', rents: [
      { until: '2024-11', amount: 1150 },
      { until: '2025-12', amount: 1200 }
    ], tenantName: 'Samantha Cole', lateMonths: [] },

    // River Road - Unit B (Gregory Palmer Jun 2022+ long-term tenant)
    { unitId: 'RIVER-88-G-B', propertyId: 'RIVER-88-G', startMonth: '2022-06', rents: [
      { until: '2023-05', amount: 1100 },
      { until: '2024-05', amount: 1150 },
      { until: '2025-12', amount: 1200 }
    ], tenantName: 'Gregory Palmer', lateMonths: ['2023-01'] }
  ];

  const paymentMethods = ['Check', 'Bank Transfer', 'Venmo', 'Zelle', 'Cash'];

  paymentConfigs.forEach(config => {
    const configStart = new Date(config.startMonth + '-01');
    const configEnd = config.endMonth ? new Date(config.endMonth + '-01') : endDate;

    let currentDate = new Date(configStart);

    while (currentDate <= configEnd && currentDate <= endDate) {
      const monthStr = currentDate.toISOString().slice(0, 7);

      // Find applicable rent amount
      let rentAmount = config.rents[0].amount;
      for (const rentPeriod of config.rents) {
        if (monthStr <= rentPeriod.until) {
          rentAmount = rentPeriod.amount;
          break;
        }
      }

      // Determine if this is a late payment
      const isLate = config.lateMonths.includes(monthStr);

      // Payment date (1st-5th for normal, 8th-15th for late)
      const payDay = isLate ? Math.floor(Math.random() * 8) + 8 : Math.floor(Math.random() * 5) + 1;
      const paymentDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), payDay);

      // Don't add future payments beyond today
      const today = new Date('2025-12-14');
      if (paymentDate <= today) {
        payments.push({
          id: `pay-${config.unitId}-${monthStr}`,
          propertyId: config.propertyId,
          unitId: config.unitId,
          amount: rentAmount,
          date: paymentDate.toISOString().split('T')[0],
          paymentMonth: monthStr,  // Required field for filtering payments by month
          method: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
          type: 'rent',
          notes: isLate ? 'Paid late' : '',
          tenantName: config.tenantName
        });
      }

      // Move to next month
      currentDate.setMonth(currentDate.getMonth() + 1);
    }
  });

  // Add deposit payments for all tenancies
  const depositPayments = [
    // Pierce St - Apt 1
    { id: 'dep-1', propertyId: 'PIER-126-L', unitId: 'PIER-126-L-A1', amount: 850, date: '2020-03-25', type: 'deposit', tenantName: 'Sarah Mitchell', notes: 'Security deposit' },
    // Pierce St - Apt 2 (historical + current)
    { id: 'dep-2a', propertyId: 'PIER-126-L', unitId: 'PIER-126-L-A2', amount: 850, date: '2020-02-25', type: 'deposit', tenantName: 'David Morrison', notes: 'Security deposit' },
    { id: 'dep-2b', propertyId: 'PIER-126-L', unitId: 'PIER-126-L-A2', amount: 900, date: '2021-03-25', type: 'deposit', tenantName: 'Jessica Williams', notes: 'Security deposit' },
    { id: 'dep-2c', propertyId: 'PIER-126-L', unitId: 'PIER-126-L-A2', amount: 950, date: '2022-08-25', type: 'deposit', tenantName: 'Michael Thompson', notes: 'Security deposit' },
    // Pierce St - Apt 3 (historical + current)
    { id: 'dep-3a', propertyId: 'PIER-126-L', unitId: 'PIER-126-L-A3', amount: 950, date: '2020-04-25', type: 'deposit', tenantName: 'Thomas Brown', notes: 'Security deposit' },
    { id: 'dep-3b', propertyId: 'PIER-126-L', unitId: 'PIER-126-L-A3', amount: 1150, date: '2024-02-25', type: 'deposit', tenantName: 'Jennifer Davis', notes: 'Security deposit' },
    // Main St - Unit 1
    { id: 'dep-4', propertyId: 'MAIN-245-A', unitId: 'MAIN-245-A-1', amount: 850, date: '2021-07-28', type: 'deposit', tenantName: 'Robert Anderson', notes: 'Security deposit' },
    // Main St - Unit 2 (historical + current)
    { id: 'dep-4a', propertyId: 'MAIN-245-A', unitId: 'MAIN-245-A-2', amount: 800, date: '2021-06-28', type: 'deposit', tenantName: 'Michelle Torres', notes: 'Security deposit' },
    { id: 'dep-4b', propertyId: 'MAIN-245-A', unitId: 'MAIN-245-A-2', amount: 850, date: '2022-12-28', type: 'deposit', tenantName: 'Brian Hoffman', notes: 'Security deposit' },
    { id: 'dep-4c', propertyId: 'MAIN-245-A', unitId: 'MAIN-245-A-2', amount: 925, date: '2024-06-28', type: 'deposit', tenantName: 'Linda Garcia', notes: 'Security deposit' },
    // Elm St - 1A
    { id: 'dep-5', propertyId: 'ELM-89-P', unitId: 'ELM-89-P-1A', amount: 1200, date: '2022-08-28', type: 'deposit', tenantName: 'Amanda Foster', notes: 'Security deposit' },
    // Elm St - 1B (historical + current)
    { id: 'dep-6a', propertyId: 'ELM-89-P', unitId: 'ELM-89-P-1B', amount: 1150, date: '2022-08-28', type: 'deposit', tenantName: 'Steven Clark', notes: 'Security deposit' },
    { id: 'dep-6b', propertyId: 'ELM-89-P', unitId: 'ELM-89-P-1B', amount: 1200, date: '2023-05-28', type: 'deposit', tenantName: 'James Watson', notes: 'Security deposit' },
    // Elm St - 2A (historical + current)
    { id: 'dep-7a', propertyId: 'ELM-89-P', unitId: 'ELM-89-P-2A', amount: 1250, date: '2022-08-28', type: 'deposit', tenantName: 'Christina Nguyen', notes: 'Security deposit' },
    { id: 'dep-7b', propertyId: 'ELM-89-P', unitId: 'ELM-89-P-2A', amount: 1300, date: '2023-03-28', type: 'deposit', tenantName: 'Patricia Kim', notes: 'Security deposit' },
    // Elm St - 2B (historical + current)
    { id: 'dep-8a', propertyId: 'ELM-89-P', unitId: 'ELM-89-P-2B', amount: 1150, date: '2022-09-25', type: 'deposit', tenantName: 'Ryan Foster', notes: 'Security deposit' },
    { id: 'dep-8b', propertyId: 'ELM-89-P', unitId: 'ELM-89-P-2B', amount: 1250, date: '2023-12-28', type: 'deposit', tenantName: 'Carlos Rodriguez', notes: 'Security deposit' },
    // Maple Dr - all units
    { id: 'dep-9', propertyId: 'MAPLE-18-W', unitId: 'MAPLE-18-W-1', amount: 1100, date: '2023-10-28', type: 'deposit', tenantName: 'Nicole Stewart', notes: 'Security deposit' },
    { id: 'dep-10', propertyId: 'MAPLE-18-W', unitId: 'MAPLE-18-W-2', amount: 1075, date: '2023-11-28', type: 'deposit', tenantName: 'Andrew Peters', notes: 'Security deposit' },
    { id: 'dep-11', propertyId: 'MAPLE-18-W', unitId: 'MAPLE-18-W-3', amount: 1200, date: '2024-01-28', type: 'deposit', tenantName: 'Rachel Murphy', notes: 'Security deposit' },
    // Oak Ave (SOLD) - historical
    { id: 'dep-12a', propertyId: 'OAK-52-B', unitId: 'OAK-52-B-1', amount: 1350, date: '2020-01-28', type: 'deposit', tenantName: 'Maria Santos', notes: 'Security deposit' },
    { id: 'dep-12b', propertyId: 'OAK-52-B', unitId: 'OAK-52-B-1', amount: 1400, date: '2021-06-28', type: 'deposit', tenantName: 'David Chen', notes: 'Security deposit' },
    // Cedar Lane - historical + current
    { id: 'dep-13a', propertyId: 'CEDAR-42-S', unitId: 'CEDAR-42-S-MAIN', amount: 1650, date: '2021-01-28', type: 'deposit', tenantName: 'Kevin Martinez', notes: 'Security deposit' },
    { id: 'dep-13b', propertyId: 'CEDAR-42-S', unitId: 'CEDAR-42-S-MAIN', amount: 1800, date: '2023-02-28', type: 'deposit', tenantName: 'Daniel Wright', notes: 'Security deposit' },
    // River Road - Unit A (eviction + current)
    { id: 'dep-14a', propertyId: 'RIVER-88-G', unitId: 'RIVER-88-G-A', amount: 1100, date: '2022-05-28', type: 'deposit', tenantName: 'Marcus Johnson', notes: 'Security deposit' },
    { id: 'dep-14b', propertyId: 'RIVER-88-G', unitId: 'RIVER-88-G-A', amount: 1150, date: '2023-11-28', type: 'deposit', tenantName: 'Samantha Cole', notes: 'Security deposit' },
    // River Road - Unit B
    { id: 'dep-15', propertyId: 'RIVER-88-G', unitId: 'RIVER-88-G-B', amount: 1100, date: '2022-05-28', type: 'deposit', tenantName: 'Gregory Palmer', notes: 'Security deposit' }
  ];

  // Add paymentMonth to deposits based on date
  payments.push(...depositPayments.map(p => ({
    ...p,
    method: 'Check',
    paymentMonth: p.date.slice(0, 7)  // Extract YYYY-MM from date
  })));

  // Sort by date
  payments.sort((a, b) => new Date(a.date) - new Date(b.date));

  return payments;
}

export const SAMPLE_PAYMENTS = generatePayments();

// ============================================
// REPAIRS - Comprehensive repair history generator
// ============================================
function generateRepairs() {
  const repairs = [];
  let repairId = 1;

  // All properties with their purchase dates and units
  const propertyData = [
    { id: 'PIER-126-L', startDate: '2020-03-15', units: ['PIER-126-L-A1', 'PIER-126-L-A2', 'PIER-126-L-A3'] },
    { id: 'MAIN-245-A', startDate: '2021-06-20', units: ['MAIN-245-A-1', 'MAIN-245-A-2'] },
    { id: 'ELM-89-P', startDate: '2022-08-10', units: ['ELM-89-P-1A', 'ELM-89-P-1B', 'ELM-89-P-2A', 'ELM-89-P-2B'] },
    { id: 'MAPLE-18-W', startDate: '2023-10-01', units: ['MAPLE-18-W-1', 'MAPLE-18-W-2', 'MAPLE-18-W-3'] },
    { id: 'CEDAR-42-S', startDate: '2021-01-15', units: ['CEDAR-42-S-MAIN'] },
    { id: 'RIVER-88-G', startDate: '2022-05-15', units: ['RIVER-88-G-A', 'RIVER-88-G-B'] },
    { id: 'OAK-52-B', startDate: '2020-01-15', endDate: '2023-06-30', units: ['OAK-52-B-1'] } // Sold
  ];

  // Repair templates by category
  const repairTemplates = {
    Plumbing: [
      { title: 'Leaking kitchen faucet', desc: 'Kitchen faucet dripping constantly', cost: [75, 150], days: [1, 3] },
      { title: 'Clogged drain', desc: 'Sink/tub draining slowly', cost: [100, 200], days: [1, 2] },
      { title: 'Running toilet', desc: 'Toilet continuously running, wasting water', cost: [80, 175], days: [1, 2] },
      { title: 'Water heater issues', desc: 'No hot water or insufficient hot water', cost: [150, 450], days: [1, 3] },
      { title: 'Garbage disposal replacement', desc: 'Disposal jammed/not working, needs replacement', cost: [175, 300], days: [2, 5] },
      { title: 'Shower head replacement', desc: 'Old shower head leaking at connection', cost: [50, 100], days: [1, 2] },
      { title: 'Pipe leak under sink', desc: 'Water damage from leaking P-trap', cost: [125, 275], days: [1, 3] },
      { title: 'Toilet replacement', desc: 'Old toilet cracked, needs full replacement', cost: [350, 550], days: [3, 7] }
    ],
    HVAC: [
      { title: 'Furnace not heating', desc: 'Furnace running but not producing heat', cost: [200, 500], days: [1, 2], priority: 'Emergency', winter: true },
      { title: 'AC not cooling', desc: 'Air conditioner not cooling effectively', cost: [175, 400], days: [1, 3], summer: true },
      { title: 'Thermostat replacement', desc: 'Thermostat not responding correctly', cost: [125, 250], days: [1, 3] },
      { title: 'HVAC filter change', desc: 'Routine filter replacement', cost: [0, 50], days: [1, 1] },
      { title: 'Ductwork repair', desc: 'Loose or damaged ductwork causing air loss', cost: [200, 450], days: [2, 5] },
      { title: 'Blower motor repair', desc: 'Blower motor making noise, needs repair', cost: [300, 600], days: [2, 5] }
    ],
    Appliances: [
      { title: 'Refrigerator not cooling', desc: 'Refrigerator not maintaining temperature', cost: [150, 400], days: [1, 5] },
      { title: 'Stove burner not working', desc: 'Electric burner element not heating', cost: [75, 175], days: [2, 5] },
      { title: 'Dishwasher not draining', desc: 'Dishwasher leaving standing water', cost: [125, 275], days: [2, 5] },
      { title: 'Microwave replacement', desc: 'Built-in microwave stopped working', cost: [200, 400], days: [3, 7] },
      { title: 'Washer/dryer repair', desc: 'In-unit washer or dryer not working properly', cost: [150, 350], days: [3, 7] },
      { title: 'Ice maker repair', desc: 'Ice maker not producing ice', cost: [125, 250], days: [3, 7] },
      { title: 'Oven not heating', desc: 'Oven element or ignitor failure', cost: [150, 300], days: [2, 5] }
    ],
    Electrical: [
      { title: 'Outlet not working', desc: 'Electrical outlet has no power', cost: [75, 175], days: [1, 3] },
      { title: 'Light fixture replacement', desc: 'Ceiling light fixture broken or outdated', cost: [100, 250], days: [1, 3] },
      { title: 'Ceiling fan installation', desc: 'New ceiling fan requested/needed', cost: [150, 300], days: [2, 5] },
      { title: 'GFCI outlet replacement', desc: 'GFCI outlet in bathroom/kitchen not working', cost: [100, 175], days: [1, 2] },
      { title: 'Smoke detector replacement', desc: 'Smoke detector chirping or non-functional', cost: [25, 75], days: [1, 2] },
      { title: 'Exhaust fan replacement', desc: 'Bathroom exhaust fan noisy or not working', cost: [125, 250], days: [2, 5] }
    ],
    'Windows/Doors': [
      { title: 'Broken window', desc: 'Window glass cracked or broken', cost: [200, 450], days: [2, 7], priority: 'High' },
      { title: 'Door lock replacement', desc: 'Door lock broken or not secure', cost: [100, 200], days: [1, 3] },
      { title: 'Weatherstripping replacement', desc: 'Drafty windows/doors need new seals', cost: [50, 150], days: [1, 3] },
      { title: 'Screen repair', desc: 'Window or door screen torn', cost: [50, 125], days: [3, 7] },
      { title: 'Sliding door track repair', desc: 'Sliding door difficult to open/close', cost: [100, 225], days: [2, 5] },
      { title: 'Storm door replacement', desc: 'Storm door damaged, needs replacement', cost: [300, 550], days: [3, 10] }
    ],
    Exterior: [
      { title: 'Gutter cleaning', desc: 'Gutters clogged with debris', cost: [100, 250], days: [1, 3], propertyWide: true },
      { title: 'Parking lot repair', desc: 'Potholes or cracks in parking area', cost: [400, 1200], days: [5, 14], propertyWide: true },
      { title: 'Exterior light repair', desc: 'Exterior lighting not working', cost: [75, 175], days: [1, 3], propertyWide: true },
      { title: 'Fence repair', desc: 'Section of fence damaged or loose', cost: [150, 400], days: [3, 7] },
      { title: 'Deck/porch repair', desc: 'Loose boards or railing on deck', cost: [200, 500], days: [3, 10] },
      { title: 'Exterior painting touch-up', desc: 'Peeling paint on exterior trim', cost: [300, 800], days: [5, 14], propertyWide: true }
    ],
    Interior: [
      { title: 'Drywall repair', desc: 'Hole or damage in drywall', cost: [100, 300], days: [2, 5] },
      { title: 'Carpet cleaning', desc: 'Professional carpet cleaning needed', cost: [150, 350], days: [1, 3] },
      { title: 'Floor repair', desc: 'Damaged flooring needs repair', cost: [200, 500], days: [3, 7] },
      { title: 'Interior painting', desc: 'Wall/ceiling needs repainting', cost: [300, 800], days: [3, 7] },
      { title: 'Closet door repair', desc: 'Closet door off track or broken', cost: [75, 175], days: [1, 3] }
    ],
    Bathroom: [
      { title: 'Bathroom caulk replacement', desc: 'Caulk around tub cracking, risk of water damage', cost: [75, 150], days: [1, 3] },
      { title: 'Vanity repair', desc: 'Bathroom vanity door or drawer broken', cost: [100, 250], days: [2, 5] },
      { title: 'Exhaust fan upgrade', desc: 'Bathroom fan noisy, upgrading to quieter model', cost: [150, 275], days: [2, 5] },
      { title: 'Tile grout repair', desc: 'Grout in shower cracking or moldy', cost: [150, 350], days: [2, 5] },
      { title: 'Medicine cabinet replacement', desc: 'Medicine cabinet mirror broken', cost: [100, 225], days: [2, 5] }
    ]
  };

  const vendors = {
    Plumbing: ['ABC Plumbing', 'MaineDrain Plumbing', 'Quick Fix Plumbers', 'Pro Plumbers Inc'],
    HVAC: ['Comfort Heating & Cooling', 'Maine HVAC Services', 'Climate Control Co', 'Heating Solutions'],
    Appliances: ['Appliance Pro', 'Maine Appliance Repair', 'Fix-It Appliances', 'Home Appliance Service'],
    Electrical: ['Sparky Electric', 'Maine Electrical Services', 'Bright Electric', 'Power Pro Electric'],
    'Windows/Doors': ['Glass Experts LLC', 'Window World Maine', 'Door Doctor', 'Clear View Glass'],
    Exterior: ['Maine Paving Co', 'Green Thumb Landscaping', 'Property Maintenance Plus', 'Exterior Solutions'],
    Interior: ['Handyman Services', 'Interior Pros', 'Fix-All Maintenance', 'Property Care Services'],
    Bathroom: ['Bath Specialists', 'Handyman Services', 'Tile & More', 'Pro Maintenance']
  };

  const priorities = ['Low', 'Medium', 'High', 'Emergency'];

  // Generate repairs year by year
  for (let year = 2020; year <= 2025; year++) {
    // Target ~20 repairs per year
    const targetRepairs = year === 2025 ? 15 : 20; // Fewer for current year
    let yearRepairs = 0;

    propertyData.forEach(property => {
      const propStart = new Date(property.startDate);
      const propEnd = property.endDate ? new Date(property.endDate) : new Date('2025-12-31');

      // Skip if property not owned in this year
      if (propStart.getFullYear() > year) return;
      if (propEnd.getFullYear() < year) return;

      // Calculate proportional repairs for this property
      const repairsForProp = Math.ceil(targetRepairs / propertyData.filter(p => {
        const start = new Date(p.startDate);
        const end = p.endDate ? new Date(p.endDate) : new Date('2025-12-31');
        return start.getFullYear() <= year && end.getFullYear() >= year;
      }).length);

      for (let i = 0; i < repairsForProp && yearRepairs < targetRepairs; i++) {
        // Pick random category
        const categories = Object.keys(repairTemplates);
        const category = categories[Math.floor(Math.random() * categories.length)];
        const templates = repairTemplates[category];
        const template = templates[Math.floor(Math.random() * templates.length)];

        // Pick random month (weighted for seasonal if applicable)
        let month;
        if (template.winter) {
          month = [0, 1, 2, 10, 11][Math.floor(Math.random() * 5)]; // Jan-Mar, Nov-Dec
        } else if (template.summer) {
          month = [5, 6, 7][Math.floor(Math.random() * 3)]; // Jun-Aug
        } else {
          month = Math.floor(Math.random() * 12);
        }

        // Adjust month for property ownership period
        const startMonth = propStart.getFullYear() === year ? propStart.getMonth() : 0;
        const endMonth = propEnd.getFullYear() === year ? propEnd.getMonth() : 11;
        if (month < startMonth) month = startMonth;
        if (month > endMonth) month = endMonth;

        const day = Math.floor(Math.random() * 25) + 1;
        const reportDate = new Date(year, month, day);

        // Skip future dates
        if (reportDate > new Date('2025-12-14')) continue;

        // Pick unit (or null for property-wide)
        const unitId = template.propertyWide ? null : property.units[Math.floor(Math.random() * property.units.length)];

        // Determine status based on date
        let status, dateCompleted, cost;
        const daysSinceReport = Math.floor((new Date('2025-12-14') - reportDate) / (1000 * 60 * 60 * 24));

        if (daysSinceReport < 7 && Math.random() > 0.5) {
          // Recent - might be pending or in progress
          if (Math.random() > 0.5) {
            status = 'Pending';
            dateCompleted = null;
            cost = null;
          } else {
            status = 'In Progress';
            dateCompleted = null;
            cost = template.cost[0] + Math.floor(Math.random() * (template.cost[1] - template.cost[0]));
          }
        } else {
          status = 'Completed';
          const completionDays = template.days[0] + Math.floor(Math.random() * (template.days[1] - template.days[0]));
          dateCompleted = new Date(reportDate);
          dateCompleted.setDate(dateCompleted.getDate() + completionDays);
          if (dateCompleted > new Date('2025-12-14')) {
            status = 'In Progress';
            dateCompleted = null;
          }
          cost = template.cost[0] + Math.floor(Math.random() * (template.cost[1] - template.cost[0]));
        }

        const priority = template.priority || priorities[Math.floor(Math.random() * 3)]; // Usually not emergency
        const vendor = vendors[category][Math.floor(Math.random() * vendors[category].length)];

        repairs.push({
          id: `repair-${repairId++}`,
          propertyId: property.id,
          unitId,
          title: template.title,
          description: template.desc,
          category,
          priority,
          status,
          date: reportDate.toISOString().split('T')[0],
          dateReported: reportDate.toISOString().split('T')[0],
          dateCompleted: dateCompleted ? dateCompleted.toISOString().split('T')[0] : null,
          cost,
          vendor: status === 'Pending' ? null : vendor,
          photos: [],
          notes: ''
        });

        yearRepairs++;
      }
    });
  }

  // Add specific notable repairs for demo scenarios
  const notableRepairs = [
    // Emergency furnace failure
    {
      id: `repair-${repairId++}`,
      propertyId: 'PIER-126-L',
      unitId: 'PIER-126-L-A2',
      title: 'Emergency furnace failure',
      description: 'Furnace stopped working completely during cold snap. Temperature dropped to 45°F in unit.',
      category: 'HVAC',
      priority: 'Emergency',
      status: 'Completed',
      date: '2023-01-15',
      dateReported: '2023-01-15',
      dateCompleted: '2023-01-15',
      cost: 850,
      vendor: 'Comfort Heating & Cooling',
      photos: [],
      notes: 'Emergency same-day service. Heat exchanger cracked. Installed new furnace.'
    },
    // Water damage from burst pipe
    {
      id: `repair-${repairId++}`,
      propertyId: 'ELM-89-P',
      unitId: null,
      title: 'Burst pipe water damage',
      description: 'Pipe burst in basement causing water damage to common area.',
      category: 'Plumbing',
      priority: 'Emergency',
      status: 'Completed',
      date: '2024-02-05',
      dateReported: '2024-02-05',
      dateCompleted: '2024-02-12',
      cost: 3500,
      vendor: 'ABC Plumbing',
      photos: [],
      notes: 'Emergency repair plus water mitigation. Insurance claim filed.'
    },
    // Eviction unit turnover repairs (River Road)
    {
      id: `repair-${repairId++}`,
      propertyId: 'RIVER-88-G',
      unitId: 'RIVER-88-G-A',
      title: 'Unit turnover - wall repair',
      description: 'Extensive drywall repair needed after eviction. Multiple large holes.',
      category: 'Interior',
      priority: 'High',
      status: 'Completed',
      date: '2023-12-01',
      dateReported: '2023-12-01',
      dateCompleted: '2023-12-05',
      cost: 650,
      vendor: 'Interior Pros',
      photos: [],
      notes: 'Post-eviction repairs. Charged to former tenant.'
    },
    {
      id: `repair-${repairId++}`,
      propertyId: 'RIVER-88-G',
      unitId: 'RIVER-88-G-A',
      title: 'Unit turnover - flooring replacement',
      description: 'LVP flooring installation after eviction damage.',
      category: 'Interior',
      priority: 'High',
      status: 'Completed',
      date: '2023-12-03',
      dateReported: '2023-12-03',
      dateCompleted: '2023-12-08',
      cost: 1800,
      vendor: 'Floor Masters',
      photos: [],
      notes: 'New flooring throughout unit. Old carpet destroyed.'
    },
    {
      id: `repair-${repairId++}`,
      propertyId: 'RIVER-88-G',
      unitId: 'RIVER-88-G-A',
      title: 'Unit turnover - toilet replacement',
      description: 'Toilet damaged beyond repair during eviction.',
      category: 'Plumbing',
      priority: 'High',
      status: 'Completed',
      date: '2023-12-02',
      dateReported: '2023-12-02',
      dateCompleted: '2023-12-03',
      cost: 425,
      vendor: 'ABC Plumbing',
      photos: [],
      notes: 'New toilet installed.'
    }
  ];

  repairs.push(...notableRepairs);

  // Sort by date
  repairs.sort((a, b) => new Date(a.date) - new Date(b.date));

  return repairs;
}

export const SAMPLE_REPAIRS = generateRepairs();

// ============================================
// LOAD SAMPLE DATA FUNCTION
// ============================================
export const loadSampleData = (
  setProperties,
  setTenants,
  setPayments,
  setRepairs,
  updatePreferences,
  currentPropertiesCount,
  setSoldProperties = null,
  setTenantHistory = null
) => {
  try {
    // Set active properties
    setProperties(SAMPLE_PROPERTIES);

    // Set tenants
    setTenants(SAMPLE_TENANTS);

    // Set payments
    setPayments(SAMPLE_PAYMENTS);

    // Set repairs
    setRepairs(SAMPLE_REPAIRS);

    // Set sold properties if function provided
    if (setSoldProperties) {
      setSoldProperties(SAMPLE_SOLD_PROPERTIES);
    }

    // Set tenant history if function provided
    if (setTenantHistory) {
      setTenantHistory(SAMPLE_TENANT_HISTORY);
    }

    // Update preferences
    updatePreferences({
      isUsingDemoData: true,
      wizardCompleted: true,
      wizardCompletedAt: new Date().toISOString()
    });

    return { success: true, message: 'Sample data loaded successfully' };
  } catch (error) {
    console.error('Error loading sample data:', error);
    return { success: false, message: error.message };
  }
};

// Export payment count for reference
export const SAMPLE_DATA_STATS = {
  properties: SAMPLE_PROPERTIES.length,
  soldProperties: SAMPLE_SOLD_PROPERTIES.length,
  units: SAMPLE_PROPERTIES.reduce((sum, p) => sum + (p.units?.length || 0), 0),
  tenants: Object.keys(SAMPLE_TENANTS).length,
  tenantHistory: SAMPLE_TENANT_HISTORY.length,
  payments: SAMPLE_PAYMENTS.length,
  repairs: SAMPLE_REPAIRS.length,
  propertyInspections: SAMPLE_PROPERTIES.reduce((sum, p) => sum + (p.inspections?.length || 0), 0),
  unitInspections: SAMPLE_PROPERTIES.reduce((sum, p) =>
    sum + p.units.reduce((uSum, u) => uSum + (u.inspections?.length || 0), 0), 0),
  moveInInspections: Object.values(SAMPLE_TENANTS).reduce((sum, t) =>
    sum + (t.inspections?.filter(i => i.type === 'move-in')?.length || 0), 0),
  moveOutInspections: SAMPLE_TENANT_HISTORY.reduce((sum, t) =>
    sum + (t.inspections?.filter(i => i.type === 'move-out')?.length || 0), 0),
  dateRange: 'January 2020 - December 2025'
};
