import { useState } from 'react'
import { useApp } from '../../contexts/AppContext'
import {
  ArrowLeft, MapPin, DollarSign, Home, Users, Calendar,
  TrendingUp, Edit, Trash2, Plus, Eye, ChevronLeft, ChevronRight, Image as ImageIcon,
  Hammer, X, Save, Upload
} from 'lucide-react'
import { generateId } from '../../utils/helpers'
import { handleImageUpload, IMAGE_CONFIG, formatFileSize } from '../../utils/imageHelpers'
import {
  calculateMonthlyRent,
  calculateProforma,
  formatCurrency,
  formatPercentage
} from '../../utils/calculations'
import { formatDisplayDate } from '../../utils/helpers'
import UnitForm from './UnitForm'
import TenantForm from '../Tenants/TenantForm'
import UnitDetailView from './UnitDetailView'
import PropertyForm from './PropertyForm'
import TenantDetailView from '../Tenants/TenantDetailView'
import SellPropertyForm from './SellPropertyForm'

export default function PropertyDetailView({ property, onBack }) {
  const { properties, tenants, deleteProperty, sellProperty, updateProperty, deleteTenant } = useApp()
  const [showUnitForm, setShowUnitForm] = useState(false)
  const [showSellForm, setShowSellForm] = useState(false)
  const [selectedUnit, setSelectedUnit] = useState(null)
  const [showTenantForm, setShowTenantForm] = useState(false)
  const [selectedUnitForTenant, setSelectedUnitForTenant] = useState(null)
  const [showUnitDetails, setShowUnitDetails] = useState(false)
  const [unitToView, setUnitToView] = useState(null)
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)
  const [showPropertyForm, setShowPropertyForm] = useState(false)
  const [showTenantDetails, setShowTenantDetails] = useState(false)
  const [selectedUnitIdForTenant, setSelectedUnitIdForTenant] = useState(null)
  const [showImprovementForm, setShowImprovementForm] = useState(false)
  const [improvementToEdit, setImprovementToEdit] = useState(null)
  const [improvementForm, setImprovementForm] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    cost: '',
    photos: { before: [], after: [] }
  })

  // Get fresh property data from context to reflect updates
  const currentProperty = properties.find(p => p.id === property.id) || property

  const monthlyRent = calculateMonthlyRent(currentProperty)
  const proforma = calculateProforma(currentProperty)

  // Calculate occupancy
  const totalUnits = currentProperty.units?.length || 0
  const occupiedUnits = currentProperty.units?.filter(unit => tenants[unit.id]).length || 0
  const vacantUnits = totalUnits - occupiedUnits
  const occupancyRate = totalUnits > 0 ? (occupiedUnits / totalUnits) * 100 : 0

  // Photo navigation
  const hasPropertyPhotos = currentProperty.photos && currentProperty.photos.length > 0
  const hasPropertyFeatures = (currentProperty.features && currentProperty.features.length > 0) ||
                               (currentProperty.customFeatures && currentProperty.customFeatures.length > 0)

  const nextPhoto = () => {
    if (hasPropertyPhotos) {
      setCurrentPhotoIndex((prev) => (prev + 1) % currentProperty.photos.length)
    }
  }

  const prevPhoto = () => {
    if (hasPropertyPhotos) {
      setCurrentPhotoIndex((prev) => (prev - 1 + currentProperty.photos.length) % currentProperty.photos.length)
    }
  }

  // Improvements helpers
  const improvements = currentProperty.improvements || []
  const totalImprovements = improvements.reduce((sum, imp) => sum + (imp.cost || 0), 0)

  // Helper to normalize photos structure
  const normalizeImprovementPhotos = (photos) => {
    if (!photos) return { before: [], after: [] }
    if (photos.before || photos.after) {
      return { before: photos.before || [], after: photos.after || [] }
    }
    if (Array.isArray(photos)) {
      return { before: photos, after: [] }
    }
    return { before: [], after: [] }
  }

  const handleAddImprovement = () => {
    setImprovementToEdit(null)
    setImprovementForm({
      date: new Date().toISOString().split('T')[0],
      description: '',
      cost: '',
      photos: { before: [], after: [] }
    })
    setShowImprovementForm(true)
  }

  const handleEditImprovement = (improvement) => {
    setImprovementToEdit(improvement)
    setImprovementForm({
      date: improvement.date,
      description: improvement.description,
      cost: improvement.cost.toString(),
      photos: normalizeImprovementPhotos(improvement.photos)
    })
    setShowImprovementForm(true)
  }

  const handleSaveImprovement = () => {
    if (!improvementForm.description.trim() || !improvementForm.cost) return

    const improvementData = {
      id: improvementToEdit?.id || generateId(),
      date: improvementForm.date,
      description: improvementForm.description.trim(),
      cost: parseFloat(improvementForm.cost) || 0,
      photos: improvementForm.photos
    }

    let updatedImprovements
    if (improvementToEdit) {
      updatedImprovements = improvements.map(imp =>
        imp.id === improvementToEdit.id ? improvementData : imp
      )
    } else {
      updatedImprovements = [...improvements, improvementData]
    }

    updateProperty(currentProperty.id, { improvements: updatedImprovements })
    setShowImprovementForm(false)
    setImprovementToEdit(null)
    setImprovementForm({ date: new Date().toISOString().split('T')[0], description: '', cost: '', photos: { before: [], after: [] } })
  }

  const handleDeleteImprovement = (improvementId) => {
    if (window.confirm('Are you sure you want to delete this improvement?')) {
      const updatedImprovements = improvements.filter(imp => imp.id !== improvementId)
      updateProperty(currentProperty.id, { improvements: updatedImprovements })
    }
  }

  // Photo upload for improvements (using centralized image helper)
  const handleImprovementPhotoUpload = async (e, category) => {
    const files = e.target.files
    const currentPhotos = improvementForm.photos[category] || []

    await handleImageUpload(
      files,
      // onSuccess - add each processed photo
      (photo) => {
        setImprovementForm(prev => ({
          ...prev,
          photos: {
            ...prev.photos,
            [category]: [...(prev.photos[category] || []), photo]
          }
        }))
      },
      // onError - show error message
      (error) => alert(error),
      // maxPhotos per category
      5,
      // existing count
      currentPhotos.length
    )
  }

  const removeImprovementPhoto = (photoId, category) => {
    setImprovementForm(prev => ({
      ...prev,
      photos: {
        ...prev.photos,
        [category]: (prev.photos[category] || []).filter(p => p.id !== photoId)
      }
    }))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <button
          onClick={onBack}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Properties
        </button>

        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <h2 className="text-3xl font-bold text-gray-900">{currentProperty.address}</h2>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                {currentProperty.type}
              </span>
            </div>
            <div className="flex items-center text-gray-600">
              <MapPin className="w-4 h-4 mr-2" />
              <span>{currentProperty.city}, {currentProperty.state} {currentProperty.zip}</span>
            </div>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setShowPropertyForm(true)}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Edit className="w-4 h-4" />
              <span>Edit</span>
            </button>
            <button
              onClick={() => {
                if (window.confirm(`Are you sure you want to delete "${currentProperty.name || currentProperty.address}"? This will also delete all units and tenant assignments for this property.`)) {
                  deleteProperty(currentProperty.id)
                  onBack()
                }
              }}
              className="flex items-center space-x-2 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete</span>
            </button>
            <button
              onClick={() => setShowSellForm(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <DollarSign className="w-4 h-4" />
              <span>Sell Property</span>
            </button>
          </div>
        </div>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatsCard
          icon={DollarSign}
          label="Monthly Rent"
          value={formatCurrency(monthlyRent, false)}
          subtext="Potential Income"
        />
        <StatsCard
          icon={Home}
          label="Units"
          value={totalUnits}
          subtext={`${occupiedUnits} Occupied`}
        />
        <StatsCard
          icon={Users}
          label="Occupancy"
          value={`${Math.round(occupancyRate)}%`}
          subtext={`${vacantUnits} Vacant`}
        />
        <StatsCard
          icon={TrendingUp}
          label="Cap Rate"
          value={formatPercentage(proforma.capRate, 1)}
          subtext="Return on Investment"
        />
      </div>

      {/* Property Photos */}
      {hasPropertyPhotos && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Property Photos ({currentProperty.photos.length})
          </h3>
          <div className="relative">
            <img
              src={currentProperty.photos[currentPhotoIndex].data}
              alt={currentProperty.photos[currentPhotoIndex].name}
              className="w-full h-96 object-cover rounded-lg border border-gray-300"
            />

            {currentProperty.photos.length > 1 && (
              <>
                <button
                  onClick={prevPhoto}
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-white/90 hover:bg-white rounded-full shadow-lg transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-800" />
                </button>
                <button
                  onClick={nextPhoto}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white/90 hover:bg-white rounded-full shadow-lg transition-colors"
                >
                  <ChevronRight className="w-5 h-5 text-gray-800" />
                </button>

                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/60 text-white text-sm rounded-full">
                  {currentPhotoIndex + 1} / {currentProperty.photos.length}
                </div>
              </>
            )}
          </div>

          {/* Photo Thumbnails */}
          {currentProperty.photos.length > 1 && (
            <div className="grid grid-cols-5 gap-2 mt-3">
              {currentProperty.photos.map((photo, index) => (
                <button
                  key={photo.id}
                  onClick={() => setCurrentPhotoIndex(index)}
                  className={`aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                    index === currentPhotoIndex
                      ? 'border-blue-500 ring-2 ring-blue-200'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <img
                    src={photo.data}
                    alt={`Thumbnail ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Property Features & Amenities */}
      {hasPropertyFeatures && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Features & Amenities</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {currentProperty.features?.map((feature, index) => (
              <div
                key={index}
                className="flex items-center space-x-2 px-3 py-2 bg-blue-50 text-blue-800 rounded-lg text-sm"
              >
                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
                <span>{feature}</span>
              </div>
            ))}
            {currentProperty.customFeatures?.map((feature, index) => (
              <div
                key={`custom-${index}`}
                className="flex items-center space-x-2 px-3 py-2 bg-purple-50 text-purple-800 rounded-lg text-sm"
              >
                <div className="w-1.5 h-1.5 bg-purple-600 rounded-full" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Financial Summary */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Financial Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-600 mb-3">Purchase Info</h4>
            <div className="space-y-2">
              <InfoRow label="Purchase Price" value={formatCurrency(currentProperty.purchasePrice)} />
              <InfoRow
                label="Purchase Date"
                value={formatDisplayDate(currentProperty.purchaseDate)}
              />
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-600 mb-3">Income & Expenses</h4>
            <div className="space-y-2">
              <InfoRow label="Monthly Rent" value={formatCurrency(monthlyRent, false)} />
              <InfoRow label="Monthly Expenses" value={formatCurrency(proforma.monthlyExpenses)} />
              <InfoRow
                label="Monthly Cash Flow"
                value={formatCurrency(proforma.monthlyCashFlow)}
                valueClass={proforma.monthlyCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}
              />
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-600 mb-3">Returns</h4>
            <div className="space-y-2">
              <InfoRow label="Cap Rate" value={formatPercentage(proforma.capRate, 2)} />
              <InfoRow label="Cash on Cash" value={formatPercentage(proforma.cashOnCash, 2)} />
              <InfoRow label="DSCR" value={proforma.dscr.toFixed(2)} />
            </div>
          </div>
        </div>
      </div>

      {/* Capital Improvements */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <h3 className="text-lg font-semibold text-gray-900">Capital Improvements</h3>
            {totalImprovements > 0 && (
              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                {formatCurrency(totalImprovements, false)} total
              </span>
            )}
          </div>
          <button
            onClick={handleAddImprovement}
            className="flex items-center space-x-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Improvement</span>
          </button>
        </div>

        {improvements.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
            <Hammer className="w-10 h-10 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No improvements logged yet</p>
            <p className="text-sm text-gray-500 mt-1">Track renovations and upgrades to calculate ROI when you sell</p>
          </div>
        ) : (
          <div className="space-y-3">
            {improvements
              .sort((a, b) => new Date(b.date) - new Date(a.date))
              .map(improvement => {
                const photos = normalizeImprovementPhotos(improvement.photos)
                const photoCount = (photos.before?.length || 0) + (photos.after?.length || 0)
                return (
                  <div
                    key={improvement.id}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-green-50 rounded-lg">
                        <Hammer className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-gray-900">{improvement.description}</span>
                          {photoCount > 0 && (
                            <span className="flex items-center space-x-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs">
                              <ImageIcon className="w-3 h-3" />
                              <span>{photoCount}</span>
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-600">{formatDisplayDate(improvement.date)}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-lg font-bold text-green-600">
                        {formatCurrency(improvement.cost, false)}
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEditImprovement(improvement)}
                          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteImprovement(improvement.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
          </div>
        )}

        {/* Add/Edit Improvement Form Modal */}
        {showImprovementForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto py-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {improvementToEdit ? 'Edit Improvement' : 'Add Improvement'}
                </h3>
                <button
                  onClick={() => setShowImprovementForm(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={improvementForm.date}
                      onChange={(e) => setImprovementForm({ ...improvementForm, date: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cost *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-gray-500">$</span>
                      </div>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={improvementForm.cost}
                        onChange={(e) => setImprovementForm({ ...improvementForm, cost: e.target.value })}
                        className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                  <input
                    type="text"
                    value={improvementForm.description}
                    onChange={(e) => setImprovementForm({ ...improvementForm, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="New roof, HVAC system, kitchen remodel..."
                  />
                </div>

                {/* Photos Section */}
                <div className="border-t border-gray-200 pt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-3">Photos (Optional)</label>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Before Photos */}
                    <div className="border border-gray-200 rounded-lg p-3 bg-red-50/30">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        <span className="text-sm font-medium text-gray-800">Before</span>
                        <span className="text-xs text-gray-500">({(improvementForm.photos?.before || []).length}/5)</span>
                      </div>

                      {(improvementForm.photos?.before || []).length < 5 && (
                        <div className="mb-2">
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={(e) => handleImprovementPhotoUpload(e, 'before')}
                            className="hidden"
                            id="improvement-photo-before"
                          />
                          <label
                            htmlFor="improvement-photo-before"
                            className="flex items-center justify-center space-x-1 px-3 py-2 border-2 border-dashed border-red-300 rounded-lg hover:border-red-500 hover:bg-red-50 cursor-pointer transition-colors text-sm"
                          >
                            <Upload className="w-4 h-4 text-red-400" />
                            <span className="text-gray-600">Upload</span>
                          </label>
                        </div>
                      )}

                      {(improvementForm.photos?.before || []).length > 0 && (
                        <div className="grid grid-cols-3 gap-1">
                          {(improvementForm.photos?.before || []).map((photo) => (
                            <div key={photo.id} className="relative group">
                              <img
                                src={photo.data}
                                alt={photo.name}
                                className="w-full h-16 object-cover rounded border border-red-200"
                              />
                              <button
                                type="button"
                                onClick={() => removeImprovementPhoto(photo.id, 'before')}
                                className="absolute top-0.5 right-0.5 p-0.5 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* After Photos */}
                    <div className="border border-gray-200 rounded-lg p-3 bg-green-50/30">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-sm font-medium text-gray-800">After</span>
                        <span className="text-xs text-gray-500">({(improvementForm.photos?.after || []).length}/5)</span>
                      </div>

                      {(improvementForm.photos?.after || []).length < 5 && (
                        <div className="mb-2">
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={(e) => handleImprovementPhotoUpload(e, 'after')}
                            className="hidden"
                            id="improvement-photo-after"
                          />
                          <label
                            htmlFor="improvement-photo-after"
                            className="flex items-center justify-center space-x-1 px-3 py-2 border-2 border-dashed border-green-300 rounded-lg hover:border-green-500 hover:bg-green-50 cursor-pointer transition-colors text-sm"
                          >
                            <Upload className="w-4 h-4 text-green-500" />
                            <span className="text-gray-600">Upload</span>
                          </label>
                        </div>
                      )}

                      {(improvementForm.photos?.after || []).length > 0 && (
                        <div className="grid grid-cols-3 gap-1">
                          {(improvementForm.photos?.after || []).map((photo) => (
                            <div key={photo.id} className="relative group">
                              <img
                                src={photo.data}
                                alt={photo.name}
                                className="w-full h-16 object-cover rounded border border-green-200"
                              />
                              <button
                                type="button"
                                onClick={() => removeImprovementPhoto(photo.id, 'after')}
                                className="absolute top-0.5 right-0.5 p-0.5 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowImprovementForm(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveImprovement}
                  disabled={!improvementForm.description.trim() || !improvementForm.cost}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="w-4 h-4" />
                  <span>{improvementToEdit ? 'Update' : 'Add'} Improvement</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Units List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Units ({totalUnits})</h3>
          <button
            onClick={() => setShowUnitForm(true)}
            className="flex items-center space-x-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Unit</span>
          </button>
        </div>

        <div className="space-y-3">
          {currentProperty.units?.map(unit => {
            const tenant = tenants[unit.id]
            const isOccupied = !!tenant

            return (
              <div
                key={unit.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  {/* Occupancy Indicator */}
                  <div className={`w-3 h-3 rounded-full flex-shrink-0 ${isOccupied ? 'bg-green-500' : 'bg-red-500'}`} />

                  {/* Unit Photo Thumbnail */}
                  {unit.photos && unit.photos.length > 0 && (
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 relative">
                      <img
                        src={unit.featuredPhotoId
                          ? unit.photos.find(p => p.id === unit.featuredPhotoId)?.data || unit.photos[0].data
                          : unit.photos[0].data
                        }
                        alt={unit.unit}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div>
                    <div className="font-semibold text-gray-900">
                      {unit.building && `${unit.building} - `}{unit.unit}
                    </div>
                    {isOccupied ? (
                      <div className="text-sm text-gray-600">
                        Occupied by {tenant.name}
                      </div>
                    ) : (
                      <div className="text-sm text-red-600">Vacant</div>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Rent</div>
                    <div className="font-semibold text-gray-900">{formatCurrency(unit.rent, false)}/mo</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Size</div>
                    <div className="font-semibold text-gray-900">
                      {unit.beds} bed, {unit.baths} bath
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setUnitToView(unit)
                        setShowUnitDetails(true)
                      }}
                      className="flex items-center space-x-1 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                      <span>View</span>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedUnit(unit)
                        setShowUnitForm(true)
                      }}
                      className="flex items-center space-x-1 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                      title="Edit Unit"
                    >
                      <Edit className="w-4 h-4" />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        const unitName = unit.building ? `${unit.building} - ${unit.unit}` : unit.unit
                        const tenantWarning = isOccupied ? `\n\nThis unit has a tenant (${tenant.name}) who will also be removed.` : ''
                        if (window.confirm(`Are you sure you want to delete "${unitName}"?${tenantWarning}`)) {
                          const updatedUnits = currentProperty.units.filter(u => u.id !== unit.id)
                          updateProperty(currentProperty.id, { units: updatedUnits })
                          if (isOccupied) {
                            deleteTenant(unit.id)
                          }
                        }
                      }}
                      className="flex items-center space-x-1 px-3 py-2 text-sm border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                      title="Delete Unit"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete</span>
                    </button>

                    {!isOccupied && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedUnitForTenant(unit.id)
                          setShowTenantForm(true)
                        }}
                        className="flex items-center space-x-1 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Tenant</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Monthly Expenses Breakdown */}
      {currentProperty.expenses && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Expenses</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {currentProperty.expenses.taxes > 0 && (
              <ExpenseItem label="Property Taxes" amount={currentProperty.expenses.taxes} />
            )}
            {currentProperty.expenses.insurance > 0 && (
              <ExpenseItem label="Insurance" amount={currentProperty.expenses.insurance} />
            )}
            {currentProperty.expenses.water > 0 && (
              <ExpenseItem label="Water" amount={currentProperty.expenses.water} />
            )}
            {currentProperty.expenses.sewer > 0 && (
              <ExpenseItem label="Sewer" amount={currentProperty.expenses.sewer} />
            )}
            {currentProperty.expenses.gas > 0 && (
              <ExpenseItem label="Gas" amount={currentProperty.expenses.gas} />
            )}
            {currentProperty.expenses.electric > 0 && (
              <ExpenseItem label="Electric" amount={currentProperty.expenses.electric} />
            )}
            {currentProperty.expenses.trash > 0 && (
              <ExpenseItem label="Trash" amount={currentProperty.expenses.trash} />
            )}
            {currentProperty.expenses.maintenance > 0 && (
              <ExpenseItem label="Maintenance" amount={currentProperty.expenses.maintenance} />
            )}
            {currentProperty.expenses.management > 0 && (
              <ExpenseItem label="Management" amount={currentProperty.expenses.management} />
            )}
            {currentProperty.expenses.vacancy > 0 && (
              <ExpenseItem label="Vacancy Reserve" amount={currentProperty.expenses.vacancy} />
            )}
            {currentProperty.expenses.other > 0 && (
              <ExpenseItem label="Other" amount={currentProperty.expenses.other} />
            )}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
            <span className="font-semibold text-gray-900">Total Monthly Expenses</span>
            <span className="text-xl font-bold text-gray-900">
              {formatCurrency(proforma.monthlyExpenses)}
            </span>
          </div>
        </div>
      )}

      {/* Loan Information */}
      {currentProperty.loan && currentProperty.loan.balance > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Loan Information</h3>
          <div className="grid grid-cols-3 gap-6">
            <InfoRow label="Loan Balance" value={formatCurrency(currentProperty.loan.balance)} />
            <InfoRow label="Interest Rate" value={`${currentProperty.loan.rate}%`} />
            <InfoRow label="Monthly Payment" value={formatCurrency(currentProperty.loan.payment)} />
          </div>
        </div>
      )}

      {/* Unit Form Modal */}
      <UnitForm
        isOpen={showUnitForm}
        onClose={() => {
          setShowUnitForm(false)
          setSelectedUnit(null)
        }}
        propertyId={currentProperty.id}
        unit={selectedUnit}
      />

      {/* Tenant Form Modal */}
      <TenantForm
        isOpen={showTenantForm}
        onClose={() => {
          setShowTenantForm(false)
          setSelectedUnitForTenant(null)
        }}
        unitId={selectedUnitForTenant}
        tenant={selectedUnitForTenant ? tenants[selectedUnitForTenant] : null}
      />

      {/* Unit Detail View Modal */}
      <UnitDetailView
        isOpen={showUnitDetails}
        onClose={() => {
          setShowUnitDetails(false)
          setUnitToView(null)
        }}
        unit={unitToView}
        property={currentProperty}
        tenant={unitToView ? tenants[unitToView.id] : null}
        onViewTenant={() => {
          if (unitToView) {
            setSelectedUnitIdForTenant(unitToView.id)
            setShowUnitDetails(false)
            setShowTenantDetails(true)
          }
        }}
      />

      {/* Property Form Modal */}
      <PropertyForm
        isOpen={showPropertyForm}
        onClose={() => setShowPropertyForm(false)}
        property={currentProperty}
      />

      {/* Tenant Detail View Modal */}
      <TenantDetailView
        isOpen={showTenantDetails}
        onClose={() => {
          setShowTenantDetails(false)
          setSelectedUnitIdForTenant(null)
        }}
        unitId={selectedUnitIdForTenant}
        onEdit={() => {
          setShowTenantDetails(false)
          setSelectedUnitForTenant(selectedUnitIdForTenant)
          setShowTenantForm(true)
        }}
      />

      {/* Sell Property Form Modal */}
      <SellPropertyForm
        isOpen={showSellForm}
        onClose={() => setShowSellForm(false)}
        property={currentProperty}
        onSell={(saleDetails) => {
          sellProperty(currentProperty.id, saleDetails)
          setShowSellForm(false)
          onBack()
        }}
      />
    </div>
  )
}

// Stats Card Component
function StatsCard({ icon: Icon, label, value, subtext }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div className="flex items-center space-x-3 mb-2">
        <div className="p-2 bg-blue-50 rounded-lg">
          <Icon className="w-5 h-5 text-blue-600" />
        </div>
        <div className="text-sm text-gray-600">{label}</div>
      </div>
      <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-xs text-gray-600">{subtext}</div>
    </div>
  )
}

// Info Row Component
function InfoRow({ label, value, valueClass = 'text-gray-900' }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-gray-600">{label}</span>
      <span className={`text-sm font-semibold ${valueClass}`}>{value}</span>
    </div>
  )
}

// Expense Item Component
function ExpenseItem({ label, amount }) {
  return (
    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
      <span className="text-sm text-gray-700">{label}</span>
      <span className="text-sm font-semibold text-gray-900">{formatCurrency(amount)}</span>
    </div>
  )
}
