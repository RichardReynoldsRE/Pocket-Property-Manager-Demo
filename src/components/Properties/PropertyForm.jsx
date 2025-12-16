import { useState } from 'react'
import { useApp } from '../../contexts/AppContext'
import Modal from '../common/Modal'
import { Save, X, Image as ImageIcon, Plus, Star, Trash2 } from 'lucide-react'
import { generateId } from '../../utils/helpers'
import { handleImageUpload, IMAGE_CONFIG, formatFileSize } from '../../utils/imageHelpers'

export default function PropertyForm({ isOpen, onClose, property = null }) {
  const { addProperty, updateProperty } = useApp()
  const isEditing = !!property

  // Initialize form state
  const [formData, setFormData] = useState({
    address: property?.address || '',
    city: property?.city || '',
    state: property?.state || '',
    zip: property?.zip || '',
    type: property?.type || 'Single Family',
    purchasePrice: property?.purchasePrice || '',
    purchaseDate: property?.purchaseDate || new Date().toISOString().split('T')[0],
    photos: property?.photos || [],
    featuredPhotoId: property?.featuredPhotoId || null,
    features: property?.features || [],
    customFeatures: property?.customFeatures || [],
    loan: {
      balance: property?.loan?.balance || 0,
      rate: property?.loan?.rate || 0,
      payment: property?.loan?.payment || 0
    },
    expenses: {
      taxes: property?.expenses?.taxes || 0,
      insurance: property?.expenses?.insurance || 0,
      water: property?.expenses?.water || 0,
      sewer: property?.expenses?.sewer || 0,
      gas: property?.expenses?.gas || 0,
      electric: property?.expenses?.electric || 0,
      trash: property?.expenses?.trash || 0,
      maintenance: property?.expenses?.maintenance || 0,
      management: property?.expenses?.management || 0,
      vacancy: property?.expenses?.vacancy || 0,
      other: property?.expenses?.other || 0
    }
  })

  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)
  const [newCustomFeature, setNewCustomFeature] = useState('')

  // Handle input changes
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }))
    }
  }

  // Handle nested changes (loan, expenses)
  const handleNestedChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value === '' ? 0 : parseFloat(value) || 0
      }
    }))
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
      10,
      formData.photos.length
    )
  }

  // Handle photo removal
  const removePhoto = (photoId) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter(p => p.id !== photoId),
      featuredPhotoId: prev.featuredPhotoId === photoId ? null : prev.featuredPhotoId
    }))
  }

  // Set featured photo
  const setFeaturedPhoto = (photoId) => {
    setFormData(prev => ({ ...prev, featuredPhotoId: photoId }))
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

    // Manual validation (validateProperty requires units, which we add later)
    const validationErrors = {}

    if (!formData.address.trim()) {
      validationErrors.address = 'Address is required'
    }
    if (!formData.city.trim()) {
      validationErrors.city = 'City is required'
    }
    if (!formData.state.trim()) {
      validationErrors.state = 'State is required'
    }
    if (!formData.zip.trim()) {
      validationErrors.zip = 'ZIP code is required'
    }
    if (!formData.purchasePrice || parseFloat(formData.purchasePrice) <= 0) {
      validationErrors.purchasePrice = 'Purchase price is required and must be greater than 0'
    }
    if (!formData.purchaseDate) {
      validationErrors.purchaseDate = 'Purchase date is required'
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSaving(true)

    try {
      const propertyData = {
        ...formData,
        purchasePrice: parseFloat(formData.purchasePrice) || 0,
        photos: formData.photos,
        featuredPhotoId: formData.featuredPhotoId,
        features: formData.features,
        customFeatures: formData.customFeatures,
        units: property?.units || [] // Preserve existing units when editing
      }

      if (isEditing) {
        updateProperty(property.id, propertyData)
      } else {
        // Auto-create a default unit for single-unit property types
        const singleUnitTypes = ['Single Family', 'Condo', 'Townhouse']
        if (singleUnitTypes.includes(formData.type)) {
          propertyData.units = [{
            id: generateId(),
            unit: 'Main',
            beds: 0,
            baths: 0,
            sqft: 0,
            rent: 0,
            photos: []
          }]
        }

        const newProperty = {
          id: generateId(),
          ...propertyData
        }
        addProperty(newProperty)
      }

      onClose()
    } catch (error) {
      console.error('Error saving property:', error)
      setErrors({ submit: 'Failed to save property. Please try again.' })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Property' : 'Add Property'}
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Property Information */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Property Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Street Address *
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.address ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="123 Main St"
              />
              {errors.address && (
                <p className="text-sm text-red-600 mt-1">{errors.address}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City *
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.city ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Portland"
              />
              {errors.city && (
                <p className="text-sm text-red-600 mt-1">{errors.city}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                State *
              </label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => handleChange('state', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.state ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="ME"
                maxLength="2"
              />
              {errors.state && (
                <p className="text-sm text-red-600 mt-1">{errors.state}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ZIP Code *
              </label>
              <input
                type="text"
                value={formData.zip}
                onChange={(e) => handleChange('zip', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.zip ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="04101"
                maxLength="5"
              />
              {errors.zip && (
                <p className="text-sm text-red-600 mt-1">{errors.zip}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Property Type *
              </label>
              <select
                value={formData.type}
                onChange={(e) => handleChange('type', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Single Family">Single Family</option>
                <option value="Multi-Family">Multi-Family</option>
                <option value="Condo">Condo</option>
                <option value="Townhouse">Townhouse</option>
                <option value="Apartment">Apartment</option>
                <option value="Commercial">Commercial</option>
              </select>
            </div>
          </div>
        </div>

        {/* Photos */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Property Photos</h3>
          <div className="space-y-4">
            {/* Photo Grid */}
            {formData.photos.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {formData.photos.map(photo => (
                  <div key={photo.id} className="relative group">
                    <img
                      src={photo.data}
                      alt={photo.name}
                      className={`w-full h-32 object-cover rounded-lg border-2 ${
                        formData.featuredPhotoId === photo.id
                          ? 'border-yellow-500 ring-2 ring-yellow-200'
                          : 'border-gray-300'
                      }`}
                    />
                    {/* Featured Badge */}
                    {formData.featuredPhotoId === photo.id && (
                      <div className="absolute top-2 left-2 px-2 py-1 bg-yellow-500 text-white text-xs font-semibold rounded-full flex items-center space-x-1">
                        <Star className="w-3 h-3 fill-current" />
                        <span>Featured</span>
                      </div>
                    )}
                    {/* Action Buttons */}
                    <div className="absolute top-2 right-2 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => setFeaturedPhoto(photo.id)}
                        className={`p-1.5 rounded-lg ${
                          formData.featuredPhotoId === photo.id
                            ? 'bg-yellow-500 text-white'
                            : 'bg-white hover:bg-yellow-50 text-gray-700'
                        }`}
                        title="Set as featured photo"
                      >
                        <Star className={`w-4 h-4 ${formData.featuredPhotoId === photo.id ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removePhoto(photo.id)}
                        className="p-1.5 bg-white hover:bg-red-50 text-red-600 rounded-lg"
                        title="Remove photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Upload Button */}
            <div>
              <label className="flex items-center justify-center space-x-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors cursor-pointer">
                <ImageIcon className="w-5 h-5 text-gray-400" />
                <span className="text-sm text-gray-600">
                  {formData.photos.length === 0 ? 'Add Photos' : 'Add More Photos'}
                  <span className="text-xs text-gray-500 ml-1">
                    (Max 10, up to {formatFileSize(IMAGE_CONFIG.maxInputSize)} each)
                  </span>
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUploadEvent}
                  className="hidden"
                  disabled={formData.photos.length >= 10}
                />
              </label>
              {errors.photos && (
                <p className="text-sm text-red-600 mt-2">{errors.photos}</p>
              )}
            </div>
          </div>
        </div>

        {/* Features & Amenities */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Features & Amenities</h3>
          <div className="space-y-4">
            {/* Common Features */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Common Features
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  'Parking',
                  'Garage',
                  'Yard',
                  'Deck/Patio',
                  'Pool',
                  'Gym/Fitness',
                  'Storage',
                  'Laundry',
                  'Security System',
                  'Fireplace',
                  'Central AC',
                  'Central Heat'
                ].map(feature => (
                  <label
                    key={feature}
                    className="flex items-center space-x-2 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={formData.features.includes(feature)}
                      onChange={() => toggleFeature(feature)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">{feature}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Custom Features */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom Features
              </label>
              <div className="flex space-x-2 mb-3">
                <input
                  type="text"
                  value={newCustomFeature}
                  onChange={(e) => setNewCustomFeature(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addCustomFeature()
                    }
                  }}
                  placeholder="Add custom feature..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={addCustomFeature}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add</span>
                </button>
              </div>
              {formData.customFeatures.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.customFeatures.map((feature, index) => (
                    <div
                      key={index}
                      className="flex items-center space-x-2 px-3 py-1.5 bg-purple-100 text-purple-800 rounded-full text-sm"
                    >
                      <span>{feature}</span>
                      <button
                        type="button"
                        onClick={() => removeCustomFeature(index)}
                        className="hover:text-purple-900"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Purchase Information */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Purchase Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purchase Price *
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.purchasePrice}
                onChange={(e) => handleChange('purchasePrice', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.purchasePrice ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="250000"
              />
              {errors.purchasePrice && (
                <p className="text-sm text-red-600 mt-1">{errors.purchasePrice}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purchase Date *
              </label>
              <input
                type="date"
                value={formData.purchaseDate}
                onChange={(e) => handleChange('purchaseDate', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.purchaseDate ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.purchaseDate && (
                <p className="text-sm text-red-600 mt-1">{errors.purchaseDate}</p>
              )}
            </div>
          </div>
        </div>

        {/* Loan Information */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Loan Information (Optional)</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Loan Balance
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.loan.balance || ''}
                onChange={(e) => handleNestedChange('loan', 'balance', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="200000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Interest Rate (%)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.loan.rate || ''}
                onChange={(e) => handleNestedChange('loan', 'rate', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="4.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Monthly Payment
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.loan.payment || ''}
                onChange={(e) => handleNestedChange('loan', 'payment', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="1200"
              />
            </div>
          </div>
        </div>

        {/* Monthly Expenses */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Expenses (Optional)</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Object.entries({
              taxes: 'Property Taxes',
              insurance: 'Insurance',
              water: 'Water',
              sewer: 'Sewer',
              gas: 'Gas',
              electric: 'Electric',
              trash: 'Trash',
              maintenance: 'Maintenance',
              management: 'Management',
              vacancy: 'Vacancy Reserve',
              other: 'Other'
            }).map(([key, label]) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {label}
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.expenses[key] || ''}
                  onChange={(e) => handleNestedChange('expenses', key, e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0"
                />
              </div>
            ))}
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
            <span>{isSaving ? 'Saving...' : isEditing ? 'Update Property' : 'Add Property'}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}
