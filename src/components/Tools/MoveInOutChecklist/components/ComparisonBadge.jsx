import { ArrowDown, ArrowUp, Minus, AlertTriangle } from 'lucide-react'
import { compareConditions, getConditionChangeDescription, getDegradationLevel } from '../utils/conditionHelpers'

export default function ComparisonBadge({ moveInCondition, moveOutCondition, compact = false }) {
  const comparison = compareConditions(moveInCondition, moveOutCondition)

  // No meaningful comparison
  if (comparison === null) {
    return null
  }

  // No change
  if (comparison === 0) {
    if (compact) return null
    return (
      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs font-medium bg-green-50 text-green-700 border border-green-200">
        <Minus className="w-3 h-3" />
        Same
      </span>
    )
  }

  // Improved
  if (comparison > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
        <ArrowUp className="w-3 h-3" />
        {!compact && 'Better'}
      </span>
    )
  }

  // Degraded
  const levels = getDegradationLevel(moveInCondition, moveOutCondition)
  const description = getConditionChangeDescription(moveInCondition, moveOutCondition)

  let colorClasses = ''
  let Icon = ArrowDown

  if (levels === 1) {
    colorClasses = 'bg-yellow-50 text-yellow-700 border-yellow-300'
  } else if (levels === 2) {
    colorClasses = 'bg-orange-50 text-orange-700 border-orange-300'
    Icon = AlertTriangle
  } else {
    colorClasses = 'bg-red-50 text-red-700 border-red-300'
    Icon = AlertTriangle
  }

  return (
    <span
      className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs font-medium border ${colorClasses}`}
      title={description}
    >
      <Icon className="w-3 h-3" />
      {!compact && (levels === 1 ? 'Worse' : levels === 2 ? 'Degraded' : 'Damaged')}
    </span>
  )
}

// Summary badge for section headers
export function SectionComparisonSummary({ degradedCount, totalItems }) {
  if (degradedCount === 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
        All items OK
      </span>
    )
  }

  const percentage = Math.round((degradedCount / totalItems) * 100)

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
      <AlertTriangle className="w-3 h-3" />
      {degradedCount} item{degradedCount !== 1 ? 's' : ''} degraded ({percentage}%)
    </span>
  )
}
