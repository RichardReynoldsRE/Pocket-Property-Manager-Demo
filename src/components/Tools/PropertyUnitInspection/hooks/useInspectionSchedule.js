import { useMemo } from 'react'
import { getCurrentSeason } from '../utils/inspectionTemplates'

/**
 * Calculate inspection schedule status for properties and units
 * @param {Array} properties - All properties
 * @returns {Object} Schedule status including overdue and upcoming inspections
 */
export default function useInspectionSchedule(properties) {
  return useMemo(() => {
    const now = new Date()
    const currentYear = now.getFullYear()
    const currentSeason = getCurrentSeason()
    const oneYearAgo = new Date()
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)

    // Track overdue and upcoming inspections
    const propertySchedule = {
      overdue: [],
      upcoming: [],
      completed: []
    }

    const unitSchedule = {
      overdue: [],
      upcoming: [],
      completed: []
    }

    properties.forEach(property => {
      // Check property inspection status for current season
      const propertyInspections = property.inspections || []
      const hasCurrentSeasonInspection = propertyInspections.some(
        insp => insp.type === 'seasonal-property' &&
                insp.season === currentSeason &&
                new Date(insp.inspectionDate).getFullYear() === currentYear
      )

      if (!hasCurrentSeasonInspection) {
        // Determine if overdue (past mid-season) or upcoming
        const seasonDeadline = getSeasonDeadline(currentSeason, currentYear)
        const isOverdue = now > seasonDeadline

        const propertyInfo = {
          propertyId: property.id,
          propertyAddress: property.address,
          propertyName: property.name,
          season: currentSeason,
          type: 'seasonal-property',
          deadline: seasonDeadline,
          daysRemaining: Math.ceil((seasonDeadline - now) / (1000 * 60 * 60 * 24))
        }

        if (isOverdue) {
          propertySchedule.overdue.push(propertyInfo)
        } else {
          propertySchedule.upcoming.push(propertyInfo)
        }
      } else {
        propertySchedule.completed.push({
          propertyId: property.id,
          propertyAddress: property.address,
          season: currentSeason
        })
      }

      // Check unit inspection status (annual)
      (property.units || []).forEach((unit, unitIndex) => {
        const unitInspections = (unit.inspections || [])
          .filter(i => i.type === 'annual-unit')
          .sort((a, b) => new Date(b.inspectionDate) - new Date(a.inspectionDate))

        const lastInspection = unitInspections[0]
        const lastInspectionDate = lastInspection ? new Date(lastInspection.inspectionDate) : null

        // Unit display name
        const unitName = unit.name || `Unit ${unitIndex + 1}`

        if (!lastInspectionDate) {
          // Never inspected - overdue
          unitSchedule.overdue.push({
            propertyId: property.id,
            propertyAddress: property.address,
            unitId: unit.id,
            unitName,
            type: 'annual-unit',
            lastInspection: null,
            daysSinceLastInspection: null,
            daysOverdue: null
          })
        } else if (lastInspectionDate < oneYearAgo) {
          // More than a year since last inspection - overdue
          const daysOverdue = Math.floor((now - oneYearAgo) / (1000 * 60 * 60 * 24))
          const daysSinceLast = Math.floor((now - lastInspectionDate) / (1000 * 60 * 60 * 24))

          unitSchedule.overdue.push({
            propertyId: property.id,
            propertyAddress: property.address,
            unitId: unit.id,
            unitName,
            type: 'annual-unit',
            lastInspection: lastInspection.inspectionDate,
            daysSinceLastInspection: daysSinceLast,
            daysOverdue
          })
        } else {
          // Check if coming due within 30 days
          const dueDate = new Date(lastInspectionDate)
          dueDate.setFullYear(dueDate.getFullYear() + 1)
          const daysUntilDue = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24))

          if (daysUntilDue <= 30) {
            unitSchedule.upcoming.push({
              propertyId: property.id,
              propertyAddress: property.address,
              unitId: unit.id,
              unitName,
              type: 'annual-unit',
              lastInspection: lastInspection.inspectionDate,
              dueDate,
              daysUntilDue
            })
          } else {
            unitSchedule.completed.push({
              propertyId: property.id,
              propertyAddress: property.address,
              unitId: unit.id,
              unitName,
              lastInspection: lastInspection.inspectionDate,
              daysUntilDue
            })
          }
        }
      })
    })

    // Sort by urgency
    propertySchedule.overdue.sort((a, b) => a.daysRemaining - b.daysRemaining)
    propertySchedule.upcoming.sort((a, b) => a.daysRemaining - b.daysRemaining)
    unitSchedule.overdue.sort((a, b) => (b.daysOverdue || 999) - (a.daysOverdue || 999))
    unitSchedule.upcoming.sort((a, b) => a.daysUntilDue - b.daysUntilDue)

    return {
      property: propertySchedule,
      unit: unitSchedule,
      summary: {
        propertyOverdue: propertySchedule.overdue.length,
        propertyUpcoming: propertySchedule.upcoming.length,
        unitOverdue: unitSchedule.overdue.length,
        unitUpcoming: unitSchedule.upcoming.length,
        totalOverdue: propertySchedule.overdue.length + unitSchedule.overdue.length,
        totalUpcoming: propertySchedule.upcoming.length + unitSchedule.upcoming.length
      }
    }
  }, [properties])
}

/**
 * Get the deadline date for a season inspection
 * Using end of season as deadline
 */
function getSeasonDeadline(season, year) {
  switch (season) {
    case 'spring':
      return new Date(year, 4, 31) // End of May
    case 'summer':
      return new Date(year, 7, 31) // End of August
    case 'fall':
      return new Date(year, 10, 30) // End of November
    case 'winter':
      // Winter spans two years - deadline is end of Feb
      return new Date(year + 1, 1, 28) // End of February next year
    default:
      return new Date()
  }
}

/**
 * Get season name with year
 */
export function getSeasonLabel(season, year) {
  const seasonNames = {
    spring: 'Spring',
    summer: 'Summer',
    fall: 'Fall',
    winter: 'Winter'
  }
  return `${seasonNames[season] || season} ${year}`
}
