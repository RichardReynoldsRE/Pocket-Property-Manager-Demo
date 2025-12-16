import { useMemo } from 'react'
import { SECTION_TEMPLATES, createSection } from '../utils/checklistTemplates'

/**
 * Hook to generate dynamic room sections based on unit configuration
 * @param {Object} unit - Unit object with beds and baths properties
 * @returns {Array} Array of section objects with items for inspection
 */
export default function useDynamicRooms(unit) {
  const sections = useMemo(() => {
    if (!unit) return []

    const rooms = []

    // 1. Kitchen (always included)
    rooms.push(createSection(SECTION_TEMPLATES.kitchen))

    // 2. Living/Dining (always included)
    rooms.push(createSection(SECTION_TEMPLATES.livingDining))

    // 3. Bedrooms - based on unit.beds count
    const bedroomCount = Math.max(1, parseInt(unit.beds) || 1)
    for (let i = 1; i <= bedroomCount; i++) {
      rooms.push(createSection(SECTION_TEMPLATES.bedroom, i))
    }

    // 4. Bathrooms - based on unit.baths count
    // Handle fractional baths (e.g., 1.5 baths = 2 bathrooms, with one being partial)
    const bathCount = Math.max(1, Math.ceil(parseFloat(unit.baths) || 1))
    for (let i = 1; i <= bathCount; i++) {
      const section = createSection(SECTION_TEMPLATES.bathroom, i)
      // Mark as half bath if it's the last one and there's a fractional bath
      const totalBaths = parseFloat(unit.baths) || 1
      if (i === bathCount && totalBaths % 1 !== 0) {
        section.name = `Half Bath ${i}`
        section.isHalfBath = true
      }
      rooms.push(section)
    }

    // 5. Exterior/Garage (always included)
    rooms.push(createSection(SECTION_TEMPLATES.exterior))

    // 6. General/Safety (always included)
    rooms.push(createSection(SECTION_TEMPLATES.generalSafety))

    return rooms
  }, [unit?.id, unit?.beds, unit?.baths])

  return sections
}

/**
 * Get the total number of inspection items across all sections
 * @param {Array} sections - Array of section objects
 * @returns {number} Total item count
 */
export function getTotalItemCount(sections) {
  return sections.reduce((total, section) => total + section.items.length, 0)
}

/**
 * Get a summary of room counts
 * @param {Object} unit - Unit object
 * @returns {Object} Summary with room counts
 */
export function getRoomSummary(unit) {
  if (!unit) return { bedrooms: 0, bathrooms: 0, totalRooms: 0 }

  const bedrooms = Math.max(1, parseInt(unit.beds) || 1)
  const bathrooms = Math.max(1, Math.ceil(parseFloat(unit.baths) || 1))
  // Kitchen + Living + Bedrooms + Bathrooms + Exterior + General
  const totalRooms = 2 + bedrooms + bathrooms + 2

  return {
    bedrooms,
    bathrooms,
    totalRooms
  }
}

/**
 * Get display label for unit configuration
 * @param {Object} unit - Unit object
 * @returns {string} Formatted string like "2 Bed / 1.5 Bath"
 */
export function getUnitConfigLabel(unit) {
  if (!unit) return 'Unknown'

  const beds = unit.beds || 0
  const baths = unit.baths || 0

  return `${beds} Bed / ${baths} Bath`
}

/**
 * Generate wizard steps based on dynamic rooms
 * @param {Array} sections - Array of section objects from useDynamicRooms
 * @returns {Array} Array of step definitions for the wizard
 */
export function generateWizardSteps(sections) {
  // Base steps before room inspections
  const steps = [
    { id: 'mode', name: 'Inspection Type', type: 'mode' },
    { id: 'tenant', name: 'Select Tenant', type: 'tenant' }
  ]

  // Add a step for each room section
  sections.forEach(section => {
    steps.push({
      id: section.id,
      name: section.name,
      type: 'room',
      sectionId: section.id
    })
  })

  // Add closing steps
  steps.push(
    { id: 'meters', name: 'Meter Readings', type: 'meters' },
    { id: 'review', name: 'Review', type: 'review' },
    { id: 'signatures', name: 'Signatures', type: 'signatures' }
  )

  return steps
}
