import { useApp } from '../../contexts/AppContext'
import {
  DollarSign, Building, Users, Home,
  AlertTriangle, Clock
} from 'lucide-react'
import {
  calculateMonthlyRent,
  calculateExpectedMonthlyRent,
  calculateMonthlyPaymentTotal,
  calculateCollectionPercentage,
  formatCurrency,
  formatPercentage
} from '../../utils/calculations'
import { getGreeting, getCurrentMonth, getMonthName, getDaysRemainingInMonth, formatDisplayDate } from '../../utils/helpers'
import { getOverduePayments } from '../../utils/latePayments'
import EmptyState from '../Shared/EmptyState'

export default function DashboardView() {
  const { properties, tenants, payments, repairs, preferences } = useApp()

  // Show welcome empty state if no properties exist
  if (properties.length === 0) {
    return (
      <div className="space-y-6">
        {/* Greeting */}
        <div>
          <h2 className="text-3xl font-bold text-gray-900">
            {getGreeting(preferences.userName)}
          </h2>
          <p className="text-gray-600 mt-1">
            Welcome to Pocket Property Manager
          </p>
        </div>

        {/* Empty State */}
        <EmptyState
          icon={Building}
          title="Welcome! Let's get started"
          description="You haven't added any properties yet. Start by adding your first rental property to begin tracking rent, tenants, and maintenance."
          secondaryText="Click the 'Properties' tab in the navigation, then click 'Add Property' to get started."
        />
      </div>
    )
  }

  // Calculate portfolio stats
  const totalMonthlyRent = calculateExpectedMonthlyRent(properties)
  const totalProperties = properties.length
  const totalUnits = properties.reduce((sum, p) => sum + (p.units?.length || 0), 0)
  const totalTenants = Object.keys(tenants).length

  // Calculate this month's collection
  const currentMonth = getCurrentMonth()
  const monthlyCollected = calculateMonthlyPaymentTotal(payments, currentMonth)
  const collectionPercentage = calculateCollectionPercentage(monthlyCollected, totalMonthlyRent)
  const daysRemaining = getDaysRemainingInMonth()

  // Find vacant units
  const vacantUnits = []
  properties.forEach(property => {
    property.units?.forEach(unit => {
      if (!tenants[unit.id]) {
        vacantUnits.push({ property, unit })
      }
    })
  })

  // Find units without leases
  const unitsWithoutLease = []
  Object.entries(tenants).forEach(([unitId, tenant]) => {
    if (!tenant.hasLease) {
      const property = properties.find(p => p.units?.some(u => u.id === unitId))
      const unit = property?.units?.find(u => u.id === unitId)
      if (property && unit) {
        unitsWithoutLease.push({ property, unit, tenant })
      }
    }
  })

  // Find expiring leases (within 60 days)
  const expiringLeases = []
  const today = new Date()
  const sixtyDaysFromNow = new Date(today.getTime() + 60 * 24 * 60 * 60 * 1000)

  Object.entries(tenants).forEach(([unitId, tenant]) => {
    if (tenant.leaseType === 'fixed' && tenant.leaseEnd) {
      const leaseEndDate = new Date(tenant.leaseEnd)
      if (leaseEndDate >= today && leaseEndDate <= sixtyDaysFromNow) {
        const property = properties.find(p => p.units?.some(u => u.id === unitId))
        const unit = property?.units?.find(u => u.id === unitId)
        if (property && unit) {
          expiringLeases.push({ property, unit, tenant, leaseEndDate })
        }
      }
    }
  })

  // Get pending repairs
  const pendingRepairs = repairs.filter(r => r.status === 'Pending' || r.status === 'In Progress')

  // Get overdue payments
  const overduePayments = getOverduePayments(tenants, payments, preferences.lateFeePolicy)
  const totalOverdueFees = overduePayments.reduce((sum, p) => sum + (p.lateFeeAmount || 0), 0)

  // Get recent activity (last 5 payments and repairs combined)
  const recentPayments = [...payments]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3)
    .map(p => ({ ...p, type: 'payment' }))

  const recentRepairs = [...repairs]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 2)
    .map(r => ({ ...r, type: 'repair' }))

  const recentActivity = [...recentPayments, ...recentRepairs]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5)

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">
          {getGreeting(preferences.userName)}
        </h2>
        <p className="text-gray-600 mt-1">
          Here's what's happening with your properties today
        </p>
      </div>

      {/* Portfolio Snapshot */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          icon={DollarSign}
          label="Monthly Rent"
          value={formatCurrency(totalMonthlyRent, false)}
          color="green"
        />
        <StatsCard
          icon={Building}
          label="Properties"
          value={totalProperties}
          color="blue"
        />
        <StatsCard
          icon={Home}
          label="Units"
          value={totalUnits}
          color="purple"
        />
        <StatsCard
          icon={Users}
          label="Tenants"
          value={totalTenants}
          color="orange"
        />
      </div>

      {/* Collection Progress */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {getMonthName(currentMonth)} Collection
            </h3>
            <p className="text-sm text-gray-600">
              {daysRemaining} days remaining this month
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900">
              {formatPercentage(collectionPercentage, 0)}
            </div>
            <div className="text-sm text-gray-600">
              {formatCurrency(monthlyCollected)} of {formatCurrency(totalMonthlyRent)}
            </div>
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-green-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(collectionPercentage, 100)}%` }}
          />
        </div>
      </div>

      {/* Action Items */}
      {(vacantUnits.length > 0 || unitsWithoutLease.length > 0 || expiringLeases.length > 0 || pendingRepairs.length > 0 || overduePayments.length > 0) && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2 text-yellow-600" />
            Action Items
          </h3>
          <div className="space-y-3">
            {overduePayments.length > 0 && (
              <ActionItem
                label="Overdue Payments"
                count={overduePayments.length}
                color="red"
                description={`${overduePayments.length} payment${overduePayments.length > 1 ? 's are' : ' is'} overdue${totalOverdueFees > 0 ? ` (+${formatCurrency(totalOverdueFees)} in late fees)` : ''}`}
              />
            )}
            {vacantUnits.length > 0 && (
              <ActionItem
                label="Vacant Units"
                count={vacantUnits.length}
                color="red"
                description={`${vacantUnits.length} unit${vacantUnits.length > 1 ? 's need' : ' needs'} tenant${vacantUnits.length > 1 ? 's' : ''}`}
              />
            )}
            {unitsWithoutLease.length > 0 && (
              <ActionItem
                label="Missing Leases"
                count={unitsWithoutLease.length}
                color="yellow"
                description={`${unitsWithoutLease.length} tenant${unitsWithoutLease.length > 1 ? 's are' : ' is'} without a lease`}
              />
            )}
            {expiringLeases.length > 0 && (
              <ActionItem
                label="Expiring Leases"
                count={expiringLeases.length}
                color="orange"
                description={`${expiringLeases.length} lease${expiringLeases.length > 1 ? 's expire' : ' expires'} within 60 days`}
              />
            )}
            {pendingRepairs.length > 0 && (
              <ActionItem
                label="Open Repairs"
                count={pendingRepairs.length}
                color="blue"
                description={`${pendingRepairs.length} repair${pendingRepairs.length > 1 ? 's need' : ' needs'} attention`}
              />
            )}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Clock className="w-5 h-5 mr-2 text-gray-600" />
          Recent Activity
        </h3>
        {recentActivity.length === 0 ? (
          <p className="text-gray-500 text-sm">No recent activity</p>
        ) : (
          <div className="space-y-3">
            {recentActivity.map((item, index) => (
              <ActivityItem key={index} item={item} properties={properties} />
            ))}
          </div>
        )}
      </div>

      {/* Properties Overview */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Building className="w-5 h-5 mr-2 text-gray-600" />
          Your Properties
        </h3>
        <div className="space-y-4">
          {properties.map(property => {
            const propertyRent = calculateMonthlyRent(property)
            const propertyPayments = payments.filter(p =>
              property.units?.some(u => u.id === p.unitId) && p.paymentMonth === currentMonth
            )
            const propertyCollected = propertyPayments.reduce((sum, p) => sum + p.amount, 0)
            const propertyPercentage = calculateCollectionPercentage(propertyCollected, propertyRent)

            return (
              <div key={property.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-semibold text-gray-900">{property.address}</h4>
                    <p className="text-sm text-gray-600">{property.city}, {property.state}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-gray-900">{formatCurrency(propertyRent, false)}/mo</div>
                    <div className="text-xs text-gray-600">{property.units?.length || 0} units</div>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-600">Collection</span>
                    <span className="font-medium">{formatPercentage(propertyPercentage, 0)}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full transition-all"
                      style={{ width: `${Math.min(propertyPercentage, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// Stats Card Component
function StatsCard({ icon: Icon, label, value, color }) {
  const colorClasses = {
    green: 'bg-green-50 text-green-600',
    blue: 'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}

// Action Item Component
function ActionItem({ label, count, color, description }) {
  const colorClasses = {
    red: 'bg-red-100 text-red-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    orange: 'bg-orange-100 text-orange-800',
    blue: 'bg-blue-100 text-blue-800'
  }

  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <div className="flex items-center space-x-3">
        <span className={`px-2.5 py-1 rounded-full text-sm font-semibold ${colorClasses[color]}`}>
          {count}
        </span>
        <div>
          <div className="font-medium text-gray-900">{label}</div>
          <div className="text-sm text-gray-600">{description}</div>
        </div>
      </div>
    </div>
  )
}

// Activity Item Component
function ActivityItem({ item, properties }) {
  const property = properties.find(p => p.units?.some(u => u.id === item.unitId))
  const unit = property?.units?.find(u => u.id === item.unitId)

  if (item.type === 'payment') {
    return (
      <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
        <div className="p-2 bg-green-100 rounded-lg">
          <DollarSign className="w-4 h-4 text-green-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900">
            Payment received - {formatCurrency(item.amount)}
          </p>
          <p className="text-xs text-gray-600">
            {property?.address} - {unit?.unit} • {formatDisplayDate(item.date)}
          </p>
        </div>
      </div>
    )
  }

  if (item.type === 'repair') {
    const statusColors = {
      'Pending': 'bg-yellow-50 border-yellow-100',
      'In Progress': 'bg-blue-50 border-blue-100',
      'Completed': 'bg-green-50 border-green-100'
    }

    return (
      <div className={`flex items-start space-x-3 p-3 rounded-lg ${statusColors[item.status]}`}>
        <div className="p-2 bg-gray-100 rounded-lg">
          <AlertTriangle className="w-4 h-4 text-gray-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900">
            {item.description}
          </p>
          <p className="text-xs text-gray-600">
            {property?.address} - {unit?.unit} • {item.status} • {formatDisplayDate(item.date)}
          </p>
        </div>
      </div>
    )
  }

  return null
}
