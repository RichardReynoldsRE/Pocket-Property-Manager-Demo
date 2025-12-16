import { CONDITIONS, CONDITION_ORDER } from '../utils/checklistTemplates'

export default function ConditionSelector({ value, onChange, disabled = false, compact = false }) {
  const buttonStyles = {
    E: {
      base: 'border-green-200 text-green-700 hover:bg-green-50',
      selected: 'bg-green-500 border-green-500 text-white hover:bg-green-600'
    },
    G: {
      base: 'border-blue-200 text-blue-700 hover:bg-blue-50',
      selected: 'bg-blue-500 border-blue-500 text-white hover:bg-blue-600'
    },
    F: {
      base: 'border-yellow-300 text-yellow-700 hover:bg-yellow-50',
      selected: 'bg-yellow-500 border-yellow-500 text-white hover:bg-yellow-600'
    },
    P: {
      base: 'border-red-200 text-red-700 hover:bg-red-50',
      selected: 'bg-red-500 border-red-500 text-white hover:bg-red-600'
    },
    NA: {
      base: 'border-gray-200 text-gray-500 hover:bg-gray-50',
      selected: 'bg-gray-400 border-gray-400 text-white hover:bg-gray-500'
    }
  }

  return (
    <div className={`flex ${compact ? 'gap-1' : 'gap-2'}`}>
      {CONDITION_ORDER.map(conditionKey => {
        const condition = CONDITIONS[conditionKey]
        const isSelected = value === conditionKey
        const styles = buttonStyles[conditionKey]

        return (
          <button
            key={conditionKey}
            type="button"
            onClick={() => onChange(conditionKey)}
            disabled={disabled}
            title={`${condition.label}: ${condition.description}`}
            className={`
              ${compact ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-sm'}
              font-medium rounded border-2 transition-all duration-150
              ${isSelected ? styles.selected : styles.base}
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-400
            `}
          >
            {conditionKey}
          </button>
        )
      })}
    </div>
  )
}

// Static display version for review/comparison views
export function ConditionBadge({ condition, showLabel = false, size = 'md' }) {
  if (!condition) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-400 border border-gray-200">
        -
      </span>
    )
  }

  const conditionInfo = CONDITIONS[condition]
  if (!conditionInfo) return null

  const colorClasses = {
    E: 'bg-green-100 text-green-800 border-green-200',
    G: 'bg-blue-100 text-blue-800 border-blue-200',
    F: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    P: 'bg-red-100 text-red-800 border-red-200',
    NA: 'bg-gray-100 text-gray-600 border-gray-200'
  }

  const sizeClasses = {
    sm: 'px-1.5 py-0.5 text-xs',
    md: 'px-2 py-0.5 text-sm',
    lg: 'px-3 py-1 text-base'
  }

  return (
    <span
      className={`inline-flex items-center rounded font-medium border ${colorClasses[condition]} ${sizeClasses[size]}`}
      title={conditionInfo.description}
    >
      {condition}
      {showLabel && <span className="ml-1">({conditionInfo.label})</span>}
    </span>
  )
}

// Legend component for reference
export function ConditionLegend({ compact = false }) {
  return (
    <div className={`${compact ? 'flex flex-wrap gap-2' : 'space-y-1'}`}>
      {CONDITION_ORDER.map(conditionKey => {
        const condition = CONDITIONS[conditionKey]
        return (
          <div
            key={conditionKey}
            className={`flex items-center ${compact ? '' : 'gap-2'}`}
          >
            <ConditionBadge condition={conditionKey} size="sm" />
            <span className={`text-gray-600 ${compact ? 'text-xs ml-1' : 'text-sm ml-2'}`}>
              {condition.label}
              {!compact && ` - ${condition.description}`}
            </span>
          </div>
        )
      })}
    </div>
  )
}
