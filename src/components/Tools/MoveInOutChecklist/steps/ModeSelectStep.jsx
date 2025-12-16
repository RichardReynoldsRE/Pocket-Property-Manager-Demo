import { LogIn, LogOut, ClipboardCheck, ArrowRight } from 'lucide-react'

export default function ModeSelectStep({ selectedType, onTypeSelect }) {
  const modes = [
    {
      id: 'move-in',
      title: 'Move-In Inspection',
      description: 'Document the property condition when a new tenant moves in. This establishes the baseline for comparison at move-out.',
      icon: LogIn,
      color: 'green',
      features: [
        'Record condition of all rooms and items',
        'Take photos to document existing condition',
        'Note any pre-existing damage or wear',
        'Get tenant signature confirming condition'
      ]
    },
    {
      id: 'move-out',
      title: 'Move-Out Inspection',
      description: 'Compare current condition against move-in inspection to identify damage beyond normal wear and tear.',
      icon: LogOut,
      color: 'blue',
      features: [
        'Side-by-side comparison with move-in',
        'Highlight condition changes',
        'Automatic damage detection',
        'Generate deduction suggestions'
      ]
    }
  ]

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
          <ClipboardCheck className="w-8 h-8 text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Property Inspection</h2>
        <p className="mt-2 text-gray-600 max-w-md mx-auto">
          Select the type of inspection you want to perform. This will guide you through a room-by-room walkthrough.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
        {modes.map(mode => {
          const Icon = mode.icon
          const isSelected = selectedType === mode.id

          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onTypeSelect(mode.id)}
              className={`relative text-left p-6 rounded-xl border-2 transition-all ${
                isSelected
                  ? mode.color === 'green'
                    ? 'border-green-500 bg-green-50 ring-2 ring-green-200'
                    : 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              {/* Selected indicator */}
              {isSelected && (
                <div className={`absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center ${
                  mode.color === 'green' ? 'bg-green-500' : 'bg-blue-500'
                }`}>
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}

              <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg mb-4 ${
                mode.color === 'green'
                  ? isSelected ? 'bg-green-500' : 'bg-green-100'
                  : isSelected ? 'bg-blue-500' : 'bg-blue-100'
              }`}>
                <Icon className={`w-6 h-6 ${
                  isSelected ? 'text-white' : mode.color === 'green' ? 'text-green-600' : 'text-blue-600'
                }`} />
              </div>

              <h3 className={`text-lg font-semibold mb-2 ${
                isSelected
                  ? mode.color === 'green' ? 'text-green-900' : 'text-blue-900'
                  : 'text-gray-900'
              }`}>
                {mode.title}
              </h3>

              <p className="text-sm text-gray-600 mb-4">
                {mode.description}
              </p>

              <ul className="space-y-2">
                {mode.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                    <ArrowRight className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                      isSelected
                        ? mode.color === 'green' ? 'text-green-500' : 'text-blue-500'
                        : 'text-gray-400'
                    }`} />
                    {feature}
                  </li>
                ))}
              </ul>
            </button>
          )
        })}
      </div>

      {/* Info box */}
      <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
        <div className="flex gap-3">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="text-sm text-amber-800">
            <strong className="font-medium">Tip:</strong> For best results, conduct the inspection with the tenant present. Both parties should sign the completed checklist.
          </div>
        </div>
      </div>
    </div>
  )
}
