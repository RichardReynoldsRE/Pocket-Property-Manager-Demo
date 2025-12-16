import { useState, useEffect } from 'react'
import { useApp } from '../../contexts/AppContext'
import { Search, Building, Home, DollarSign, Plus, MapPin, LayoutGrid, List } from 'lucide-react'
import { calculateMonthlyRent, formatCurrency } from '../../utils/calculations'
import { formatDisplayDate } from '../../utils/helpers'
import PropertyDetailView from './PropertyDetailView'
import PropertyForm from './PropertyForm'
import EmptyState from '../Shared/EmptyState'
import Pagination from '../Shared/Pagination'

const ITEMS_PER_PAGE = 10

export default function PropertiesView() {
  const { properties, tenants } = useApp()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedProperty, setSelectedProperty] = useState(null)
  const [showPropertyForm, setShowPropertyForm] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [viewMode, setViewMode] = useState(() => {
    return localStorage.getItem('propertiesViewMode') || 'grid'
  })

  // Save view mode preference
  useEffect(() => {
    localStorage.setItem('propertiesViewMode', viewMode)
  }, [viewMode])

  // Filter properties by search term
  const filteredProperties = properties.filter(property => {
    const searchLower = searchTerm.toLowerCase()
    return (
      property.address.toLowerCase().includes(searchLower) ||
      property.city.toLowerCase().includes(searchLower) ||
      property.state.toLowerCase().includes(searchLower) ||
      property.type.toLowerCase().includes(searchLower)
    )
  })

  // Pagination
  const totalPages = Math.ceil(filteredProperties.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const paginatedProperties = filteredProperties.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm])

  // If a property is selected, show detail view
  if (selectedProperty) {
    return (
      <PropertyDetailView
        property={selectedProperty}
        onBack={() => setSelectedProperty(null)}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Properties</h2>
          <p className="text-gray-600 mt-1">Manage your real estate portfolio</p>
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
            onClick={() => setShowPropertyForm(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Property</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search properties by address, city, or type..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Properties Count */}
      <div className="text-sm text-gray-600">
        {filteredProperties.length} {filteredProperties.length === 1 ? 'property' : 'properties'}
        {searchTerm && ` matching "${searchTerm}"`}
      </div>

      {/* Properties Grid/List */}
      {filteredProperties.length === 0 ? (
        searchTerm ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <Building className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No properties found</h3>
            <p className="text-gray-600">
              Try adjusting your search terms
            </p>
          </div>
        ) : (
          <EmptyState
            icon={Building}
            title="No properties yet"
            description="Start building your rental portfolio by adding your first property. You'll be able to track units, tenants, rent collection, and maintenance all in one place."
            actionLabel="Add Your First Property"
            onAction={() => setShowPropertyForm(true)}
            secondaryText="You can also import existing property data from Settings."
          />
        )
      ) : viewMode === 'grid' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {paginatedProperties.map(property => (
              <PropertyCard
                key={property.id}
                property={property}
                tenants={tenants}
                onClick={() => setSelectedProperty(property)}
              />
            ))}
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={filteredProperties.length}
            itemsPerPage={ITEMS_PER_PAGE}
            itemLabel="properties"
          />
        </>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="divide-y divide-gray-200">
            {paginatedProperties.map(property => (
              <PropertyListItem
                key={property.id}
                property={property}
                tenants={tenants}
                onClick={() => setSelectedProperty(property)}
              />
            ))}
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={filteredProperties.length}
            itemsPerPage={ITEMS_PER_PAGE}
            itemLabel="properties"
          />
        </div>
      )}

      {/* Property Form Modal */}
      <PropertyForm
        isOpen={showPropertyForm}
        onClose={() => setShowPropertyForm(false)}
      />
    </div>
  )
}

// Property Card Component
function PropertyCard({ property, tenants, onClick }) {
  const monthlyRent = calculateMonthlyRent(property)
  const unitCount = property.units?.length || 0
  const occupiedUnits = property.units?.filter(unit => tenants[unit.id]).length || 0
  const occupancyRate = unitCount > 0 ? (occupiedUnits / unitCount) * 100 : 0

  // Get featured image - prioritize property-level photos, then unit photos
  let featuredImage = null

  // First, check if property has a featured photo
  if (property.featuredPhotoId && property.photos?.length > 0) {
    const photo = property.photos.find(p => p.id === property.featuredPhotoId)
    if (photo) {
      featuredImage = photo.data
    }
  }

  // If no property featured photo, use first property photo
  if (!featuredImage && property.photos?.length > 0) {
    featuredImage = property.photos[0].data
  }

  // Fall back to unit photos if property has no photos
  if (!featuredImage && property.units?.length > 0) {
    // First try to find a unit with a featured photo
    for (const unit of property.units) {
      if (unit.featuredPhotoId && unit.photos?.length > 0) {
        const photo = unit.photos.find(p => p.id === unit.featuredPhotoId)
        if (photo) {
          featuredImage = photo.data
          break
        }
      }
    }
    // If no featured photo, use the first photo from any unit
    if (!featuredImage) {
      for (const unit of property.units) {
        if (unit.photos?.length > 0) {
          featuredImage = unit.photos[0].data
          break
        }
      }
    }
  }

  return (
    <div onClick={onClick} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
      {featuredImage && (
        <div className="w-full h-48 overflow-hidden bg-gray-100">
          <img src={featuredImage} alt={property.address} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 mb-1">{property.address}</h3>
            <div className="flex items-center text-gray-600 text-sm">
              <MapPin className="w-4 h-4 mr-1" />
              <span>{property.city}, {property.state} {property.zip}</span>
            </div>
          </div>
          <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
            {property.type}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-4">
          <StatItem icon={DollarSign} label="Monthly Rent" value={formatCurrency(monthlyRent, false)} />
          <StatItem icon={Home} label="Units" value={unitCount} />
          <StatItem icon={Building} label="Occupancy" value={`${Math.round(occupancyRate)}%`} />
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-600">Occupancy</span>
            <span className="font-medium text-gray-900">{occupiedUnits} of {unitCount} units</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${occupancyRate === 100 ? 'bg-green-600' : occupancyRate >= 75 ? 'bg-blue-600' : 'bg-yellow-600'}`}
              style={{ width: occupancyRate + '%' }}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200 flex items-center justify-between text-sm">
          <span className="text-gray-600">Purchased {formatDisplayDate(property.purchaseDate)}</span>
          <span className="text-blue-600 font-medium hover:text-blue-700">View Details →</span>
        </div>
      </div>
    </div>
  )
}

// Stat Item Component
function StatItem({ icon: Icon, label, value }) {
  return (
    <div>
      <div className="flex items-center text-gray-600 text-xs mb-1">
        <Icon className="w-3 h-3 mr-1" />
        <span>{label}</span>
      </div>
      <div className="font-bold text-gray-900">{value}</div>
    </div>
  )
}

// Property List Item Component (Compact Row View)
function PropertyListItem({ property, tenants, onClick }) {
  const monthlyRent = calculateMonthlyRent(property)
  const unitCount = property.units?.length || 0
  const occupiedUnits = property.units?.filter(unit => tenants[unit.id]).length || 0
  const occupancyRate = unitCount > 0 ? (occupiedUnits / unitCount) * 100 : 0

  return (
    <div
      onClick={onClick}
      className="p-4 hover:bg-gray-50 transition-colors cursor-pointer"
    >
      <div className="flex items-center justify-between">
        {/* Property Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start space-x-4">
            {/* Icon */}
            <div className="p-2 bg-blue-50 rounded-lg flex-shrink-0">
              <Building className="w-5 h-5 text-blue-600" />
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-3 mb-1">
                <h3 className="text-lg font-semibold text-gray-900 truncate">
                  {property.address}
                </h3>
                <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs font-medium flex-shrink-0">
                  {property.type}
                </span>
              </div>

              <div className="flex items-center text-sm text-gray-600 mb-2">
                <MapPin className="w-3.5 h-3.5 mr-1 flex-shrink-0" />
                <span className="truncate">{property.city}, {property.state} {property.zip}</span>
              </div>

              {/* Stats Row */}
              <div className="flex items-center space-x-6 text-sm">
                <div className="flex items-center text-gray-700">
                  <DollarSign className="w-4 h-4 mr-1 text-green-600" />
                  <span className="font-semibold">{formatCurrency(monthlyRent, false)}/mo</span>
                </div>
                <div className="flex items-center text-gray-700">
                  <Home className="w-4 h-4 mr-1 text-gray-500" />
                  <span>{unitCount} {unitCount === 1 ? 'unit' : 'units'}</span>
                </div>
                <div className="flex items-center text-gray-700">
                  <Building className="w-4 h-4 mr-1 text-gray-500" />
                  <span>{occupiedUnits}/{unitCount} occupied ({Math.round(occupancyRate)}%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Occupancy Indicator */}
        <div className="ml-6 flex items-center space-x-3 flex-shrink-0">
          <div className="text-right">
            <div className="text-xs text-gray-600 mb-1">Occupancy</div>
            <div className={`text-lg font-bold ${
              occupancyRate === 100 ? 'text-green-600' :
              occupancyRate >= 75 ? 'text-blue-600' :
              'text-yellow-600'
            }`}>
              {Math.round(occupancyRate)}%
            </div>
          </div>

          {/* Arrow */}
          <div className="text-gray-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
