import { Check } from 'lucide-react'
import InspectionItem from '../components/InspectionItem'

/**
 * Generic section inspection step
 * Used for both property and unit inspections
 */
export default function InspectionSectionStep({
  section,
  sectionData,
  onItemChange,
  onMarkAllOk,
  type = 'property'
}) {
  if (!section) return null

  const items = sectionData?.items || {}
  const completedCount = Object.values(items).filter(item => item.status).length
  const totalCount = section.items.length
  const allOk = completedCount === totalCount && Object.values(items).every(item => item.status === 'ok')

  return (
    <div className="space-y-6">
      {/* Section header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{section.name}</h3>
          <p className="text-sm text-gray-500 mt-1">
            {completedCount} of {totalCount} items checked
          </p>
        </div>

        {/* Mark all OK button */}
        <button
          type="button"
          onClick={onMarkAllOk}
          disabled={allOk}
          className={`
            flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
            ${allOk
              ? 'bg-green-100 text-green-700 cursor-default'
              : 'bg-gray-100 text-gray-700 hover:bg-green-100 hover:text-green-700'
            }
          `}
        >
          <Check className="w-4 h-4" />
          {allOk ? 'All OK' : 'Mark All OK'}
        </button>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-green-500 transition-all duration-300"
          style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
        />
      </div>

      {/* Items list */}
      <div className="space-y-3">
        {section.items.map(item => (
          <InspectionItem
            key={item.id}
            item={item}
            data={items[item.id] || {}}
            onChange={(data) => onItemChange(item.id, data)}
            type={type}
          />
        ))}
      </div>
    </div>
  )
}
