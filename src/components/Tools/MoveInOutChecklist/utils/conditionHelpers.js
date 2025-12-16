import { CONDITIONS, CONDITION_ORDER } from './checklistTemplates'

// Get numeric value for condition (for comparison)
export const getConditionValue = (condition) => {
  const values = { E: 4, G: 3, F: 2, P: 1, NA: 0, '': -1 }
  return values[condition] ?? -1
}

// Compare two conditions - returns negative if degraded, 0 if same, positive if improved
export const compareConditions = (moveInCondition, moveOutCondition) => {
  // If either is NA or empty, no meaningful comparison
  if (!moveInCondition || !moveOutCondition || moveInCondition === 'NA' || moveOutCondition === 'NA') {
    return null
  }
  return getConditionValue(moveOutCondition) - getConditionValue(moveInCondition)
}

// Check if condition has degraded
export const hasConditionDegraded = (moveInCondition, moveOutCondition) => {
  const comparison = compareConditions(moveInCondition, moveOutCondition)
  return comparison !== null && comparison < 0
}

// Get degradation level (how many steps worse)
export const getDegradationLevel = (moveInCondition, moveOutCondition) => {
  const comparison = compareConditions(moveInCondition, moveOutCondition)
  if (comparison === null || comparison >= 0) return 0
  return Math.abs(comparison)
}

// Get description of condition change
export const getConditionChangeDescription = (moveInCondition, moveOutCondition) => {
  const comparison = compareConditions(moveInCondition, moveOutCondition)

  if (comparison === null) return 'No comparison available'
  if (comparison === 0) return 'No change'
  if (comparison > 0) return 'Improved'

  const levels = Math.abs(comparison)
  if (levels === 1) return 'Slightly degraded'
  if (levels === 2) return 'Moderately degraded'
  return 'Significantly degraded'
}

// Get color class for condition change
export const getConditionChangeColor = (moveInCondition, moveOutCondition) => {
  const comparison = compareConditions(moveInCondition, moveOutCondition)

  if (comparison === null) return 'gray'
  if (comparison === 0) return 'green'
  if (comparison > 0) return 'blue'

  const levels = Math.abs(comparison)
  if (levels === 1) return 'yellow'
  if (levels === 2) return 'orange'
  return 'red'
}

// Calculate suggested deduction based on condition degradation
export const calculateSuggestedDeduction = (item, moveInCondition, moveOutCondition) => {
  const levels = getDegradationLevel(moveInCondition, moveOutCondition)
  if (levels === 0) return null

  // Base deduction amounts (can be customized)
  const baseAmounts = {
    surfaces: { 1: 50, 2: 150, 3: 300 },
    electrical: { 1: 25, 2: 75, 3: 150 },
    plumbing: { 1: 75, 2: 200, 3: 400 },
    appliances: { 1: 50, 2: 150, 3: 350 },
    windows: { 1: 30, 2: 100, 3: 250 },
    doors: { 1: 40, 2: 120, 3: 275 },
    storage: { 1: 35, 2: 100, 3: 200 },
    fixtures: { 1: 25, 2: 75, 3: 150 },
    safety: { 1: 50, 2: 100, 3: 200 },
    hvac: { 1: 50, 2: 150, 3: 300 },
    utilities: { 1: 30, 2: 100, 3: 250 },
    features: { 1: 40, 2: 120, 3: 250 },
    structures: { 1: 75, 2: 200, 3: 500 },
    grounds: { 1: 50, 2: 150, 3: 300 },
    garage: { 1: 50, 2: 150, 3: 300 },
    access: { 1: 25, 2: 75, 3: 150 },
    ventilation: { 1: 30, 2: 90, 3: 180 },
    misc: { 1: 30, 2: 90, 3: 200 }
  }

  const category = item.category || 'misc'
  const amounts = baseAmounts[category] || baseAmounts.misc
  const deductionLevel = Math.min(levels, 3)

  return {
    itemId: item.id,
    itemName: item.name,
    category: category,
    moveInCondition,
    moveOutCondition,
    degradationLevel: levels,
    suggestedAmount: amounts[deductionLevel],
    description: `${item.name}: ${CONDITIONS[moveInCondition]?.label || moveInCondition} → ${CONDITIONS[moveOutCondition]?.label || moveOutCondition}`
  }
}

// Compare entire sections and generate summary
export const compareSections = (moveInSections, moveOutSections, sectionTemplates) => {
  const summary = {
    totalItems: 0,
    comparedItems: 0,
    unchangedItems: 0,
    improvedItems: 0,
    degradedItems: 0,
    suggestedDeductions: [],
    totalSuggestedAmount: 0,
    sectionSummaries: {}
  }

  Object.keys(moveOutSections).forEach(sectionId => {
    const moveInSection = moveInSections[sectionId]
    const moveOutSection = moveOutSections[sectionId]
    const template = sectionTemplates.find(t => t.id === sectionId)

    if (!moveInSection || !moveOutSection || !template) return

    const sectionSummary = {
      name: moveOutSection.name,
      totalItems: 0,
      degradedItems: 0,
      deductions: []
    }

    template.items.forEach(item => {
      summary.totalItems++
      sectionSummary.totalItems++

      const moveInData = moveInSection.items[item.id]
      const moveOutData = moveOutSection.items[item.id]

      if (!moveInData || !moveOutData) return

      const moveInCondition = moveInData.condition
      const moveOutCondition = moveOutData.condition

      if (!moveInCondition || !moveOutCondition || moveInCondition === 'NA' || moveOutCondition === 'NA') {
        return
      }

      summary.comparedItems++
      const comparison = compareConditions(moveInCondition, moveOutCondition)

      if (comparison === 0) {
        summary.unchangedItems++
      } else if (comparison > 0) {
        summary.improvedItems++
      } else {
        summary.degradedItems++
        sectionSummary.degradedItems++

        const deduction = calculateSuggestedDeduction(item, moveInCondition, moveOutCondition)
        if (deduction) {
          deduction.sectionId = sectionId
          deduction.sectionName = moveOutSection.name
          summary.suggestedDeductions.push(deduction)
          sectionSummary.deductions.push(deduction)
          summary.totalSuggestedAmount += deduction.suggestedAmount
        }
      }
    })

    summary.sectionSummaries[sectionId] = sectionSummary
  })

  return summary
}

// Get condition badge styling
export const getConditionBadgeClass = (condition) => {
  const classes = {
    E: 'bg-green-100 text-green-800 border-green-200',
    G: 'bg-blue-100 text-blue-800 border-blue-200',
    F: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    P: 'bg-red-100 text-red-800 border-red-200',
    NA: 'bg-gray-100 text-gray-600 border-gray-200',
    '': 'bg-gray-50 text-gray-400 border-gray-100'
  }
  return classes[condition] || classes['']
}

// Check if all items in a section are filled
export const isSectionComplete = (sectionData) => {
  if (!sectionData?.items) return false
  return Object.values(sectionData.items).every(item => item.condition !== '')
}

// Get section completion percentage
export const getSectionCompletionPercent = (sectionData) => {
  if (!sectionData?.items) return 0
  const items = Object.values(sectionData.items)
  if (items.length === 0) return 0
  const filled = items.filter(item => item.condition !== '').length
  return Math.round((filled / items.length) * 100)
}

// Get overall inspection completion percentage
export const getInspectionCompletionPercent = (inspectionData) => {
  if (!inspectionData?.sections) return 0

  let totalItems = 0
  let filledItems = 0

  Object.values(inspectionData.sections).forEach(section => {
    if (section?.items) {
      Object.values(section.items).forEach(item => {
        totalItems++
        if (item.condition !== '') filledItems++
      })
    }
  })

  return totalItems === 0 ? 0 : Math.round((filledItems / totalItems) * 100)
}

// Get friendly unit display name
export const getUnitDisplayName = (unit, property) => {
  if (unit?.name) return unit.name
  if (!property?.units || !unit?.id) return 'Unit'
  const index = property.units.findIndex(u => u.id === unit.id)
  return `Unit ${index >= 0 ? index + 1 : ''}`
}

export default {
  getConditionValue,
  compareConditions,
  hasConditionDegraded,
  getDegradationLevel,
  getConditionChangeDescription,
  getConditionChangeColor,
  calculateSuggestedDeduction,
  compareSections,
  getConditionBadgeClass,
  isSectionComplete,
  getSectionCompletionPercent,
  getInspectionCompletionPercent
}
