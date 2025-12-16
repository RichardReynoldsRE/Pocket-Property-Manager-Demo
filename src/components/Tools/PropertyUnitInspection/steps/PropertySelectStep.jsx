import { Building, MapPin, Home } from 'lucide-react'

/**
 * Property selection step for property inspection wizard
 */
export default function PropertySelectStep({
  properties,
  selectedProperty,
  onSelect
}) {
  if (!properties || properties.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
          <Building className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Properties Found</h3>
        <p className="text-gray-600">
          Add a property first before creating an inspection.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900">Select Property</h3>
        <p className="text-gray-600 mt-1">
          Choose the property to inspect
        </p>
      </div>

      <div className="grid gap-3 max-w-2xl mx-auto">
        {properties.map(property => {
          const isSelected = selectedProperty?.id === property.id
          const unitCount = property.units?.length || 0

          return (
            <button
              key={property.id}
              type="button"
              onClick={() => onSelect(property)}
              className={`
                w-full p-4 rounded-xl border-2 text-left transition-all
                ${isSelected
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                }
              `}
            >
              <div className="flex items-start gap-4">
                <div className={`
                  p-3 rounded-lg flex-shrink-0
                  ${isSelected ? 'bg-blue-100' : 'bg-gray-100'}
                `}>
                  <Building className={`w-6 h-6 ${isSelected ? 'text-blue-600' : 'text-gray-500'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`font-medium ${isSelected ? 'text-blue-900' : 'text-gray-900'}`}>
                      {property.name || property.address}
                    </span>
                    {isSelected && (
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                        Selected
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {property.address}
                  </div>
                  {unitCount > 0 && (
                    <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                      <Home className="w-3.5 h-3.5" />
                      {unitCount} unit{unitCount !== 1 ? 's' : ''}
                    </div>
                  )}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
