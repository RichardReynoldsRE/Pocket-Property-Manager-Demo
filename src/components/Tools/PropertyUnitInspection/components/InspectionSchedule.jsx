import { AlertTriangle, Clock, Building, Home, Calendar, ChevronRight } from 'lucide-react'
import SeasonBadge from './SeasonBadge'
import { formatDisplayDate } from '../../../../utils/helpers'

/**
 * Display upcoming and overdue inspection alerts
 */
export default function InspectionSchedule({
  schedule,
  type = 'all', // 'all', 'property', or 'unit'
  onStartInspection,
  maxItems = 5
}) {
  const propertyItems = type === 'all' || type === 'property'
    ? [...schedule.property.overdue, ...schedule.property.upcoming]
    : []

  const unitItems = type === 'all' || type === 'unit'
    ? [...schedule.unit.overdue, ...schedule.unit.upcoming]
    : []

  const allItems = [...propertyItems, ...unitItems].slice(0, maxItems)

  if (allItems.length === 0) {
    return (
      <div className="text-center py-6 text-gray-500">
        <Clock className="w-8 h-8 mx-auto mb-2 text-gray-300" />
        <p className="text-sm">All inspections are up to date</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {allItems.map((item, index) => (
        <ScheduleItem
          key={`${item.type}-${item.propertyId}-${item.unitId || ''}-${index}`}
          item={item}
          onStartInspection={onStartInspection}
        />
      ))}

      {(propertyItems.length + unitItems.length) > maxItems && (
        <div className="text-center text-sm text-gray-500 pt-2">
          +{(propertyItems.length + unitItems.length) - maxItems} more inspections due
        </div>
      )}
    </div>
  )
}

function ScheduleItem({ item, onStartInspection }) {
  const isOverdue = item.daysRemaining < 0 || item.daysOverdue !== undefined
  const isProperty = item.type === 'seasonal-property'

  return (
    <button
      type="button"
      onClick={() => onStartInspection?.(item)}
      className={`
        w-full p-3 rounded-lg border text-left transition-colors
        ${isOverdue
          ? 'bg-red-50 border-red-200 hover:bg-red-100'
          : 'bg-amber-50 border-amber-200 hover:bg-amber-100'
        }
      `}
    >
      <div className="flex items-start gap-3">
        <div className={`p-1.5 rounded-lg ${isOverdue ? 'bg-red-100' : 'bg-amber-100'}`}>
          {isProperty ? (
            <Building className={`w-4 h-4 ${isOverdue ? 'text-red-600' : 'text-amber-600'}`} />
          ) : (
            <Home className={`w-4 h-4 ${isOverdue ? 'text-red-600' : 'text-amber-600'}`} />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`font-medium text-sm ${isOverdue ? 'text-red-900' : 'text-amber-900'}`}>
              {item.propertyAddress}
            </span>
            {isProperty && item.season && (
              <SeasonBadge season={item.season} size="sm" />
            )}
          </div>

          <div className={`text-xs mt-0.5 ${isOverdue ? 'text-red-700' : 'text-amber-700'}`}>
            {isProperty ? (
              isOverdue
                ? `Season inspection overdue`
                : `${item.daysRemaining} days remaining`
            ) : (
              <>
                {item.unitName}
                {isOverdue
                  ? item.daysSinceLastInspection
                    ? ` • ${item.daysSinceLastInspection} days since last inspection`
                    : ' • Never inspected'
                  : ` • Due in ${item.daysUntilDue} days`
                }
              </>
            )}
          </div>
        </div>

        <div className={`flex items-center gap-1 text-xs font-medium ${
          isOverdue ? 'text-red-600' : 'text-amber-600'
        }`}>
          {isOverdue ? (
            <AlertTriangle className="w-3.5 h-3.5" />
          ) : (
            <Clock className="w-3.5 h-3.5" />
          )}
          {isOverdue ? 'Overdue' : 'Due Soon'}
        </div>
      </div>
    </button>
  )
}

/**
 * Compact alert badge for dashboard
 */
export function InspectionAlertBadge({ schedule, onClick }) {
  const { totalOverdue, totalUpcoming } = schedule.summary

  if (totalOverdue === 0 && totalUpcoming === 0) {
    return null
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors
        ${totalOverdue > 0
          ? 'bg-red-100 text-red-700 hover:bg-red-200'
          : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
        }
      `}
    >
      {totalOverdue > 0 ? (
        <AlertTriangle className="w-4 h-4" />
      ) : (
        <Clock className="w-4 h-4" />
      )}
      {totalOverdue > 0
        ? `${totalOverdue} overdue`
        : `${totalUpcoming} due soon`
      }
      <ChevronRight className="w-3 h-3" />
    </button>
  )
}
