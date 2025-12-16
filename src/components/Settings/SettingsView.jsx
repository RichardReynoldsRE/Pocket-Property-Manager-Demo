import { useState } from 'react'
import { useApp } from '../../contexts/AppContext'
import {
  Settings, User, DollarSign, Calendar, AlertCircle, Database,
  Download, Upload, Trash2, Info, CheckCircle, Save, Moon, Sun, Palette, RotateCcw,
  Eye, Type, Zap, HelpCircle, BookOpen, Keyboard
} from 'lucide-react'
import { getStorageStats } from '../../utils/storage'
import { loadSampleData } from '../../utils/sampleData'
import { APP_VERSION, APP_VERSION_DISPLAY } from '../../config/version'

export default function SettingsView() {
  const {
    preferences,
    updatePreferences,
    theme,
    setTheme,
    properties,
    tenants,
    payments,
    repairs,
    exportData,
    importData,
    clearAllData,
    setShowOnboarding,
    setProperties,
    setTenants,
    setPayments,
    setRepairs,
    setSoldProperties,
    setTenantHistory
  } = useApp()

  const [localPrefs, setLocalPrefs] = useState(preferences)
  const [saveStatus, setSaveStatus] = useState(null) // 'saving', 'saved', null
  const [importError, setImportError] = useState(null)
  const [showChangelog, setShowChangelog] = useState(false)

  // Handle preference changes locally
  const handlePrefChange = (field, value) => {
    setLocalPrefs(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Handle late fee policy changes
  const handleLateFeeChange = (field, value) => {
    setLocalPrefs(prev => ({
      ...prev,
      lateFeePolicy: {
        ...prev.lateFeePolicy,
        [field]: value
      }
    }))
  }

  // Save preferences
  const handleSave = () => {
    setSaveStatus('saving')
    updatePreferences(localPrefs)
    setTimeout(() => {
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus(null), 2000)
    }, 300)
  }

  // Export data
  const handleExport = () => {
    const jsonData = exportData()

    // Create blob and download
    const blob = new Blob([jsonData], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `pocket-property-manager-backup-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    alert('Data exported successfully! Check your downloads folder.')
  }

  // Import data
  const handleImport = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    try {
      console.log('Starting import process...')
      const text = await file.text()
      console.log('File read successfully, length:', text.length)

      // Validate JSON format first
      const parsedData = JSON.parse(text)
      console.log('JSON parsed successfully:', Object.keys(parsedData))

      // Validate data structure
      if (!parsedData.properties && !parsedData.tenants && !parsedData.payments && !parsedData.repairs) {
        throw new Error('Invalid backup file - missing required data')
      }

      console.log('Data validation passed, calling importData...')
      // Pass the JSON string to importData
      const result = importData(text)
      console.log('Import result:', result)

      if (result.success) {
        setImportError(null)
        console.log('Import successful, updating local state...')

        // Update local preferences if available
        if (parsedData.preferences) {
          setLocalPrefs(parsedData.preferences)
        }

        alert('Data imported successfully! All data has been restored.')
      } else {
        console.error('Import failed:', result)
        setImportError(result.error || result.message || 'Unknown error occurred')
        alert(`Import failed: ${result.error || result.message || 'Unknown error occurred'}`)
      }
    } catch (error) {
      console.error('Import error:', error)
      setImportError(error.message || 'Invalid file format - must be a valid JSON file')
      alert(`Import failed: ${error.message || 'Invalid file format - must be a valid JSON file'}`)
    }

    // Reset file input
    event.target.value = ''
  }

  // Load sample data
  const handleLoadSampleData = () => {
    const confirmed = window.confirm(
      'This will load comprehensive sample data spanning January 2020 through December 2025.\n\n' +
      'Sample data includes:\n' +
      '- 4 active properties with 12 units\n' +
      '- 1 sold property (52 Oak Ave - sold June 2023)\n' +
      '- 11 current tenants + tenant history\n' +
      '- 400+ payment records across 6 years\n' +
      '- Capital improvements and rent increases\n' +
      '- 13 repair records (completed, in progress, pending)\n' +
      '- 1 vacant unit ready to fill\n' +
      '- Expiring leases and various scenarios\n\n' +
      'Your existing data will be REPLACED. Export a backup first if needed.\n\n' +
      'Continue?'
    )

    if (!confirmed) return

    try {
      // Clear existing data first
      clearAllData()

      // Reset local preferences to default
      setLocalPrefs({
        userName: '',
        wizardCompleted: false,
        wizardCompletedAt: null,
        isUsingDemoData: false,
        defaultPaymentMethod: 'Check',
        defaultLeaseType: 'month-to-month',
        lateFeePolicy: {
          enabled: false,
          gracePeriodDays: 5,
          flatFee: 50,
          percentageFee: null,
          dailyFee: null,
          maxLateFee: 100,
          autoApply: false
        }
      })

      // Load sample data using the imported function
      const result = loadSampleData(
        setProperties,
        setTenants,
        setPayments,
        setRepairs,
        updatePreferences,
        0,  // Pass 0 since we just cleared all data
        setSoldProperties,
        setTenantHistory
      )

      if (result.success) {
        setImportError(null)
        alert('Sample data loaded successfully! Explore the app to see all the features in action.')
      } else {
        throw new Error(result.message || 'Failed to load sample data')
      }
    } catch (error) {
      console.error('Sample data load error:', error)
      setImportError(error.message)
      alert(`Failed to load sample data: ${error.message}`)
    }
  }

  // Re-run setup wizard
  const handleRerunWizard = () => {
    const confirmed = window.confirm(
      'This will restart the setup wizard. You can update your preferences and optionally add demo data.\n\nYour existing data will not be deleted.\n\nContinue?'
    )

    if (confirmed) {
      // Reset wizard completion flag
      updatePreferences({
        wizardCompleted: false,
        wizardCompletedAt: null
      })
      // Show the wizard
      setShowOnboarding(true)
    }
  }

  // Clear all data
  const handleClearAll = () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete ALL data? This action cannot be undone.\n\n' +
      'This will remove:\n' +
      `- ${properties.length} properties\n` +
      `- ${Object.keys(tenants).length} tenants\n` +
      `- ${payments.length} payments\n` +
      `- ${repairs.length} repairs\n` +
      '- All preferences'
    )

    if (confirmed) {
      const doubleConfirm = window.confirm('FINAL WARNING: This will permanently delete everything. Are you absolutely sure?')
      if (doubleConfirm) {
        clearAllData()
        setLocalPrefs({
          userName: '',
          wizardCompleted: false,
          wizardCompletedAt: null,
          isUsingDemoData: false,
          defaultPaymentMethod: 'Check',
          defaultLeaseType: 'month-to-month',
          lateFeePolicy: {
            enabled: false,
            gracePeriodDays: 5,
            flatFee: 50,
            percentageFee: null,
            dailyFee: null,
            maxLateFee: 100,
            autoApply: false
          }
        })
        alert('All data has been cleared.')
      }
    }
  }

  // Get storage stats
  const storageStats = getStorageStats()

  // Check if preferences have changed
  const hasChanges = JSON.stringify(preferences) !== JSON.stringify(localPrefs)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Settings</h2>
          <p className="text-gray-600 mt-1">Manage your preferences and data</p>
        </div>
        {hasChanges && (
          <button
            onClick={handleSave}
            disabled={saveStatus === 'saving'}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {saveStatus === 'saving' ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Saving...</span>
              </>
            ) : saveStatus === 'saved' ? (
              <>
                <CheckCircle className="w-4 h-4" />
                <span>Saved!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* User Preferences */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-blue-50 rounded-lg">
            <User className="w-5 h-5 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">User Preferences</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Name
            </label>
            <input
              type="text"
              value={localPrefs.userName || ''}
              onChange={(e) => handlePrefChange('userName', e.target.value)}
              placeholder="Enter your name"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">Used in greetings and reports</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Default Payment Method
              </label>
              <select
                value={localPrefs.defaultPaymentMethod || 'Check'}
                onChange={(e) => handlePrefChange('defaultPaymentMethod', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Check">Check</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Venmo">Venmo</option>
                <option value="Zelle">Zelle</option>
                <option value="PayPal">PayPal</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Default Lease Type
              </label>
              <select
                value={localPrefs.defaultLeaseType || 'month-to-month'}
                onChange={(e) => handlePrefChange('defaultLeaseType', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="month-to-month">Month-to-Month</option>
                <option value="fixed">Fixed-Term</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-purple-50 rounded-lg">
            <Palette className="w-5 h-5 text-purple-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Appearance</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Theme
            </label>
            <div className="grid grid-cols-3 gap-3 mb-3">
              <button
                onClick={() => setTheme('light')}
                className={`flex flex-col items-center justify-center space-y-1 px-4 py-3 border-2 rounded-lg transition-all ${
                  theme === 'light'
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Sun className="w-6 h-6" />
                <span className="font-medium text-sm">Light</span>
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`flex flex-col items-center justify-center space-y-1 px-4 py-3 border-2 rounded-lg transition-all ${
                  theme === 'dark'
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Moon className="w-6 h-6" />
                <span className="font-medium text-sm">Dark</span>
              </button>
              <button
                onClick={() => setTheme('auto')}
                className={`flex flex-col items-center justify-center space-y-1 px-4 py-3 border-2 rounded-lg transition-all ${
                  theme === 'auto'
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Settings className="w-6 h-6" />
                <span className="font-medium text-sm">Auto</span>
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <button
                onClick={() => setTheme('high-contrast')}
                className={`flex flex-col items-center justify-center space-y-1 px-3 py-2 border-2 rounded-lg transition-all ${
                  theme === 'high-contrast'
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="w-6 h-6 flex items-center justify-center font-bold text-lg">A</div>
                <span className="font-medium text-xs">High Contrast</span>
              </button>
              <button
                onClick={() => setTheme('blue')}
                className={`flex flex-col items-center justify-center space-y-1 px-3 py-2 border-2 rounded-lg transition-all ${
                  theme === 'blue'
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="w-6 h-6 bg-blue-500 rounded-full"></div>
                <span className="font-medium text-xs">Blue</span>
              </button>
              <button
                onClick={() => setTheme('green')}
                className={`flex flex-col items-center justify-center space-y-1 px-3 py-2 border-2 rounded-lg transition-all ${
                  theme === 'green'
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="w-6 h-6 bg-green-500 rounded-full"></div>
                <span className="font-medium text-xs">Green</span>
              </button>
              <button
                onClick={() => setTheme('purple')}
                className={`flex flex-col items-center justify-center space-y-1 px-3 py-2 border-2 rounded-lg transition-all ${
                  theme === 'purple'
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="w-6 h-6 bg-purple-500 rounded-full"></div>
                <span className="font-medium text-xs">Purple</span>
              </button>
              <button
                onClick={() => setTheme('slate')}
                className={`flex flex-col items-center justify-center space-y-1 px-3 py-2 border-2 rounded-lg transition-all ${
                  theme === 'slate'
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="w-6 h-6 bg-slate-500 rounded-full"></div>
                <span className="font-medium text-xs">Slate</span>
              </button>
              <button
                onClick={() => setTheme('rose')}
                className={`flex flex-col items-center justify-center space-y-1 px-3 py-2 border-2 rounded-lg transition-all ${
                  theme === 'rose'
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="w-6 h-6 bg-rose-500 rounded-full"></div>
                <span className="font-medium text-xs">Rose</span>
              </button>
            </div>

            <p className="text-xs text-gray-500 mt-3">
              Current theme: <strong className="capitalize">{theme.replace('-', ' ')}</strong>
              {theme === 'auto' && ' (follows system preferences)'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Currency Format
              </label>
              <select
                value={localPrefs.currencyFormat || 'USD'}
                onChange={(e) => handlePrefChange('currencyFormat', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="CAD">CAD ($)</option>
                <option value="AUD">AUD ($)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date Format
              </label>
              <select
                value={localPrefs.dateFormat || 'MM/DD/YYYY'}
                onChange={(e) => handlePrefChange('dateFormat', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="MM/DD/YYYY">MM/DD/YYYY (12/31/2025)</option>
                <option value="DD/MM/YYYY">DD/MM/YYYY (31/12/2025)</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD (2025-12-31)</option>
                <option value="MMM DD, YYYY">MMM DD, YYYY (Dec 31, 2025)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Accessibility */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-teal-50 rounded-lg">
            <Eye className="w-5 h-5 text-teal-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Accessibility</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Font Size
            </label>
            <div className="grid grid-cols-4 gap-3">
              <button
                onClick={() => handlePrefChange('fontSize', 'small')}
                className={`flex flex-col items-center justify-center px-3 py-2 border-2 rounded-lg transition-all ${
                  (localPrefs.fontSize || 'medium') === 'small'
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Type className="w-4 h-4 mb-1" />
                <span className="font-medium text-xs">Small</span>
              </button>
              <button
                onClick={() => handlePrefChange('fontSize', 'medium')}
                className={`flex flex-col items-center justify-center px-3 py-2 border-2 rounded-lg transition-all ${
                  (localPrefs.fontSize || 'medium') === 'medium'
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Type className="w-5 h-5 mb-1" />
                <span className="font-medium text-xs">Medium</span>
              </button>
              <button
                onClick={() => handlePrefChange('fontSize', 'large')}
                className={`flex flex-col items-center justify-center px-3 py-2 border-2 rounded-lg transition-all ${
                  (localPrefs.fontSize || 'medium') === 'large'
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Type className="w-6 h-6 mb-1" />
                <span className="font-medium text-xs">Large</span>
              </button>
              <button
                onClick={() => handlePrefChange('fontSize', 'x-large')}
                className={`flex flex-col items-center justify-center px-3 py-2 border-2 rounded-lg transition-all ${
                  (localPrefs.fontSize || 'medium') === 'x-large'
                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Type className="w-7 h-7 mb-1" />
                <span className="font-medium text-xs">X-Large</span>
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Adjust text size for better readability
            </p>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <div className="font-medium text-gray-900">Reduce Motion</div>
              <div className="text-sm text-gray-600">Minimize animations and transitions</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={localPrefs.reduceMotion || false}
                onChange={(e) => handlePrefChange('reduceMotion', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <div className="font-medium text-gray-900">Keyboard Navigation Hints</div>
              <div className="text-sm text-gray-600">Show keyboard shortcuts and focus indicators</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={localPrefs.keyboardHints || false}
                onChange={(e) => handlePrefChange('keyboardHints', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Eye className="w-4 h-4 text-teal-600" />
              <div className="text-sm font-medium text-teal-900">High Contrast Mode</div>
            </div>
            <p className="text-xs text-teal-800 mb-2">
              For improved visibility, select "High Contrast" in the Appearance section above
            </p>
            <button
              onClick={() => setTheme('high-contrast')}
              className="text-xs px-3 py-1 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
            >
              Switch to High Contrast
            </button>
          </div>
        </div>
      </div>

      {/* Late Fee Policy */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-orange-50 rounded-lg">
            <AlertCircle className="w-5 h-5 text-orange-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Late Fee Policy</h3>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <div className="font-medium text-gray-900">Enable Late Fees</div>
              <div className="text-sm text-gray-600">Automatically track and calculate late payment fees</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={localPrefs.lateFeePolicy?.enabled || false}
                onChange={(e) => handleLateFeeChange('enabled', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          {localPrefs.lateFeePolicy?.enabled && (
            <div className="space-y-4 pl-4 border-l-2 border-blue-200">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Grace Period (Days)
                </label>
                <input
                  type="number"
                  min="0"
                  max="30"
                  value={localPrefs.lateFeePolicy?.gracePeriodDays || 5}
                  onChange={(e) => handleLateFeeChange('gracePeriodDays', parseInt(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Number of days after rent is due before late fees apply
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Flat Fee ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={localPrefs.lateFeePolicy?.flatFee || 0}
                    onChange={(e) => handleLateFeeChange('flatFee', parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.00"
                  />
                  <p className="text-xs text-gray-500 mt-1">One-time flat fee (set to 0 to disable)</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Percentage Fee (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={localPrefs.lateFeePolicy?.percentageFee || 0}
                    onChange={(e) => handleLateFeeChange('percentageFee', parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0"
                  />
                  <p className="text-xs text-gray-500 mt-1">Percentage of rent (set to 0 to disable)</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Daily Fee ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={localPrefs.lateFeePolicy?.dailyFee || 0}
                    onChange={(e) => handleLateFeeChange('dailyFee', parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.00"
                  />
                  <p className="text-xs text-gray-500 mt-1">Fee per day late (set to 0 to disable)</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maximum Late Fee ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={localPrefs.lateFeePolicy?.maxLateFee || 0}
                    onChange={(e) => handleLateFeeChange('maxLateFee', parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.00"
                  />
                  <p className="text-xs text-gray-500 mt-1">Cap on total late fees (0 = no cap)</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-medium text-gray-900">Auto-Apply Late Fees</div>
                  <div className="text-sm text-gray-600">Automatically calculate and apply late fees</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localPrefs.lateFeePolicy?.autoApply || false}
                    onChange={(e) => handleLateFeeChange('autoApply', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="text-sm font-medium text-blue-900 mb-1">Example:</div>
                <div className="text-sm text-blue-800">
                  {(() => {
                    const fees = []
                    if (localPrefs.lateFeePolicy?.flatFee > 0) fees.push(`$${localPrefs.lateFeePolicy.flatFee} flat fee`)
                    if (localPrefs.lateFeePolicy?.percentageFee > 0) fees.push(`${localPrefs.lateFeePolicy.percentageFee}% of rent`)
                    if (localPrefs.lateFeePolicy?.dailyFee > 0) fees.push(`$${localPrefs.lateFeePolicy.dailyFee}/day`)

                    if (fees.length === 0) {
                      return 'No late fees configured yet.'
                    }

                    let example = `After ${localPrefs.lateFeePolicy?.gracePeriodDays || 5} days: ${fees.join(' + ')}`
                    if (localPrefs.lateFeePolicy?.maxLateFee > 0) {
                      example += ` (capped at $${localPrefs.lateFeePolicy.maxLateFee})`
                    }
                    return example
                  })()}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Data Persistence & Recovery */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-green-50 rounded-lg">
            <Database className="w-5 h-5 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Data Persistence & Recovery</h3>
        </div>

        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-green-900">Auto-Save Status</div>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-sm text-green-800">
              Your data is automatically saved to browser storage after every change. No action needed!
            </div>
            <div className="text-xs text-green-700 mt-2">
              Last activity: {new Date().toLocaleString()}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <div className="font-medium text-gray-900">Enable Versioned Backups</div>
              <div className="text-sm text-gray-600">Keep snapshots of your data for recovery</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={localPrefs.versionedBackupsEnabled || false}
                onChange={(e) => handlePrefChange('versionedBackupsEnabled', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          {localPrefs.versionedBackupsEnabled && (
            <div className="space-y-4 pl-4 border-l-2 border-green-200">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Keep Backup Versions
                </label>
                <select
                  value={localPrefs.backupVersionsToKeep || '5'}
                  onChange={(e) => handlePrefChange('backupVersionsToKeep', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="3">Last 3 versions</option>
                  <option value="5">Last 5 versions</option>
                  <option value="10">Last 10 versions</option>
                  <option value="20">Last 20 versions</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Older versions are automatically removed to save storage space
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="text-sm font-medium text-blue-900 mb-2">Create Backup Snapshot</div>
                <p className="text-xs text-blue-800 mb-3">
                  Manually create a restore point before making major changes
                </p>
                <button
                  onClick={() => alert('Backup snapshot created! (Feature coming soon)')}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                >
                  <Database className="w-4 h-4" />
                  <span>Create Snapshot Now</span>
                </button>
              </div>

              {preferences.lastBackupSnapshot && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="text-sm font-medium text-green-900">Last Snapshot</div>
                  <div className="text-sm text-green-800 mt-1">
                    {new Date(preferences.lastBackupSnapshot).toLocaleString()}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-indigo-50 rounded-lg">
            <Database className="w-5 h-5 text-indigo-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Data Management</h3>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-gray-200 rounded-lg p-4 flex flex-col">
              <div className="flex items-center space-x-2 mb-2">
                <Download className="w-5 h-5 text-green-600" />
                <h4 className="font-semibold text-gray-900">Export Data</h4>
              </div>
              <p className="text-sm text-gray-600 mb-3 flex-grow">
                Download all your data as a JSON file for backup or transfer
              </p>
              <button
                onClick={handleExport}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors mt-auto"
              >
                <Download className="w-4 h-4" />
                <span>Export Data</span>
              </button>
            </div>

            <div className="border border-gray-200 rounded-lg p-4 flex flex-col">
              <div className="flex items-center space-x-2 mb-2">
                <Upload className="w-5 h-5 text-blue-600" />
                <h4 className="font-semibold text-gray-900">Import Data</h4>
              </div>
              <p className="text-sm text-gray-600 mb-3 flex-grow">
                Restore data from a previously exported JSON file
              </p>
              <div className="mt-auto">
                <label className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>Import Data</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImport}
                    className="hidden"
                  />
                </label>
                {importError && (
                  <p className="text-xs text-red-600 mt-2">{importError}</p>
                )}
              </div>
            </div>

            <div className="border border-indigo-200 rounded-lg p-4 bg-indigo-50 flex flex-col">
              <div className="flex items-center space-x-2 mb-2">
                <Database className="w-5 h-5 text-indigo-600" />
                <h4 className="font-semibold text-indigo-900">Sample Data</h4>
              </div>
              <p className="text-sm text-indigo-700 mb-3 flex-grow">
                Load sample properties and tenants to explore features
              </p>
              <button
                onClick={handleLoadSampleData}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors mt-auto"
              >
                <Database className="w-4 h-4" />
                <span>Load Sample Data</span>
              </button>
            </div>
          </div>

          <div className="border border-purple-200 rounded-lg p-4 bg-purple-50">
            <div className="flex items-center space-x-2 mb-2">
              <RotateCcw className="w-5 h-5 text-purple-600" />
              <h4 className="font-semibold text-purple-900">Re-run Setup Wizard</h4>
            </div>
            <p className="text-sm text-purple-700 mb-3">
              Restart the onboarding wizard to update your preferences or explore demo data. Your existing data will not be deleted.
            </p>
            <button
              onClick={handleRerunWizard}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Re-run Setup Wizard</span>
            </button>
          </div>

          <div className="border border-red-200 rounded-lg p-4 bg-red-50">
            <div className="flex items-center space-x-2 mb-2">
              <Trash2 className="w-5 h-5 text-red-600" />
              <h4 className="font-semibold text-red-900">Clear All Data</h4>
            </div>
            <p className="text-sm text-red-700 mb-3">
              Permanently delete all properties, tenants, payments, and repairs. This action cannot be undone.
            </p>
            <button
              onClick={handleClearAll}
              className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All Data</span>
            </button>
          </div>
        </div>
      </div>

      {/* Help & Support */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-blue-50 rounded-lg">
            <HelpCircle className="w-5 h-5 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Help & Support</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
            <div className="flex items-center space-x-2 mb-2">
              <Keyboard className="w-5 h-5 text-blue-600" />
              <h4 className="font-semibold text-blue-900">Keyboard Shortcuts</h4>
            </div>
            <div className="space-y-2 text-sm text-blue-800">
              <div className="flex justify-between">
                <span>Add Payment:</span>
                <kbd className="px-2 py-1 bg-white border border-blue-300 rounded text-xs">Alt + P</kbd>
              </div>
              <div className="flex justify-between">
                <span>Add Property:</span>
                <kbd className="px-2 py-1 bg-white border border-blue-300 rounded text-xs">Alt + R</kbd>
              </div>
              <div className="flex justify-between">
                <span>Search:</span>
                <kbd className="px-2 py-1 bg-white border border-blue-300 rounded text-xs">Ctrl + K</kbd>
              </div>
              <div className="flex justify-between">
                <span>Settings:</span>
                <kbd className="px-2 py-1 bg-white border border-blue-300 rounded text-xs">Alt + S</kbd>
              </div>
            </div>
            <p className="text-xs text-blue-700 mt-3">
              Enable "Keyboard Navigation Hints" in Accessibility for visual shortcuts
            </p>
          </div>

          <div className="border border-purple-200 rounded-lg p-4 bg-gradient-to-br from-purple-50 to-violet-50">
            <div className="flex items-center space-x-2 mb-2">
              <Zap className="w-5 h-5 text-purple-600" />
              <h4 className="font-semibold text-purple-900">What's New in v{APP_VERSION}</h4>
            </div>
            <ul className="space-y-1 text-sm text-purple-800">
              <li className="flex items-start">
                <span className="mr-2">📋</span>
                <span>Move-In/Move-Out Checklist with digital signatures</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">🏢</span>
                <span>Property & Unit Inspection tool with scheduling</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">🧮</span>
                <span>Financial calculators (Mortgage, Rent, 1031, Rehab ROI)</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">📄</span>
                <span>Maine legal document templates (5 types)</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">📚</span>
                <span>Quick reference guides for landlords</span>
              </li>
            </ul>
            <button
              onClick={() => setShowChangelog(true)}
              className="text-xs px-3 py-1 mt-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              View Full Changelog
            </button>
          </div>

          <div className="border border-green-200 rounded-lg p-4 bg-green-50">
            <div className="flex items-center space-x-2 mb-2">
              <BookOpen className="w-5 h-5 text-green-600" />
              <h4 className="font-semibold text-green-900">Documentation</h4>
            </div>
            <p className="text-sm text-green-800 mb-3">
              Learn how to get the most out of Pocket Property Manager
            </p>
            <div className="space-y-2">
              <button
                onClick={() => alert('Documentation coming soon!\n\nTopics will include:\n- Getting started guide\n- Property management best practices\n- Report generation tutorials\n- Data import/export guide\n- Troubleshooting tips')}
                className="w-full text-left text-sm text-green-700 hover:text-green-900 hover:underline"
              >
                → Getting Started Guide
              </button>
              <button
                onClick={() => alert('Coming soon: Video tutorials covering all major features!')}
                className="w-full text-left text-sm text-green-700 hover:text-green-900 hover:underline"
              >
                → Video Tutorials
              </button>
              <button
                onClick={() => alert('Coming soon: FAQ section with common questions and answers!')}
                className="w-full text-left text-sm text-green-700 hover:text-green-900 hover:underline"
              >
                → FAQ
              </button>
            </div>
          </div>

          <div className="border border-amber-200 rounded-lg p-4 bg-amber-50">
            <div className="flex items-center space-x-2 mb-2">
              <HelpCircle className="w-5 h-5 text-amber-600" />
              <h4 className="font-semibold text-amber-900">Getting Help</h4>
            </div>
            <p className="text-sm text-amber-800 mb-3">
              Need assistance? We're here to help!
            </p>
            <div className="space-y-2">
              <button
                onClick={() => alert('Report an Issue:\n\nPlease include:\n1. What you were trying to do\n2. What happened instead\n3. Steps to reproduce\n4. Browser and version\n\nContact: support@pocketpm.app (Example)')}
                className="w-full text-left px-3 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors text-sm"
              >
                Report an Issue
              </button>
              <button
                onClick={() => alert('Feature Request:\n\nWe love hearing your ideas!\n\nPlease describe:\n1. The feature you\'d like\n2. Why it would be useful\n3. How you envision it working\n\nContact: feedback@pocketpm.app (Example)')}
                className="w-full text-left px-3 py-2 border border-amber-600 text-amber-700 rounded-lg hover:bg-amber-100 transition-colors text-sm"
              >
                Request a Feature
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* App Information */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-gray-50 rounded-lg">
            <Info className="w-5 h-5 text-gray-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">App Information</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InfoRow label="Version" value={APP_VERSION_DISPLAY} />
          <InfoRow label="Data Records" value={`${properties.length + Object.keys(tenants).length + payments.length + repairs.length}`} />
          <InfoRow label="Storage Used" value={storageStats.used} />
          <InfoRow label="Storage Limit" value={storageStats.quota} />
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            Pocket Property Manager Beta - A comprehensive property management solution for real estate investors.
          </p>
          <p className="text-xs text-gray-500 mt-2">
            Built with React, Vite, and Tailwind CSS. PWA enabled for mobile installation.
          </p>
        </div>
      </div>

      {/* Changelog Modal */}
      {showChangelog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="bg-gradient-to-r from-violet-600 to-purple-600 p-4 text-white flex-shrink-0">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold">📋 Release Changelog</h2>
                <button
                  onClick={() => setShowChangelog(false)}
                  className="flex-shrink-0 w-8 h-8 flex items-center justify-center text-white bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg transition-colors"
                  aria-label="Close changelog"
                >
                  <span className="text-xl font-bold leading-none">×</span>
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              {/* Version 1.1.19 */}
              <div className="mb-8">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="bg-violet-100 text-violet-700 px-3 py-1 rounded-full text-sm font-bold">
                    v1.1.19 - Latest
                  </div>
                  <span className="text-gray-500 text-sm">December 2025</span>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-bold text-gray-900 mb-2">🎉 Major Features</h3>
                    <ul className="space-y-2 text-sm text-gray-700">
                      <li className="flex items-start">
                        <span className="mr-2">📋</span>
                        <span><strong>Move-In/Move-Out Checklist Tool</strong> - Complete step-by-step wizard for documenting property condition at tenant transitions with photo documentation and digital signatures</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2">🏢</span>
                        <span><strong>Property & Unit Inspection Tool</strong> - Seasonal property inspections (35 items) and annual unit inspections (26 items) with schedule tracking</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2">🧮</span>
                        <span><strong>Financial Calculators</strong> - Mortgage calculator, rent increase calculator, 1031 exchange estimator, and rehab ROI calculator</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2">📄</span>
                        <span><strong>Maine Legal Document Templates</strong> - 7-Day Notice to Quit, Late Rent Notice, Non-Renewal Notice, Rent Increase Notice, Security Deposit Itemization</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2">📚</span>
                        <span><strong>Quick Reference Guides</strong> - Renters Rights (Maine), Landlord Tax Deductions, Lease Terms Glossary</span>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-900 mb-2">✨ Enhancements</h3>
                    <ul className="space-y-2 text-sm text-gray-700">
                      <li className="flex items-start">
                        <span className="mr-2">✍️</span>
                        <span><strong>Digital Signature Capture</strong> - Canvas-based drawing with touch & mouse support for all inspection types</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2">📊</span>
                        <span><strong>Condition Comparison</strong> - Side-by-side move-in vs move-out comparison with suggested deductions calculator</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2">🔔</span>
                        <span><strong>Inspection Scheduling</strong> - Overdue and upcoming inspection alerts with automatic due date tracking</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2">🖨️</span>
                        <span><strong>Print-Ready Output</strong> - Professional inspection reports matching industry-standard templates</span>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-900 mb-2">🔧 Infrastructure</h3>
                    <ul className="space-y-2 text-sm text-gray-700">
                      <li>• Added updateUnit() function to AppContext for unit inspection storage</li>
                      <li>• Enhanced updateProperty() for property-level inspection storage</li>
                      <li>• Tools Hub reorganized with all tools enabled</li>
                      <li>• 42 new component files across Move-In/Out and Property/Unit inspection tools</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Version 1.1.5 */}
              <div className="mb-8 pt-6 border-t border-gray-200">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm font-bold">
                    v1.1.5
                  </div>
                  <span className="text-gray-500 text-sm">December 2025</span>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-bold text-gray-900 mb-2">🎉 Major Features</h3>
                    <ul className="space-y-2 text-sm text-gray-700">
                      <li className="flex items-start">
                        <span className="mr-2">🎨</span>
                        <span><strong>Theme System Overhaul</strong> - Completely redesigned Dark and High Contrast themes with WCAG AAA compliance</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2">🛠️</span>
                        <span><strong>Tools Hub</strong> - New dedicated section for calculators and resources, starting with Investment Proforma</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2">📋</span>
                        <span><strong>Comprehensive Sample Data</strong> - 6 years of realistic data (2020-2025) including sold properties, tenant history, and payment records</span>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-900 mb-2">✨ Enhancements</h3>
                    <ul className="space-y-2 text-sm text-gray-700">
                      <li className="flex items-start">
                        <span className="mr-2">📸</span>
                        <span><strong>Centralized Image Handling</strong> - Automatic compression and validation for all photo uploads</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2">🔢</span>
                        <span><strong>Number Input UX Fix</strong> - Scroll wheel no longer changes values in focused number fields</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2">💰</span>
                        <span><strong>Enhanced Proforma</strong> - DSCR loan analysis, suggested sale prices by cap rate, and asking price analyzer</span>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-900 mb-2">🔧 Bug Fixes</h3>
                    <ul className="space-y-2 text-sm text-gray-700">
                      <li>• Fixed dark mode visibility for icons and highlighted elements</li>
                      <li>• Fixed sold properties and tenant history data structure</li>
                      <li>• Fixed repairs year filter NaN issue</li>
                      <li>• Improved form input styling across all themes</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Version 1.1.0 */}
              <div className="mb-8 pt-6 border-t border-gray-200">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm font-bold">
                    v1.1.0
                  </div>
                  <span className="text-gray-500 text-sm">December 2025</span>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-bold text-gray-900 mb-2">🎉 Major Features</h3>
                    <ul className="space-y-2 text-sm text-gray-700">
                      <li className="flex items-start">
                        <span className="mr-2">📊</span>
                        <span><strong>Comprehensive Reporting System</strong> - 7 professional report types with PDF and CSV export (Proforma, Income Statement, Cash Flow, Rent Roll, Delinquency, Payment History, Expense Summary)</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2">🎯</span>
                        <span><strong>Interactive Proforma Calculator</strong> - Real-time investment analysis with visual health indicators, what-if scenarios, and property data integration</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2">💼</span>
                        <span><strong>Investment Metrics</strong> - Cap Rate, NOI, Cash-on-Cash Return, GRM, OER, break-even analysis, and multi-year projections</span>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-900 mb-2">✨ Enhancements</h3>
                    <ul className="space-y-2 text-sm text-gray-700">
                      <li className="flex items-start">
                        <span className="mr-2">♿</span>
                        <span><strong>Accessibility Settings</strong> - Font size controls (4 sizes), reduce motion, keyboard navigation hints</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2">💾</span>
                        <span><strong>Scenario Management</strong> - Save, load, and compare multiple investment scenarios</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2">🔄</span>
                        <span><strong>Data Persistence Redesign</strong> - Real-time auto-save with optional versioned backups</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2">📚</span>
                        <span><strong>Help & Support Section</strong> - Keyboard shortcuts reference, documentation links, and changelog</span>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-900 mb-2">🔧 Technical Improvements</h3>
                    <ul className="space-y-2 text-sm text-gray-700">
                      <li>• Fixed jsPDF v3.x compatibility for PDF generation</li>
                      <li>• Enhanced CSV export with proper formatting and escaping</li>
                      <li>• Improved font scaling with rem units for better accessibility</li>
                      <li>• Better flexbox layouts for consistent UI alignment</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Version 1.0.0 */}
              <div className="pt-6 border-t border-gray-200">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm font-bold">
                    v1.0.0
                  </div>
                  <span className="text-gray-500 text-sm">November 2025</span>
                </div>

                <div className="space-y-2 text-sm text-gray-700">
                  <p className="font-bold text-gray-900">Initial Beta Release</p>
                  <ul className="space-y-1 ml-4">
                    <li>• Modern modular architecture with React + Vite</li>
                    <li>• Progressive Web App support (installable on mobile)</li>
                    <li>• Core property management features</li>
                    <li>• Payment tracking and tenant management</li>
                    <li>• Dashboard with portfolio overview</li>
                    <li>• Data import/export functionality</li>
                    <li>• Sample data for quick start</li>
                    <li>• LocalStorage persistence</li>
                  </ul>
                </div>
              </div>

              {/* Future Plans */}
              <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="font-bold text-blue-900 mb-2">🚀 Coming Soon in v1.2.0</h3>
                <p className="text-sm text-blue-800 mb-2">We're actively working on:</p>
                <ul className="space-y-1 text-sm text-blue-700 ml-4">
                  <li>• Lease management and document storage</li>
                  <li>• Advanced payment features and late fee automation</li>
                  <li>• Maintenance work orders and vendor management</li>
                  <li>• Enhanced dashboard with charts and trends</li>
                  <li>• Mobile optimization improvements</li>
                </ul>
              </div>
            </div>

            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
              <button
                onClick={() => setShowChangelog(false)}
                className="w-full px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Info Row Component
function InfoRow({ label, value }) {
  return (
    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
      <span className="text-sm text-gray-700">{label}</span>
      <span className="text-sm font-semibold text-gray-900">{value}</span>
    </div>
  )
}
