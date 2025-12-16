import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'

export default function ConfigureUnitsScreen({ properties, allUnits, onUpdateUnits, onContinue, onBack }) {
  const [units, setUnits] = useState(allUnits)
  const [currentPropertyIndex, setCurrentPropertyIndex] = useState(0)

  const currentProperty = properties[currentPropertyIndex]
  const currentPropertyUnits = units.filter(u => u.propertyId === currentProperty.id)

  const handleUnitChange = (unitId, field, value) => {
    setUnits(units.map(u =>
      u.id === unitId ? { ...u, [field]: value } : u
    ))
  }

  const handleNextProperty = () => {
    if (currentPropertyIndex < properties.length - 1) {
      setCurrentPropertyIndex(currentPropertyIndex + 1)
    } else {
      // All done, save and continue
      onUpdateUnits(units)
      onContinue()
    }
  }

  const handlePreviousProperty = () => {
    if (currentPropertyIndex > 0) {
      setCurrentPropertyIndex(currentPropertyIndex - 1)
    } else {
      onBack()
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 animate-fade-in max-h-[90vh] overflow-y-auto">
      <div className="text-center mb-8">
        <div className="text-sm text-gray-500 mb-2">
          Step 4 of 6 • Property {currentPropertyIndex + 1} of {properties.length}
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
          Configure Units
        </h2>
        <p className="text-gray-600">{currentProperty.name}</p>
      </div>

      <div className="space-y-4 mb-6">
        {currentPropertyUnits.map((unit, index) => (
          <div key={unit.id} className="border border-gray-200 rounded-lg p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Unit {index + 1}</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Unit Name/Number *
                </label>
                <input
                  type="text"
                  value={unit.name}
                  onChange={(e) => handleUnitChange(unit.id, 'name', e.target.value)}
                  placeholder="e.g., Unit 1, Apt 2A, Basement"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Monthly Rent ($) *
                </label>
                <input
                  type="number"
                  value={unit.rent || ''}
                  onChange={(e) => handleUnitChange(unit.id, 'rent', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                  placeholder="1200"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bedrooms
                </label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  value={unit.bedrooms || ''}
                  onChange={(e) => handleUnitChange(unit.id, 'bedrooms', e.target.value === '' ? 0 : parseInt(e.target.value))}
                  placeholder="2"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bathrooms
                </label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  step="0.5"
                  value={unit.bathrooms || ''}
                  onChange={(e) => handleUnitChange(unit.id, 'bathrooms', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                  placeholder="1.5"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Square Feet (Optional)
                </label>
                <input
                  type="number"
                  value={unit.squareFeet || ''}
                  onChange={(e) => handleUnitChange(unit.id, 'squareFeet', e.target.value === '' ? 0 : parseInt(e.target.value))}
                  placeholder="800"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Progress indicator */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
          <span>Property {currentPropertyIndex + 1} of {properties.length}</span>
          <span>{currentPropertyUnits.length} {currentPropertyUnits.length === 1 ? 'unit' : 'units'}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all"
            style={{ width: `${((currentPropertyIndex + 1) / properties.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={handlePreviousProperty}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{currentPropertyIndex === 0 ? 'Back to Properties' : 'Previous Property'}</span>
        </button>
        <button
          onClick={handleNextProperty}
          className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          <span>{currentPropertyIndex < properties.length - 1 ? 'Next Property' : 'Continue to Tenants'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
