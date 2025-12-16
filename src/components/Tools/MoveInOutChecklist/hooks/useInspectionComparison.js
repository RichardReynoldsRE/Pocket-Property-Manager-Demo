import { useMemo } from 'react'
import {
  compareConditions,
  hasConditionDegraded,
  getDegradationLevel,
  calculateSuggestedDeduction,
  compareSections
} from '../utils/conditionHelpers'

/**
 * Hook for comparing move-in and move-out inspections
 * @param {Object} moveInInspection - The move-in inspection record
 * @param {Object} moveOutInspection - The move-out inspection record
 * @param {Array} sections - The section templates
 * @returns {Object} Comparison results and utilities
 */
export default function useInspectionComparison(moveInInspection, moveOutInspection, sections) {
  // Generate comprehensive comparison summary
  const comparisonSummary = useMemo(() => {
    if (!moveInInspection || !moveOutInspection || !sections) {
      return null
    }

    return compareSections(
      moveInInspection.sections || {},
      moveOutInspection.sections || {},
      sections
    )
  }, [moveInInspection, moveOutInspection, sections])

  // Get all items with degraded conditions
  const degradedItems = useMemo(() => {
    if (!comparisonSummary) return []
    return comparisonSummary.suggestedDeductions || []
  }, [comparisonSummary])

  // Get section-by-section comparison
  const sectionComparisons = useMemo(() => {
    if (!moveInInspection?.sections || !moveOutInspection?.sections || !sections) {
      return {}
    }

    const comparisons = {}

    sections.forEach(section => {
      const moveInSection = moveInInspection.sections[section.id]
      const moveOutSection = moveOutInspection.sections[section.id]

      if (!moveInSection || !moveOutSection) return

      const itemComparisons = []
      let totalItems = 0
      let ratedItems = 0
      let unchangedItems = 0
      let improvedItems = 0
      let degradedItemCount = 0

      section.items.forEach(item => {
        const moveInData = moveInSection.items?.[item.id]
        const moveOutData = moveOutSection.items?.[item.id]

        totalItems++

        const comparison = {
          itemId: item.id,
          itemName: item.name,
          category: item.category,
          moveInCondition: moveInData?.condition || '',
          moveInNotes: moveInData?.notes || '',
          moveInPhotos: moveInData?.photos || [],
          moveOutCondition: moveOutData?.condition || '',
          moveOutNotes: moveOutData?.notes || '',
          moveOutPhotos: moveOutData?.photos || [],
          change: null,
          degradationLevel: 0,
          suggestedDeduction: null
        }

        // Only compare if both have valid conditions
        if (moveInData?.condition && moveOutData?.condition &&
            moveInData.condition !== 'NA' && moveOutData.condition !== 'NA') {
          ratedItems++

          const conditionChange = compareConditions(moveInData.condition, moveOutData.condition)

          if (conditionChange === 0) {
            comparison.change = 'same'
            unchangedItems++
          } else if (conditionChange > 0) {
            comparison.change = 'improved'
            improvedItems++
          } else {
            comparison.change = 'degraded'
            comparison.degradationLevel = getDegradationLevel(moveInData.condition, moveOutData.condition)
            comparison.suggestedDeduction = calculateSuggestedDeduction(
              item,
              moveInData.condition,
              moveOutData.condition
            )
            degradedItemCount++
          }
        }

        itemComparisons.push(comparison)
      })

      comparisons[section.id] = {
        sectionId: section.id,
        sectionName: section.name,
        totalItems,
        ratedItems,
        unchangedItems,
        improvedItems,
        degradedItems: degradedItemCount,
        items: itemComparisons,
        overallStatus: degradedItemCount > 0 ? 'has-issues' : 'good'
      }
    })

    return comparisons
  }, [moveInInspection, moveOutInspection, sections])

  // Calculate total suggested deductions
  const totalSuggestedDeductions = useMemo(() => {
    return degradedItems.reduce((sum, item) => sum + (item.suggestedAmount || 0), 0)
  }, [degradedItems])

  // Get meter reading changes
  const meterComparison = useMemo(() => {
    if (!moveInInspection?.meterReadings || !moveOutInspection?.meterReadings) {
      return null
    }

    const meters = ['electric', 'gas', 'water']
    const comparisons = {}

    meters.forEach(meter => {
      const moveIn = parseFloat(moveInInspection.meterReadings[meter]) || 0
      const moveOut = parseFloat(moveOutInspection.meterReadings[meter]) || 0

      comparisons[meter] = {
        moveIn,
        moveOut,
        usage: moveOut - moveIn,
        hasData: moveIn > 0 || moveOut > 0
      }
    })

    return comparisons
  }, [moveInInspection, moveOutInspection])

  // Get item comparison for a specific item
  const getItemComparison = (sectionId, itemId) => {
    const section = sectionComparisons[sectionId]
    if (!section) return null
    return section.items.find(item => item.itemId === itemId) || null
  }

  // Check if an item has degraded
  const isItemDegraded = (sectionId, itemId) => {
    const comparison = getItemComparison(sectionId, itemId)
    return comparison?.change === 'degraded'
  }

  // Generate deduction worksheet data
  const generateDeductionWorksheet = () => {
    if (!degradedItems.length) return null

    return {
      generatedDate: new Date().toISOString(),
      moveInDate: moveInInspection?.inspectionDate,
      moveOutDate: moveOutInspection?.inspectionDate,
      items: degradedItems.map(item => ({
        section: item.sectionName,
        item: item.itemName,
        category: item.category,
        moveInCondition: item.moveInCondition,
        moveOutCondition: item.moveOutCondition,
        degradationLevel: item.degradationLevel,
        suggestedAmount: item.suggestedAmount,
        description: item.description
      })),
      totalAmount: totalSuggestedDeductions,
      itemCount: degradedItems.length
    }
  }

  return {
    // Summary data
    comparisonSummary,
    degradedItems,
    totalSuggestedDeductions,

    // Detailed comparisons
    sectionComparisons,
    meterComparison,

    // Utility functions
    getItemComparison,
    isItemDegraded,
    generateDeductionWorksheet,

    // Status flags
    hasComparison: !!moveInInspection && !!moveOutInspection,
    hasDegradedItems: degradedItems.length > 0
  }
}

/**
 * Find the move-in inspection for a tenant
 * @param {Object} tenant - Tenant object with inspections array
 * @returns {Object|null} The most recent move-in inspection or null
 */
export function findMoveInInspection(tenant) {
  if (!tenant?.inspections) return null

  return tenant.inspections
    .filter(i => i.type === 'move-in')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0] || null
}

/**
 * Find all inspections for a tenant
 * @param {Object} tenant - Tenant object with inspections array
 * @returns {Array} Array of inspections sorted by date (newest first)
 */
export function getTenantInspections(tenant) {
  if (!tenant?.inspections) return []

  return [...tenant.inspections].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  )
}
