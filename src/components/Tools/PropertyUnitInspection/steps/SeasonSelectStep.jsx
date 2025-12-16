import { useState } from 'react'
import { Flower2, Sun, Leaf, Snowflake, Check, AlertCircle } from 'lucide-react'
import { getCurrentSeason, SEASONS } from '../utils/inspectionTemplates'

const SEASON_ICONS = {
  spring: Flower2,
  summer: Sun,
  fall: Leaf,
  winter: Snowflake
}

const SEASON_COLORS = {
  spring: {
    bg: 'bg-pink-50',
    border: 'border-pink-500',
    text: 'text-pink-700',
    iconBg: 'bg-pink-100',
    iconColor: 'text-pink-500',
    hoverBorder: 'hover:border-pink-300'
  },
  summer: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-500',
    text: 'text-yellow-700',
    iconBg: 'bg-yellow-100',
    iconColor: 'text-yellow-500',
    hoverBorder: 'hover:border-yellow-300'
  },
  fall: {
    bg: 'bg-orange-50',
    border: 'border-orange-500',
    text: 'text-orange-700',
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-500',
    hoverBorder: 'hover:border-orange-300'
  },
  winter: {
    bg: 'bg-blue-50',
    border: 'border-blue-500',
    text: 'text-blue-700',
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-500',
    hoverBorder: 'hover:border-blue-300'
  }
}

/**
 * Season selection step for property inspection wizard
 */
export default function SeasonSelectStep({
  selectedSeason,
  onSelect,
  existingInspections = [],
  inspectorName = '',
  onInspectorNameChange
}) {
  const currentSeason = getCurrentSeason()

  // Check which seasons already have inspections this year
  const currentYear = new Date().getFullYear()
  const completedSeasons = existingInspections
    .filter(insp => {
      const inspYear = new Date(insp.inspectionDate).getFullYear()
      return inspYear === currentYear
    })
    .map(insp => insp.season)

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900">Select Season</h3>
        <p className="text-gray-600 mt-1">
          Choose the inspection period
        </p>
      </div>

      {/* Season buttons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
        {SEASONS.map(season => {
          const Icon = SEASON_ICONS[season.id]
          const colors = SEASON_COLORS[season.id]
          const isSelected = selectedSeason === season.id
          const isCurrent = currentSeason === season.id
          const isCompleted = completedSeasons.includes(season.id)

          return (
            <button
              key={season.id}
              type="button"
              onClick={() => onSelect(season.id)}
              disabled={isCompleted}
              className={`
                relative flex flex-col items-center gap-3 p-5 rounded-xl border-2 transition-all
                ${isSelected
                  ? `${colors.bg} ${colors.border} ${colors.text}`
                  : isCompleted
                    ? 'border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed'
                    : `border-gray-200 bg-white ${colors.hoverBorder}`
                }
              `}
            >
              {/* Current season indicator */}
              {isCurrent && !isCompleted && (
                <span className="absolute -top-2 -right-2 px-2 py-0.5 bg-green-500 text-white text-xs rounded-full">
                  Current
                </span>
              )}

              {/* Completed checkmark */}
              {isCompleted && (
                <span className="absolute -top-2 -right-2 p-1 bg-green-500 text-white rounded-full">
                  <Check className="w-3 h-3" />
                </span>
              )}

              <div className={`p-4 rounded-full ${isSelected ? 'bg-white/50' : colors.iconBg}`}>
                <Icon className={`w-8 h-8 ${colors.iconColor}`} />
              </div>
              <div className="text-center">
                <div className="font-semibold">{season.name}</div>
                <div className="text-xs text-gray-500 mt-0.5">{season.months}</div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Completed seasons notice */}
      {completedSeasons.length > 0 && (
        <div className="max-w-md mx-auto p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              {completedSeasons.length === 1
                ? `${SEASONS.find(s => s.id === completedSeasons[0])?.name} inspection already completed this year.`
                : `${completedSeasons.length} seasonal inspections already completed this year.`
              }
            </div>
          </div>
        </div>
      )}

      {/* Inspector name input */}
      <div className="max-w-md mx-auto">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Inspector Name
        </label>
        <input
          type="text"
          value={inspectorName}
          onChange={(e) => onInspectorNameChange?.(e.target.value)}
          placeholder="Enter your name"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
    </div>
  )
}
