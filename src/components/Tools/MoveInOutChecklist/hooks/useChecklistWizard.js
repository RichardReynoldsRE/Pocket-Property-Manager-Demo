import { useState, useMemo, useCallback, useEffect } from 'react'
import { createInspectionRecord, initializeSectionData } from '../utils/checklistTemplates'
import { generateWizardSteps } from './useDynamicRooms'

/**
 * Main wizard state management hook
 * @param {Object} options - Configuration options
 * @param {Array} options.sections - Dynamic room sections from useDynamicRooms
 * @param {Object} options.editingInspection - Existing inspection to edit (optional)
 * @param {Object} options.editingContext - Context for editing (property, unit, tenant)
 * @param {Function} options.onComplete - Callback when inspection is saved
 * @returns {Object} Wizard state and handlers
 */
export default function useChecklistWizard({
  sections,
  editingInspection = null,
  editingContext = null,
  onComplete
}) {
  // Track if we're in edit mode
  const isEditing = !!editingInspection

  // Wizard navigation state - start at review step (after rooms) when editing
  const [currentStepIndex, setCurrentStepIndex] = useState(0)

  // Selection state
  const [inspectionType, setInspectionType] = useState(null)
  const [selectedProperty, setSelectedProperty] = useState(null)
  const [selectedUnit, setSelectedUnit] = useState(null)
  const [selectedTenant, setSelectedTenant] = useState(null)

  // Inspection data
  const [inspectionData, setInspectionData] = useState(null)

  // Move-in reference for comparison
  const [moveInInspection, setMoveInInspection] = useState(null)

  // Track if data has been modified (for edit mode)
  const [hasChanges, setHasChanges] = useState(false)

  // Generate wizard steps based on sections
  const steps = useMemo(() => {
    return generateWizardSteps(sections)
  }, [sections])

  // Initialize from editing inspection
  useEffect(() => {
    if (editingInspection && editingContext && sections.length > 0) {
      // Set type and context
      setInspectionType(editingInspection.type)
      setSelectedProperty(editingContext.property)
      setSelectedUnit(editingContext.unit)
      setSelectedTenant(editingContext.tenant)

      // Set inspection data
      setInspectionData({
        ...editingInspection,
        // Don't modify signatures yet - they'll be invalidated on save if changes were made
      })

      // Set move-in inspection if available (for move-out comparison)
      if (editingContext.moveInInspection) {
        setMoveInInspection(editingContext.moveInInspection)
      }

      // Start at review step when editing (skip mode and tenant selection)
      // Find the review step index
      const reviewStepIndex = steps.findIndex(s => s.type === 'review')
      if (reviewStepIndex >= 0) {
        setCurrentStepIndex(reviewStepIndex)
      }
    }
  }, [editingInspection, editingContext, sections, steps])

  const currentStep = steps[currentStepIndex]
  const isFirstStep = currentStepIndex === 0
  const isLastStep = currentStepIndex === steps.length - 1

  // Calculate overall progress
  const progress = useMemo(() => {
    if (steps.length === 0) return 0
    return Math.round(((currentStepIndex + 1) / steps.length) * 100)
  }, [currentStepIndex, steps.length])

  // Initialize inspection data when type and sections are ready
  const initializeInspection = useCallback((type) => {
    const record = createInspectionRecord(type, sections)
    setInspectionData(record)
    return record
  }, [sections])

  // Update inspection type
  const handleTypeSelect = useCallback((type) => {
    setInspectionType(type)
    initializeInspection(type)
  }, [initializeInspection])

  // Update tenant selection
  const handleTenantSelect = useCallback((property, unit, tenant, existingMoveInInspection = null) => {
    setSelectedProperty(property)
    setSelectedUnit(unit)
    setSelectedTenant(tenant)

    if (existingMoveInInspection) {
      setMoveInInspection(existingMoveInInspection)
      setInspectionData(prev => ({
        ...prev,
        moveInInspectionId: existingMoveInInspection.id
      }))
    }
  }, [])

  // Update a specific section's data
  const updateSectionData = useCallback((sectionId, itemId, itemData) => {
    setHasChanges(true)
    setInspectionData(prev => {
      if (!prev) return prev

      return {
        ...prev,
        sections: {
          ...prev.sections,
          [sectionId]: {
            ...prev.sections[sectionId],
            items: {
              ...prev.sections[sectionId]?.items,
              [itemId]: itemData
            }
          }
        }
      }
    })
  }, [])

  // Mark all items in a section with a condition
  const markAllInSection = useCallback((sectionId, condition) => {
    setHasChanges(true)
    setInspectionData(prev => {
      if (!prev?.sections?.[sectionId]) return prev

      const updatedItems = {}
      const section = sections.find(s => s.id === sectionId)
      if (!section) return prev

      section.items.forEach(item => {
        updatedItems[item.id] = {
          ...prev.sections[sectionId].items[item.id],
          condition
        }
      })

      return {
        ...prev,
        sections: {
          ...prev.sections,
          [sectionId]: {
            ...prev.sections[sectionId],
            items: updatedItems
          }
        }
      }
    })
  }, [sections])

  // Update meter readings
  const updateMeterReadings = useCallback((readings) => {
    setHasChanges(true)
    setInspectionData(prev => ({
      ...prev,
      meterReadings: {
        ...prev?.meterReadings,
        ...readings
      }
    }))
  }, [])

  // Update general notes
  const updateGeneralNotes = useCallback((notes) => {
    setHasChanges(true)
    setInspectionData(prev => ({
      ...prev,
      generalNotes: notes
    }))
  }, [])

  // Update conductor info
  const updateConductedBy = useCallback((name) => {
    setHasChanges(true)
    setInspectionData(prev => ({
      ...prev,
      conductedBy: name
    }))
  }, [])

  // Update tenant present
  const updateTenantPresent = useCallback((present) => {
    setHasChanges(true)
    setInspectionData(prev => ({
      ...prev,
      tenantPresent: present
    }))
  }, [])

  // Update signatures
  const updateSignature = useCallback((party, signed, signatureImage = null) => {
    setInspectionData(prev => ({
      ...prev,
      signatures: {
        ...prev?.signatures,
        [party]: {
          signed,
          signatureImage: signed ? signatureImage : null,
          date: signed ? new Date().toISOString().split('T')[0] : ''
        }
      }
    }))
  }, [])

  // Navigation handlers
  const goToNextStep = useCallback(() => {
    if (!isLastStep) {
      setCurrentStepIndex(prev => prev + 1)
    }
  }, [isLastStep])

  const goToPreviousStep = useCallback(() => {
    if (!isFirstStep) {
      setCurrentStepIndex(prev => prev - 1)
    }
  }, [isFirstStep])

  const goToStep = useCallback((stepIndex) => {
    if (stepIndex >= 0 && stepIndex < steps.length) {
      setCurrentStepIndex(stepIndex)
    }
  }, [steps.length])

  // Check if current step can proceed
  const canProceed = useMemo(() => {
    if (!currentStep) return false

    switch (currentStep.type) {
      case 'mode':
        return inspectionType !== null
      case 'tenant':
        return selectedTenant !== null
      case 'room':
        // Can always proceed from room steps (items are optional)
        return true
      case 'meters':
        return true
      case 'review':
        return true
      case 'signatures':
        // Require at least landlord signature
        return inspectionData?.signatures?.landlord?.signed === true
      default:
        return true
    }
  }, [currentStep, inspectionType, selectedTenant, inspectionData])

  // Save inspection
  const saveInspection = useCallback(() => {
    if (!inspectionData || !selectedTenant) return null

    let finalData = {
      ...inspectionData,
      inspectionDate: inspectionData.inspectionDate || new Date().toISOString().split('T')[0],
      createdAt: inspectionData.createdAt || new Date().toISOString()
    }

    // If editing and changes were made, invalidate tenant signature and add edit history
    if (isEditing && hasChanges) {
      const editEntry = {
        date: new Date().toISOString(),
        reason: 'Inspection data modified'
      }

      finalData = {
        ...finalData,
        editHistory: [...(finalData.editHistory || []), editEntry],
        // Invalidate tenant signature - they need to re-sign
        signatures: {
          ...finalData.signatures,
          tenant: {
            signed: false,
            signatureImage: null,
            date: '',
            invalidatedReason: 'Inspection was edited - re-signature required'
          }
        },
        lastModified: new Date().toISOString()
      }
    }

    if (onComplete) {
      onComplete(finalData, selectedTenant, selectedProperty, selectedUnit)
    }

    return finalData
  }, [inspectionData, selectedTenant, selectedProperty, selectedUnit, onComplete, isEditing, hasChanges])

  // Reset wizard
  const resetWizard = useCallback(() => {
    setCurrentStepIndex(0)
    setInspectionType(null)
    setSelectedProperty(null)
    setSelectedUnit(null)
    setSelectedTenant(null)
    setInspectionData(null)
    setMoveInInspection(null)
    setHasChanges(false)
  }, [])

  return {
    // Edit mode state
    isEditing,
    hasChanges,

    // Navigation state
    currentStepIndex,
    currentStep,
    steps,
    isFirstStep,
    isLastStep,
    progress,
    canProceed,

    // Selection state
    inspectionType,
    selectedProperty,
    selectedUnit,
    selectedTenant,
    moveInInspection,

    // Inspection data
    inspectionData,

    // Navigation handlers
    goToNextStep,
    goToPreviousStep,
    goToStep,

    // Data update handlers
    handleTypeSelect,
    handleTenantSelect,
    updateSectionData,
    markAllInSection,
    updateMeterReadings,
    updateGeneralNotes,
    updateConductedBy,
    updateTenantPresent,
    updateSignature,

    // Actions
    saveInspection,
    resetWizard
  }
}
