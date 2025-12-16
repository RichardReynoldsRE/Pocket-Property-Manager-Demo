import { useState } from 'react'
import { Building, Home, Calendar, Edit2, Check, AlertTriangle, Eye, ChevronLeft, ChevronRight } from 'lucide-react'
import SeasonBadge from './SeasonBadge'
import { formatDisplayDate } from '../../../../utils/helpers'
import { getUnitDisplayName } from '../../MoveInOutChecklist/utils/conditionHelpers'

/**
 * List of past inspections for properties and units with pagination
 */
export default function InspectionHistory({
  inspections,
  type = 'property', // 'property' or 'unit'
  onView,
  onEdit,
  itemsPerPage = 10
}) {
  const [currentPage, setCurrentPage] = useState(1)

  if (!inspections || inspections.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-3">
          {type === 'property' ? (
            <Building className="w-6 h-6 text-gray-400" />
          ) : (
            <Home className="w-6 h-6 text-gray-400" />
          )}
        </div>
        <h4 className="font-medium text-gray-900">No Inspections Yet</h4>
        <p className="text-sm text-gray-600 mt-1">
          {type === 'property'
            ? 'Start a seasonal property inspection to document conditions.'
            : 'Start an annual unit inspection to check for maintenance needs.'
          }
        </p>
      </div>
    )
  }

  // Pagination calculations
  const totalPages = Math.ceil(inspections.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const displayedInspections = inspections.slice(startIndex, endIndex)

  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)))
  }

  return (
    <div>
      <div className="divide-y divide-gray-100">
        {displayedInspections.map(inspection => (
          <InspectionRow
            key={inspection.id}
            inspection={inspection}
            type={type}
            onView={() => onView?.(inspection)}
            onEdit={() => onEdit?.(inspection)}
          />
        ))}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3 mt-2">
          <div className="text-sm text-gray-600">
            Showing {startIndex + 1}-{Math.min(endIndex, inspections.length)} of {inspections.length}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1">
              {/* Show page numbers with ellipsis for many pages */}
              {totalPages <= 7 ? (
                // Show all pages if 7 or fewer
                [...Array(totalPages)].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => goToPage(i + 1)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium ${
                      currentPage === i + 1
                        ? 'bg-blue-600 text-white'
                        : 'hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))
              ) : (
                // Show abbreviated pagination for many pages
                <>
                  <button
                    onClick={() => goToPage(1)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium ${
                      currentPage === 1 ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    1
                  </button>

                  {currentPage > 3 && <span className="px-1 text-gray-400">...</span>}

                  {[currentPage - 1, currentPage, currentPage + 1]
                    .filter(p => p > 1 && p < totalPages)
                    .map(p => (
                      <button
                        key={p}
                        onClick={() => goToPage(p)}
                        className={`w-8 h-8 rounded-lg text-sm font-medium ${
                          currentPage === p ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-700'
                        }`}
                      >
                        {p}
                      </button>
                    ))
                  }

                  {currentPage < totalPages - 2 && <span className="px-1 text-gray-400">...</span>}

                  <button
                    onClick={() => goToPage(totalPages)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium ${
                      currentPage === totalPages ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    {totalPages}
                  </button>
                </>
              )}
            </div>

            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function InspectionRow({ inspection, type, onView, onEdit }) {
  const hasIssues = type === 'property'
    ? countActionItems(inspection) > 0
    : countAttentionItems(inspection) > 0

  const wasEdited = inspection.editHistory?.length > 0

  return (
    <button
      type="button"
      onClick={onView}
      className="w-full p-4 hover:bg-gray-50 text-left transition-colors"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-lg ${
            type === 'property' ? 'bg-blue-100' : 'bg-green-100'
          }`}>
            {type === 'property' ? (
              <Building className={`w-4 h-4 ${hasIssues ? 'text-amber-600' : 'text-blue-600'}`} />
            ) : (
              <Home className={`w-4 h-4 ${hasIssues ? 'text-amber-600' : 'text-green-600'}`} />
            )}
          </div>
          <div>
            <div className="font-medium text-gray-900 flex items-center gap-2">
              {type === 'property' ? (
                <>
                  {inspection.propertyAddress || 'Property Inspection'}
                  {inspection.season && <SeasonBadge season={inspection.season} size="sm" />}
                </>
              ) : (
                <>
                  {inspection.unitName || 'Unit Inspection'}
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                    Annual
                  </span>
                </>
              )}
              {wasEdited && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-amber-100 text-amber-700 text-xs rounded">
                  <Edit2 className="w-3 h-3" />
                  Edited
                </span>
              )}
            </div>
            <div className="text-sm text-gray-600 mt-0.5">
              {type === 'property'
                ? `Inspector: ${inspection.inspectorName || 'Unknown'}`
                : `Tenant: ${inspection.tenantName || 'N/A'}`
              }
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="text-sm text-gray-600 flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {formatDisplayDate(inspection.inspectionDate)}
          </div>

          {/* Status indicators */}
          <div className="flex items-center gap-2 justify-end mt-1">
            {type === 'property' && (
              <>
                {countActionItems(inspection) > 0 && (
                  <span className="text-xs text-red-600 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    {countActionItems(inspection)} action items
                  </span>
                )}
                {countActionItems(inspection) === 0 && (
                  <span className="text-xs text-green-600 flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    All OK
                  </span>
                )}
              </>
            )}

            {type === 'unit' && (
              <>
                {countAttentionItems(inspection) > 0 && (
                  <span className="text-xs text-amber-600 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    {countAttentionItems(inspection)} need attention
                  </span>
                )}
                {countAttentionItems(inspection) === 0 && (
                  <span className="text-xs text-green-600 flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    All OK
                  </span>
                )}
              </>
            )}

            {/* Signature status */}
            {inspection.signatures?.inspector?.signed ? (
              <span className="text-xs text-green-600">Signed</span>
            ) : (
              <span className="text-xs text-amber-600">Unsigned</span>
            )}
          </div>
        </div>
      </div>
    </button>
  )
}

// Count items marked as "action-needed" for property inspections
function countActionItems(inspection) {
  let count = 0
  Object.values(inspection.sections || {}).forEach(section => {
    Object.values(section.items || {}).forEach(item => {
      if (item.status === 'action-needed') count++
    })
  })
  return count
}

// Count items marked as "needs-attention" for unit inspections
function countAttentionItems(inspection) {
  let count = 0
  Object.values(inspection.sections || {}).forEach(section => {
    Object.values(section.items || {}).forEach(item => {
      if (item.status === 'needs-attention') count++
    })
  })
  return count
}
