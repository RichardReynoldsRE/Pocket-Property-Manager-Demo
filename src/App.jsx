import { useApp } from './contexts/AppContext'
import { Home, Building, Users, DollarSign, Wrench, Settings, FileText, Tag, History, Briefcase } from 'lucide-react'
import { APP_VERSION_DISPLAY, WHATS_NEW } from './config/version'
import DashboardView from './components/Dashboard/DashboardView'
import PropertiesView from './components/Properties/PropertiesView'
import PaymentsView from './components/Payments/PaymentsView'
import TenantsView from './components/Tenants/TenantsView'
import TenantHistoryView from './components/Tenants/TenantHistoryView'
import RepairsView from './components/Repairs/RepairsView'
import ReportsView from './components/Reports/ReportsView'
import ToolsHub from './components/Tools/ToolsHub'
import SettingsView from './components/Settings/SettingsView'
import SoldPropertiesView from './components/Sold/SoldPropertiesView'
import QuickStartWizard from './components/Onboarding/QuickStartWizard'

function App() {
  const {
    properties,
    tenants,
    payments,
    currentView,
    setCurrentView,
    preferences,
    showOnboarding,
    setShowOnboarding,
    setProperties,
    setTenants,
    setPayments,
    setRepairs,
    setSoldProperties,
    setTenantHistory,
    setTheme,
    updatePreferences,
    importData
  } = useApp()

  // Show wizard if onboarding is active
  if (showOnboarding) {
    return (
      <QuickStartWizard
        onComplete={() => setShowOnboarding(false)}
        setTheme={setTheme}
        setProperties={setProperties}
        setTenants={setTenants}
        setPayments={setPayments}
        setRepairs={setRepairs}
        setSoldProperties={setSoldProperties}
        setTenantHistory={setTenantHistory}
        updatePreferences={updatePreferences}
        preferences={preferences}
      />
    )
  }

  // Get font size from preferences (default to medium)
  const fontSize = preferences?.fontSize || 'medium'

  // Map font size to rem scale values for better cascading
  const fontSizeMap = {
    'small': '0.875rem',    // 14px
    'medium': '1rem',       // 16px (default)
    'large': '1.125rem',    // 18px
    'x-large': '1.25rem'    // 20px
  }

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontSize: fontSizeMap[fontSize] }}>
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Building className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Pocket Property Manager</h1>
            </div>
            <div className="text-sm text-gray-600">
              {APP_VERSION_DISPLAY}
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-1 overflow-x-auto">
            <NavButton
              icon={Home}
              label="Dashboard"
              active={currentView === 'dashboard'}
              onClick={() => setCurrentView('dashboard')}
            />
            <NavButton
              icon={Building}
              label="Properties"
              active={currentView === 'properties'}
              onClick={() => setCurrentView('properties')}
            />
            <NavButton
              icon={Tag}
              label="Sold"
              active={currentView === 'sold'}
              onClick={() => setCurrentView('sold')}
            />
            <NavButton
              icon={Users}
              label="Tenants"
              active={currentView === 'tenants'}
              onClick={() => setCurrentView('tenants')}
            />
            <NavButton
              icon={History}
              label="History"
              active={currentView === 'tenant-history'}
              onClick={() => setCurrentView('tenant-history')}
            />
            <NavButton
              icon={DollarSign}
              label="Payments"
              active={currentView === 'payments'}
              onClick={() => setCurrentView('payments')}
            />
            <NavButton
              icon={Wrench}
              label="Repairs"
              active={currentView === 'repairs'}
              onClick={() => setCurrentView('repairs')}
            />
            <NavButton
              icon={FileText}
              label="Reports"
              active={currentView === 'reports'}
              onClick={() => setCurrentView('reports')}
            />
            <NavButton
              icon={Briefcase}
              label="Tools"
              active={currentView === 'tools'}
              onClick={() => setCurrentView('tools')}
            />
            <NavButton
              icon={Settings}
              label="Settings"
              active={currentView === 'settings'}
              onClick={() => setCurrentView('settings')}
            />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {currentView === 'dashboard' && properties.length > 0 ? (
          <DashboardView />
        ) : currentView === 'dashboard' && properties.length === 0 ? (
          <WelcomeScreen
            properties={properties}
            tenants={tenants}
            payments={payments}
          />
        ) : currentView === 'properties' ? (
          <PropertiesView />
        ) : currentView === 'sold' ? (
          <SoldPropertiesView />
        ) : currentView === 'payments' ? (
          <PaymentsView />
        ) : currentView === 'tenants' ? (
          <TenantsView />
        ) : currentView === 'tenant-history' ? (
          <TenantHistoryView />
        ) : currentView === 'repairs' ? (
          <RepairsView />
        ) : currentView === 'reports' ? (
          <ReportsView />
        ) : currentView === 'tools' ? (
          <ToolsHub />
        ) : currentView === 'settings' ? (
          <SettingsView />
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              {currentView.charAt(0).toUpperCase() + currentView.slice(1)}
            </h2>
            <p className="text-gray-600">
              This view is coming soon! We're building it out now.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}

// Navigation Button Component
function NavButton({ icon: Icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center space-x-2 px-4 py-3 border-b-2 font-medium text-sm transition-colors
        ${active
          ? 'border-blue-600 text-blue-600'
          : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
        }
      `}
    >
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </button>
  )
}

// Welcome Screen Component
function WelcomeScreen({ properties, tenants, payments }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">
        Welcome to Pocket Property Manager Beta!
      </h2>

      <div className="space-y-4 text-gray-600">
        <p>Your property management system is up and running.</p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-6">
          <StatCard label="Properties" value={properties.length} />
          <StatCard label="Units" value={properties.reduce((sum, p) => sum + (p.units?.length || 0), 0)} />
          <StatCard label="Tenants" value={Object.keys(tenants).length} />
          <StatCard label="Payments" value={payments.length} />
        </div>

        <div className="bg-gradient-to-r from-blue-50 to-violet-50 border-2 border-blue-300 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-3 flex items-center">
            <span className="text-lg">🎉</span>
            <span className="ml-2">{WHATS_NEW.title}</span>
          </h3>
          <div className="space-y-2 text-sm text-blue-800">
            {WHATS_NEW.sections.map((section, idx) => (
              <div key={idx} className={idx > 0 ? 'mt-3' : ''}>
                <div className="font-medium text-blue-900">{section.title}</div>
                <ul className="space-y-1 ml-4">
                  {section.items.map((item, itemIdx) => (
                    <li key={itemIdx}>• {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {properties.length === 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
            <h3 className="font-semibold text-blue-900 mb-2">Ready to get started?</h3>
            <p className="text-sm text-blue-800">
              Head to the <strong>Properties</strong> tab to add your first property, or go to <strong>Settings → Data Management</strong> to load sample data and explore the app's features.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

// Stat Card Component
function StatCard({ label, value }) {
  return (
    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-sm text-gray-600">{label}</div>
    </div>
  )
}

export default App
