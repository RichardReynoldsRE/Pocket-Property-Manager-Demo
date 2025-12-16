import { useMemo } from 'react'
import {
  FileText, Building, User, Calendar, Edit2, CheckCircle,
  AlertTriangle, DollarSign, MessageSquare, Camera
} from 'lucide-react'
import { ChecklistItemSummary } from '../components/ChecklistItem'
import { ConditionBadge } from '../components/ConditionSelector'
import { SectionComparisonSummary } from '../components/ComparisonBadge'
import { compareSections, getSectionCompletionPercent, getInspectionCompletionPercent, getUnitDisplayName } from '../utils/conditionHelpers'
import { formatDisplayDate } from '../../../../utils/helpers'

export default function ReviewStep({
  inspectionData,
  sections,
  moveInInspection,
  showComparison,
  selectedTenant,
  selectedProperty,
  selectedUnit,
  generalNotes,
  conductedBy,
  tenantPresent,
  onNotesChange,
  onConductedByChange,
  onTenantPresentChange,
  onGoToStep
}) {
  // Calculate overall completion
  const overallCompletion = useMemo(() => {
    return getInspectionCompletionPercent(inspectionData)
  }, [inspectionData])

  // Calculate comparison summary for move-out
  const comparisonSummary = useMemo(() => {
    if (!showComparison || !moveInInspection?.sections) return null
    return compareSections(
      moveInInspection.sections,
      inspectionData?.sections || {},
      sections
    )
  }, [showComparison, moveInInspection, inspectionData, sections])

  // Find step index for a section
  const findSectionStepIndex = (sectionId) => {
    // Mode = 0, Tenant = 1, then rooms start at 2
    const sectionIndex = sections.findIndex(s => s.id === sectionId)
    return sectionIndex >= 0 ? sectionIndex + 2 : -1
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
          <FileText className="w-8 h-8 text-blue-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Review Inspection</h2>
        <p className="mt-2 text-gray-600">
          Review all sections before finalizing
        </p>
      </div>

      {/* Property/Tenant Summary */}
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <Building className="w-5 h-5 text-gray-400" />
            <div>
              <div className="text-xs text-gray-500">Property</div>
              <div className="font-medium text-gray-900">{selectedProperty?.address}</div>
              <div className="text-sm text-gray-600">
                {getUnitDisplayName(selectedUnit, selectedProperty)}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <User className="w-5 h-5 text-gray-400" />
            <div>
              <div className="text-xs text-gray-500">Tenant</div>
              <div className="font-medium text-gray-900">{selectedTenant?.name}</div>
              <div className="text-sm text-gray-600">{selectedTenant?.email}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Overall Progress */}
      <div className="bg-white rounded-lg p-4 border border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <span className="font-medium text-gray-900">Overall Completion</span>
          <span className={`font-bold ${overallCompletion === 100 ? 'text-green-600' : 'text-blue-600'}`}>
            {overallCompletion}%
          </span>
        </div>
        <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              overallCompletion === 100 ? 'bg-green-500' : 'bg-blue-500'
            }`}
            style={{ width: `${overallCompletion}%` }}
          />
        </div>
        {overallCompletion < 100 && (
          <p className="text-sm text-amber-600 mt-2">
            Some items are not yet rated. You can still save, but consider completing all items for a thorough inspection.
          </p>
        )}
      </div>

      {/* Move-Out Comparison Summary */}
      {showComparison && comparisonSummary && (
        <div className={`rounded-lg p-4 border ${
          comparisonSummary.degradedItems > 0
            ? 'bg-red-50 border-red-200'
            : 'bg-green-50 border-green-200'
        }`}>
          <div className="flex items-start gap-3">
            {comparisonSummary.degradedItems > 0 ? (
              <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0" />
            ) : (
              <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
            )}
            <div className="flex-1">
              <h3 className={`font-semibold ${
                comparisonSummary.degradedItems > 0 ? 'text-red-800' : 'text-green-800'
              }`}>
                Condition Comparison Summary
              </h3>
              <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div className="bg-white/60 rounded p-2">
                  <div className="text-gray-600">Items Compared</div>
                  <div className="font-bold text-gray-900">{comparisonSummary.comparedItems}</div>
                </div>
                <div className="bg-white/60 rounded p-2">
                  <div className="text-gray-600">Unchanged</div>
                  <div className="font-bold text-green-600">{comparisonSummary.unchangedItems}</div>
                </div>
                <div className="bg-white/60 rounded p-2">
                  <div className="text-gray-600">Degraded</div>
                  <div className="font-bold text-red-600">{comparisonSummary.degradedItems}</div>
                </div>
                <div className="bg-white/60 rounded p-2">
                  <div className="text-gray-600">Suggested Deductions</div>
                  <div className="font-bold text-red-600">
                    ${comparisonSummary.totalSuggestedAmount.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Degraded items list */}
              {comparisonSummary.suggestedDeductions.length > 0 && (
                <div className="mt-3 p-3 bg-white/80 rounded-lg">
                  <div className="text-sm font-medium text-red-800 mb-2 flex items-center gap-2">
                    <DollarSign className="w-4 h-4" />
                    Items with Condition Changes:
                  </div>
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {comparisonSummary.suggestedDeductions.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-sm py-1 border-b border-red-100 last:border-0">
                        <span className="text-gray-700">
                          {item.sectionName} - {item.itemName}
                        </span>
                        <div className="flex items-center gap-2">
                          <ConditionBadge condition={item.moveInCondition} size="sm" />
                          <span className="text-gray-400">→</span>
                          <ConditionBadge condition={item.moveOutCondition} size="sm" />
                          <span className="text-red-600 font-medium">${item.suggestedAmount}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Section summaries */}
      <div className="space-y-3">
        <h3 className="font-semibold text-gray-900">Section Details</h3>
        {sections.map((section, idx) => {
          const sectionData = inspectionData?.sections?.[section.id]
          const moveInSectionData = moveInInspection?.sections?.[section.id]
          const completion = getSectionCompletionPercent(sectionData)

          // Count items with notes/photos
          let notesCount = 0
          let photosCount = 0
          if (sectionData?.items) {
            Object.values(sectionData.items).forEach(item => {
              if (item.notes?.trim()) notesCount++
              if (item.photos?.length > 0) photosCount += item.photos.length
            })
          }

          return (
            <div key={section.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="p-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="font-medium text-gray-900">{section.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    completion === 100
                      ? 'bg-green-100 text-green-700'
                      : completion > 0
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {completion}% complete
                  </span>
                  {notesCount > 0 && (
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />{notesCount}
                    </span>
                  )}
                  {photosCount > 0 && (
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Camera className="w-3 h-3" />{photosCount}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onGoToStep(findSectionStepIndex(section.id))}
                  className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1"
                >
                  <Edit2 className="w-3 h-3" />
                  Edit
                </button>
              </div>
              <div className="p-3 max-h-48 overflow-y-auto">
                {section.items.map(item => (
                  <ChecklistItemSummary
                    key={item.id}
                    item={item}
                    value={sectionData?.items?.[item.id]}
                    moveInValue={moveInSectionData?.items?.[item.id]}
                    showComparison={showComparison}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Conductor info */}
      <div className="bg-white rounded-lg p-4 border border-gray-200 space-y-4">
        <h3 className="font-semibold text-gray-900">Inspection Details</h3>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Conducted By
          </label>
          <input
            type="text"
            value={conductedBy}
            onChange={(e) => onConductedByChange(e.target.value)}
            placeholder="Name of person conducting inspection"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="tenant-present"
            checked={tenantPresent}
            onChange={(e) => onTenantPresentChange(e.target.checked)}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <label htmlFor="tenant-present" className="text-sm text-gray-700">
            Tenant was present during inspection
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            General Notes / Comments
          </label>
          <textarea
            value={generalNotes}
            onChange={(e) => onNotesChange(e.target.value)}
            placeholder="Add any general notes about the inspection..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        </div>
      </div>
    </div>
  )
}
