import { Flower2, Sun, Leaf, Snowflake } from 'lucide-react'

const SEASON_CONFIG = {
  spring: {
    name: 'Spring',
    icon: Flower2,
    bgColor: 'bg-pink-100',
    textColor: 'text-pink-700',
    iconColor: 'text-pink-500',
    borderColor: 'border-pink-200'
  },
  summer: {
    name: 'Summer',
    icon: Sun,
    bgColor: 'bg-yellow-100',
    textColor: 'text-yellow-700',
    iconColor: 'text-yellow-500',
    borderColor: 'border-yellow-200'
  },
  fall: {
    name: 'Fall',
    icon: Leaf,
    bgColor: 'bg-orange-100',
    textColor: 'text-orange-700',
    iconColor: 'text-orange-500',
    borderColor: 'border-orange-200'
  },
  winter: {
    name: 'Winter',
    icon: Snowflake,
    bgColor: 'bg-blue-100',
    textColor: 'text-blue-700',
    iconColor: 'text-blue-500',
    borderColor: 'border-blue-200'
  }
}

/**
 * Season badge/indicator
 * @param {string} season - Season id (spring, summer, fall, winter)
 * @param {string} size - Size variant: 'sm', 'md', 'lg'
 * @param {boolean} showLabel - Whether to show text label
 */
export default function SeasonBadge({ season, size = 'md', showLabel = true }) {
  const config = SEASON_CONFIG[season]
  if (!config) return null

  const Icon = config.icon

  const sizeClasses = {
    sm: {
      wrapper: 'px-2 py-0.5 text-xs',
      icon: 'w-3 h-3'
    },
    md: {
      wrapper: 'px-2.5 py-1 text-sm',
      icon: 'w-4 h-4'
    },
    lg: {
      wrapper: 'px-3 py-1.5 text-base',
      icon: 'w-5 h-5'
    }
  }

  const sizes = sizeClasses[size]

  return (
    <span className={`
      inline-flex items-center gap-1.5 rounded-full font-medium
      ${config.bgColor} ${config.textColor} ${sizes.wrapper}
    `}>
      <Icon className={`${sizes.icon} ${config.iconColor}`} />
      {showLabel && config.name}
    </span>
  )
}

/**
 * Season selector button (used in SeasonSelectStep)
 */
export function SeasonButton({ season, selected, onClick, disabled = false }) {
  const config = SEASON_CONFIG[season]
  if (!config) return null

  const Icon = config.icon

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`
        flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all
        ${selected
          ? `${config.bgColor} ${config.borderColor} ${config.textColor}`
          : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      <div className={`p-3 rounded-full ${selected ? 'bg-white/50' : config.bgColor}`}>
        <Icon className={`w-8 h-8 ${config.iconColor}`} />
      </div>
      <span className="font-medium">{config.name}</span>
    </button>
  )
}
