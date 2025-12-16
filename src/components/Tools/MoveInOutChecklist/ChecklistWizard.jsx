import { useMemo, useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Save, X, AlertTriangle, Edit2 } from 'lucide-react'
import { useApp } from '../../../contexts/AppContext'
import ProgressIndicator from './components/ProgressIndicator'
import ModeSelectStep from './steps/ModeSelectStep'
import TenantSelectStep from './steps/TenantSelectStep'
import RoomInspectionStep from './steps/RoomInspectionStep'
import MeterReadingsStep from './steps/MeterReadingsStep'
import ReviewStep from './steps/ReviewStep'
import SignatureStep from './steps/SignatureStep'
import useDynamicRooms from './hooks/useDynamicRooms'
import useChecklistWizard from './hooks/useChecklistWizard'

export default function ChecklistWizard({
  properties,
  tenants,
  editingInspection = null,
  onComplete,
  onCancel
}) {
  const { preferences } = useApp()

  // Convert tenants to array with unitId for lookup
  const tenantsArray = useMemo(() => {
    return Object.entries(tenants || {}).map(([unitId, tenant]) => ({
      ...tenant,
      unitId
    }))
  }, [tenants])

  // Build editing context if editing
  const editingContext = useMemo(() => {
    if (!editingInspection) return null

    // Find tenant by looking through all tenants for the matching inspection
    const tenant = tenantsArray.find(t =>
      t.inspections?.some(i => i.id === editingInspection.id)
    )
    if (!tenant) return null

    const property = properties.find(p => p.units?.some(u => u.id === tenant.unitId))
    const unit = property?.units?.find(u => u.id === tenant.unitId)

    // Find move-in inspection for comparison if this is a move-out
    const moveInInspection = editingInspection.type === 'move-out'
      ? tenant.inspections?.find(i => i.type === 'move-in')
      : null

    return { property, unit, tenant, moveInInspection }
  }, [editingInspection, tenantsArray, properties])

  // Start with a placeholder unit until tenant is selected
  const placeholderUnit = { beds: 2, baths: 1 }

  // Track the unit for dynamic rooms
  const [wizardUnit, setWizardUnit] = useState(null)

  // Set wizard unit from editing context
  useEffect(() => {
    if (editingContext?.unit) {
      setWizardUnit(editingContext.unit)
    }
  }, [editingContext])

  // Generate sections based on selected unit (or placeholder)
  const sections = useDynamicRooms(wizardUnit || editingContext?.unit || placeholderUnit)

  // Get wizard state and handlers
  const {
    isEditing,
    hasChanges,
    inspectionType,
    selectedUnit,
    selectedTenant,
    selectedProperty,
    moveInInspection,
    inspectionData,
    currentStepIndex,
    currentStep,
    steps,
    isFirstStep,
    isLastStep,
    progress,
    canProceed,
    goToNextStep,
    goToPreviousStep,
    goToStep,
    handleTypeSelect,
    handleTenantSelect: baseHandleTenantSelect,
    updateSectionData,
    markAllInSection,
    updateMeterReadings,
    updateGeneralNotes,
    updateConductedBy,
    updateTenantPresent,
    updateSignature,
    saveInspection,
    resetWizard
  } = useChecklistWizard({
    sections,
    editingInspection,
    editingContext,
    onComplete
  })

  // Wrap handleTenantSelect to also update wizardUnit
  const handleTenantSelect = (property, unit, tenant, moveInInspection) => {
    setWizardUnit(unit)
    baseHandleTenantSelect(property, unit, tenant, moveInInspection)
  }

  // Get current section for room steps
  const currentSection = useMemo(() => {
    if (currentStep?.type === 'room') {
      return sections.find(s => s.id === currentStep.sectionId)
    }
    return null
  }, [currentStep, sections])

  // Handle save
  const handleSave = () => {
    const result = saveInspection()
    if (result) {
      // Success feedback handled by parent
    }
  }

  // Render current step content
  const renderStepContent = () => {
    if (!currentStep) return null

    switch (currentStep.type) {
      case 'mode':
        return (
          <ModeSelectStep
            selectedType={inspectionType}
            onTypeSelect={handleTypeSelect}
          />
        )

      case 'tenant':
        return (
          <TenantSelectStep
            properties={properties}
            tenants={tenants}
            inspectionType={inspectionType}
            selectedProperty={selectedProperty}
            selectedUnit={selectedUnit}
            selectedTenant={selectedTenant}
            onSelect={handleTenantSelect}
          />
        )

      case 'room':
        return currentSection ? (
          <RoomInspectionStep
            section={currentSection}
            sectionData={inspectionData?.sections?.[currentSection.id]}
            moveInSectionData={moveInInspection?.sections?.[currentSection.id]}
            showComparison={inspectionType === 'move-out' && !!moveInInspection}
            onItemChange={(itemId, data) => updateSectionData(currentSection.id, itemId, data)}
            onMarkAll={(condition) => markAllInSection(currentSection.id, condition)}
          />
        ) : null

      case 'meters':
        return (
          <MeterReadingsStep
            readings={inspectionData?.meterReadings}
            moveInReadings={moveInInspection?.meterReadings}
            showComparison={inspectionType === 'move-out' && !!moveInInspection}
            onChange={updateMeterReadings}
          />
        )

      case 'review':
        return (
          <ReviewStep
            inspectionData={inspectionData}
            sections={sections}
            moveInInspection={moveInInspection}
            showComparison={inspectionType === 'move-out' && !!moveInInspection}
            selectedTenant={selectedTenant}
            selectedProperty={selectedProperty}
            selectedUnit={selectedUnit}
            generalNotes={inspectionData?.generalNotes || ''}
            conductedBy={inspectionData?.conductedBy || ''}
            tenantPresent={inspectionData?.tenantPresent ?? true}
            onNotesChange={updateGeneralNotes}
            onConductedByChange={updateConductedBy}
            onTenantPresentChange={updateTenantPresent}
            onGoToStep={goToStep}
          />
        )

      case 'signatures':
        return (
          <SignatureStep
            signatures={inspectionData?.signatures}
            selectedTenant={selectedTenant}
            landlordName={preferences?.userName}
            onSignatureChange={updateSignature}
          />
        )

      default:
        return <div>Unknown step type: {currentStep.type}</div>
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header with progress */}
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
              {inspectionType === 'move-in' ? 'Move-In' : inspectionType === 'move-out' ? 'Move-Out' : 'Property'} Inspection
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Edit mode warning */}
        {isEditing && hasChanges && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800">
                <strong>Changes detected.</strong> When you save, the tenant will need to re-sign this inspection to acknowledge the modifications.
              </div>
            </div>
          </div>
        )}

        <ProgressIndicator
          steps={steps}
          currentStepIndex={currentStepIndex}
          onStepClick={goToStep}
          allowNavigation={isEditing || currentStepIndex > 1}
        />
      </div>

      {/* Step content */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        {renderStepContent()}
      </div>

      {/* Footer navigation */}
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
    </div>
  )
}
