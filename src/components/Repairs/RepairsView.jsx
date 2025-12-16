import { useState, useEffect } from 'react'
import { useApp } from '../../contexts/AppContext'
import {
  Wrench, Search, Plus, DollarSign, Home, Calendar,
  Clock, CheckCircle, AlertTriangle, Eye, Edit, Trash2
} from 'lucide-react'
import { formatCurrency } from '../../utils/calculations'
import { formatDisplayDate } from '../../utils/helpers'
import RepairForm from './RepairForm'
import RepairDetailView from './RepairDetailView'
import EmptyState from '../Shared/EmptyState'
import Pagination from '../Shared/Pagination'

const ITEMS_PER_PAGE = 15

export default function RepairsView() {
  const { properties, repairs, deleteRepair } = useApp()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [yearFilter, setYearFilter] = useState('all')
  const [propertyFilter, setPropertyFilter] = useState('all')
  const [sortByField, setSortByField] = useState('date')
  const [showRepairForm, setShowRepairForm] = useState(false)
  const [selectedRepairId, setSelectedRepairId] = useState(null)
  const [showDetailView, setShowDetailView] = useState(false)
  const [repairToDelete, setRepairToDelete] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)

  // Handle delete confirmation
  const handleDeleteRepair = (repairId) => {
    deleteRepair(repairId)
    setRepairToDelete(null)
    setShowDetailView(false)
    setSelectedRepairId(null)
  }

  // Get unique years from repairs
  const repairYears = [...new Set(repairs.map(r => new Date(r.date).getFullYear()))]
    .sort((a, b) => b - a)

  // Filter and sort repairs
  let filteredRepairs = repairs.filter(repair => {
    // Status filter
    if (statusFilter !== 'all' && repair.status !== statusFilter) {
      return false
    }

    // Year filter
    if (yearFilter !== 'all') {
      const repairYear = new Date(repair.date).getFullYear()
      if (repairYear !== parseInt(yearFilter)) {
        return false
      }
    }

    // Property filter
    if (propertyFilter !== 'all') {
      const property = properties.find(p => p.units?.some(u => u.id === repair.unitId))
      if (property?.id !== propertyFilter) {
        return false
      }
    }

    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      const property = properties.find(p => p.units?.some(u => u.id === repair.unitId))
      const unit = property?.units?.find(u => u.id === repair.unitId)

      return (
        repair.description.toLowerCase().includes(searchLower) ||
        repair.vendor?.toLowerCase().includes(searchLower) ||
        property?.address.toLowerCase().includes(searchLower) ||
        unit?.unit.toLowerCase().includes(searchLower)
      )
    }

    return true
  })

  // Sort repairs
  if (sortByField === 'date') {
    filteredRepairs = filteredRepairs.sort((a, b) => new Date(b.date) - new Date(a.date))
  } else if (sortByField === 'cost') {
    filteredRepairs = filteredRepairs.sort((a, b) => (b.cost || 0) - (a.cost || 0))
  } else if (sortByField === 'property') {
    filteredRepairs = filteredRepairs.sort((a, b) => {
      const propA = properties.find(p => p.units?.some(u => u.id === a.unitId))
      const propB = properties.find(p => p.units?.some(u => u.id === b.unitId))
      return (propA?.address || '').localeCompare(propB?.address || '')
    })
  }

  // Pagination
  const totalPages = Math.ceil(filteredRepairs.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const paginatedRepairs = filteredRepairs.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, statusFilter, yearFilter, propertyFilter, sortByField])

  // Calculate stats
  const allRepairs = repairs.length
  const pendingRepairs = repairs.filter(r => r.status === 'Pending').length
  const inProgressRepairs = repairs.filter(r => r.status === 'In Progress').length
  const completedRepairs = repairs.filter(r => r.status === 'Completed').length
  const totalCost = repairs.reduce((sum, r) => sum + (r.cost || 0), 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Repairs & Maintenance</h2>
          <p className="text-gray-600 mt-1">Track property maintenance and repairs</p>
        </div>
        <button
          onClick={() => setShowRepairForm(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Repair</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={Wrench}
          label="Total Repairs"
          value={allRepairs}
          color="blue"
        />
        <StatCard
          icon={Clock}
          label="Open Repairs"
          value={pendingRepairs + inProgressRepairs}
          color="orange"
        />
        <StatCard
          icon={CheckCircle}
          label="Completed"
          value={completedRepairs}
          color="green"
        />
        <StatCard
          icon={DollarSign}
          label="Total Cost"
          value={formatCurrency(totalCost, false)}
          color="purple"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search repairs by description, vendor, or property..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Year Filter */}
        <select
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
          className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Years</option>
          {repairYears.map(year => (
            <option key={year} value={year}>{year}</option>
          ))}
        </select>

        {/* Property Filter */}
        <select
          value={propertyFilter}
          onChange={(e) => setPropertyFilter(e.target.value)}
          className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Properties</option>
          {properties.map(property => (
            <option key={property.id} value={property.id}>{property.address}</option>
          ))}
        </select>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Status</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        {/* Sort By */}
        <select
          value={sortByField}
          onChange={(e) => setSortByField(e.target.value)}
          className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="date">Most Recent</option>
          <option value="cost">Highest Cost</option>
          <option value="property">Property</option>
        </select>
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-600">
        {filteredRepairs.length} {filteredRepairs.length === 1 ? 'repair' : 'repairs'}
        {(statusFilter !== 'all' || yearFilter !== 'all' || propertyFilter !== 'all' || searchTerm) && ' matching filters'}
      </div>

      {/* Repairs List */}
      {filteredRepairs.length === 0 ? (
        searchTerm || statusFilter !== 'all' || yearFilter !== 'all' || propertyFilter !== 'all' ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <Wrench className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No repairs found</h3>
            <p className="text-gray-600">
              Try adjusting your filters
            </p>
          </div>
        ) : (
          <EmptyState
            icon={Wrench}
            title="No repairs logged"
            description="Keep track of all property maintenance and repairs in one place. Log repair requests, track costs, manage vendors, and monitor completion status to stay on top of property maintenance."
            actionLabel="Log Your First Repair"
            onAction={() => setShowRepairForm(true)}
            secondaryText="Tip: Regular maintenance tracking helps prevent costly emergency repairs."
          />
        )
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="divide-y divide-gray-200">
            {paginatedRepairs.map((repair) => (
              <RepairRow
                key={repair.id}
                repair={repair}
                properties={properties}
                onView={() => {
                  setSelectedRepairId(repair.id)
                  setShowDetailView(true)
                }}
                onEdit={() => {
                  setSelectedRepairId(repair.id)
                  setShowRepairForm(true)
                }}
                onDelete={() => setRepairToDelete(repair)}
              />
            ))}
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={filteredRepairs.length}
            itemsPerPage={ITEMS_PER_PAGE}
            itemLabel="repairs"
          />
        </div>
      )}

      {/* Repair Detail View Modal */}
      <RepairDetailView
        isOpen={showDetailView}
        onClose={() => {
          setShowDetailView(false)
          setSelectedRepairId(null)
        }}
        repairId={selectedRepairId}
        onEdit={() => {
          setShowDetailView(false)
          setShowRepairForm(true)
        }}
        onDelete={(repair) => {
          setShowDetailView(false)
          setRepairToDelete(repair)
        }}
      />

      {/* Repair Form Modal */}
      <RepairForm
        isOpen={showRepairForm}
        onClose={() => {
          setShowRepairForm(false)
          setSelectedRepairId(null)
        }}
        repair={selectedRepairId ? repairs.find(r => r.id === selectedRepairId) : null}
      />

      {/* Delete Confirmation Modal */}
      {repairToDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-3 bg-red-100 rounded-full">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Delete Repair</h3>
            </div>
            <p className="text-gray-600 mb-2">
              Are you sure you want to delete this repair?
            </p>
            <p className="text-sm font-medium text-gray-900 mb-4">
              "{repairToDelete.description}"
            </p>
            <p className="text-sm text-gray-500 mb-6">
              This action cannot be undone. All photos and documents will be permanently deleted.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setRepairToDelete(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteRepair(repairToDelete.id)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete Repair
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Stat Card Component
function StatCard({ icon: Icon, label, value, color }) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    orange: 'bg-orange-50 text-orange-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600'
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

// Repair Row Component
function RepairRow({ repair, properties, onView, onEdit, onDelete }) {
  const property = properties.find(p => p.units?.some(u => u.id === repair.unitId))
  const unit = property?.units?.find(u => u.id === repair.unitId)

  const statusConfig = {
    'Pending': {
      badge: 'bg-yellow-100 text-yellow-800',
      icon: Clock,
      color: 'text-yellow-600'
    },
    'In Progress': {
      badge: 'bg-blue-100 text-blue-800',
      icon: AlertTriangle,
      color: 'text-blue-600'
    },
    'Completed': {
      badge: 'bg-green-100 text-green-800',
      icon: CheckCircle,
      color: 'text-green-600'
    }
  }

  const config = statusConfig[repair.status]
  const StatusIcon = config.icon

  return (
    <div className="p-6 hover:bg-gray-50 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Description */}
          <div className="flex items-start mb-2">
            <StatusIcon className={`w-5 h-5 mr-3 mt-0.5 ${config.color}`} />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                {repair.description}
              </h3>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                {property && unit && (
                  <div className="flex items-center">
                    <Home className="w-4 h-4 mr-1" />
                    <span>{property.address} - {unit.unit}</span>
                  </div>
                )}
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  <span>{formatDisplayDate(repair.date)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="ml-8 mt-2 space-y-1">
            {repair.vendor && (
              <div className="text-sm text-gray-700">
                <span className="font-medium">Vendor:</span> {repair.vendor}
              </div>
            )}
            {repair.notes && (
              <div className="text-sm text-gray-600">
                {repair.notes}
              </div>
            )}
          </div>
        </div>

        {/* Status, Cost & Actions */}
        <div className="ml-6 text-right flex flex-col items-end space-y-2">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.badge}`}>
            {repair.status}
          </span>
          {repair.cost > 0 && (
            <div className="text-lg font-bold text-gray-900">
              {formatCurrency(repair.cost, false)}
            </div>
          )}
          {repair.cost === 0 && repair.status !== 'Completed' && (
            <div className="text-sm text-gray-500">
              Cost TBD
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center space-x-2 mt-2">
            <button
              onClick={onView}
              className="flex items-center space-x-1 px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Eye className="w-4 h-4" />
              <span>View</span>
            </button>
            <button
              onClick={onEdit}
              className="flex items-center space-x-1 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Edit className="w-4 h-4" />
              <span>Edit</span>
            </button>
            <button
              onClick={onDelete}
              className="flex items-center space-x-1 px-3 py-1.5 text-sm border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
