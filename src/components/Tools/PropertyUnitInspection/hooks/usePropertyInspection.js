import { useState, useMemo, useCallback, useEffect } from 'react'
import {
  createPropertyInspectionRecord,
  generatePropertyWizardSteps,
  PROPERTY_INSPECTION_SECTIONS
} from '../utils/inspectionTemplates'

/**
 * Property inspection wizard state management hook
 * @param {Object} options - Configuration options
 * @param {Object} options.editingInspection - Existing inspection to edit (optional)
 * @param {Object} options.editingProperty - Property being edited
 * @param {Function} options.onComplete - Callback when inspection is saved
 */
export default function usePropertyInspection({
  editingInspection = null,
  editingProperty = null,
  onComplete
}) {
  const isEditing = !!editingInspection

  // Navigation state
  const [currentStepIndex, setCurrentStepIndex] = useState(0)

  // Selection state
  const [selectedProperty, setSelectedProperty] = useState(null)
  const [selectedSeason, setSelectedSeason] = useState(null)

  // Inspection data
  const [inspectionData, setInspectionData] = useState(null)

  // Track modifications for edit mode
  const [hasChanges, setHasChanges] = useState(false)

  // Generate wizard steps
  const steps = useMemo(() => generatePropertyWizardSteps(), [])

  // Initialize from editing inspection
  useEffect(() => {
    if (editingInspection && editingProperty) {
      setSelectedProperty(editingProperty)
      setSelectedSeason(editingInspection.season)
      setInspectionData(editingInspection)

      // Start at review step when editing
      const reviewStepIndex = steps.findIndex(s => s.type === 'review')
      if (reviewStepIndex >= 0) {
        setCurrentStepIndex(reviewStepIndex)
      }
    }
  }, [editingInspection, editingProperty, steps])

  const currentStep = steps[currentStepIndex]
  const isFirstStep = currentStepIndex === 0
  const isLastStep = currentStepIndex === steps.length - 1

  // Get current section for section steps
  const currentSection = useMemo(() => {
    if (currentStep?.type === 'section') {
      return PROPERTY_INSPECTION_SECTIONS.find(s => s.id === currentStep.sectionId)
    }
    return null
  }, [currentStep])

  // Progress calculation
  const progress = useMemo(() => {
    if (steps.length === 0) return 0
    return Math.round(((currentStepIndex + 1) / steps.length) * 100)
  }, [currentStepIndex, steps.length])

  // Initialize inspection when property and season are selected
  const initializeInspection = useCallback((season, inspectorName = '') => {
    const record = createPropertyInspectionRecord(season, inspectorName)
    setInspectionData(record)
    return record
  }, [])

  // Handle property selection
  const handlePropertySelect = useCallback((property) => {
    setSelectedProperty(property)
  }, [])

  // Handle season selection
  const handleSeasonSelect = useCallback((season, inspectorName = '') => {
    setSelectedSeason(season)
    if (!isEditing) {
      initializeInspection(season, inspectorName)
    }
  }, [isEditing, initializeInspection])

  // Update section item data
  const updateItemData = useCallback((sectionId, itemId, itemData) => {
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

  // Mark all items in section as OK
  const markAllOk = useCallback((sectionId) => {
    setHasChanges(true)
    setInspectionData(prev => {
      if (!prev?.sections?.[sectionId]) return prev

      const section = PROPERTY_INSPECTION_SECTIONS.find(s => s.id === sectionId)
      if (!section) return prev

      const updatedItems = {}
      section.items.forEach(item => {
        updatedItems[item.id] = {
          ...prev.sections[sectionId].items[item.id],
          status: 'ok'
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
  }, [])

  // Update maintenance notes
  const updateMaintenanceNotes = useCallback((notes) => {
    setHasChanges(true)
    setInspectionData(prev => ({
      ...prev,
      maintenanceNotes: notes
    }))
  }, [])

  // Update inspector name
  const updateInspectorName = useCallback((name) => {
    setHasChanges(true)
    setInspectionData(prev => ({
      ...prev,
      inspectorName: name
    }))
  }, [])

  // Update signature
  const updateSignature = useCallback((signed, signatureImage = null) => {
    setInspectionData(prev => ({
      ...prev,
      signatures: {
        ...prev?.signatures,
        inspector: {
          signed,
          signatureImage: signed ? signatureImage : null,
          date: signed ? new Date().toISOString().split('T')[0] : ''
        }
      }
    }))
  }, [])

  // Navigation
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

  // Check if can proceed
  const canProceed = useMemo(() => {
    if (!currentStep) return false

    switch (currentStep.type) {
      case 'property-select':
        return selectedProperty !== null
      case 'season-select':
        return selectedSeason !== null
      case 'section':
        return true // Always can proceed from section steps
      case 'review':
        return true
      case 'signature':
        return inspectionData?.signatures?.inspector?.signed === true
      default:
        return true
    }
  }, [currentStep, selectedProperty, selectedSeason, inspectionData])

  // Save inspection
  const saveInspection = useCallback(() => {
    if (!inspectionData || !selectedProperty) return null

    let finalData = {
      ...inspectionData,
      inspectionDate: inspectionData.inspectionDate || new Date().toISOString().split('T')[0],
      createdAt: inspectionData.createdAt || new Date().toISOString()
    }

    // If editing and changes were made, add edit history
    if (isEditing && hasChanges) {
      const editEntry = {
        date: new Date().toISOString(),
        reason: 'Inspection data modified'
      }

      finalData = {
        ...finalData,
        editHistory: [...(finalData.editHistory || []), editEntry],
        lastModified: new Date().toISOString()
      }
    }

    if (onComplete) {
      onComplete(finalData, selectedProperty)
    }

    return finalData
  }, [inspectionData, selectedProperty, onComplete, isEditing, hasChanges])

  // Reset wizard
  const resetWizard = useCallback(() => {
    setCurrentStepIndex(0)
    setSelectedProperty(null)
    setSelectedSeason(null)
    setInspectionData(null)
    setHasChanges(false)
  }, [])

  return {
    // Edit state
    isEditing,
    hasChanges,

    // Navigation
    currentStepIndex,
    currentStep,
    steps,
    isFirstStep,
    isLastStep,
    progress,
    canProceed,

    // Selection state
    selectedProperty,
    selectedSeason,
    currentSection,

    // Inspection data
    inspectionData,

    // Navigation handlers
    goToNextStep,
    goToPreviousStep,
    goToStep,

    // Selection handlers
    handlePropertySelect,
    handleSeasonSelect,

    // Data update handlers
    updateItemData,
    markAllOk,
    updateMaintenanceNotes,
    updateInspectorName,
    updateSignature,

    // Actions
    saveInspection,
    resetWizard
  }
}
