import { useState } from 'react'
import {
  X, Edit2, Trash2, Printer, Calendar, User, Building, Home,
  CheckCircle, AlertTriangle, AlertCircle, FileText, PenTool
} from 'lucide-react'
import { formatDisplayDate } from '../../../../utils/helpers'
import { getUnitDisplayName } from '../utils/conditionHelpers'
import { ConditionBadge } from './ConditionSelector'
import PrintPreview from './PrintPreview'

export default function InspectionDetailView({
  inspection,
  sections,
  tenant,
  property,
  unit,
  moveInInspection,
  onClose,
  onEdit,
  onDelete
}) {
  const [showPrintPreview, setShowPrintPreview] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleDelete = () => {
    onDelete(inspection)
    onClose()
  }

  const handleEdit = () => {
    onEdit(inspection)
  }

  // Check if this inspection was edited
  const wasEdited = inspection.editHistory && inspection.editHistory.length > 0
  const lastEdit = wasEdited ? inspection.editHistory[inspection.editHistory.length - 1] : null

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${
              inspection.type === 'move-in' ? 'bg-green-100' : 'bg-blue-100'
            }`}>
              <FileText className={`w-5 h-5 ${
                inspection.type === 'move-in' ? 'text-green-600' : 'text-blue-600'
              }`} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">
                {inspection.type === 'move-in' ? 'Move-In' : 'Move-Out'} Inspection
              </h2>
              <p className="text-sm text-gray-600">
                {formatDisplayDate(inspection.inspectionDate)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPrintPreview(true)}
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
                  {!inspection.signatures?.tenant?.signed && (
                    <span className="block mt-1">Tenant signature required to acknowledge changes.</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Property & Tenant Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <Building className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <div className="text-xs text-gray-500">Property</div>
                <div className="font-medium text-gray-900">{property?.address}</div>
                <div className="text-sm text-gray-600">
                  {getUnitDisplayName(unit, property)}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <User className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <div className="text-xs text-gray-500">Tenant</div>
                <div className="font-medium text-gray-900">{tenant?.name}</div>
                <div className="text-sm text-gray-600">{tenant?.email}</div>
              </div>
            </div>
          </div>

          {/* Inspection Details */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 bg-gray-50 rounded-lg text-center">
              <div className="text-xs text-gray-500">Conducted By</div>
              <div className="font-medium text-gray-900 text-sm mt-1">
                {inspection.conductedBy || '-'}
              </div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg text-center">
              <div className="text-xs text-gray-500">Tenant Present</div>
              <div className="font-medium text-gray-900 text-sm mt-1">
                {inspection.tenantPresent ? 'Yes' : 'No'}
              </div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg text-center">
              <div className="text-xs text-gray-500">Sections</div>
              <div className="font-medium text-gray-900 text-sm mt-1">
                {Object.keys(inspection.sections || {}).length}
              </div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg text-center">
              <div className="text-xs text-gray-500">Created</div>
              <div className="font-medium text-gray-900 text-sm mt-1">
                {formatDisplayDate(inspection.createdAt)}
              </div>
            </div>
          </div>

          {/* Sections Summary */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Inspection Sections</h3>
            <div className="space-y-2">
              {Object.entries(inspection.sections || {}).map(([sectionId, sectionData]) => {
                const items = Object.values(sectionData.items || {})
                const filledCount = items.filter(i => i.condition).length
                const conditions = items.reduce((acc, item) => {
                  if (item.condition) {
                    acc[item.condition] = (acc[item.condition] || 0) + 1
                  }
                  return acc
                }, {})

                return (
                  <div key={sectionId} className="p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">{sectionData.name}</span>
                      <span className="text-sm text-gray-500">
                        {filledCount}/{items.length} items
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      {Object.entries(conditions).map(([cond, count]) => (
                        <span key={cond} className="flex items-center gap-1">
                          <ConditionBadge condition={cond} size="sm" />
                          <span className="text-xs text-gray-500">x{count}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Signatures */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Signatures</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Tenant Signature */}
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
                <div className="text-sm text-gray-900">{tenant?.name}</div>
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

              {/* Landlord Signature */}
              <div className={`p-4 rounded-lg border-2 ${
                inspection.signatures?.landlord?.signed
                  ? 'border-green-200 bg-green-50'
                  : 'border-gray-200 bg-gray-50'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Landlord/Agent</span>
                  {inspection.signatures?.landlord?.signed ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                  )}
                </div>
                <div className="text-sm text-gray-900">{inspection.conductedBy || 'Landlord'}</div>
                {inspection.signatures?.landlord?.signed ? (
                  <>
                    {inspection.signatures.landlord.signatureImage && (
                      <div className="mt-2 h-12 bg-white rounded border border-gray-200 p-1">
                        <img
                          src={inspection.signatures.landlord.signatureImage}
                          alt="Landlord signature"
                          className="h-full w-auto"
                        />
                      </div>
                    )}
                    <div className="text-xs text-gray-500 mt-2">
                      Signed: {formatDisplayDate(inspection.signatures.landlord.date)}
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-amber-600 mt-2">Not signed</div>
                )}
              </div>
            </div>
          </div>

          {/* General Notes */}
          {inspection.generalNotes && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">General Notes</h3>
              <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-700 whitespace-pre-wrap">
                {inspection.generalNotes}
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
              Are you sure you want to delete this {inspection.type === 'move-in' ? 'move-in' : 'move-out'} inspection
              for <strong>{tenant?.name}</strong>? All data including photos and signatures will be permanently removed.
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

      {/* Print Preview */}
      {showPrintPreview && (
        <PrintPreview
          inspectionData={inspection}
          sections={sections}
          tenant={tenant}
          property={property}
          unit={unit}
          moveInInspection={moveInInspection}
          comparisonSummary={inspection.comparisonSummary}
          onClose={() => setShowPrintPreview(false)}
        />
      )}
    </div>
  )
}
