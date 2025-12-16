import { useState, useEffect } from 'react'
import { useApp } from '../../contexts/AppContext'
import {
  Users, Search, Phone, Mail, Home, FileText, AlertTriangle,
  Calendar, Plus, CheckCircle, XCircle, LayoutGrid, List
} from 'lucide-react'
import { formatDisplayDate } from '../../utils/helpers'
import TenantDetailView from './TenantDetailView'
import TenantForm from './TenantForm'
import EmptyState from '../Shared/EmptyState'
import Pagination from '../Shared/Pagination'

const ITEMS_PER_PAGE = 10

export default function TenantsView() {
  const { properties, tenants } = useApp()
  const [searchTerm, setSearchTerm] = useState('')
  const [showDetailView, setShowDetailView] = useState(false)
  const [showTenantForm, setShowTenantForm] = useState(false)
  const [selectedUnitId, setSelectedUnitId] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [viewMode, setViewMode] = useState(() => {
    return localStorage.getItem('tenantsViewMode') || 'grid'
  })

  // Save view mode preference
  useEffect(() => {
    localStorage.setItem('tenantsViewMode', viewMode)
  }, [viewMode])

  // Build tenant list with property/unit info
  const tenantsList = []
  Object.entries(tenants).forEach(([unitId, tenant]) => {
    const property = properties.find(p => p.units?.some(u => u.id === unitId))
    const unit = property?.units?.find(u => u.id === unitId)

    if (property && unit) {
      // Check if lease is expiring soon (within 60 days)
      let leaseExpiringSoon = false
      if (tenant.leaseType === 'fixed' && tenant.leaseEnd) {
        const endDate = new Date(tenant.leaseEnd)
        const today = new Date()
        const daysUntilExpiry = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24))
        leaseExpiringSoon = daysUntilExpiry > 0 && daysUntilExpiry <= 60
      }

      tenantsList.push({
        unitId,
        tenant,
        property,
        unit,
        leaseExpiringSoon
      })
    }
  })

  // Filter tenants by search
  const filteredTenants = tenantsList.filter(item => {
    const searchLower = searchTerm.toLowerCase()
    return (
      item.tenant.name.toLowerCase().includes(searchLower) ||
      item.tenant.email?.toLowerCase().includes(searchLower) ||
      item.tenant.phone?.toLowerCase().includes(searchLower) ||
      item.property.address.toLowerCase().includes(searchLower) ||
      item.unit.unit.toLowerCase().includes(searchLower)
    )
  })

  // Pagination
  const totalPages = Math.ceil(filteredTenants.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const paginatedTenants = filteredTenants.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm])

  // Calculate stats
  const totalTenants = tenantsList.length
  const withLeases = tenantsList.filter(t => t.tenant.hasLease).length
  const withoutLeases = totalTenants - withLeases
  const expiringLeases = tenantsList.filter(t => t.leaseExpiringSoon).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Tenants</h2>
          <p className="text-gray-600 mt-1">Manage tenant information and leases</p>
        </div>
        <div className="flex items-center space-x-3">
          {/* View Toggle */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="text-sm font-medium">Grid</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <List className="w-4 h-4" />
              <span className="text-sm font-medium">List</span>
            </button>
          </div>

          <button
            onClick={() => setShowTenantForm(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Tenant</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Total Tenants"
          value={totalTenants}
          color="blue"
        />
        <StatCard
          icon={FileText}
          label="With Leases"
          value={withLeases}
          color="green"
        />
        <StatCard
          icon={AlertTriangle}
          label="Without Leases"
          value={withoutLeases}
          color="yellow"
        />
        <StatCard
          icon={Calendar}
          label="Expiring Soon"
          value={expiringLeases}
          color="orange"
        />
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search by name, email, phone, or property..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Tenants List */}
      {filteredTenants.length === 0 ? (
        searchTerm ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No tenants found</h3>
            <p className="text-gray-600">
              Try adjusting your search terms
            </p>
          </div>
        ) : (
          <EmptyState
            icon={Users}
            title="No tenants yet"
            description="Start adding tenants to track lease agreements, contact information, and rental history. Tenants are associated with specific units in your properties."
            actionLabel="Add Your First Tenant"
            onAction={() => setShowTenantForm(true)}
            secondaryText="Tip: Add a property and units first, then assign tenants to those units."
          />
        )
      ) : viewMode === 'grid' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {paginatedTenants.map((item, index) => (
              <TenantCard
                key={item.unitId}
                item={item}
                onViewDetails={() => {
                  setSelectedUnitId(item.unitId)
                  setShowDetailView(true)
                }}
                onEdit={() => {
                  setSelectedUnitId(item.unitId)
                  setShowTenantForm(true)
                }}
              />
            ))}
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={filteredTenants.length}
            itemsPerPage={ITEMS_PER_PAGE}
            itemLabel="tenants"
          />
        </>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="divide-y divide-gray-200">
            {paginatedTenants.map((item, index) => (
              <TenantListItem
                key={item.unitId}
                item={item}
                onViewDetails={() => {
                  setSelectedUnitId(item.unitId)
                  setShowDetailView(true)
                }}
                onEdit={() => {
                  setSelectedUnitId(item.unitId)
                  setShowTenantForm(true)
                }}
              />
            ))}
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={filteredTenants.length}
            itemsPerPage={ITEMS_PER_PAGE}
            itemLabel="tenants"
          />
        </div>
      )}

      {/* Tenant Detail View Modal */}
      <TenantDetailView
        isOpen={showDetailView}
        onClose={() => {
          setShowDetailView(false)
          setSelectedUnitId(null)
        }}
        unitId={selectedUnitId}
        onEdit={() => {
          setShowDetailView(false)
          setShowTenantForm(true)
        }}
      />

      {/* Tenant Form Modal */}
      <TenantForm
        isOpen={showTenantForm}
        onClose={() => {
          setShowTenantForm(false)
          setSelectedUnitId(null)
        }}
        unitId={selectedUnitId}
        tenant={selectedUnitId ? tenants[selectedUnitId] : null}
      />
    </div>
  )
}

// Stat Card Component
function StatCard({ icon: Icon, label, value, color }) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    orange: 'bg-orange-50 text-orange-600'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm text-gray-600">{label}</div>
        <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
    </div>
  )
}

// Tenant Card Component
function TenantCard({ item, onViewDetails, onEdit }) {
  const { tenant, property, unit, leaseExpiringSoon } = item

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      {/* Tenant Name */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900">{tenant.name}</h3>
          {tenant.roommates && tenant.roommates.length > 0 && (
            <p className="text-sm text-gray-600 mt-1">
              +{tenant.roommates.length} roommate{tenant.roommates.length > 1 ? 's' : ''}
            </p>
          )}
        </div>
        {leaseExpiringSoon && (
          <span className="px-2.5 py-1 bg-orange-100 text-orange-800 text-xs font-semibold rounded-full">
            Expiring Soon
          </span>
        )}
      </div>

      {/* Contact Info */}
      <div className="space-y-2 mb-4">
        {tenant.phone && (
          <div className="flex items-center text-gray-600 text-sm">
            <Phone className="w-4 h-4 mr-2" />
            <a href={`tel:${tenant.phone}`} className="hover:text-blue-600">
              {tenant.phone}
            </a>
          </div>
        )}
        {tenant.email && (
          <div className="flex items-center text-gray-600 text-sm">
            <Mail className="w-4 h-4 mr-2" />
            <a href={`mailto:${tenant.email}`} className="hover:text-blue-600">
              {tenant.email}
            </a>
          </div>
        )}
      </div>

      {/* Property/Unit */}
      <div className="flex items-center text-gray-700 text-sm mb-4 p-3 bg-gray-50 rounded-lg">
        <Home className="w-4 h-4 mr-2" />
        <div>
          <div className="font-semibold">{property.address}</div>
          <div className="text-gray-600">{unit.unit}</div>
        </div>
      </div>

      {/* Lease Info */}
      <div className="border-t border-gray-200 pt-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-600">Lease Status</span>
          {tenant.hasLease ? (
            <span className="flex items-center text-green-600 text-sm">
              <CheckCircle className="w-4 h-4 mr-1" />
              Has Lease
            </span>
          ) : (
            <span className="flex items-center text-red-600 text-sm">
              <XCircle className="w-4 h-4 mr-1" />
              No Lease
            </span>
          )}
        </div>

        {tenant.hasLease && (
          <>
            <div className="text-sm text-gray-600 mb-1">
              <span className="font-medium">Type:</span>{' '}
              {tenant.leaseType === 'fixed' ? 'Fixed-term' : 'Month-to-Month'}
            </div>
            {tenant.leaseStart && (
              <div className="text-sm text-gray-600 mb-1">
                <span className="font-medium">Start:</span>{' '}
                {formatDisplayDate(tenant.leaseStart)}
              </div>
            )}
            {tenant.leaseType === 'fixed' && tenant.leaseEnd && (
              <div className="text-sm text-gray-600 mb-1">
                <span className="font-medium">End:</span>{' '}
                {formatDisplayDate(tenant.leaseEnd)}
              </div>
            )}
            {tenant.securityDeposit > 0 && (
              <div className="text-sm text-gray-600">
                <span className="font-medium">Security Deposit:</span> ${tenant.securityDeposit}
              </div>
            )}
          </>
        )}
      </div>

      {/* Roommates */}
      {tenant.roommates && tenant.roommates.length > 0 && (
        <div className="border-t border-gray-200 pt-4 mt-4">
          <div className="text-sm font-medium text-gray-600 mb-2">Roommates</div>
          <div className="space-y-2">
            {tenant.roommates.map((roommate, idx) => (
              <div key={idx} className="text-sm text-gray-700">
                <div className="font-medium">{roommate.name}</div>
                {roommate.phone && (
                  <div className="text-gray-600">{roommate.phone}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
        <button
          onClick={onViewDetails}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium"
        >
          View Details
        </button>
        <button
          onClick={onEdit}
          className="text-sm text-gray-600 hover:text-gray-700"
        >
          Edit
        </button>
      </div>
    </div>
  )
}

// Tenant List Item Component (Compact Row View)
function TenantListItem({ item, onViewDetails, onEdit }) {
  const { tenant, property, unit, leaseExpiringSoon } = item

  return (
    <div className="p-4 hover:bg-gray-50 transition-colors">
      <div className="flex items-center justify-between">
        {/* Tenant Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start space-x-4">
            {/* Icon */}
            <div className="p-2 bg-blue-50 rounded-lg flex-shrink-0">
              <Users className="w-5 h-5 text-blue-600" />
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-3 mb-1">
                <h3 className="text-lg font-semibold text-gray-900">
                  {tenant.name}
                </h3>
                {tenant.hasLease ? (
                  <span className="px-2 py-0.5 bg-green-100 text-green-800 rounded text-xs font-medium flex-shrink-0 flex items-center">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Has Lease
                  </span>
                ) : (
                  <span className="px-2 py-0.5 bg-red-100 text-red-800 rounded text-xs font-medium flex-shrink-0 flex items-center">
                    <XCircle className="w-3 h-3 mr-1" />
                    No Lease
                  </span>
                )}
                {leaseExpiringSoon && (
                  <span className="px-2 py-0.5 bg-orange-100 text-orange-800 text-xs font-semibold rounded flex-shrink-0">
                    Expiring Soon
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-6 text-sm mb-2">
                <div className="flex items-center text-gray-700">
                  <Home className="w-4 h-4 mr-1 text-gray-500" />
                  <span className="truncate">{property.address} - {unit.unit}</span>
                </div>
              </div>

              {/* Contact & Lease Info Row */}
              <div className="flex items-center space-x-6 text-sm text-gray-600">
                {tenant.phone && (
                  <div className="flex items-center">
                    <Phone className="w-3.5 h-3.5 mr-1" />
                    <span>{tenant.phone}</span>
                  </div>
                )}
                {tenant.email && (
                  <div className="flex items-center">
                    <Mail className="w-3.5 h-3.5 mr-1" />
                    <span className="truncate">{tenant.email}</span>
                  </div>
                )}
                {tenant.hasLease && tenant.leaseType && (
                  <div className="flex items-center">
                    <FileText className="w-3.5 h-3.5 mr-1" />
                    <span>{tenant.leaseType === 'fixed' ? 'Fixed-term' : 'Month-to-Month'}</span>
                  </div>
                )}
                {tenant.roommates && tenant.roommates.length > 0 && (
                  <div className="flex items-center text-gray-500">
                    <Users className="w-3.5 h-3.5 mr-1" />
                    <span>+{tenant.roommates.length} roommate{tenant.roommates.length > 1 ? 's' : ''}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="ml-6 flex items-center space-x-2 flex-shrink-0">
          <button
            onClick={onViewDetails}
            className="px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors font-medium"
          >
            View Details
          </button>
          <button
            onClick={onEdit}
            className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Edit
          </button>
        </div>
      </div>
    </div>
  )
}
