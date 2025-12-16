import { useMemo } from 'react'
import {
  ChefHat, Sofa, Bed, Bath, Home, Shield,
  CheckCircle, Sparkles, Info
} from 'lucide-react'
import ChecklistItem from '../components/ChecklistItem'
import { ConditionLegend } from '../components/ConditionSelector'
import { SectionComparisonSummary } from '../components/ComparisonBadge'
import { getSectionCompletionPercent } from '../utils/conditionHelpers'
import { createEmptyItemData } from '../utils/checklistTemplates'

const SECTION_ICONS = {
  kitchen: ChefHat,
  living: Sofa,
  bedroom: Bed,
  bathroom: Bath,
  exterior: Home,
  general: Shield
}

export default function RoomInspectionStep({
  section,
  sectionData,
  moveInSectionData,
  showComparison,
  onItemChange,
  onMarkAll
}) {
  const Icon = SECTION_ICONS[section.type] || Home

  // Calculate completion
  const completionPercent = useMemo(() => {
    return getSectionCompletionPercent(sectionData)
  }, [sectionData])

  // Calculate degraded items for comparison
  const comparisonStats = useMemo(() => {
    if (!showComparison || !moveInSectionData) return null

    let degradedCount = 0
    section.items.forEach(item => {
      const moveInCondition = moveInSectionData.items?.[item.id]?.condition
      const currentCondition = sectionData?.items?.[item.id]?.condition
      if (moveInCondition && currentCondition && moveInCondition !== 'NA' && currentCondition !== 'NA') {
        const moveInVal = { E: 4, G: 3, F: 2, P: 1 }[moveInCondition] || 0
        const currentVal = { E: 4, G: 3, F: 2, P: 1 }[currentCondition] || 0
        if (currentVal < moveInVal) degradedCount++
      }
    })

    return {
      degradedCount,
      totalItems: section.items.length
    }
  }, [showComparison, moveInSectionData, sectionData, section.items])

  // Get item value or create empty
  const getItemValue = (itemId) => {
    return sectionData?.items?.[itemId] || createEmptyItemData()
  }

  // Get move-in item value
  const getMoveInItemValue = (itemId) => {
    return moveInSectionData?.items?.[itemId] || null
  }

  return (
    <div className="space-y-6">
      {/* Section header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-lg bg-blue-100">
            <Icon className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{section.name}</h2>
            <p className="text-sm text-gray-600">
              {section.items.length} items to inspect
            </p>
          </div>
        </div>

        {/* Completion indicator */}
        <div className="text-right">
          <div className="text-sm text-gray-600 mb-1">
            {completionPercent}% complete
          </div>
          <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                completionPercent === 100 ? 'bg-green-500' : 'bg-blue-500'
              }`}
              style={{ width: `${completionPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Comparison summary for move-out */}
      {showComparison && comparisonStats && (
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <span className="text-sm text-gray-600">Comparison with move-in:</span>
          <SectionComparisonSummary
            degradedCount={comparisonStats.degradedCount}
            totalItems={comparisonStats.totalItems}
          />
        </div>
      )}

      {/* Quick actions */}
      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Info className="w-4 h-4" />
          Quick fill all items:
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onMarkAll('E')}
            className="px-3 py-1.5 text-xs font-medium bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
          >
            <Sparkles className="w-3 h-3 inline mr-1" />
            All Excellent
          </button>
          <button
            type="button"
            onClick={() => onMarkAll('G')}
            className="px-3 py-1.5 text-xs font-medium bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
          >
            <CheckCircle className="w-3 h-3 inline mr-1" />
            All Good
          </button>
        </div>
      </div>

      {/* Condition legend */}
      <div className="p-3 bg-gray-50 rounded-lg">
        <div className="text-xs font-medium text-gray-700 mb-2">Condition Rating Guide:</div>
        <ConditionLegend compact />
      </div>

      {/* Checklist items */}
      <div className="space-y-3">
        {section.items.map(item => (
          <ChecklistItem
            key={item.id}
            item={item}
            value={getItemValue(item.id)}
            onChange={(data) => onItemChange(item.id, data)}
            moveInValue={getMoveInItemValue(item.id)}
            showComparison={showComparison}
          />
        ))}
      </div>

      {/* Completion celebration */}
      {completionPercent === 100 && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-full">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <div className="font-medium text-green-800">Section Complete!</div>
              <div className="text-sm text-green-700">
                All items in {section.name} have been rated. Continue to the next section.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
