import { useState } from 'react'
import { Building, Sun, Moon, Droplet, Leaf, Zap, Check, ArrowRight, ArrowLeft, Home, DollarSign, Users, Settings as SettingsIcon, Database } from 'lucide-react'
import { loadSampleData, SAMPLE_DATA_STATS } from '../../utils/sampleData'

const THEMES = [
  { id: 'light', name: 'Light', icon: Sun, description: 'Classic light theme' },
  { id: 'dark', name: 'Dark', icon: Moon, description: 'Easy on the eyes' },
  { id: 'auto', name: 'Auto', icon: Sun, description: 'Follow system theme' },
  { id: 'high-contrast', name: 'High Contrast', icon: Zap, description: 'Maximum readability' },
  { id: 'blue', name: 'Blue', icon: Droplet, description: 'Calm blue tones' },
  { id: 'green', name: 'Green', icon: Leaf, description: 'Natural green' },
  { id: 'purple', name: 'Purple', icon: Zap, description: 'Rich purple' },
  { id: 'slate', name: 'Slate', icon: Moon, description: 'Sophisticated gray' },
  { id: 'rose', name: 'Rose', icon: Sun, description: 'Warm pink tones' },
]

const TOUR_SLIDES = [
  {
    icon: Home,
    title: 'Dashboard',
    description: 'See your portfolio at a glance',
    features: ['Collection progress', 'Action items', 'Recent activity']
  },
  {
    icon: DollarSign,
    title: 'Rent Roll & Payments',
    description: 'Log rent payments and track collection',
    features: ['Payment history', 'Late fee tracking', 'Export reports']
  },
  {
    icon: Users,
    title: 'Tenant Management',
    description: 'Keep tenant information organized',
    features: ['Lease tracking', 'Document storage', 'Move-in/move-out']
  },
  {
    icon: SettingsIcon,
    title: 'Settings & Reports',
    description: 'Customize and export your data',
    features: ['Themes & preferences', 'Backup & restore', 'Financial reports']
  }
]

export default function QuickStartWizard({
  onComplete,
  setTheme,
  setProperties,
  setTenants,
  setPayments,
  setRepairs,
  setSoldProperties,
  setTenantHistory,
  updatePreferences
}) {
  // Step flow: 0=welcome, 1=personalize, 2=load-sample-data, 3=tour, 4=complete
  const [step, setStep] = useState(0)
  const [userName, setUserName] = useState('')
  const [selectedTheme, setSelectedTheme] = useState('light')
  const [tourSlide, setTourSlide] = useState(0)
  const [dataLoaded, setDataLoaded] = useState(false)

  const handleThemeSelect = (themeId) => {
    setSelectedTheme(themeId)
    setTheme(themeId)
  }

  const handleLoadSampleData = () => {
    const result = loadSampleData(
      setProperties,
      setTenants,
      setPayments,
      setRepairs,
      updatePreferences,
      0, // currentPropertiesCount
      setSoldProperties,
      setTenantHistory
    )

    if (result.success) {
      setDataLoaded(true)
      // Save userName to preferences
      updatePreferences({ userName })
    }
  }

  const handleSkipTour = () => {
    setStep(4)
  }

  const handleComplete = () => {
    updatePreferences({
      wizardCompleted: true,
      wizardCompletedAt: new Date().toISOString()
    })
    onComplete()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Step 0: Welcome */}
        {step === 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center animate-fade-in">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Building className="w-10 h-10 text-blue-600" />
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Welcome to Pocket Property Manager
            </h1>

            <p className="text-lg text-gray-600 mb-2">
              The simple way to manage your rental portfolio
            </p>

            <p className="text-md text-blue-600 font-medium mb-8">
              Demo Version - Explore with Sample Data
            </p>

            <div className="grid md:grid-cols-2 gap-4 mb-8 text-left">
              <FeatureItem text="Track rent collection" />
              <FeatureItem text="Manage tenants & leases" />
              <FeatureItem text="Log repairs & expenses" />
              <FeatureItem text="Generate reports" />
            </div>

            <button
              onClick={() => setStep(1)}
              className="w-full md:w-auto px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors mb-4"
            >
              Get Started
            </button>

            <button
              onClick={() => {
                handleLoadSampleData()
                updatePreferences({
                  wizardCompleted: true,
                  wizardCompletedAt: new Date().toISOString()
                })
                onComplete()
              }}
              className="block w-full md:w-auto text-gray-500 hover:text-gray-700 transition-colors mx-auto"
            >
              Skip setup and load demo data
            </button>
          </div>
        )}

        {/* Step 1: Personalization */}
        {step === 1 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 animate-fade-in">
            <div className="text-center mb-8">
              <div className="text-sm text-gray-500 mb-2">Step 1 of 4</div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                Let's personalize your experience
              </h2>
            </div>

            <div className="space-y-6 mb-8">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Choose a theme
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {THEMES.map((theme) => {
                    const Icon = theme.icon
                    return (
                      <button
                        key={theme.id}
                        onClick={() => handleThemeSelect(theme.id)}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          selectedTheme === theme.id
                            ? 'border-blue-600 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <Icon className={`w-6 h-6 mx-auto mb-2 ${
                          selectedTheme === theme.id ? 'text-blue-600' : 'text-gray-600'
                        }`} />
                        <div className={`text-sm font-medium ${
                          selectedTheme === theme.id ? 'text-blue-600' : 'text-gray-700'
                        }`}>
                          {theme.name}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={() => setStep(0)}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                onClick={() => setStep(2)}
                disabled={!userName.trim()}
                className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Load Sample Data */}
        {step === 2 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 animate-fade-in">
            <div className="text-center mb-8">
              <div className="text-sm text-gray-500 mb-2">Step 2 of 4</div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                Load Sample Data
              </h2>
              <p className="text-gray-600">
                This demo comes pre-loaded with realistic sample data so you can explore all features.
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Database className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-blue-900 mb-2">Sample Data Includes:</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm text-blue-800">
                    <div>{SAMPLE_DATA_STATS.properties} Active Properties</div>
                    <div>{SAMPLE_DATA_STATS.soldProperties} Sold Properties</div>
                    <div>{SAMPLE_DATA_STATS.units} Rental Units</div>
                    <div>{SAMPLE_DATA_STATS.tenants} Current Tenants</div>
                    <div>{SAMPLE_DATA_STATS.tenantHistory} Historical Tenants</div>
                    <div>{SAMPLE_DATA_STATS.payments}+ Payment Records</div>
                    <div>{SAMPLE_DATA_STATS.repairs}+ Repair Tickets</div>
                    <div>Property Inspections</div>
                  </div>
                </div>
              </div>
            </div>

            {dataLoaded ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <div className="flex items-center space-x-2 text-green-800">
                  <Check className="w-5 h-5" />
                  <span className="font-medium">Sample data loaded successfully!</span>
                </div>
              </div>
            ) : (
              <button
                onClick={handleLoadSampleData}
                className="w-full px-6 py-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors mb-6"
              >
                Load Sample Data
              </button>
            )}

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-amber-800">
                <strong>Note:</strong> This is a demo version. All data is stored locally in your browser and can be cleared at any time from Settings.
              </p>
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={() => setStep(1)}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!dataLoaded}
                className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <span>Continue to Tour</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Quick Tour */}
        {step === 3 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 animate-fade-in">
            <div className="text-center mb-8">
              <div className="text-sm text-gray-500 mb-2">Step 3 of 4</div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                Quick Tour
              </h2>
            </div>

            <TourSlide slide={TOUR_SLIDES[tourSlide]} />

            {/* Navigation Dots */}
            <div className="flex items-center justify-center space-x-2 mb-8">
              {TOUR_SLIDES.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setTourSlide(index)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === tourSlide
                      ? 'bg-blue-600 w-8'
                      : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={handleSkipTour}
                className="text-gray-600 hover:text-gray-900 transition-colors"
              >
                Skip Tour
              </button>
              <button
                onClick={() => {
                  if (tourSlide < TOUR_SLIDES.length - 1) {
                    setTourSlide(tourSlide + 1)
                  } else {
                    setStep(4)
                  }
                }}
                className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                <span>{tourSlide < TOUR_SLIDES.length - 1 ? 'Next' : 'Finish Tour'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Complete */}
        {step === 4 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center animate-fade-in">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-10 h-10 text-green-600" />
            </div>

            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
              You're all set{userName ? `, ${userName}` : ''}!
            </h2>

            <p className="text-lg text-gray-600 mb-4">
              Your demo property manager is ready to explore.
            </p>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="text-sm font-medium text-blue-900">Sample data loaded:</div>
              <div className="text-2xl font-bold text-blue-600 mt-1">
                {SAMPLE_DATA_STATS.properties} Properties
                {' - '}
                {SAMPLE_DATA_STATS.units} Units
                {' - '}
                {SAMPLE_DATA_STATS.tenants} Tenants
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8 text-left">
              <h3 className="font-semibold text-blue-900 mb-3">Quick tips:</h3>
              <ul className="space-y-2 text-sm text-blue-800">
                <li className="flex items-start">
                  <span className="mr-2">-</span>
                  <span>Explore the Dashboard to see portfolio overview and key metrics</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">-</span>
                  <span>Check out the Payments tab to see rent roll and collection tracking</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">-</span>
                  <span>View Tenants and Properties to see detailed records</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">-</span>
                  <span>Try the Tools section for calculators and document templates</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-2">-</span>
                  <span>All data is stored locally - clear anytime from Settings</span>
                </li>
              </ul>
            </div>

            <button
              onClick={handleComplete}
              className="w-full md:w-auto px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Go to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// Helper Components
function FeatureItem({ text }) {
  return (
    <div className="flex items-center space-x-2 text-gray-700">
      <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
      <span>{text}</span>
    </div>
  )
}

function TourSlide({ slide }) {
  const Icon = slide.icon
  return (
    <div className="mb-8">
      <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-6">
        <Icon className="w-8 h-8 text-blue-600" />
      </div>

      <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">
        {slide.title}
      </h3>

      <p className="text-gray-600 mb-6 text-center">
        {slide.description}
      </p>

      <div className="bg-gray-50 rounded-lg p-6">
        <ul className="space-y-3">
          {slide.features.map((feature, index) => (
            <li key={index} className="flex items-start">
              <Check className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
              <span className="text-gray-700">{feature}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
