import { Check, AlertTriangle } from 'lucide-react'

const STATUS_CONFIG = {
  ok: {
    label: 'OK',
    bgColor: 'bg-green-100',
    borderColor: 'border-green-500',
    textColor: 'text-green-700',
    hoverBg: 'hover:bg-green-50',
    icon: Check,
    iconColor: 'text-green-600'
  },
  'action-needed': {
    label: 'Action Needed',
    bgColor: 'bg-red-100',
    borderColor: 'border-red-500',
    textColor: 'text-red-700',
    hoverBg: 'hover:bg-red-50',
    icon: AlertTriangle,
    iconColor: 'text-red-600'
  },
  'needs-attention': {
    label: 'Needs Attention',
    bgColor: 'bg-amber-100',
    borderColor: 'border-amber-500',
    textColor: 'text-amber-700',
    hoverBg: 'hover:bg-amber-50',
    icon: AlertTriangle,
    iconColor: 'text-amber-600'
  }
}

/**
 * Status selector for inspection items
 * @param {string} value - Current status value
 * @param {Function} onChange - Callback when status changes
 * @param {string} type - 'property' for OK/Action Needed, 'unit' for OK/Needs Attention
 */
export default function StatusSelector({ value, onChange, type = 'property' }) {
  const options = type === 'property'
    ? ['ok', 'action-needed']
    : ['ok', 'needs-attention']

  return (
    <div className="flex gap-2">
      {options.map(status => {
        const config = STATUS_CONFIG[status]
        const isSelected = value === status
        const Icon = config.icon

        return (
          <button
            key={status}
            type="button"
            onClick={() => onChange(isSelected ? '' : status)}
            className={`
              flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 transition-all text-sm font-medium
              ${isSelected
                ? `${config.bgColor} ${config.borderColor} ${config.textColor}`
                : `bg-white border-gray-200 text-gray-600 ${config.hoverBg}`
              }
            `}
          >
            <Icon className={`w-4 h-4 ${isSelected ? config.iconColor : 'text-gray-400'}`} />
            {config.label}
          </button>
        )
      })}
    </div>
  )
}

/**
 * Badge display for status (used in reviews and history)
 */
export function StatusBadge({ status, size = 'md' }) {
  if (!status) return null

  const config = STATUS_CONFIG[status]
  if (!config) return null

  const Icon = config.icon
  const sizeClasses = size === 'sm'
    ? 'text-xs px-2 py-0.5'
    : 'text-sm px-2.5 py-1'

  return (
    <span className={`
      inline-flex items-center gap-1 rounded-full font-medium
      ${config.bgColor} ${config.textColor} ${sizeClasses}
    `}>
      <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} />
      {config.label}
    </span>
  )
}
