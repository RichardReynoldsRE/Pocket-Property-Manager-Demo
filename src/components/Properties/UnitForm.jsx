import { useState, useEffect } from 'react'
import { useApp } from '../../contexts/AppContext'
import Modal from '../common/Modal'
import { Save, X, Image as ImageIcon, FileText, Plus, Star } from 'lucide-react'
import { generateId, fileToBase64 } from '../../utils/helpers'
import { handleImageUpload, IMAGE_CONFIG, formatFileSize } from '../../utils/imageHelpers'

const COMMON_FEATURES = [
  'Air Conditioning',
  'Heating',
  'Dishwasher',
  'Refrigerator',
  'Oven/Stove',
  'Microwave',
  'Washer/Dryer',
  'Washer/Dryer Hookups',
  'Hardwood Floors',
  'Carpet',
  'Tile Floors',
  'Balcony/Patio',
  'Walk-in Closet',
  'Ceiling Fans',
  'Fireplace',
  'Garage',
  'Parking Space',
  'Storage Unit',
  'Pet Friendly',
  'Furnished'
]

export default function UnitForm({ isOpen, onClose, propertyId, unit = null }) {
  const { properties, updateProperty } = useApp()
  const isEditing = !!unit

  // Initialize form state
  const [formData, setFormData] = useState({
    unit: '',
    building: '',
    beds: 0,
    baths: 0,
    sqft: 0,
    rent: '',
    photos: [],
    featuredPhotoId: null,
    floorPlan: null,
    features: [],
    customFeatures: []
  })

  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)
  const [newCustomFeature, setNewCustomFeature] = useState('')

  // Reset form when unit prop changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({
        unit: unit?.unit || '',
        building: unit?.building || '',
        beds: unit?.beds || 0,
        baths: unit?.baths || 0,
        sqft: unit?.sqft || 0,
        rent: unit?.rent || '',
        photos: unit?.photos || [],
        featuredPhotoId: unit?.featuredPhotoId || null,
        floorPlan: unit?.floorPlan || null,
        features: unit?.features || [],
        customFeatures: unit?.customFeatures || []
      })
      setErrors({})
      setNewCustomFeature('')
    }
  }, [isOpen, unit])

  // Handle input changes
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }))
    }
  }

  // Handle photo upload
  const handlePhotoUploadEvent = async (e) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    await handleImageUpload(
      files,
      (photo) => {
        setFormData(prev => ({
          ...prev,
          photos: [...prev.photos, photo]
        }))
        setErrors(prev => ({ ...prev, photos: null }))
      },
      (error) => setErrors({ photos: error }),
      5,
      formData.photos.length
    )
  }

  // Handle photo removal
  const removePhoto = (photoId) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter(p => p.id !== photoId),
      // Clear featured photo if it's the one being removed
      featuredPhotoId: prev.featuredPhotoId === photoId ? null : prev.featuredPhotoId
    }))
  }

  // Set featured photo
  const setFeaturedPhoto = (photoId) => {
    setFormData(prev => ({
      ...prev,
      featuredPhotoId: photoId
    }))
  }

  // Handle floor plan upload (uses same image compression)
  const handleFloorPlanUpload = async (e) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    await handleImageUpload(
      files,
      (photo) => {
        setFormData(prev => ({
          ...prev,
          floorPlan: {
            name: photo.name,
            data: photo.data
          }
        }))
        setErrors(prev => ({ ...prev, floorPlan: null }))
      },
      (error) => setErrors({ floorPlan: error }),
      1,
      0
    )
  }

  // Handle feature toggle
  const toggleFeature = (feature) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }))
  }

  // Add custom feature
  const addCustomFeature = () => {
    if (!newCustomFeature.trim()) return

    setFormData(prev => ({
      ...prev,
      customFeatures: [...prev.customFeatures, newCustomFeature.trim()]
    }))
    setNewCustomFeature('')
  }

  // Remove custom feature
  const removeCustomFeature = (index) => {
    setFormData(prev => ({
      ...prev,
      customFeatures: prev.customFeatures.filter((_, i) => i !== index)
    }))
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validation
    const validationErrors = {}

    if (!formData.unit.trim()) {
      validationErrors.unit = 'Unit name/number is required'
    }
    if (!formData.rent || parseFloat(formData.rent) <= 0) {
      validationErrors.rent = 'Rent is required and must be greater than 0'
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSaving(true)

    try {
      const property = properties.find(p => p.id === propertyId)
      if (!property) {
        setErrors({ submit: 'Property not found' })
        return
      }

      const unitData = {
        unit: formData.unit.trim(),
        building: formData.building.trim(),
        beds: parseInt(formData.beds) || 0,
        baths: parseFloat(formData.baths) || 0,
        sqft: parseInt(formData.sqft) || 0,
        rent: parseFloat(formData.rent),
        photos: formData.photos,
        featuredPhotoId: formData.featuredPhotoId,
        floorPlan: formData.floorPlan,
        features: formData.features,
        customFeatures: formData.customFeatures
      }

      let updatedUnits
      if (isEditing) {
        // Update existing unit
        updatedUnits = property.units.map(u =>
          u.id === unit.id ? { ...unitData, id: unit.id } : u
        )
      } else {
        // Add new unit
        const newUnit = {
          id: generateId(),
          ...unitData
        }
        updatedUnits = [...(property.units || []), newUnit]
      }

      updateProperty(propertyId, { units: updatedUnits })
      onClose()
    } catch (error) {
      console.error('Error saving unit:', error)
      setErrors({ submit: 'Failed to save unit. Please try again.' })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Unit' : 'Add Unit'}
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Unit Information */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Unit Name/Number *
              </label>
              <input
                type="text"
                value={formData.unit}
                onChange={(e) => handleChange('unit', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.unit ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Unit 1, Apt A, etc."
              />
              {errors.unit && (
                <p className="text-sm text-red-600 mt-1">{errors.unit}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Building (Optional)
              </label>
              <input
                type="text"
                value={formData.building}
                onChange={(e) => handleChange('building', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Building A, North Wing, etc."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bedrooms
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={formData.beds}
                onChange={(e) => handleChange('beds', e.target.value)}
                onWheel={(e) => e.target.blur()}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bathrooms
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={formData.baths}
                onChange={(e) => handleChange('baths', e.target.value)}
                onWheel={(e) => e.target.blur()}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="1.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Square Feet
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={formData.sqft}
                onChange={(e) => handleChange('sqft', e.target.value)}
                onWheel={(e) => e.target.blur()}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="850"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Monthly Rent *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.rent}
                onChange={(e) => handleChange('rent', e.target.value)}
                onWheel={(e) => e.target.blur()}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.rent ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="1200"
              />
              {errors.rent && (
                <p className="text-sm text-red-600 mt-1">{errors.rent}</p>
              )}
              <p className="text-xs text-gray-600 mt-1">
                Base/market rent for this unit. Individual tenants can have different rent amounts (e.g., for discounts or special agreements).
              </p>
            </div>
          </div>
        </div>

        {/* Photos */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Photos</h3>
          <div className="space-y-4">
            {formData.photos.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {formData.photos.map((photo) => (
                  <div key={photo.id} className="relative group">
                    <img
                      src={photo.data}
                      alt={photo.name}
                      className={`w-full h-32 object-cover rounded-lg border-2 transition-all ${
                        formData.featuredPhotoId === photo.id
                          ? 'border-yellow-500 ring-2 ring-yellow-200'
                          : 'border-gray-300'
                      }`}
                    />
                    {formData.featuredPhotoId === photo.id && (
                      <div className="absolute top-2 left-2 px-2 py-1 bg-yellow-500 text-white text-xs font-semibold rounded-full flex items-center space-x-1">
                        <Star className="w-3 h-3 fill-current" />
                        <span>Featured</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all rounded-lg" />
                    <div className="absolute top-2 right-2 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => setFeaturedPhoto(photo.id)}
                        className={`p-1.5 rounded-full transition-colors ${
                          formData.featuredPhotoId === photo.id
                            ? 'bg-yellow-500 text-white'
                            : 'bg-white text-gray-700 hover:bg-yellow-100'
                        }`}
                        title="Set as featured"
                      >
                        <Star className={`w-4 h-4 ${formData.featuredPhotoId === photo.id ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removePhoto(photo.id)}
                        className="p-1.5 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                        title="Remove photo"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {formData.photos.length < 5 && (
              <div>
                <label className="flex items-center justify-center w-full px-4 py-6 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 transition-colors">
                  <div className="text-center">
                    <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <span className="text-sm text-gray-600">
                      Click to upload photos ({formData.photos.length}/5)
                    </span>
                    <p className="text-xs text-gray-500 mt-1">Max {formatFileSize(IMAGE_CONFIG.maxInputSize)} per photo</p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUploadEvent}
                    className="hidden"
                  />
                </label>
                {errors.photos && (
                  <p className="text-sm text-red-600 mt-2">{errors.photos}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Floor Plan */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Floor Plan</h3>
          {formData.floorPlan ? (
            <div className="relative group">
              <img
                src={formData.floorPlan.data}
                alt="Floor Plan"
                className="w-full max-h-64 object-contain rounded-lg border border-gray-300 bg-gray-50"
              />
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, floorPlan: null }))}
                className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="flex items-center justify-center w-full px-4 py-6 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 transition-colors">
              <div className="text-center">
                <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <span className="text-sm text-gray-600">Click to upload floor plan</span>
                <p className="text-xs text-gray-500 mt-1">Max {formatFileSize(IMAGE_CONFIG.maxInputSize)}</p>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleFloorPlanUpload}
                className="hidden"
              />
            </label>
          )}
          {errors.floorPlan && (
            <p className="text-sm text-red-600 mt-2">{errors.floorPlan}</p>
          )}
        </div>

        {/* Features */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Features & Amenities</h3>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
            {COMMON_FEATURES.map((feature) => (
              <label
                key={feature}
                className="flex items-center space-x-2 p-2 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={formData.features.includes(feature)}
                  onChange={() => toggleFeature(feature)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{feature}</span>
              </label>
            ))}
          </div>

          {/* Custom Features */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Custom Features
            </label>
            <div className="flex space-x-2 mb-2">
              <input
                type="text"
                value={newCustomFeature}
                onChange={(e) => setNewCustomFeature(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomFeature())}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Add custom feature"
              />
              <button
                type="button"
                onClick={addCustomFeature}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            {formData.customFeatures.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.customFeatures.map((feature, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full"
                  >
                    <span className="text-sm">{feature}</span>
                    <button
                      type="button"
                      onClick={() => removeCustomFeature(index)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Error Message */}
        {errors.submit && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-600">{errors.submit}</p>
          </div>
        )}

        {/* Form Actions */}
        <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <X className="w-4 h-4" />
            <span>Cancel</span>
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : isEditing ? 'Update Unit' : 'Add Unit'}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}
