import { useState, useMemo } from 'react'
import { useApp } from '../../../contexts/AppContext'
import {
  ClipboardCheck, ArrowLeft, Plus, History, FileText,
  CheckCircle, AlertTriangle, Calendar, Edit2, ChevronLeft, ChevronRight
} from 'lucide-react'
import ChecklistWizard from './ChecklistWizard'
import InspectionDetailView from './components/InspectionDetailView'
import { formatDisplayDate } from '../../../utils/helpers'
import { getUnitDisplayName } from './utils/conditionHelpers'
import useDynamicRooms from './hooks/useDynamicRooms'

export default function MoveInOutChecklist({ onBack }) {
  const { properties, tenants, updateTenant } = useApp()
  const [showWizard, setShowWizard] = useState(false)
  const [editingInspection, setEditingInspection] = useState(null)
  const [viewingInspection, setViewingInspection] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Convert tenants object to array with unitId
  const tenantsArray = useMemo(() => {
    return Object.entries(tenants || {}).map(([unitId, tenant]) => ({
      ...tenant,
      unitId
    }))
  }, [tenants])

  // Get all inspections across all tenants
  const allInspections = useMemo(() => {
    return tenantsArray
      .flatMap(tenant => (tenant.inspections || []).map(insp => ({
        ...insp,
        tenantId: tenant.id,
        tenantName: tenant.name,
        tenantUnitId: tenant.unitId,
        property: properties.find(p => p.units?.some(u => u.id === tenant.unitId)),
        unit: properties.flatMap(p => p.units || []).find(u => u.id === tenant.unitId)
      })))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [tenantsArray, properties])

  // Get sections for viewing inspection (need dynamic rooms based on unit)
  const viewingUnit = viewingInspection?.unit || { beds: 2, baths: 1 }
  const viewingSections = useDynamicRooms(viewingUnit)

  // Find tenant object for viewing inspection
  const viewingTenant = viewingInspection
    ? tenantsArray.find(t => t.unitId === viewingInspection.tenantUnitId)
    : null

  // Find move-in inspection for comparison (if viewing move-out)
  const viewingMoveInInspection = useMemo(() => {
    if (!viewingInspection || viewingInspection.type !== 'move-out' || !viewingTenant) {
      return null
    }
    return viewingTenant.inspections?.find(i => i.type === 'move-in')
  }, [viewingInspection, viewingTenant])

  const handleComplete = (inspectionData, tenant, property, unit) => {
    // Check if we're editing an existing inspection
    if (editingInspection) {
      // Update existing inspection
      const updatedInspections = (tenant.inspections || []).map(insp =>
        insp.id === inspectionData.id ? inspectionData : insp
      )

      updateTenant(tenant.unitId, {
        inspections: updatedInspections
      })

      setEditingInspection(null)
      setShowWizard(false)
      setSuccessMessage({
        type: 'updated',
        inspectionType: inspectionData.type,
        tenantName: tenant.name,
        propertyAddress: property.address,
        unitName: getUnitDisplayName(unit, property)
      })
    } else {
      // Add new inspection to tenant's record
      const updatedInspections = [...(tenant.inspections || []), inspectionData]

      updateTenant(tenant.unitId, {
        inspections: updatedInspections
      })

      setShowWizard(false)
      setSuccessMessage({
        type: inspectionData.type,
        tenantName: tenant.name,
        propertyAddress: property.address,
        unitName: getUnitDisplayName(unit, property)
      })
    }

    // Clear success message after 5 seconds
    setTimeout(() => setSuccessMessage(null), 5000)
  }

  const handleCancel = () => {
    setShowWizard(false)
    setEditingInspection(null)
  }

  const handleViewInspection = (inspection) => {
    setViewingInspection(inspection)
  }

  const handleEditInspection = (inspection) => {
    setViewingInspection(null)
    setEditingInspection(inspection)
    setShowWizard(true)
  }

  const handleDeleteInspection = (inspection) => {
    const tenant = tenantsArray.find(t => t.unitId === inspection.tenantUnitId)
    if (!tenant) return

    const updatedInspections = (tenant.inspections || []).filter(
      insp => insp.id !== inspection.id
    )

    updateTenant(tenant.unitId, {
      inspections: updatedInspections
    })

    setViewingInspection(null)
    setSuccessMessage({
      type: 'deleted',
      inspectionType: inspection.type,
      tenantName: inspection.tenantName
    })

    setTimeout(() => setSuccessMessage(null), 5000)
  }

  // Show wizard in full screen mode
  if (showWizard) {
    return (
      <div className="fixed inset-0 bg-white z-50 flex flex-col">
        <ChecklistWizard
          properties={properties}
          tenants={tenants}
          editingInspection={editingInspection}
          onComplete={handleComplete}
          onCancel={handleCancel}
        />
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
            <h2 className="text-2xl font-bold text-gray-900">Move-In/Out Checklists</h2>
            <p className="text-gray-600 mt-1">
              Document property condition at move-in and move-out
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowWizard(true)}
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
                  : `${successMessage.type === 'move-in' ? 'Move-In' : 'Move-Out'} Inspection Saved!`
                }
              </div>
              <div className={`text-sm mt-1 ${
                successMessage.type === 'deleted' ? 'text-amber-700' : 'text-green-700'
              }`}>
                {successMessage.type === 'deleted'
                  ? `${successMessage.inspectionType === 'move-in' ? 'Move-in' : 'Move-out'} inspection for ${successMessage.tenantName} has been deleted.`
                  : `Inspection for ${successMessage.tenantName} at ${successMessage.propertyAddress}, ${successMessage.unitName} has been ${successMessage.type === 'updated' ? 'updated' : 'saved'}.`
                }
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Info cards */}
        <div className="space-y-4">
          {/* Quick start card */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <ClipboardCheck className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900">Property Inspection</h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Document the condition of every room and item in your rental property.
              Compare move-in and move-out conditions to identify damage beyond normal wear.
            </p>
            <button
              onClick={() => setShowWizard(true)}
              className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              Start New Inspection
            </button>
          </div>

          {/* Features card */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-900 mb-3">Features</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                Step-by-step guided walkthrough
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                Dynamic rooms based on unit configuration
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                Per-item photo documentation
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                Automatic move-in/move-out comparison
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                Suggested deductions for damage
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                Digital signatures
              </li>
            </ul>
          </div>

          {/* Stats card */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-900 mb-3">Inspection Summary</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-green-50 rounded-lg text-center">
                <div className="text-2xl font-bold text-green-600">
                  {allInspections.filter(i => i.type === 'move-in').length}
                </div>
                <div className="text-xs text-green-700">Move-In</div>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {allInspections.filter(i => i.type === 'move-out').length}
                </div>
                <div className="text-xs text-blue-700">Move-Out</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Recent inspections */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <History className="w-4 h-4 text-gray-500" />
                Recent Inspections
              </h3>
            </div>

            {allInspections.length === 0 ? (
              <div className="p-8 text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-3">
                  <FileText className="w-6 h-6 text-gray-400" />
                </div>
                <h4 className="font-medium text-gray-900">No Inspections Yet</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Start a new inspection to document property conditions.
                </p>
              </div>
            ) : (
              <>
                {/* Inspection List */}
                <div className="divide-y divide-gray-100">
                  {(() => {
                    const totalPages = Math.ceil(allInspections.length / itemsPerPage)
                    const startIndex = (currentPage - 1) * itemsPerPage
                    const endIndex = startIndex + itemsPerPage
                    const displayedInspections = allInspections.slice(startIndex, endIndex)

                    return displayedInspections.map(inspection => (
                      <button
                        key={inspection.id}
                        onClick={() => handleViewInspection(inspection)}
                        className="w-full p-4 hover:bg-gray-50 text-left transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div className={`p-2 rounded-lg ${
                              inspection.type === 'move-in'
                                ? 'bg-green-100'
                                : 'bg-blue-100'
                            }`}>
                              {inspection.type === 'move-in' ? (
                                <ClipboardCheck className="w-4 h-4 text-green-600" />
                              ) : (
                                <ClipboardCheck className="w-4 h-4 text-blue-600" />
                              )}
                            </div>
                            <div>
                              <div className="font-medium text-gray-900 flex items-center gap-2">
                                {inspection.type === 'move-in' ? 'Move-In' : 'Move-Out'} Inspection
                                {inspection.editHistory?.length > 0 && (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-amber-100 text-amber-700 text-xs rounded">
                                    <Edit2 className="w-3 h-3" />
                                    Edited
                                  </span>
                                )}
                              </div>
                              <div className="text-sm text-gray-600">
                                {inspection.tenantName}
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                {inspection.property?.address}
                                {inspection.unit && `, ${getUnitDisplayName(inspection.unit, inspection.property)}`}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-gray-600 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {formatDisplayDate(inspection.inspectionDate)}
                            </div>
                            {inspection.comparisonSummary?.degradedItems > 0 && (
                              <div className="mt-1 text-xs text-red-600 flex items-center gap-1 justify-end">
                                <AlertTriangle className="w-3 h-3" />
                                {inspection.comparisonSummary.degradedItems} degraded items
                              </div>
                            )}
                            {/* Signature status */}
                            <div className="mt-1 flex items-center gap-2 justify-end">
                              {inspection.signatures?.tenant?.signed ? (
                                <span className="text-xs text-green-600">Tenant signed</span>
                              ) : (
                                <span className="text-xs text-amber-600">Awaiting tenant</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </button>
                    ))
                  })()}
                </div>

                {/* Pagination Controls */}
                {(() => {
                  const totalPages = Math.ceil(allInspections.length / itemsPerPage)
                  const startIndex = (currentPage - 1) * itemsPerPage
                  const endIndex = Math.min(startIndex + itemsPerPage, allInspections.length)

                  const goToPage = (page) => {
                    setCurrentPage(Math.max(1, Math.min(page, totalPages)))
                  }

                  if (totalPages <= 1) return null

                  return (
                    <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
                      <div className="text-sm text-gray-600">
                        Showing {startIndex + 1}-{endIndex} of {allInspections.length}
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
                          {totalPages <= 7 ? (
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
                  )
                })()}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Inspection Detail View Modal */}
      {viewingInspection && (
        <InspectionDetailView
          inspection={viewingInspection}
          sections={viewingSections}
          tenant={viewingTenant}
          property={viewingInspection.property}
          unit={viewingInspection.unit}
          moveInInspection={viewingMoveInInspection}
          onClose={() => setViewingInspection(null)}
          onEdit={handleEditInspection}
          onDelete={handleDeleteInspection}
        />
      )}
    </div>
  )
}
