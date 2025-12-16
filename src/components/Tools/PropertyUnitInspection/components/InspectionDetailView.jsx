import { useState } from 'react'
import {
  X, Edit2, Trash2, Printer, Calendar, User, Building, Home,
  CheckCircle, AlertTriangle, AlertCircle, FileText
} from 'lucide-react'
import { formatDisplayDate } from '../../../../utils/helpers'
import SeasonBadge from './SeasonBadge'
import { StatusBadge } from './StatusSelector'
import {
  PROPERTY_INSPECTION_SECTIONS,
  UNIT_INSPECTION_SECTIONS
} from '../utils/inspectionTemplates'
import {
  generatePropertyInspectionPrint,
  generateUnitInspectionPrint,
  openPrintPreview
} from '../utils/printInspection'

export default function InspectionDetailView({
  inspection,
  type = 'property', // 'property' or 'unit'
  onClose,
  onEdit,
  onDelete
}) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const sections = type === 'property'
    ? PROPERTY_INSPECTION_SECTIONS
    : UNIT_INSPECTION_SECTIONS

  const handleDelete = () => {
    onDelete(inspection)
    onClose()
  }

  const handleEdit = () => {
    onEdit(inspection)
  }

  const handlePrint = () => {
    // Build property and unit objects from inspection data
    const property = {
      id: inspection.propertyId,
      address: inspection.propertyAddress
    }

    let html
    if (type === 'property') {
      html = generatePropertyInspectionPrint(inspection, property)
    } else {
      const unit = {
        id: inspection.unitId,
        name: inspection.unitName
      }
      html = generateUnitInspectionPrint(inspection, property, unit)
    }
    openPrintPreview(html)
  }

  // Check if this inspection was edited
  const wasEdited = inspection.editHistory?.length > 0
  const lastEdit = wasEdited ? inspection.editHistory[inspection.editHistory.length - 1] : null

  // Count issues
  const issueCount = countIssues(inspection, type)

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${
              type === 'property' ? 'bg-blue-100' : 'bg-green-100'
            }`}>
              {type === 'property' ? (
                <Building className="w-5 h-5 text-blue-600" />
              ) : (
                <Home className="w-5 h-5 text-green-600" />
              )}
            </div>
            <div>
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                {type === 'property' ? 'Property Inspection' : 'Unit Inspection'}
                {type === 'property' && inspection.season && (
                  <SeasonBadge season={inspection.season} size="sm" />
                )}
              </h2>
              <p className="text-sm text-gray-600">
                {formatDisplayDate(inspection.inspectionDate)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
              title="Print"
            >
              <Printer className="w-5 h-5" />
            </button>
            <button
              onClick={handleEdit}
              className="p-2 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg"
              title="Edit"
            >
              <Edit2 className="w-5 h-5" />
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
              title="Delete"
            >
              <Trash2 className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Edit warning banner */}
          {wasEdited && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-amber-800">
                  <strong>This inspection was edited</strong> on {formatDisplayDate(lastEdit?.date)}.
                </div>
              </div>
            </div>
          )}

          {/* Property/Unit Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <Building className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <div className="text-xs text-gray-500">Property</div>
                <div className="font-medium text-gray-900">{inspection.propertyAddress}</div>
              </div>
            </div>
            {type === 'unit' && (
              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <Home className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <div className="text-xs text-gray-500">Unit</div>
                  <div className="font-medium text-gray-900">{inspection.unitName}</div>
                </div>
              </div>
            )}
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <User className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <div className="text-xs text-gray-500">Inspector</div>
                <div className="font-medium text-gray-900">{inspection.inspectorName || '-'}</div>
              </div>
            </div>
            {type === 'unit' && (
              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <User className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <div className="text-xs text-gray-500">Tenant</div>
                  <div className="font-medium text-gray-900">{inspection.tenantName || 'N/A'}</div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {inspection.tenantPresent ? 'Present during inspection' : 'Not present'}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Summary stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 bg-green-50 rounded-lg text-center">
              <div className="text-2xl font-bold text-green-600">{issueCount.ok}</div>
              <div className="text-xs text-green-700">OK</div>
            </div>
            <div className={`p-3 rounded-lg text-center ${
              issueCount.issues > 0 ? 'bg-red-50' : 'bg-gray-50'
            }`}>
              <div className={`text-2xl font-bold ${
                issueCount.issues > 0 ? 'text-red-600' : 'text-gray-400'
              }`}>{issueCount.issues}</div>
              <div className={`text-xs ${
                issueCount.issues > 0 ? 'text-red-700' : 'text-gray-500'
              }`}>
                {type === 'property' ? 'Action Needed' : 'Needs Attention'}
              </div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg text-center">
              <div className="text-2xl font-bold text-gray-400">{issueCount.unchecked}</div>
              <div className="text-xs text-gray-500">Not Checked</div>
            </div>
          </div>

          {/* Sections Summary */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Inspection Sections</h3>
            <div className="space-y-2">
              {sections.map(section => {
                const sectionData = inspection.sections?.[section.id]
                const items = Object.values(sectionData?.items || {})
                const okCount = items.filter(i => i.status === 'ok').length
                const issueStatus = type === 'property' ? 'action-needed' : 'needs-attention'
                const issueItems = items.filter(i => i.status === issueStatus)

                return (
                  <div key={section.id} className="p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900">{section.name}</span>
                      <div className="flex items-center gap-2">
                        {okCount > 0 && (
                          <span className="text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
                            {okCount} OK
                          </span>
                        )}
                        {issueItems.length > 0 && (
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            type === 'property'
                              ? 'text-red-600 bg-red-100'
                              : 'text-amber-600 bg-amber-100'
                          }`}>
                            {issueItems.length} {type === 'property' ? 'Action' : 'Attention'}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Show issue items */}
                    {issueItems.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {issueItems.map(item => {
                          const itemDef = section.items.find(i => i.id === Object.keys(sectionData.items).find(
                            k => sectionData.items[k] === item
                          ))
                          const itemId = Object.keys(sectionData.items).find(
                            k => sectionData.items[k] === item
                          )
                          const itemDefById = section.items.find(i => i.id === itemId)

                          return (
                            <div key={itemId} className="text-sm p-2 bg-gray-50 rounded">
                              <div className="font-medium text-gray-800">
                                {itemDefById?.name || itemId}
                              </div>
                              {(type === 'property' ? item.actionNeeded : item.notes) && (
                                <div className="text-gray-600 mt-1">
                                  {type === 'property' ? item.actionNeeded : item.notes}
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Signatures */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Signatures</h3>
            <div className={`grid gap-4 ${type === 'unit' ? 'grid-cols-2' : 'grid-cols-1 max-w-xs'}`}>
              {/* Inspector Signature */}
              <div className={`p-4 rounded-lg border-2 ${
                inspection.signatures?.inspector?.signed
                  ? 'border-green-200 bg-green-50'
                  : 'border-gray-200 bg-gray-50'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Inspector</span>
                  {inspection.signatures?.inspector?.signed ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                  )}
                </div>
                <div className="text-sm text-gray-900">{inspection.inspectorName || 'Unknown'}</div>
                {inspection.signatures?.inspector?.signed ? (
                  <>
                    {inspection.signatures.inspector.signatureImage && (
                      <div className="mt-2 h-12 bg-white rounded border border-gray-200 p-1">
                        <img
                          src={inspection.signatures.inspector.signatureImage}
                          alt="Inspector signature"
                          className="h-full w-auto"
                        />
                      </div>
                    )}
                    <div className="text-xs text-gray-500 mt-2">
                      Signed: {formatDisplayDate(inspection.signatures.inspector.date)}
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-amber-600 mt-2">Not signed</div>
                )}
              </div>

              {/* Tenant Signature (unit inspections only) */}
              {type === 'unit' && (
                <div className={`p-4 rounded-lg border-2 ${
                  inspection.signatures?.tenant?.signed
                    ? 'border-green-200 bg-green-50'
                    : 'border-gray-200 bg-gray-50'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Tenant</span>
                    {inspection.signatures?.tenant?.signed ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                    )}
                  </div>
                  <div className="text-sm text-gray-900">{inspection.tenantName || 'Unknown'}</div>
                  {inspection.signatures?.tenant?.signed ? (
                    <>
                      {inspection.signatures.tenant.signatureImage && (
                        <div className="mt-2 h-12 bg-white rounded border border-gray-200 p-1">
                          <img
                            src={inspection.signatures.tenant.signatureImage}
                            alt="Tenant signature"
                            className="h-full w-auto"
                          />
                        </div>
                      )}
                      <div className="text-xs text-gray-500 mt-2">
                        Signed: {formatDisplayDate(inspection.signatures.tenant.date)}
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-amber-600 mt-2">Not signed</div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Maintenance Notes */}
          {inspection.maintenanceNotes && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Maintenance Notes</h3>
              <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-700 whitespace-pre-wrap">
                {inspection.maintenanceNotes}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:text-gray-900"
          >
            Close
          </button>
          <button
            onClick={handleEdit}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            Edit Inspection
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-red-100 rounded-full">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Delete Inspection?</h3>
                <p className="text-sm text-gray-600">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to delete this {type === 'property' ? 'property' : 'unit'} inspection
              from <strong>{formatDisplayDate(inspection.inspectionDate)}</strong>?
              All data including photos and signatures will be permanently removed.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-gray-700 hover:text-gray-900"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete Inspection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Count OK, issues, and unchecked items
function countIssues(inspection, type) {
  let ok = 0
  let issues = 0
  let total = 0

  const sections = type === 'property'
    ? PROPERTY_INSPECTION_SECTIONS
    : UNIT_INSPECTION_SECTIONS

  sections.forEach(section => {
    total += section.items.length
    const sectionData = inspection.sections?.[section.id]
    if (sectionData?.items) {
      Object.values(sectionData.items).forEach(item => {
        if (item.status === 'ok') ok++
        else if (item.status === 'action-needed' || item.status === 'needs-attention') issues++
      })
    }
  })

  return { ok, issues, unchecked: total - ok - issues }
}
