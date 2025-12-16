import { useState } from 'react'
import { ChevronLeft, ChevronRight, Save, X, Edit2, AlertTriangle, Home } from 'lucide-react'
import { useApp } from '../../../contexts/AppContext'
import useUnitInspection from './hooks/useUnitInspection'
import UnitSelectStep from './steps/UnitSelectStep'
import InspectionSectionStep from './steps/InspectionSectionStep'
import SignaturePad from '../MoveInOutChecklist/components/SignaturePad'
import { UNIT_INSPECTION_SECTIONS } from './utils/inspectionTemplates'
import { getUnitDisplayName } from '../MoveInOutChecklist/utils/conditionHelpers'

export default function UnitInspectionWizard({
  properties,
  tenants,
  editingInspection = null,
  editingProperty = null,
  editingUnit = null,
  onComplete,
  onCancel
}) {
  const { preferences } = useApp()
  const [showSignaturePad, setShowSignaturePad] = useState(null) // 'inspector' or 'tenant'

  const {
    isEditing,
    hasChanges,
    currentStepIndex,
    currentStep,
    steps,
    isFirstStep,
    isLastStep,
    progress,
    canProceed,
    selectedProperty,
    selectedUnit,
    currentSection,
    inspectionData,
    goToNextStep,
    goToPreviousStep,
    goToStep,
    handleUnitSelect,
    updateItemData,
    markAllOk,
    updateMaintenanceNotes,
    updateInspectorName,
    updateTenantName,
    updateTenantPresent,
    updateSignature,
    saveInspection,
    resetWizard
  } = useUnitInspection({
    editingInspection,
    editingProperty,
    editingUnit,
    onComplete
  })

  const handleSave = () => {
    const result = saveInspection()
    if (result) {
      // Success handled by parent
    }
  }

  const handleSignatureCapture = (signatureData) => {
    if (showSignaturePad) {
      updateSignature(showSignaturePad, true, signatureData)
      setShowSignaturePad(null)
    }
  }

  // Render step content
  const renderStepContent = () => {
    if (!currentStep) return null

    switch (currentStep.type) {
      case 'unit-select':
        return (
          <UnitSelectStep
            properties={properties}
            tenants={tenants}
            selectedProperty={selectedProperty}
            selectedUnit={selectedUnit}
            onSelect={(property, unit, tenantName) =>
              handleUnitSelect(property, unit, tenantName, preferences?.userName || '')
            }
            inspectorName={inspectionData?.inspectorName || preferences?.userName || ''}
            onInspectorNameChange={updateInspectorName}
          />
        )

      case 'section':
        return currentSection ? (
          <InspectionSectionStep
            section={currentSection}
            sectionData={inspectionData?.sections?.[currentSection.id]}
            onItemChange={(itemId, data) => updateItemData(currentSection.id, itemId, data)}
            onMarkAllOk={() => markAllOk(currentSection.id)}
            type="unit"
          />
        ) : null

      case 'review':
        return (
          <ReviewContent
            inspectionData={inspectionData}
            selectedProperty={selectedProperty}
            selectedUnit={selectedUnit}
            onNotesChange={updateMaintenanceNotes}
            onTenantPresentChange={updateTenantPresent}
            onGoToStep={goToStep}
          />
        )

      case 'signature':
        return (
          <SignatureContent
            inspectionData={inspectionData}
            onInspectorSignClick={() => setShowSignaturePad('inspector')}
            onTenantSignClick={() => setShowSignaturePad('tenant')}
          />
        )

      default:
        return <div>Unknown step type: {currentStep.type}</div>
    }
  }

  const unitName = selectedUnit && selectedProperty
    ? getUnitDisplayName(selectedUnit, selectedProperty)
    : ''

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex-shrink-0 px-6 py-4 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {isEditing && (
              <div className="flex items-center gap-2 px-2 py-1 bg-amber-100 text-amber-800 rounded-lg text-sm">
                <Edit2 className="w-4 h-4" />
                Editing
              </div>
            )}
            <h2 className="text-lg font-semibold text-gray-900">
              Annual Unit Inspection
            </h2>
            {selectedUnit && (
              <span className="flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm">
                <Home className="w-4 h-4" />
                {unitName}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Edit warning */}
        {isEditing && hasChanges && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800">
                <strong>Changes detected.</strong> Tenant will need to re-sign to acknowledge modifications.
              </div>
            </div>
          </div>
        )}

        {/* Progress */}
        <ProgressBar steps={steps} currentStepIndex={currentStepIndex} />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        {renderStepContent()}
      </div>

      {/* Footer */}
      <div className="flex-shrink-0 px-6 py-4 border-t border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={isFirstStep ? onCancel : goToPreviousStep}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            {isFirstStep ? 'Cancel' : 'Back'}
          </button>

          <div className="flex items-center gap-3">
            {isLastStep ? (
              <button
                type="button"
                onClick={handleSave}
                disabled={!canProceed}
                className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-4 h-4" />
                {isEditing ? 'Save Changes' : 'Save Inspection'}
              </button>
            ) : (
              <button
                type="button"
                onClick={goToNextStep}
                disabled={!canProceed}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Signature modal */}
      {showSignaturePad && (
        <SignaturePad
          signerName={
            showSignaturePad === 'inspector'
              ? (inspectionData?.inspectorName || 'Inspector')
              : (inspectionData?.tenantName || 'Tenant')
          }
          onSave={handleSignatureCapture}
          onCancel={() => setShowSignaturePad(null)}
        />
      )}
    </div>
  )
}

// Progress bar component
function ProgressBar({ steps, currentStepIndex }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-2">
        <span className="text-gray-600">
          Step {currentStepIndex + 1} of {steps.length}
        </span>
        <span className="font-medium text-gray-900">
          {steps[currentStepIndex]?.label}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
          style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
        />
      </div>
    </div>
  )
}

// Review content component
function ReviewContent({
  inspectionData,
  selectedProperty,
  selectedUnit,
  onNotesChange,
  onTenantPresentChange,
  onGoToStep
}) {
  if (!inspectionData) return null

  // Calculate section stats
  const sectionStats = UNIT_INSPECTION_SECTIONS.map((section, index) => {
    const data = inspectionData.sections?.[section.id]
    const items = Object.values(data?.items || {})
    const okCount = items.filter(i => i.status === 'ok').length
    const attentionCount = items.filter(i => i.status === 'needs-attention').length
    const unchecked = section.items.length - okCount - attentionCount

    // Find the step index for this section (offset by 1 for unit select step)
    const stepIndex = index + 1

    return {
      ...section,
      okCount,
      attentionCount,
      unchecked,
      stepIndex
    }
  })

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900">Review Inspection</h3>
        <p className="text-gray-600 mt-1">
          Review findings before signing
        </p>
      </div>

      {/* Unit info */}
      <div className="p-4 bg-gray-50 rounded-lg">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-sm text-gray-500">Property</div>
            <div className="font-medium text-gray-900">{selectedProperty?.address}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Unit</div>
            <div className="font-medium text-gray-900">
              {selectedUnit && selectedProperty
                ? getUnitDisplayName(selectedUnit, selectedProperty)
                : '-'
              }
            </div>
          </div>
        </div>
      </div>

      {/* Tenant present toggle */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div>
          <div className="font-medium text-gray-900">Tenant Present</div>
          <div className="text-sm text-gray-500">Was the tenant present during inspection?</div>
        </div>
        <button
          type="button"
          onClick={() => onTenantPresentChange(!inspectionData.tenantPresent)}
          className={`
            relative inline-flex h-6 w-11 items-center rounded-full transition-colors
            ${inspectionData.tenantPresent ? 'bg-green-500' : 'bg-gray-300'}
          `}
        >
          <span
            className={`
              inline-block h-4 w-4 transform rounded-full bg-white transition-transform
              ${inspectionData.tenantPresent ? 'translate-x-6' : 'translate-x-1'}
            `}
          />
        </button>
      </div>

      {/* Section summaries */}
      <div className="space-y-2">
        {sectionStats.map(section => (
          <button
            key={section.id}
            type="button"
            onClick={() => onGoToStep(section.stepIndex)}
            className="w-full p-3 border border-gray-200 rounded-lg hover:bg-gray-50 text-left transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-medium text-gray-900">{section.name}</span>
              <div className="flex items-center gap-2">
                {section.okCount > 0 && (
                  <span className="text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
                    {section.okCount} OK
                  </span>
                )}
                {section.attentionCount > 0 && (
                  <span className="text-xs text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
                    {section.attentionCount} Attention
                  </span>
                )}
                {section.unchecked > 0 && (
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                    {section.unchecked} unchecked
                  </span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Maintenance notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Maintenance Notes
        </label>
        <textarea
          value={inspectionData.maintenanceNotes || ''}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Add any maintenance items, follow-up notes, etc."
          rows={4}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
        />
      </div>
    </div>
  )
}

// Signature content component
function SignatureContent({ inspectionData, onInspectorSignClick, onTenantSignClick }) {
  const inspectorSigned = inspectionData?.signatures?.inspector?.signed
  const tenantSigned = inspectionData?.signatures?.tenant?.signed

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900">Signatures</h3>
        <p className="text-gray-600 mt-1">
          Both inspector and tenant should sign
        </p>
      </div>

      <div className="max-w-md mx-auto space-y-4">
        {/* Inspector signature */}
        <div className={`p-4 rounded-xl border-2 ${
          inspectorSigned ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-white'
        }`}>
          <div className="text-sm font-medium text-gray-700 mb-2">Inspector</div>
          <div className="text-gray-900 mb-3">{inspectionData?.inspectorName || 'Unknown'}</div>

          {inspectorSigned && inspectionData?.signatures?.inspector?.signatureImage ? (
            <div className="space-y-2">
              <div className="h-16 bg-white rounded border border-gray-200 p-2">
                <img
                  src={inspectionData.signatures.inspector.signatureImage}
                  alt="Inspector signature"
                  className="h-full w-auto"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-green-600">
                  Signed: {inspectionData.signatures.inspector.date}
                </span>
                <button
                  type="button"
                  onClick={onInspectorSignClick}
                  className="text-xs text-blue-600 hover:text-blue-700"
                >
                  Re-sign
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={onInspectorSignClick}
              className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-400 hover:text-blue-600 transition-colors"
            >
              Tap to sign
            </button>
          )}
        </div>

        {/* Tenant signature */}
        <div className={`p-4 rounded-xl border-2 ${
          tenantSigned ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-white'
        }`}>
          <div className="text-sm font-medium text-gray-700 mb-2">Tenant</div>
          <div className="text-gray-900 mb-3">{inspectionData?.tenantName || 'Unknown'}</div>

          {tenantSigned && inspectionData?.signatures?.tenant?.signatureImage ? (
            <div className="space-y-2">
              <div className="h-16 bg-white rounded border border-gray-200 p-2">
                <img
                  src={inspectionData.signatures.tenant.signatureImage}
                  alt="Tenant signature"
                  className="h-full w-auto"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-green-600">
                  Signed: {inspectionData.signatures.tenant.date}
                </span>
                <button
                  type="button"
                  onClick={onTenantSignClick}
                  className="text-xs text-blue-600 hover:text-blue-700"
                >
                  Re-sign
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={onTenantSignClick}
              className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-400 hover:text-blue-600 transition-colors"
            >
              Tap to sign (optional)
            </button>
          )}

          {!inspectionData?.tenantPresent && (
            <div className="mt-2 text-xs text-gray-500">
              Tenant was not present during inspection
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
