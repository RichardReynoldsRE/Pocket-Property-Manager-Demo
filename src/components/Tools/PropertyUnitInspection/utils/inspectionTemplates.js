/**
 * Inspection Templates for Property and Unit Inspections
 * Based on Maine landlord inspection requirements
 */

// Seasonal Property Inspection - 5 Sections, 35 Items
export const PROPERTY_INSPECTION_SECTIONS = [
  {
    id: 'roof-exterior',
    name: 'Roof & Exterior',
    items: [
      { id: 'roof', name: 'Roof', description: 'Visible damage, missing shingles' },
      { id: 'gutters', name: 'Gutters & Downspouts', description: 'Clear, secure' },
      { id: 'chimney', name: 'Chimney/Vents', description: 'Condition and cap' },
      { id: 'siding', name: 'Siding/Exterior Walls', description: 'Damage, paint condition' },
      { id: 'foundation', name: 'Foundation', description: 'Cracks, settling' },
      { id: 'grading', name: 'Grading & Drainage', description: 'Water flow away from building' }
    ]
  },
  {
    id: 'doors-windows',
    name: 'Doors & Windows',
    items: [
      { id: 'entry-doors', name: 'Entry Doors (all units)', description: 'Locks, weatherstripping' },
      { id: 'common-doors', name: 'Common Area Doors', description: 'Function and security' },
      { id: 'storm-doors', name: 'Storm/Screen Doors', description: 'Seasonal condition' },
      { id: 'windows-exterior', name: 'Windows (exterior)', description: 'Seals, frames, glass' },
      { id: 'weather-stripping', name: 'Weather Stripping/Seals', description: 'Energy efficiency' }
    ]
  },
  {
    id: 'grounds-parking',
    name: 'Grounds & Parking',
    items: [
      { id: 'driveway', name: 'Driveway/Parking Lot', description: 'Cracks, potholes' },
      { id: 'walkways', name: 'Walkways & Sidewalks', description: 'Trip hazards, condition' },
      { id: 'steps-handrails', name: 'Steps & Handrails', description: 'Safety and stability' },
      { id: 'fencing', name: 'Fencing/Gates', description: 'Security and condition' },
      { id: 'landscaping', name: 'Landscaping/Tree Trimming', description: 'Overgrowth, hazards' },
      { id: 'lawn-snow', name: 'Lawn/Snow Removal Needs', description: 'Seasonal maintenance' },
      { id: 'exterior-lighting', name: 'Exterior Lighting', description: 'Function and coverage' },
      { id: 'mailboxes', name: 'Mailboxes', description: 'Condition and security' },
      { id: 'signage', name: 'Signage/House Numbers', description: 'Visibility and condition' },
      { id: 'trash-area', name: 'Trash/Dumpster Area', description: 'Cleanliness, accessibility' }
    ]
  },
  {
    id: 'common-areas',
    name: 'Common Areas',
    items: [
      { id: 'hallways', name: 'Hallways & Stairwells', description: 'Lighting, cleanliness' },
      { id: 'common-lighting', name: 'Common Lighting', description: 'All fixtures working' },
      { id: 'entry-foyer', name: 'Entry/Foyer', description: 'Condition and security' },
      { id: 'laundry-room', name: 'Laundry Room', description: 'Equipment, drainage' },
      { id: 'storage-areas', name: 'Storage Areas', description: 'Security, organization' },
      { id: 'basement', name: 'Basement/Mechanical Room', description: 'Moisture, access' },
      { id: 'fire-extinguishers', name: 'Fire Extinguishers', description: 'Charged and dated' },
      { id: 'exit-signs', name: 'Exit Signs & Emergency Lights', description: 'Function test' },
      { id: 'smoke-co-common', name: 'Smoke/CO Detectors (common)', description: 'Test and battery' }
    ]
  },
  {
    id: 'building-systems',
    name: 'Building Systems',
    items: [
      { id: 'hvac-filter', name: 'HVAC Filter', description: 'Replace if needed' },
      { id: 'water-heater-main', name: 'Water Heater', description: 'Leaks, temp setting' },
      { id: 'sump-pump', name: 'Sump Pump', description: 'Test operation' },
      { id: 'hose-bibs', name: 'Exterior Hose Bibs', description: 'Winterize/check' },
      { id: 'boiler-furnace', name: 'Boiler/Furnace', description: 'Service due?' }
    ]
  }
]

// Annual Unit Inspection - 5 Sections, 26 Items
export const UNIT_INSPECTION_SECTIONS = [
  {
    id: 'safety',
    name: 'Safety',
    items: [
      { id: 'smoke-detector', name: 'Smoke Detector(s)', description: 'Test & battery' },
      { id: 'co-detector', name: 'CO Detector', description: 'Test & battery' },
      { id: 'fire-extinguisher', name: 'Fire Extinguisher', description: 'If provided' }
    ]
  },
  {
    id: 'plumbing',
    name: 'Plumbing',
    items: [
      { id: 'kitchen-sink-leaks', name: 'Leaks Under Kitchen Sink', description: 'Check pipes and connections' },
      { id: 'bathroom-sink-leaks', name: 'Leaks Under Bathroom Sink(s)', description: 'Check all bathrooms' },
      { id: 'toilet', name: 'Toilet Running/Leaking', description: 'Base and tank' },
      { id: 'faucets', name: 'Dripping Faucets', description: 'All sinks and tub' },
      { id: 'caulking', name: 'Caulking', description: 'Tub/shower/sink' },
      { id: 'water-heater-unit', name: 'Water Heater', description: 'If in unit' }
    ]
  },
  {
    id: 'hvac',
    name: 'HVAC',
    items: [
      { id: 'hvac-filter-unit', name: 'HVAC Filter', description: 'Replace if needed' },
      { id: 'vents', name: 'Vents Clear/Unobstructed', description: 'Check all vents' },
      { id: 'thermostat', name: 'Thermostat Working', description: 'Test operation' }
    ]
  },
  {
    id: 'appliances',
    name: 'Appliances',
    items: [
      { id: 'refrigerator', name: 'Refrigerator', description: 'Seals, drip pan' },
      { id: 'stove', name: 'Stove/Oven', description: 'Burners working' },
      { id: 'exhaust-fan', name: 'Exhaust Fan', description: 'Range hood' },
      { id: 'dishwasher', name: 'Dishwasher', description: 'Leaks, drainage' },
      { id: 'garbage-disposal', name: 'Garbage Disposal', description: 'Operation' },
      { id: 'washer-dryer', name: 'Washer/Dryer', description: 'If in unit' },
      { id: 'dryer-vent', name: 'Dryer Vent', description: 'Clear of lint' }
    ]
  },
  {
    id: 'general-condition',
    name: 'General Condition',
    items: [
      { id: 'windows', name: 'Windows', description: 'Open/close/lock' },
      { id: 'doors', name: 'Doors', description: 'Close & latch properly' },
      { id: 'outlets', name: 'Outlets & Switches', description: 'All working' },
      { id: 'pests', name: 'Signs of Pests/Rodents', description: 'Droppings, damage' },
      { id: 'mold', name: 'Signs of Mold/Moisture', description: 'Stains, odors' },
      { id: 'ceiling-walls', name: 'Ceiling/Walls', description: 'Stains, damage' },
      { id: 'floors', name: 'Floors', description: 'Damage, trip hazards' }
    ]
  }
]

// Seasons for property inspections
export const SEASONS = [
  { id: 'spring', name: 'Spring', months: 'March - May', icon: '🌸' },
  { id: 'summer', name: 'Summer', months: 'June - August', icon: '☀️' },
  { id: 'fall', name: 'Fall', months: 'September - November', icon: '🍂' },
  { id: 'winter', name: 'Winter', months: 'December - February', icon: '❄️' }
]

// Status options for property inspection items
export const PROPERTY_STATUS_OPTIONS = [
  { id: 'ok', label: 'OK', color: 'green' },
  { id: 'action-needed', label: 'Action Needed', color: 'red' }
]

// Status options for unit inspection items
export const UNIT_STATUS_OPTIONS = [
  { id: 'ok', label: 'OK', color: 'green' },
  { id: 'needs-attention', label: 'Needs Attention', color: 'amber' }
]

/**
 * Get the current season based on date
 */
export const getCurrentSeason = (date = new Date()) => {
  const month = date.getMonth() + 1 // 1-12
  if (month >= 3 && month <= 5) return 'spring'
  if (month >= 6 && month <= 8) return 'summer'
  if (month >= 9 && month <= 11) return 'fall'
  return 'winter'
}

/**
 * Create a new property inspection record
 */
export const createPropertyInspectionRecord = (season, inspectorName = '') => {
  const sections = {}

  PROPERTY_INSPECTION_SECTIONS.forEach(section => {
    const items = {}
    section.items.forEach(item => {
      items[item.id] = {
        status: '',
        actionNeeded: '',
        photos: []
      }
    })
    sections[section.id] = {
      id: section.id,
      name: section.name,
      items
    }
  })

  return {
    id: `prop-insp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type: 'seasonal-property',
    season,
    inspectionDate: new Date().toISOString().split('T')[0],
    inspectorName,
    sections,
    maintenanceNotes: '',
    signatures: {
      inspector: { signed: false, signatureImage: null, date: '' }
    },
    createdAt: new Date().toISOString(),
    editHistory: []
  }
}

/**
 * Create a new unit inspection record
 */
export const createUnitInspectionRecord = (inspectorName = '', tenantName = '') => {
  const sections = {}

  UNIT_INSPECTION_SECTIONS.forEach(section => {
    const items = {}
    section.items.forEach(item => {
      items[item.id] = {
        status: '',
        notes: '',
        photos: []
      }
    })
    sections[section.id] = {
      id: section.id,
      name: section.name,
      items
    }
  })

  return {
    id: `unit-insp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type: 'annual-unit',
    inspectionDate: new Date().toISOString().split('T')[0],
    inspectorName,
    tenantName,
    tenantPresent: true,
    sections,
    maintenanceNotes: '',
    signatures: {
      inspector: { signed: false, signatureImage: null, date: '' },
      tenant: { signed: false, signatureImage: null, date: '' }
    },
    createdAt: new Date().toISOString(),
    editHistory: []
  }
}

/**
 * Generate wizard steps for property inspection
 */
export const generatePropertyWizardSteps = () => {
  const steps = [
    { id: 'property-select', type: 'property-select', label: 'Property' },
    { id: 'season-select', type: 'season-select', label: 'Season' }
  ]

  PROPERTY_INSPECTION_SECTIONS.forEach(section => {
    steps.push({
      id: section.id,
      type: 'section',
      sectionId: section.id,
      label: section.name
    })
  })

  steps.push(
    { id: 'review', type: 'review', label: 'Review' },
    { id: 'signature', type: 'signature', label: 'Sign' }
  )

  return steps
}

/**
 * Generate wizard steps for unit inspection
 */
export const generateUnitWizardSteps = () => {
  const steps = [
    { id: 'unit-select', type: 'unit-select', label: 'Unit' }
  ]

  UNIT_INSPECTION_SECTIONS.forEach(section => {
    steps.push({
      id: section.id,
      type: 'section',
      sectionId: section.id,
      label: section.name
    })
  })

  steps.push(
    { id: 'review', type: 'review', label: 'Review' },
    { id: 'signature', type: 'signature', label: 'Sign' }
  )

  return steps
}
