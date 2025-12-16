import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Save, X, Edit2, AlertTriangle } from 'lucide-react'
import { useApp } from '../../../contexts/AppContext'
import usePropertyInspection from './hooks/usePropertyInspection'
import PropertySelectStep from './steps/PropertySelectStep'
import SeasonSelectStep from './steps/SeasonSelectStep'
import InspectionSectionStep from './steps/InspectionSectionStep'
import SignaturePad from '../MoveInOutChecklist/components/SignaturePad'
import { PROPERTY_INSPECTION_SECTIONS } from './utils/inspectionTemplates'
import SeasonBadge from './components/SeasonBadge'
import { StatusBadge } from './components/StatusSelector'

export default function PropertyInspectionWizard({
  properties,
  editingInspection = null,
  editingProperty = null,
  onComplete,
  onCancel
}) {
  const { preferences } = useApp()
  const [showSignaturePad, setShowSignaturePad] = useState(false)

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
    selectedSeason,
    currentSection,
    inspectionData,
    goToNextStep,
    goToPreviousStep,
    goToStep,
    handlePropertySelect,
    handleSeasonSelect,
    updateItemData,
    markAllOk,
    updateMaintenanceNotes,
    updateInspectorName,
    updateSignature,
    saveInspection,
    resetWizard
  } = usePropertyInspection({
    editingInspection,
    editingProperty,
    onComplete
  })

  // Get existing inspections for this property to check completed seasons
  const existingInspections = useMemo(() => {
    return selectedProperty?.inspections || []
  }, [selectedProperty])

  const handleSave = () => {
    const result = saveInspection()
    if (result) {
      // Success handled by parent
    }
  }

  const handleSignatureCapture = (signatureData) => {
    updateSignature(true, signatureData)
    setShowSignaturePad(false)
  }

  // Render step content
  const renderStepContent = () => {
    if (!currentStep) return null

    switch (currentStep.type) {
      case 'property-select':
        return (
          <PropertySelectStep
            properties={properties}
            selectedProperty={selectedProperty}
            onSelect={handlePropertySelect}
          />
        )

      case 'season-select':
        return (
          <SeasonSelectStep
            selectedSeason={selectedSeason}
            onSelect={(season) => handleSeasonSelect(season, preferences?.userName || '')}
            existingInspections={existingInspections}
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
            type="property"
          />
        ) : null

      case 'review':
        return (
          <ReviewContent
            inspectionData={inspectionData}
            selectedProperty={selectedProperty}
            onNotesChange={updateMaintenanceNotes}
            onGoToStep={goToStep}
          />
        )

      case 'signature':
        return (
          <SignatureContent
            inspectionData={inspectionData}
            onSignClick={() => setShowSignaturePad(true)}
          />
        )

      default:
        return <div>Unknown step type: {currentStep.type}</div>
    }
  }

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
              Seasonal Property Inspection
            </h2>
            {selectedSeason && <SeasonBadge season={selectedSeason} />}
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
                <strong>Changes detected.</strong> This inspection will be marked as edited.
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
          signerName={inspectionData?.inspectorName || 'Inspector'}
          onSave={handleSignatureCapture}
          onCancel={() => setShowSignaturePad(false)}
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
function ReviewContent({ inspectionData, selectedProperty, onNotesChange, onGoToStep }) {
  if (!inspectionData) return null

  // Calculate section stats
  const sectionStats = PROPERTY_INSPECTION_SECTIONS.map((section, index) => {
    const data = inspectionData.sections?.[section.id]
    const items = Object.values(data?.items || {})
    const okCount = items.filter(i => i.status === 'ok').length
    const actionCount = items.filter(i => i.status === 'action-needed').length
    const unchecked = section.items.length - okCount - actionCount

    // Find the step index for this section (offset by 2 for property + season steps)
    const stepIndex = index + 2

    return {
      ...section,
      okCount,
      actionCount,
      unchecked,
      stepIndex
    }
  })

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900">Review Inspection</h3>
        <p className="text-gray-600 mt-1">
          Review your findings before signing
        </p>
      </div>

      {/* Property info */}
      <div className="p-4 bg-gray-50 rounded-lg">
        <div className="text-sm text-gray-500">Property</div>
        <div className="font-medium text-gray-900">{selectedProperty?.address}</div>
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
                {section.actionCount > 0 && (
                  <span className="text-xs text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                    {section.actionCount} Action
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
          placeholder="Add any maintenance items to schedule, follow-up notes, etc."
          rows={4}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
        />
      </div>
    </div>
  )
}

// Signature content component
function SignatureContent({ inspectionData, onSignClick }) {
  const isSigned = inspectionData?.signatures?.inspector?.signed

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900">Inspector Signature</h3>
        <p className="text-gray-600 mt-1">
          Sign to confirm inspection completion
        </p>
      </div>

      <div className="max-w-md mx-auto">
        <div className={`p-4 rounded-xl border-2 ${
          isSigned ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-white'
        }`}>
          <div className="text-sm font-medium text-gray-700 mb-2">Inspector</div>
          <div className="text-gray-900 mb-3">{inspectionData?.inspectorName || 'Unknown'}</div>

          {isSigned && inspectionData?.signatures?.inspector?.signatureImage ? (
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
                  onClick={onSignClick}
                  className="text-xs text-blue-600 hover:text-blue-700"
                >
                  Re-sign
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignClick}
              className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-400 hover:text-blue-600 transition-colors"
            >
              Tap to sign
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
