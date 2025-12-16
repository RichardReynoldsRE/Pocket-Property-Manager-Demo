import { useState, useMemo } from 'react'
import { Building, MapPin, Home, User, Check, AlertCircle } from 'lucide-react'
import { getUnitDisplayName } from '../../MoveInOutChecklist/utils/conditionHelpers'

/**
 * Property and Unit selection step for unit inspection wizard
 */
export default function UnitSelectStep({
  properties,
  tenants,
  selectedProperty,
  selectedUnit,
  onSelect,
  inspectorName = '',
  onInspectorNameChange
}) {
  const [expandedProperty, setExpandedProperty] = useState(selectedProperty?.id || null)

  // Get tenant for a unit
  const getTenantForUnit = (unitId) => {
    if (!tenants) return null
    return tenants[unitId] || null
  }

  // Check if unit has recent inspection (within last year)
  const hasRecentInspection = (unit) => {
    if (!unit.inspections || unit.inspections.length === 0) return false
    const lastInspection = unit.inspections
      .filter(i => i.type === 'annual-unit')
      .sort((a, b) => new Date(b.inspectionDate) - new Date(a.inspectionDate))[0]

    if (!lastInspection) return false

    const oneYearAgo = new Date()
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)
    return new Date(lastInspection.inspectionDate) > oneYearAgo
  }

  if (!properties || properties.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
          <Building className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Properties Found</h3>
        <p className="text-gray-600">
          Add a property with units before creating a unit inspection.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900">Select Unit</h3>
        <p className="text-gray-600 mt-1">
          Choose a property and unit to inspect
        </p>
      </div>

      {/* Inspector name input */}
      <div className="max-w-md mx-auto">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Inspector Name
        </label>
        <input
          type="text"
          value={inspectorName}
          onChange={(e) => onInspectorNameChange?.(e.target.value)}
          placeholder="Enter your name"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Properties list */}
      <div className="space-y-3 max-w-2xl mx-auto">
        {properties.map(property => {
          const isExpanded = expandedProperty === property.id
          const units = property.units || []

          return (
            <div key={property.id} className="border border-gray-200 rounded-xl overflow-hidden">
              {/* Property header */}
              <button
                type="button"
                onClick={() => setExpandedProperty(isExpanded ? null : property.id)}
                className={`w-full p-4 text-left flex items-center gap-4 transition-colors ${
                  isExpanded ? 'bg-blue-50' : 'bg-white hover:bg-gray-50'
                }`}
              >
                <div className={`p-2 rounded-lg ${isExpanded ? 'bg-blue-100' : 'bg-gray-100'}`}>
                  <Building className={`w-5 h-5 ${isExpanded ? 'text-blue-600' : 'text-gray-500'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900">
                    {property.name || property.address}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <MapPin className="w-3.5 h-3.5" />
                    {property.address}
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  {units.length} unit{units.length !== 1 ? 's' : ''}
                </div>
              </button>

              {/* Units list */}
              {isExpanded && units.length > 0 && (
                <div className="border-t border-gray-200 divide-y divide-gray-100">
                  {units.map((unit, index) => {
                    const tenant = getTenantForUnit(unit.id)
                    const isSelected = selectedUnit?.id === unit.id
                    const recentInspection = hasRecentInspection(unit)
                    const unitName = getUnitDisplayName(unit, property)

                    return (
                      <button
                        key={unit.id}
                        type="button"
                        onClick={() => onSelect(property, unit, tenant?.name || '', inspectorName)}
                        className={`w-full p-4 pl-14 text-left flex items-center gap-3 transition-colors ${
                          isSelected
                            ? 'bg-green-50'
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className={`p-2 rounded-lg ${
                          isSelected ? 'bg-green-100' : 'bg-gray-100'
                        }`}>
                          <Home className={`w-4 h-4 ${
                            isSelected ? 'text-green-600' : 'text-gray-500'
                          }`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`font-medium ${
                              isSelected ? 'text-green-900' : 'text-gray-900'
                            }`}>
                              {unitName}
                            </span>
                            {isSelected && (
                              <Check className="w-4 h-4 text-green-600" />
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-sm text-gray-500 mt-0.5">
                            {tenant ? (
                              <span className="flex items-center gap-1">
                                <User className="w-3.5 h-3.5" />
                                {tenant.name}
                              </span>
                            ) : (
                              <span className="text-gray-400">Vacant</span>
                            )}
                            {unit.beds && (
                              <span>{unit.beds} bed{unit.beds !== 1 ? 's' : ''}</span>
                            )}
                            {unit.baths && (
                              <span>{unit.baths} bath{unit.baths !== 1 ? 's' : ''}</span>
                            )}
                          </div>
                        </div>
                        {recentInspection && (
                          <span className="flex items-center gap-1 text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                            <Check className="w-3 h-3" />
                            Recent
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              )}

              {/* No units message */}
              {isExpanded && units.length === 0 && (
                <div className="p-4 text-center text-gray-500 text-sm border-t border-gray-200">
                  No units in this property
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
