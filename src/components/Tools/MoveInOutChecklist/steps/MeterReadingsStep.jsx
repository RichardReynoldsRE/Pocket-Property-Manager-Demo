import { Gauge, Zap, Flame, Droplets, ArrowRight } from 'lucide-react'

export default function MeterReadingsStep({
  readings,
  moveInReadings,
  showComparison,
  onChange
}) {
  const meters = [
    {
      id: 'electric',
      name: 'Electric Meter',
      icon: Zap,
      color: 'yellow',
      unit: 'kWh',
      placeholder: 'e.g., 12345'
    },
    {
      id: 'gas',
      name: 'Gas Meter',
      icon: Flame,
      color: 'orange',
      unit: 'therms/CCF',
      placeholder: 'e.g., 6789'
    },
    {
      id: 'water',
      name: 'Water Meter',
      icon: Droplets,
      color: 'blue',
      unit: 'gallons/cubic ft',
      placeholder: 'e.g., 45678'
    }
  ]

  const handleChange = (meterId, value) => {
    onChange({ [meterId]: value })
  }

  // Calculate usage if comparing
  const calculateUsage = (meterId) => {
    if (!showComparison || !moveInReadings?.[meterId] || !readings?.[meterId]) return null

    const moveIn = parseFloat(moveInReadings[meterId]) || 0
    const current = parseFloat(readings[meterId]) || 0

    if (moveIn === 0 || current === 0) return null

    return current - moveIn
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
          <Gauge className="w-8 h-8 text-blue-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Utility Meter Readings</h2>
        <p className="mt-2 text-gray-600 max-w-md mx-auto">
          Record the current utility meter readings. This helps track usage and settle final bills.
        </p>
      </div>

      {/* Meter inputs */}
      <div className="space-y-4">
        {meters.map(meter => {
          const Icon = meter.icon
          const value = readings?.[meter.id] || ''
          const moveInValue = moveInReadings?.[meter.id] || ''
          const usage = calculateUsage(meter.id)

          const colorClasses = {
            yellow: 'bg-yellow-100 text-yellow-600',
            orange: 'bg-orange-100 text-orange-600',
            blue: 'bg-blue-100 text-blue-600'
          }

          return (
            <div
              key={meter.id}
              className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
            >
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className={`p-3 rounded-lg ${colorClasses[meter.color]}`}>
                  <Icon className="w-6 h-6" />
                </div>

                {/* Content */}
                <div className="flex-1">
                  <label className="block font-medium text-gray-900 mb-1">
                    {meter.name}
                  </label>
                  <p className="text-xs text-gray-500 mb-3">
                    Unit: {meter.unit}
                  </p>

                  {/* Input row */}
                  <div className="flex items-center gap-4">
                    {/* Move-in value (if comparing) */}
                    {showComparison && (
                      <>
                        <div className="flex-1">
                          <label className="block text-xs text-gray-500 mb-1">Move-In Reading</label>
                          <div className="px-3 py-2 bg-gray-100 border border-gray-200 rounded-lg text-gray-700">
                            {moveInValue || '-'}
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      </>
                    )}

                    {/* Current value input */}
                    <div className="flex-1">
                      <label className="block text-xs text-gray-500 mb-1">
                        {showComparison ? 'Move-Out Reading' : 'Current Reading'}
                      </label>
                      <input
                        type="text"
                        value={value}
                        onChange={(e) => handleChange(meter.id, e.target.value)}
                        placeholder={meter.placeholder}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  {/* Usage calculation */}
                  {usage !== null && (
                    <div className="mt-3 p-2 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Total Usage:</span>
                        <span className={`font-medium ${usage > 0 ? 'text-gray-900' : 'text-green-600'}`}>
                          {usage > 0 ? '+' : ''}{usage.toLocaleString()} {meter.unit.split('/')[0]}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Info box */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex gap-3">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="text-sm text-blue-800">
            <strong className="font-medium">Note:</strong> Meter readings are optional but recommended. They help establish responsibility for utility bills and can be included in the final move-out documentation.
          </div>
        </div>
      </div>
    </div>
  )
}
