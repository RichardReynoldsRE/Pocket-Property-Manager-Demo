import { useState, useMemo } from 'react'
import { useApp } from '../../../contexts/AppContext'
import {
  ArrowLeft, Plus, Building, Home, Calendar, ClipboardCheck,
  CheckCircle, AlertTriangle, History
} from 'lucide-react'
import PropertyInspectionWizard from './PropertyInspectionWizard'
import UnitInspectionWizard from './UnitInspectionWizard'
import InspectionHistory from './components/InspectionHistory'
import InspectionDetailView from './components/InspectionDetailView'
import SeasonBadge from './components/SeasonBadge'
import { getCurrentSeason } from './utils/inspectionTemplates'
import { formatDisplayDate } from '../../../utils/helpers'
import { getUnitDisplayName } from '../MoveInOutChecklist/utils/conditionHelpers'

export default function PropertyUnitInspection({ onBack }) {
  const { properties, tenants, updateProperty, updateUnit } = useApp()

  // UI state
  const [activeTab, setActiveTab] = useState('property') // 'property' or 'unit'
  const [showWizard, setShowWizard] = useState(false)
  const [editingInspection, setEditingInspection] = useState(null)
  const [editingProperty, setEditingProperty] = useState(null)
  const [editingUnit, setEditingUnit] = useState(null)
  const [viewingInspection, setViewingInspection] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)

  // Get all property inspections
  const propertyInspections = useMemo(() => {
    return properties
      .flatMap(property =>
        (property.inspections || []).map(insp => ({
          ...insp,
          propertyId: property.id,
          propertyAddress: property.address,
          propertyName: property.name
        }))
      )
      .sort((a, b) => new Date(b.inspectionDate) - new Date(a.inspectionDate))
  }, [properties])

  // Get all unit inspections
  const unitInspections = useMemo(() => {
    return properties
      .flatMap(property =>
        (property.units || []).flatMap(unit =>
          (unit.inspections || []).map(insp => ({
            ...insp,
            propertyId: property.id,
            propertyAddress: property.address,
            unitId: unit.id,
            unitName: getUnitDisplayName(unit, property)
          }))
        )
      )
      .sort((a, b) => new Date(b.inspectionDate) - new Date(a.inspectionDate))
  }, [properties])

  // Calculate stats
  const stats = useMemo(() => {
    const currentSeason = getCurrentSeason()
    const currentYear = new Date().getFullYear()
    const oneYearAgo = new Date()
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)

    // Count properties missing current season inspection
    const propertiesMissingSeason = properties.filter(property => {
      const hasCurrentSeason = (property.inspections || []).some(
        insp => insp.season === currentSeason &&
                new Date(insp.inspectionDate).getFullYear() === currentYear
      )
      return !hasCurrentSeason
    }).length

    // Count units needing annual inspection (>12 months since last)
    let unitsNeedingInspection = 0
    properties.forEach(property => {
      (property.units || []).forEach(unit => {
        const lastInspection = (unit.inspections || [])
          .filter(i => i.type === 'annual-unit')
          .sort((a, b) => new Date(b.inspectionDate) - new Date(a.inspectionDate))[0]

        if (!lastInspection || new Date(lastInspection.inspectionDate) < oneYearAgo) {
          unitsNeedingInspection++
        }
      })
    })

    const totalUnits = properties.reduce((sum, p) => sum + (p.units?.length || 0), 0)

    return {
      totalProperties: properties.length,
      totalUnits,
      propertyInspectionsThisYear: propertyInspections.filter(
        i => new Date(i.inspectionDate).getFullYear() === currentYear
      ).length,
      unitInspectionsThisYear: unitInspections.filter(
        i => new Date(i.inspectionDate).getFullYear() === currentYear
      ).length,
      propertiesMissingSeason,
      unitsNeedingInspection,
      currentSeason
    }
  }, [properties, propertyInspections, unitInspections])

  // Handle property inspection save
  const handlePropertyInspectionComplete = (inspectionData, property) => {
    if (editingInspection) {
      // Update existing inspection
      const updatedInspections = (property.inspections || []).map(insp =>
        insp.id === inspectionData.id ? inspectionData : insp
      )
      updateProperty(property.id, { inspections: updatedInspections })
    } else {
      // Add new inspection
      const updatedInspections = [...(property.inspections || []), inspectionData]
      updateProperty(property.id, { inspections: updatedInspections })
    }

    setShowWizard(false)
    setEditingInspection(null)
    setEditingProperty(null)
    setSuccessMessage({
      type: editingInspection ? 'updated' : 'property',
      propertyAddress: property.address,
      season: inspectionData.season
    })
    setTimeout(() => setSuccessMessage(null), 5000)
  }

  // Handle unit inspection save
  const handleUnitInspectionComplete = (inspectionData, property, unit) => {
    if (editingInspection) {
      // Update existing inspection
      const updatedInspections = (unit.inspections || []).map(insp =>
        insp.id === inspectionData.id ? inspectionData : insp
      )
      updateUnit(property.id, unit.id, { inspections: updatedInspections })
    } else {
      // Add new inspection
      const updatedInspections = [...(unit.inspections || []), inspectionData]
      updateUnit(property.id, unit.id, { inspections: updatedInspections })
    }

    setShowWizard(false)
    setEditingInspection(null)
    setEditingProperty(null)
    setEditingUnit(null)
    setSuccessMessage({
      type: editingInspection ? 'updated' : 'unit',
      propertyAddress: property.address,
      unitName: getUnitDisplayName(unit, property)
    })
    setTimeout(() => setSuccessMessage(null), 5000)
  }

  // Handle view inspection
  const handleViewInspection = (inspection) => {
    setViewingInspection(inspection)
  }

  // Handle edit inspection
  const handleEditInspection = (inspection) => {
    setViewingInspection(null)

    if (inspection.type === 'seasonal-property') {
      const property = properties.find(p => p.id === inspection.propertyId)
      setEditingProperty(property)
      setEditingInspection(inspection)
      setActiveTab('property')
    } else {
      const property = properties.find(p => p.id === inspection.propertyId)
      const unit = property?.units?.find(u => u.id === inspection.unitId)
      setEditingProperty(property)
      setEditingUnit(unit)
      setEditingInspection(inspection)
      setActiveTab('unit')
    }

    setShowWizard(true)
  }

  // Handle delete inspection
  const handleDeleteInspection = (inspection) => {
    if (inspection.type === 'seasonal-property') {
      const property = properties.find(p => p.id === inspection.propertyId)
      if (!property) return

      const updatedInspections = (property.inspections || []).filter(
        i => i.id !== inspection.id
      )
      updateProperty(property.id, { inspections: updatedInspections })
    } else {
      const property = properties.find(p => p.id === inspection.propertyId)
      const unit = property?.units?.find(u => u.id === inspection.unitId)
      if (!property || !unit) return

      const updatedInspections = (unit.inspections || []).filter(
        i => i.id !== inspection.id
      )
      updateUnit(property.id, unit.id, { inspections: updatedInspections })
    }

    setViewingInspection(null)
    setSuccessMessage({
      type: 'deleted',
      inspectionType: inspection.type
    })
    setTimeout(() => setSuccessMessage(null), 5000)
  }

  const handleCancel = () => {
    setShowWizard(false)
    setEditingInspection(null)
    setEditingProperty(null)
    setEditingUnit(null)
  }

  const handleStartNewInspection = () => {
    setEditingInspection(null)
    setEditingProperty(null)
    setEditingUnit(null)
    setShowWizard(true)
  }

  // Show wizard in full screen mode
  if (showWizard) {
    return (
      <div className="fixed inset-0 bg-white z-50 flex flex-col">
        {activeTab === 'property' ? (
          <PropertyInspectionWizard
            properties={properties}
            editingInspection={editingInspection}
            editingProperty={editingProperty}
            onComplete={handlePropertyInspectionComplete}
            onCancel={handleCancel}
          />
        ) : (
          <UnitInspectionWizard
            properties={properties}
            tenants={tenants}
            editingInspection={editingInspection}
            editingProperty={editingProperty}
            editingUnit={editingUnit}
            onComplete={handleUnitInspectionComplete}
            onCancel={handleCancel}
          />
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Property & Unit Inspections</h2>
            <p className="text-gray-600 mt-1">
              Seasonal property checks and annual unit inspections
            </p>
          </div>
        </div>
        <button
          onClick={handleStartNewInspection}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Inspection
        </button>
      </div>

      {/* Success message */}
      {successMessage && (
        <div className={`border rounded-lg p-4 ${
          successMessage.type === 'deleted'
            ? 'bg-amber-50 border-amber-200'
            : 'bg-green-50 border-green-200'
        }`}>
          <div className="flex items-start gap-3">
            <CheckCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
              successMessage.type === 'deleted' ? 'text-amber-600' : 'text-green-600'
            }`} />
            <div>
              <div className={`font-medium ${
                successMessage.type === 'deleted' ? 'text-amber-800' : 'text-green-800'
              }`}>
                {successMessage.type === 'deleted'
                  ? 'Inspection Deleted'
                  : successMessage.type === 'updated'
                  ? 'Inspection Updated!'
                  : successMessage.type === 'property'
                  ? 'Property Inspection Saved!'
                  : 'Unit Inspection Saved!'
                }
              </div>
              <div className={`text-sm mt-1 ${
                successMessage.type === 'deleted' ? 'text-amber-700' : 'text-green-700'
              }`}>
                {successMessage.type === 'deleted'
                  ? `${successMessage.inspectionType === 'seasonal-property' ? 'Property' : 'Unit'} inspection has been deleted.`
                  : successMessage.type === 'property'
                  ? `${successMessage.propertyAddress} - ${successMessage.season?.charAt(0).toUpperCase() + successMessage.season?.slice(1)} inspection saved.`
                  : `${successMessage.propertyAddress}, ${successMessage.unitName} inspection saved.`
                }
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab('property')}
            className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'property'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <Building className="w-4 h-4" />
              Property Inspections
              {propertyInspections.length > 0 && (
                <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">
                  {propertyInspections.length}
                </span>
              )}
            </div>
          </button>
          <button
            onClick={() => setActiveTab('unit')}
            className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'unit'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <Home className="w-4 h-4" />
              Unit Inspections
              {unitInspections.length > 0 && (
                <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">
                  {unitInspections.length}
                </span>
              )}
            </div>
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left sidebar - Stats & Quick actions */}
        <div className="space-y-4">
          {/* Quick stats */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-900 mb-3">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Properties</span>
                <span className="font-medium text-gray-900">{stats.totalProperties}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total Units</span>
                <span className="font-medium text-gray-900">{stats.totalUnits}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Inspections This Year</span>
                <span className="font-medium text-gray-900">
                  {activeTab === 'property'
                    ? stats.propertyInspectionsThisYear
                    : stats.unitInspectionsThisYear
                  }
                </span>
              </div>
            </div>
          </div>

          {/* Current season status (property tab) */}
          {activeTab === 'property' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-3">
                <h3 className="font-semibold text-gray-900">Current Season</h3>
                <SeasonBadge season={stats.currentSeason} size="sm" />
              </div>
              {stats.propertiesMissingSeason > 0 ? (
                <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-800">
                    <strong>{stats.propertiesMissingSeason}</strong> {stats.propertiesMissingSeason === 1 ? 'property needs' : 'properties need'} {stats.currentSeason} inspection.
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  All properties inspected this season
                </div>
              )}
            </div>
          )}

          {/* Units needing inspection (unit tab) */}
          {activeTab === 'unit' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-3">Annual Inspection Status</h3>
              {stats.unitsNeedingInspection > 0 ? (
                <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-800">
                    <strong>{stats.unitsNeedingInspection}</strong> {stats.unitsNeedingInspection === 1 ? 'unit needs' : 'units need'} annual inspection.
                  </div>
                </div>
              ) : stats.totalUnits > 0 ? (
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  All units inspected within the year
                </div>
              ) : (
                <div className="text-sm text-gray-500">
                  No units to inspect
                </div>
              )}
            </div>
          )}

          {/* Start inspection card */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <ClipboardCheck className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900">
                {activeTab === 'property' ? 'Property Inspection' : 'Unit Inspection'}
              </h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              {activeTab === 'property'
                ? 'Check exterior, common areas, and building systems quarterly.'
                : 'Annual preventive maintenance check for individual units.'
              }
            </p>
            <button
              onClick={handleStartNewInspection}
              className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              Start {activeTab === 'property' ? 'Property' : 'Unit'} Inspection
            </button>
          </div>
        </div>

        {/* Right side - History */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <History className="w-4 h-4 text-gray-500" />
                Recent {activeTab === 'property' ? 'Property' : 'Unit'} Inspections
              </h3>
            </div>

            <InspectionHistory
              inspections={activeTab === 'property' ? propertyInspections : unitInspections}
              type={activeTab}
              onView={handleViewInspection}
              onEdit={handleEditInspection}
            />
          </div>
        </div>
      </div>

      {/* Inspection Detail View Modal */}
      {viewingInspection && (
        <InspectionDetailView
          inspection={viewingInspection}
          type={viewingInspection.type === 'seasonal-property' ? 'property' : 'unit'}
          onClose={() => setViewingInspection(null)}
          onEdit={handleEditInspection}
          onDelete={handleDeleteInspection}
        />
      )}
    </div>
  )
}
