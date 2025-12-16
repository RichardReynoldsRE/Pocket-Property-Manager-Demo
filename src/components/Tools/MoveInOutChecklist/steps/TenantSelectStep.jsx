import { useState, useMemo } from 'react'
import { Building, Home, User, AlertCircle, CheckCircle, Calendar, Bed, Bath } from 'lucide-react'
import { formatDisplayDate } from '../../../../utils/helpers'

export default function TenantSelectStep({
  properties,
  tenants,
  inspectionType,
  selectedProperty,
  selectedUnit,
  selectedTenant,
  onSelect
}) {
  const [propertyId, setPropertyId] = useState(selectedProperty?.id || '')
  const [unitId, setUnitId] = useState(selectedUnit?.id || '')

  // Convert tenants object to array - all tenants in this object are active
  // (archived tenants are stored separately in archivedTenants)
  // The key in the tenants object is the unitId
  const activeTenants = useMemo(() => {
    return Object.entries(tenants || {}).map(([unitId, tenant]) => ({
      ...tenant,
      unitId // Add the unitId from the object key
    }))
  }, [tenants])

  // Get units for selected property
  const availableUnits = useMemo(() => {
    if (!propertyId) return []
    const property = properties.find(p => p.id === propertyId)
    return property?.units || []
  }, [propertyId, properties])

  // Get tenants for selected unit
  const tenantsForUnit = useMemo(() => {
    if (!unitId) return []
    return activeTenants.filter(t => t.unitId === unitId)
  }, [unitId, activeTenants])

  // Get current property and unit objects
  const currentProperty = properties.find(p => p.id === propertyId)
  const currentUnit = availableUnits.find(u => u.id === unitId)

  // Helper to get unit display name
  const getUnitDisplayName = (unit) => {
    if (unit?.name) return unit.name
    const index = availableUnits.findIndex(u => u.id === unit?.id)
    return `Unit ${index >= 0 ? index + 1 : ''}`
  }

  // Handle property change
  const handlePropertyChange = (newPropertyId) => {
    setPropertyId(newPropertyId)
    setUnitId('')
  }

  // Handle unit change
  const handleUnitChange = (newUnitId) => {
    setUnitId(newUnitId)
  }

  // Handle tenant selection
  const handleTenantSelect = (tenant) => {
    const property = properties.find(p => p.id === propertyId)
    const unit = availableUnits.find(u => u.id === unitId)

    // Find existing move-in inspection for move-out mode
    let moveInInspection = null
    if (inspectionType === 'move-out' && tenant.inspections) {
      moveInInspection = tenant.inspections.find(i => i.type === 'move-in')
    }

    onSelect(property, unit, tenant, moveInInspection)
  }

  // Check if tenant has move-in inspection (for move-out mode)
  const hasMoveInInspection = (tenant) => {
    return tenant.inspections?.some(i => i.type === 'move-in')
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-gray-900">Select Tenant & Unit</h2>
        <p className="mt-1 text-gray-600">
          Choose the property, unit, and tenant for this {inspectionType === 'move-in' ? 'move-in' : 'move-out'} inspection
        </p>
      </div>

      <div className="space-y-4">
        {/* Property Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Building className="inline-block w-4 h-4 mr-1 -mt-0.5" />
            Property
          </label>
          <select
            value={propertyId}
            onChange={(e) => handlePropertyChange(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select a property...</option>
            {properties.map(property => (
              <option key={property.id} value={property.id}>
                {property.address}
              </option>
            ))}
          </select>
        </div>

        {/* Unit Selection */}
        {propertyId && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Home className="inline-block w-4 h-4 mr-1 -mt-0.5" />
              Unit
            </label>
            {availableUnits.length === 0 ? (
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-gray-600 text-sm">
                No units found for this property.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {availableUnits.map((unit, index) => {
                  const unitTenants = activeTenants.filter(t => t.unitId === unit.id)
                  const isSelected = unitId === unit.id

                  return (
                    <button
                      key={unit.id}
                      type="button"
                      onClick={() => handleUnitChange(unit.id)}
                      className={`text-left p-3 rounded-lg border-2 transition-all ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="font-medium text-gray-900">
                        {unit.name || `Unit ${index + 1}`}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Bed className="w-3 h-3" />
                          {unit.beds} bed
                        </span>
                        <span className="flex items-center gap-1">
                          <Bath className="w-3 h-3" />
                          {unit.baths} bath
                        </span>
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {unitTenants.length} tenant{unitTenants.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* Tenant Selection */}
        {unitId && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="inline-block w-4 h-4 mr-1 -mt-0.5" />
              Tenant
            </label>
            {tenantsForUnit.length === 0 ? (
              <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                <div className="flex gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                  <div className="text-sm text-amber-800">
                    <strong>No active tenants</strong> in this unit. Please select a unit with an active tenant, or add a new tenant first.
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {tenantsForUnit.map(tenant => {
                  const isSelected = selectedTenant?.id === tenant.id
                  const hasInspection = hasMoveInInspection(tenant)
                  const needsInspection = inspectionType === 'move-out' && !hasInspection

                  return (
                    <button
                      key={tenant.id}
                      type="button"
                      onClick={() => !needsInspection && handleTenantSelect(tenant)}
                      disabled={needsInspection}
                      className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50'
                          : needsInspection
                          ? 'border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-medium text-gray-900 flex items-center gap-2">
                            {tenant.name}
                            {isSelected && (
                              <CheckCircle className="w-4 h-4 text-blue-500" />
                            )}
                          </div>
                          <div className="text-sm text-gray-600 mt-1">
                            {tenant.email}
                          </div>
                          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Lease: {formatDisplayDate(tenant.leaseStart)} - {formatDisplayDate(tenant.leaseEnd)}
                            </span>
                          </div>
                        </div>

                        {/* Inspection status badge */}
                        <div className="flex-shrink-0">
                          {inspectionType === 'move-out' && (
                            hasInspection ? (
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                <CheckCircle className="w-3 h-3" />
                                Has Move-In
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                <AlertCircle className="w-3 h-3" />
                                No Move-In
                              </span>
                            )
                          )}
                        </div>
                      </div>

                      {/* Warning for move-out without move-in */}
                      {needsInspection && (
                        <div className="mt-3 p-2 bg-red-50 rounded border border-red-200 text-xs text-red-700">
                          This tenant has no move-in inspection on record. Complete a move-in inspection first to enable comparison.
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Selected summary */}
      {selectedTenant && currentProperty && currentUnit && (
        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-medium text-green-800">Ready to proceed</div>
              <div className="text-sm text-green-700 mt-1">
                <strong>{selectedTenant.name}</strong> at{' '}
                <strong>{currentProperty.address}</strong>,{' '}
                <strong>{getUnitDisplayName(currentUnit)}</strong>
              </div>
              <div className="text-xs text-green-600 mt-1">
                {currentUnit.beds} bed / {currentUnit.baths} bath - This will generate{' '}
                {2 + Math.max(1, currentUnit.beds) + Math.ceil(currentUnit.baths) + 2} room sections
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
