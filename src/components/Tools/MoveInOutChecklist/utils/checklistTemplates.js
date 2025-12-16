// Condition ratings for checklist items
export const CONDITIONS = {
  E: { value: 'E', label: 'Excellent', description: 'Like new, no wear', color: 'green' },
  G: { value: 'G', label: 'Good', description: 'Minor wear, fully functional', color: 'blue' },
  F: { value: 'F', label: 'Fair', description: 'Moderate wear, works but shows use', color: 'yellow' },
  P: { value: 'P', label: 'Poor', description: 'Significant wear or damage', color: 'red' },
  NA: { value: 'NA', label: 'N/A', description: 'Not applicable to this unit', color: 'gray' }
}

export const CONDITION_ORDER = ['E', 'G', 'F', 'P', 'NA']

// Kitchen items (16 items)
export const KITCHEN_ITEMS = [
  { id: 'kitchen-floors', name: 'Floors', category: 'surfaces' },
  { id: 'kitchen-walls-ceiling', name: 'Walls/Ceiling', category: 'surfaces' },
  { id: 'kitchen-light-fixtures', name: 'Light Fixtures', category: 'electrical' },
  { id: 'kitchen-outlets', name: 'Electrical Outlets', category: 'electrical' },
  { id: 'kitchen-windows', name: 'Windows/Screens', category: 'windows' },
  { id: 'kitchen-window-coverings', name: 'Window Coverings', category: 'windows' },
  { id: 'kitchen-countertops', name: 'Countertops', category: 'surfaces' },
  { id: 'kitchen-cabinets', name: 'Cabinets', category: 'storage' },
  { id: 'kitchen-sink', name: 'Sink & Faucet', category: 'plumbing' },
  { id: 'kitchen-disposal', name: 'Garbage Disposal', category: 'appliances' },
  { id: 'kitchen-dishwasher', name: 'Dishwasher', category: 'appliances' },
  { id: 'kitchen-refrigerator', name: 'Refrigerator', category: 'appliances' },
  { id: 'kitchen-freezer', name: 'Freezer', category: 'appliances' },
  { id: 'kitchen-stove', name: 'Stove/Oven', category: 'appliances' },
  { id: 'kitchen-range-hood', name: 'Range Hood', category: 'appliances' },
  { id: 'kitchen-microwave', name: 'Microwave', category: 'appliances' }
]

// Living/Dining Room items (9 items)
export const LIVING_DINING_ITEMS = [
  { id: 'living-floors', name: 'Floors/Carpet', category: 'surfaces' },
  { id: 'living-walls-ceiling', name: 'Walls/Ceiling', category: 'surfaces' },
  { id: 'living-light-fixtures', name: 'Light Fixtures', category: 'electrical' },
  { id: 'living-outlets', name: 'Electrical Outlets', category: 'electrical' },
  { id: 'living-windows', name: 'Windows/Screens', category: 'windows' },
  { id: 'living-window-coverings', name: 'Window Coverings', category: 'windows' },
  { id: 'living-doors', name: 'Doors/Hardware', category: 'doors' },
  { id: 'living-closet', name: 'Closet', category: 'storage' },
  { id: 'living-fireplace', name: 'Fireplace', category: 'features' }
]

// Bedroom items (8 items per bedroom)
export const BEDROOM_ITEMS = [
  { id: 'bedroom-floors', name: 'Floors/Carpet', category: 'surfaces' },
  { id: 'bedroom-walls-ceiling', name: 'Walls/Ceiling', category: 'surfaces' },
  { id: 'bedroom-light-fixtures', name: 'Light Fixtures', category: 'electrical' },
  { id: 'bedroom-outlets', name: 'Electrical Outlets', category: 'electrical' },
  { id: 'bedroom-windows', name: 'Windows/Screens', category: 'windows' },
  { id: 'bedroom-window-coverings', name: 'Window Coverings', category: 'windows' },
  { id: 'bedroom-doors', name: 'Doors/Hardware', category: 'doors' },
  { id: 'bedroom-closet', name: 'Closet Doors/Shelves', category: 'storage' }
]

// Bathroom items (13 items per bathroom)
export const BATHROOM_ITEMS = [
  { id: 'bathroom-floors', name: 'Floors', category: 'surfaces' },
  { id: 'bathroom-walls-ceiling', name: 'Walls/Ceiling', category: 'surfaces' },
  { id: 'bathroom-light-fixtures', name: 'Light Fixtures', category: 'electrical' },
  { id: 'bathroom-outlets', name: 'Electrical Outlets', category: 'electrical' },
  { id: 'bathroom-exhaust-fan', name: 'Exhaust Fan', category: 'ventilation' },
  { id: 'bathroom-mirror', name: 'Mirror/Medicine Cabinet', category: 'fixtures' },
  { id: 'bathroom-sink', name: 'Sink & Faucet', category: 'plumbing' },
  { id: 'bathroom-countertop', name: 'Countertop/Vanity', category: 'surfaces' },
  { id: 'bathroom-toilet', name: 'Toilet', category: 'plumbing' },
  { id: 'bathroom-tub-shower', name: 'Bathtub/Shower', category: 'plumbing' },
  { id: 'bathroom-shower-door', name: 'Shower Door/Curtain Rod', category: 'fixtures' },
  { id: 'bathroom-towel-bars', name: 'Towel Bars/Hooks', category: 'fixtures' },
  { id: 'bathroom-tp-holder', name: 'Toilet Paper Holder', category: 'fixtures' }
]

// Exterior items (10 items)
export const EXTERIOR_ITEMS = [
  { id: 'exterior-entry-door', name: 'Entry Door(s)', category: 'doors' },
  { id: 'exterior-doorbell', name: 'Doorbell', category: 'electrical' },
  { id: 'exterior-porch-deck', name: 'Porch/Deck', category: 'structures' },
  { id: 'exterior-patio-balcony', name: 'Patio/Balcony', category: 'structures' },
  { id: 'exterior-yard', name: 'Yard/Landscaping', category: 'grounds' },
  { id: 'exterior-garage-door', name: 'Garage Door', category: 'garage' },
  { id: 'exterior-garage-floor', name: 'Garage Floor', category: 'garage' },
  { id: 'exterior-driveway', name: 'Driveway/Parking', category: 'grounds' },
  { id: 'exterior-mailbox', name: 'Mailbox', category: 'features' },
  { id: 'exterior-lighting', name: 'Exterior Lighting', category: 'electrical' }
]

// General/Safety items (10 items)
export const GENERAL_SAFETY_ITEMS = [
  { id: 'general-smoke-detectors', name: 'Smoke Detectors', category: 'safety' },
  { id: 'general-co-detectors', name: 'Carbon Monoxide Detectors', category: 'safety' },
  { id: 'general-thermostat', name: 'Thermostat', category: 'hvac' },
  { id: 'general-hvac-filter', name: 'HVAC Filter', category: 'hvac' },
  { id: 'general-water-heater', name: 'Water Heater', category: 'utilities' },
  { id: 'general-washer', name: 'Washer/Dryer', category: 'appliances' },
  { id: 'general-washer-hookups', name: 'Washer/Dryer Hookups', category: 'utilities' },
  { id: 'general-keys', name: 'Keys Provided', category: 'access' },
  { id: 'general-garage-remotes', name: 'Garage Remotes', category: 'access' },
  { id: 'general-other', name: 'Other', category: 'misc' }
]

// Section templates with metadata
export const SECTION_TEMPLATES = {
  kitchen: {
    id: 'kitchen',
    name: 'Kitchen',
    type: 'kitchen',
    icon: 'ChefHat',
    items: KITCHEN_ITEMS
  },
  livingDining: {
    id: 'living-dining',
    name: 'Living Room / Dining Area',
    type: 'living',
    icon: 'Sofa',
    items: LIVING_DINING_ITEMS
  },
  bedroom: {
    id: 'bedroom',
    name: 'Bedroom',
    type: 'bedroom',
    icon: 'Bed',
    items: BEDROOM_ITEMS
  },
  bathroom: {
    id: 'bathroom',
    name: 'Bathroom',
    type: 'bathroom',
    icon: 'Bath',
    items: BATHROOM_ITEMS
  },
  exterior: {
    id: 'exterior',
    name: 'Exterior / Garage',
    type: 'exterior',
    icon: 'Home',
    items: EXTERIOR_ITEMS
  },
  generalSafety: {
    id: 'general-safety',
    name: 'General / Safety',
    type: 'general',
    icon: 'Shield',
    items: GENERAL_SAFETY_ITEMS
  }
}

// Create a section instance with unique IDs for numbered rooms
export const createSection = (template, number = null) => {
  const suffix = number ? `-${number}` : ''
  const displayNumber = number ? ` ${number}` : ''

  return {
    id: `${template.id}${suffix}`,
    name: `${template.name}${displayNumber}`,
    type: template.type,
    icon: template.icon,
    items: template.items.map(item => ({
      ...item,
      id: `${item.id}${suffix}`
    }))
  }
}

// Initialize empty item data
export const createEmptyItemData = () => ({
  condition: '',
  notes: '',
  photos: []
})

// Initialize section data with empty items
export const initializeSectionData = (section) => {
  const items = {}
  section.items.forEach(item => {
    items[item.id] = createEmptyItemData()
  })
  return {
    id: section.id,
    name: section.name,
    type: section.type,
    items
  }
}

// Create a new inspection record
export const createInspectionRecord = (type, sections) => {
  const sectionData = {}
  sections.forEach(section => {
    sectionData[section.id] = initializeSectionData(section)
  })

  return {
    id: `insp-${Date.now()}`,
    type, // 'move-in' or 'move-out'
    inspectionDate: new Date().toISOString().split('T')[0],
    conductedBy: '',
    tenantPresent: true,
    sections: sectionData,
    meterReadings: {
      electric: '',
      gas: '',
      water: ''
    },
    signatures: {
      tenant: { signed: false, date: '' },
      landlord: { signed: false, date: '' }
    },
    generalNotes: '',
    createdAt: new Date().toISOString(),
    // Move-out specific fields
    moveInInspectionId: null,
    comparisonSummary: null
  }
}

export default {
  CONDITIONS,
  CONDITION_ORDER,
  KITCHEN_ITEMS,
  LIVING_DINING_ITEMS,
  BEDROOM_ITEMS,
  BATHROOM_ITEMS,
  EXTERIOR_ITEMS,
  GENERAL_SAFETY_ITEMS,
  SECTION_TEMPLATES,
  createSection,
  createEmptyItemData,
  initializeSectionData,
  createInspectionRecord
}
