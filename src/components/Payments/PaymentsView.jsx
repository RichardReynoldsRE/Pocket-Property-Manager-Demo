import { useState } from 'react'
import { useApp } from '../../contexts/AppContext'
import {
  DollarSign, ChevronLeft, ChevronRight, Plus, Calendar,
  CheckCircle, AlertCircle, XCircle, Search, Clock, Users,
  Eye, Edit, Trash2, X
} from 'lucide-react'
import {
  calculateExpectedMonthlyRent,
  calculateMonthlyPaymentTotal,
  calculateCollectionPercentage,
  formatCurrency,
  formatPercentage,
  getEffectiveRent
} from '../../utils/calculations'
import { getCurrentMonth, getMonthName, formatDisplayDate } from '../../utils/helpers'
import { calculateLateDays, calculateLateFee, addLateFeeWaiver, removeLateFeeWaiver } from '../../utils/latePayments'
import PaymentForm from './PaymentForm'
import BulkRentForm from './BulkRentForm'
import EmptyState from '../Shared/EmptyState'

export default function PaymentsView() {
  const { properties, tenants, tenantHistory, payments, preferences, updateTenant, deletePayment, getTenantForMonth } = useApp()
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth())
  const [searchTerm, setSearchTerm] = useState('')
  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const [showBulkRentForm, setShowBulkRentForm] = useState(false)
  const [selectedUnitId, setSelectedUnitId] = useState(null)
  const [selectedTenantId, setSelectedTenantId] = useState(null) // For historical tenants: "unitId-hist-archivedAt"
  const [editingPayment, setEditingPayment] = useState(null)
  const [viewingPayments, setViewingPayments] = useState(null) // { unitId, payments, tenant, unit, property }

  // Calculate month stats
  const expectedRent = calculateExpectedMonthlyRent(properties)
  const collected = calculateMonthlyPaymentTotal(payments, selectedMonth)
  const collectionPercentage = calculateCollectionPercentage(collected, expectedRent)
  const remaining = expectedRent - collected

  // Get all units with their payment status
  const unitsWithPayments = []
  properties.forEach(property => {
    property.units?.forEach(unit => {
      // Get tenant for this specific month (could be current or historical)
      const { tenant, isCurrent, isHistorical } = getTenantForMonth(unit.id, selectedMonth)
      const unitPayments = payments.filter(
        p => p.unitId === unit.id && p.paymentMonth === selectedMonth
      )
      const totalPaid = unitPayments.reduce((sum, p) => sum + p.amount, 0)

      // Use effective rent (tenant-specific or unit base rent)
      const rentAmount = getEffectiveRent(unit, tenant)

      let status = 'unpaid'
      if (totalPaid >= rentAmount) status = 'paid'
      else if (totalPaid > 0) status = 'partial'

      // Calculate late payment info if tenant exists
      let lateInfo = null
      let notYetLeased = false

      // If no tenant for this month (vacant at that time), mark as not applicable
      if (!tenant) {
        notYetLeased = true
        status = 'not-applicable'
      } else {
        // Check if lease started
        const lateDaysCheck = calculateLateDays(tenant, null, selectedMonth)
        if (lateDaysCheck.notYetLeased) {
          // Tenant's lease hasn't started for this month
          notYetLeased = true
          status = 'not-applicable'
        } else {
          // Determine the date to use for late calculation
          // If payments exist, use the earliest payment date
          // If no payments, use today's date
          let checkDate = null
          if (unitPayments.length > 0) {
            // Find the earliest payment date
            const sortedPayments = [...unitPayments].sort((a, b) => new Date(a.date) - new Date(b.date))
            checkDate = sortedPayments[0].date
          }

          const lateDays = calculateLateDays(tenant, checkDate, selectedMonth)

          if (lateDays.isLate) {
            const lateFee = calculateLateFee(
              preferences.lateFeePolicy,
              lateDays.daysLate,
              rentAmount,
              tenant,
              selectedMonth
            )
            lateInfo = {
              ...lateDays,
              ...lateFee,
              paidLate: status === 'paid' // Track if it was paid but late
            }
          }
        }
      }

      unitsWithPayments.push({
        property,
        unit,
        tenant,
        isHistorical, // true if this is a past tenant (not current)
        payments: unitPayments,
        totalPaid,
        rentAmount,
        status,
        lateInfo,
        notYetLeased
      })
    })
  })

  // Filter units by search
  const filteredUnits = unitsWithPayments.filter(item => {
    const searchLower = searchTerm.toLowerCase()
    return (
      item.property.address.toLowerCase().includes(searchLower) ||
      item.unit.unit.toLowerCase().includes(searchLower) ||
      item.tenant?.name.toLowerCase().includes(searchLower)
    )
  })

  // Count by status
  const paidCount = filteredUnits.filter(u => u.status === 'paid').length
  const partialCount = filteredUnits.filter(u => u.status === 'partial').length
  const unpaidCount = filteredUnits.filter(u => u.status === 'unpaid').length

  // Month navigation
  const navigateMonth = (direction) => {
    const [year, month] = selectedMonth.split('-').map(Number)
    const date = new Date(year, month - 1, 1)
    date.setMonth(date.getMonth() + direction)
    const newMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    setSelectedMonth(newMonth)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Rent Roll</h2>
          <p className="text-gray-600 mt-1">Track monthly rent collection</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowBulkRentForm(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Users className="w-4 h-4" />
            <span>Bulk Collection</span>
          </button>
          <button
            onClick={() => setShowPaymentForm(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Log Payment</span>
          </button>
        </div>
      </div>

      {/* Month Navigator */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigateMonth(-1)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Previous month"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>

          <div className="flex items-center space-x-3">
            <Calendar className="w-5 h-5 text-gray-600" />
            <div className="flex items-center space-x-2">
              <select
                value={selectedMonth.split('-')[1]}
                onChange={(e) => {
                  const [year] = selectedMonth.split('-')
                  setSelectedMonth(`${year}-${e.target.value}`)
                }}
                className="text-xl font-semibold text-gray-900 bg-transparent border-none focus:ring-0 cursor-pointer hover:text-blue-600 transition-colors pr-1"
              >
                <option value="01">January</option>
                <option value="02">February</option>
                <option value="03">March</option>
                <option value="04">April</option>
                <option value="05">May</option>
                <option value="06">June</option>
                <option value="07">July</option>
                <option value="08">August</option>
                <option value="09">September</option>
                <option value="10">October</option>
                <option value="11">November</option>
                <option value="12">December</option>
              </select>
              <select
                value={selectedMonth.split('-')[0]}
                onChange={(e) => {
                  const [, month] = selectedMonth.split('-')
                  setSelectedMonth(`${e.target.value}-${month}`)
                }}
                className="text-xl font-semibold text-gray-900 bg-transparent border-none focus:ring-0 cursor-pointer hover:text-blue-600 transition-colors"
              >
                {(() => {
                  const currentYear = new Date().getFullYear()
                  const years = []
                  for (let y = currentYear - 5; y <= currentYear + 2; y++) {
                    years.push(y)
                  }
                  return years.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))
                })()}
              </select>
            </div>
            <button
              onClick={() => setSelectedMonth(getCurrentMonth())}
              className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
              title="Go to current month"
            >
              Today
            </button>
          </div>

          <button
            onClick={() => navigateMonth(1)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Next month"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Collection Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SummaryCard
          label="Expected"
          value={formatCurrency(expectedRent, false)}
          subtext={`${unitsWithPayments.length} units`}
          color="blue"
        />
        <SummaryCard
          label="Collected"
          value={formatCurrency(collected, false)}
          subtext={formatPercentage(collectionPercentage, 0)}
          color="green"
        />
        <SummaryCard
          label="Remaining"
          value={formatCurrency(remaining, false)}
          subtext={`${unpaidCount + partialCount} units`}
          color="orange"
        />
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="text-sm text-gray-600 mb-3">Status Breakdown</div>
          <div className="space-y-2">
            <StatusCount icon={CheckCircle} label="Paid Full" count={paidCount} color="green" />
            <StatusCount icon={AlertCircle} label="Partial" count={partialCount} color="yellow" />
            <StatusCount icon={XCircle} label="Not Paid" count={unpaidCount} color="red" />
          </div>
        </div>
      </div>

      {/* Collection Progress */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-700">Collection Progress</span>
          <span className="text-sm font-semibold text-gray-900">
            {formatPercentage(collectionPercentage, 1)}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-green-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(collectionPercentage, 100)}%` }}
          />
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search by property, unit, or tenant name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Units List */}
      {filteredUnits.length === 0 && !searchTerm ? (
        <EmptyState
          icon={DollarSign}
          title="No payments to track"
          description="You haven't added any properties or tenants yet. Start by adding a property with units, then add tenants to those units. Once you have tenants, you can log their rent payments here."
          secondaryText="Tip: Use the 'Log Payment' button above to record rent payments for your tenants."
        />
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Property / Unit
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tenant
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rent
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Paid
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUnits.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                      No units match your search
                    </td>
                  </tr>
                ) : (
                  filteredUnits.map((item, index) => (
                    <UnitRow
                      key={index}
                      item={item}
                      selectedMonth={selectedMonth}
                      updateTenant={updateTenant}
                      onLogPayment={(item) => {
                        setSelectedUnitId(item.unit.id)
                        // For historical tenants, create the historicalId to pre-select them
                        if (item.isHistorical && item.tenant?.archivedAt) {
                          setSelectedTenantId(`${item.unit.id}-hist-${item.tenant.archivedAt}`)
                        } else {
                          setSelectedTenantId(item.unit.id)
                        }
                        setShowPaymentForm(true)
                      }}
                      onViewPayments={(item) => {
                        setViewingPayments({
                          unitId: item.unit.id,
                          payments: item.payments,
                          tenant: item.tenant,
                          unit: item.unit,
                          property: item.property,
                          rentAmount: item.rentAmount
                        })
                      }}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Payment Form Modal */}
      <PaymentForm
        isOpen={showPaymentForm}
        onClose={() => {
          setShowPaymentForm(false)
          setSelectedUnitId(null)
          setSelectedTenantId(null)
          setEditingPayment(null)
        }}
        defaultUnitId={selectedUnitId}
        defaultTenantId={selectedTenantId}
        defaultMonth={selectedMonth}
        payment={editingPayment}
      />

      {/* Bulk Rent Form Modal */}
      <BulkRentForm
        isOpen={showBulkRentForm}
        onClose={() => setShowBulkRentForm(false)}
      />

      {/* View Payments Modal */}
      {viewingPayments && (
        <ViewPaymentsModal
          data={viewingPayments}
          onClose={() => setViewingPayments(null)}
          onEdit={(payment) => {
            setEditingPayment(payment)
            setSelectedUnitId(viewingPayments.unitId)
            setViewingPayments(null)
            setShowPaymentForm(true)
          }}
          onDelete={(paymentId) => {
            if (window.confirm('Are you sure you want to delete this payment?')) {
              deletePayment(paymentId)
              // Update the viewing payments list
              setViewingPayments(prev => ({
                ...prev,
                payments: prev.payments.filter(p => p.id !== paymentId)
              }))
            }
          }}
          onAddPayment={() => {
            setSelectedUnitId(viewingPayments.unitId)
            setViewingPayments(null)
            setShowPaymentForm(true)
          }}
        />
      )}
    </div>
  )
}

// Summary Card Component
function SummaryCard({ label, value, subtext, color }) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm text-gray-600">{label}</div>
        <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
          <DollarSign className="w-4 h-4" />
        </div>
      </div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-xs text-gray-600 mt-1">{subtext}</div>
    </div>
  )
}

// Status Count Component
function StatusCount({ icon: Icon, label, count, color }) {
  const colorClasses = {
    green: 'text-green-600',
    yellow: 'text-yellow-600',
    red: 'text-red-600'
  }

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-2">
        <Icon className={`w-4 h-4 ${colorClasses[color]}`} />
        <span className="text-sm text-gray-700">{label}</span>
      </div>
      <span className="text-sm font-semibold text-gray-900">{count}</span>
    </div>
  )
}

// Unit Row Component
function UnitRow({ item, selectedMonth, updateTenant, onLogPayment, onViewPayments }) {
  const { property, unit, tenant, isHistorical, totalPaid, rentAmount, status, lateInfo, payments, notYetLeased } = item

  // Determine appropriate N/A label
  const getNALabel = () => {
    if (!tenant) return 'N/A - Vacant'
    return 'N/A - Lease Not Started'
  }

  const statusConfig = {
    paid: {
      badge: 'bg-green-100 text-green-800',
      label: 'Paid Full',
      icon: CheckCircle
    },
    partial: {
      badge: 'bg-yellow-100 text-yellow-800',
      label: 'Partial',
      icon: AlertCircle
    },
    unpaid: {
      badge: 'bg-red-100 text-red-800',
      label: 'Not Paid',
      icon: XCircle
    },
    'not-applicable': {
      badge: 'bg-gray-100 text-gray-600',
      label: getNALabel(),
      icon: Clock
    }
  }

  const config = statusConfig[status]
  const StatusIcon = config.icon

  const handleWaiveLateFee = () => {
    if (!tenant || !lateInfo) return

    const reason = prompt('Enter reason for waiving late fee:')
    if (!reason) return

    const updatedTenant = addLateFeeWaiver(tenant, selectedMonth, reason.trim())
    updateTenant(unit.id, updatedTenant)
  }

  const handleRemoveWaiver = () => {
    if (!tenant || !lateInfo || !lateInfo.isWaived) return

    if (confirm('Remove late fee waiver and apply late fee?')) {
      const updatedTenant = removeLateFeeWaiver(tenant, selectedMonth)
      updateTenant(unit.id, updatedTenant)
    }
  }

  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm font-medium text-gray-900">{property.address}</div>
        <div className="text-sm text-gray-500">{unit.unit}</div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        {tenant ? (
          <div>
            <div className="text-sm text-gray-900">{tenant.name}</div>
            {isHistorical && (
              <div className="text-xs text-purple-600 italic">Past Tenant</div>
            )}
          </div>
        ) : (
          <div className="text-sm text-gray-500">Vacant</div>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm font-semibold text-gray-900">
          {formatCurrency(rentAmount, false)}
        </div>
        {/* Show late fee in Rent column when unpaid/partial */}
        {status !== 'paid' && lateInfo && !lateInfo.isWaived && lateInfo.lateFeeAmount > 0 && (
          <div className="text-xs text-red-600 font-medium">
            +{formatCurrency(lateInfo.lateFeeAmount)} late fee
          </div>
        )}
        {status !== 'paid' && lateInfo && lateInfo.isWaived && (
          <div className="text-xs text-green-600 font-medium">
            Late fee waived
          </div>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm font-semibold text-gray-900">
          {formatCurrency(totalPaid, false)}
        </div>
        {totalPaid > 0 && totalPaid < rentAmount && (
          <div className="text-xs text-gray-500">
            {formatCurrency(rentAmount - totalPaid)} remaining
          </div>
        )}
        {/* Show late fee in Paid column only when they actually paid the late fee (paid more than rent) */}
        {status === 'paid' && lateInfo && lateInfo.paidLate && !lateInfo.isWaived && lateInfo.lateFeeAmount > 0 && totalPaid > rentAmount && (
          <div className="text-xs text-red-600 font-medium">
            +{formatCurrency(Math.min(totalPaid - rentAmount, lateInfo.lateFeeAmount))} late fee paid
          </div>
        )}
        {/* Show outstanding late fee if paid rent but not the late fee */}
        {status === 'paid' && lateInfo && lateInfo.paidLate && !lateInfo.isWaived && lateInfo.lateFeeAmount > 0 && totalPaid <= rentAmount && (
          <div className="text-xs text-orange-600 font-medium">
            +{formatCurrency(lateInfo.lateFeeAmount)} late fee outstanding
          </div>
        )}
        {status === 'paid' && lateInfo && lateInfo.isWaived && (
          <div className="text-xs text-green-600 font-medium">
            Late fee waived
          </div>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex flex-col space-y-1">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.badge}`}>
            <StatusIcon className="w-3 h-3 mr-1" />
            {config.label}
          </span>
          {lateInfo && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
              <Clock className="w-3 h-3 mr-1" />
              {lateInfo.daysLate} day{lateInfo.daysLate !== 1 ? 's' : ''} late
            </span>
          )}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex flex-col space-y-2">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onLogPayment(item)}
              className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              <Plus className="w-3 h-3" />
              <span>Log Payment</span>
            </button>
            {payments.length > 0 && (
              <button
                onClick={() => onViewPayments(item)}
                className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-700 font-medium"
              >
                <Eye className="w-3 h-3" />
                <span>View ({payments.length})</span>
              </button>
            )}
          </div>
          {lateInfo && lateInfo.isWaived && (
            <button
              onClick={handleRemoveWaiver}
              className="text-xs text-red-600 hover:text-red-700 text-left"
            >
              Remove Waiver
            </button>
          )}
          {lateInfo && !lateInfo.isWaived && lateInfo.lateFeeAmount > 0 && (
            <button
              onClick={handleWaiveLateFee}
              className="text-xs text-green-600 hover:text-green-700 text-left"
            >
              Waive Late Fee
            </button>
          )}
        </div>
      </td>
    </tr>
  )
}

// View Payments Modal Component
function ViewPaymentsModal({ data, onClose, onEdit, onDelete, onAddPayment }) {
  const { payments, tenant, unit, property, rentAmount } = data
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0)

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              Payments for {unit.unit}
            </h3>
            <p className="text-sm text-gray-600">
              {property.address} - {tenant?.name || 'Vacant'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Summary */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm text-gray-600">Rent Due:</span>
              <span className="ml-2 font-semibold">{formatCurrency(rentAmount, false)}</span>
            </div>
            <div>
              <span className="text-sm text-gray-600">Total Paid:</span>
              <span className={`ml-2 font-semibold ${totalPaid >= rentAmount ? 'text-green-600' : 'text-orange-600'}`}>
                {formatCurrency(totalPaid, false)}
              </span>
            </div>
            <div>
              <span className="text-sm text-gray-600">Remaining:</span>
              <span className={`ml-2 font-semibold ${rentAmount - totalPaid <= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(Math.max(0, rentAmount - totalPaid), false)}
              </span>
            </div>
          </div>
        </div>

        {/* Payments List */}
        <div className="px-6 py-4 overflow-y-auto max-h-[40vh]">
          {payments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No payments recorded for this period
            </div>
          ) : (
            <div className="space-y-3">
              {payments.map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <div className="font-semibold text-gray-900">
                        {formatCurrency(payment.amount, false)}
                      </div>
                      <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded-full">
                        {payment.type || 'rent'}
                      </span>
                      {payment.method && (
                        <span className="px-2 py-0.5 text-xs bg-gray-200 text-gray-700 rounded-full">
                          {payment.method}
                        </span>
                      )}
                      {payment.paidBy && (
                        <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded-full">
                          Paid by: {payment.paidBy}
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {formatDisplayDate(payment.date)}
                      {payment.notes && (
                        <span className="ml-2 text-gray-500">- {payment.notes}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onEdit(payment)}
                      className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit Payment"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(payment.id)}
                      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Payment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-between">
          <button
            onClick={onAddPayment}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Payment</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
