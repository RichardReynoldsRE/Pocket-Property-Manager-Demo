import { useRef } from 'react'
import { Printer, Download, X, FileText } from 'lucide-react'
import { printInspection } from '../utils/printGenerator'
import { getUnitDisplayName } from '../utils/conditionHelpers'

export default function PrintPreview({
  inspectionData,
  sections,
  tenant,
  property,
  unit,
  moveInInspection = null,
  comparisonSummary = null,
  onClose
}) {
  const handlePrint = () => {
    printInspection({
      inspectionData,
      sections,
      tenant,
      property,
      unit,
      moveInInspection,
      comparisonSummary
    })
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">Print Inspection Report</h2>
              <p className="text-sm text-gray-600">
                {inspectionData.type === 'move-in' ? 'Move-In' : 'Move-Out'} Inspection
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preview summary */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-4">
            {/* Document info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">Document Information</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">Property:</span>
                  <span className="ml-2 font-medium">{property?.address || '-'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Unit:</span>
                  <span className="ml-2 font-medium">
                    {getUnitDisplayName(unit, property)}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Tenant:</span>
                  <span className="ml-2 font-medium">{tenant?.name || '-'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Date:</span>
                  <span className="ml-2 font-medium">
                    {formatDate(inspectionData.inspectionDate)}
                  </span>
                </div>
              </div>
            </div>

            {/* Sections overview */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">Report Contents</h3>
              <div className="space-y-2">
                {sections.map(section => {
                  const sectionData = inspectionData.sections?.[section.id]
                  const filledCount = sectionData?.items
                    ? Object.values(sectionData.items).filter(i => i.condition).length
                    : 0
                  return (
                    <div key={section.id} className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">{section.name}</span>
                      <span className={`font-medium ${filledCount === section.items.length ? 'text-green-600' : 'text-gray-900'}`}>
                        {filledCount}/{section.items.length} items
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Comparison info for move-out */}
            {inspectionData.type === 'move-out' && comparisonSummary && (
              <div className={`rounded-lg p-4 ${
                comparisonSummary.degradedItems > 0 ? 'bg-red-50' : 'bg-green-50'
              }`}>
                <h3 className={`font-medium mb-3 ${
                  comparisonSummary.degradedItems > 0 ? 'text-red-900' : 'text-green-900'
                }`}>
                  Comparison Summary
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-600">Items Compared:</span>
                    <span className="ml-2 font-medium">{comparisonSummary.comparedItems}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Unchanged:</span>
                    <span className="ml-2 font-medium text-green-600">
                      {comparisonSummary.unchangedItems}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Degraded:</span>
                    <span className="ml-2 font-medium text-red-600">
                      {comparisonSummary.degradedItems}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Suggested Deductions:</span>
                    <span className="ml-2 font-medium text-red-600">
                      ${comparisonSummary.totalSuggestedAmount?.toLocaleString() || 0}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Signatures status */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">Signatures</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${
                    inspectionData.signatures?.tenant?.signed ? 'bg-green-500' : 'bg-gray-300'
                  }`} />
                  <span className="text-gray-600">Tenant:</span>
                  <span className="font-medium">
                    {inspectionData.signatures?.tenant?.signed ? 'Signed' : 'Not signed'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${
                    inspectionData.signatures?.landlord?.signed ? 'bg-green-500' : 'bg-gray-300'
                  }`} />
                  <span className="text-gray-600">Landlord:</span>
                  <span className="font-medium">
                    {inspectionData.signatures?.landlord?.signed ? 'Signed' : 'Not signed'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:text-gray-900"
          >
            Cancel
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print Report
          </button>
        </div>
      </div>
    </div>
  )
}
