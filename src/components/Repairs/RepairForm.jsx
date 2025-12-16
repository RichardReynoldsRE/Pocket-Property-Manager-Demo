import { useState, useEffect } from 'react'
import { useApp } from '../../contexts/AppContext'
import Modal from '../common/Modal'
import { Save, X, AlertCircle, Upload, Trash2, Star, FileText, Image as ImageIcon } from 'lucide-react'
import { generateId } from '../../utils/helpers'
import { handleImageUpload, IMAGE_CONFIG, formatFileSize, processDocumentFile, DOCUMENT_CONFIG } from '../../utils/imageHelpers'

export default function RepairForm({ isOpen, onClose, repair = null }) {
  const { properties, addRepair, updateRepair } = useApp()
  const isEditing = !!repair

  // Build list of all units across properties
  const unitOptions = []
  properties.forEach(property => {
    property.units?.forEach(unit => {
      unitOptions.push({
        unitId: unit.id,
        label: `${property.address} - ${unit.unit}`,
        propertyId: property.id
      })
    })
  })

  // Initialize form state
  const [formData, setFormData] = useState({
    unitId: '',
    description: '',
    status: 'Pending',
    priority: 'medium',
    date: new Date().toISOString().split('T')[0],
    cost: '',
    vendor: '',
    notes: '',
    photos: { before: [], during: [], after: [] },
    documents: []
  })

  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)

  // Helper to migrate old flat photos array to categorized structure
  const migratePhotos = (photos) => {
    if (!photos) return { before: [], during: [], after: [] }
    // If already categorized, return as-is
    if (photos.before || photos.during || photos.after) {
      return {
        before: photos.before || [],
        during: photos.during || [],
        after: photos.after || []
      }
    }
    // Old format: flat array - put all in 'before' for backwards compatibility
    if (Array.isArray(photos)) {
      return { before: photos, during: [], after: [] }
    }
    return { before: [], during: [], after: [] }
  }

  // Update form data when repair prop changes (for edit mode)
  useEffect(() => {
    if (repair) {
      setFormData({
        unitId: repair.unitId || '',
        description: repair.description || '',
        status: repair.status || 'Pending',
        priority: repair.priority || 'medium',
        date: repair.date || new Date().toISOString().split('T')[0],
        cost: repair.cost || '',
        vendor: repair.vendor || '',
        notes: repair.notes || '',
        photos: migratePhotos(repair.photos),
        documents: repair.documents || []
      })
    } else {
      // Reset form for add mode
      setFormData({
        unitId: '',
        description: '',
        status: 'Pending',
        priority: 'medium',
        date: new Date().toISOString().split('T')[0],
        cost: '',
        vendor: '',
        notes: '',
        photos: { before: [], during: [], after: [] },
        documents: []
      })
    }
  }, [repair])

  // Handle input changes
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))

    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }))
    }
  }

  // Get total photo count across all categories
  const getTotalPhotoCount = () => {
    return (formData.photos.before?.length || 0) +
           (formData.photos.during?.length || 0) +
           (formData.photos.after?.length || 0)
  }

  // Handle photo upload for a specific category
  const handlePhotoUploadEvent = async (e, category) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    const categoryPhotos = formData.photos[category] || []

    await handleImageUpload(
      files,
      (photo) => {
        // Add category to the photo object
        const photoWithCategory = { ...photo, category }
        setFormData(prev => ({
          ...prev,
          photos: {
            ...prev.photos,
            [category]: [...(prev.photos[category] || []), photoWithCategory]
          }
        }))
        setErrors(prev => ({ ...prev, [`photos_${category}`]: null }))
      },
      (error) => setErrors(prev => ({ ...prev, [`photos_${category}`]: error })),
      5,
      categoryPhotos.length
    )
  }

  // Remove photo from a specific category
  const removePhoto = (photoId, category) => {
    setFormData(prev => ({
      ...prev,
      photos: {
        ...prev.photos,
        [category]: (prev.photos[category] || []).filter(p => p.id !== photoId)
      }
    }))
  }

  // Handle document upload
  const handleDocumentUploadEvent = async (e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return

    if (formData.documents.length + files.length > 10) {
      setErrors(prev => ({ ...prev, documents: 'Maximum 10 documents allowed' }))
      return
    }

    for (const file of files) {
      try {
        const doc = await processDocumentFile(file)
        setFormData(prev => ({
          ...prev,
          documents: [...prev.documents, doc]
        }))
        setErrors(prev => ({ ...prev, documents: null }))
      } catch (error) {
        setErrors(prev => ({ ...prev, documents: error.message }))
      }
    }
  }

  // Remove document
  const removeDocument = (docId) => {
    setFormData(prev => ({
      ...prev,
      documents: prev.documents.filter(d => d.id !== docId)
    }))
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validation
    const validationErrors = {}

    if (!formData.unitId) {
      validationErrors.unitId = 'Property/Unit is required'
    }
    if (!formData.description.trim()) {
      validationErrors.description = 'Description is required'
    }
    if (!formData.date) {
      validationErrors.date = 'Date is required'
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSaving(true)

    try {
      const repairData = {
        unitId: formData.unitId,
        description: formData.description.trim(),
        status: formData.status,
        priority: formData.priority,
        date: formData.date,
        cost: formData.cost ? parseFloat(formData.cost) : 0,
        vendor: formData.vendor.trim(),
        notes: formData.notes.trim(),
        photos: formData.photos,
        documents: formData.documents
      }

      if (isEditing) {
        updateRepair(repair.id, repairData)
      } else {
        const newRepair = {
          id: generateId(),
          ...repairData
        }
        addRepair(newRepair)
      }

      onClose()
    } catch (error) {
      console.error('Error saving repair:', error)
      setErrors({ submit: 'Failed to save repair. Please try again.' })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Repair' : 'Add Repair'}
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Property/Unit Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Property / Unit *
          </label>
          <select
            value={formData.unitId}
            onChange={(e) => handleChange('unitId', e.target.value)}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.unitId ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Select property and unit...</option>
            {unitOptions.map((option) => (
              <option key={option.unitId} value={option.unitId}>
                {option.label}
              </option>
            ))}
          </select>
          {errors.unitId && (
            <p className="text-sm text-red-600 mt-1">{errors.unitId}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Issue Description *
          </label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.description ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Leaky faucet, broken window, etc."
          />
          {errors.description && (
            <p className="text-sm text-red-600 mt-1">{errors.description}</p>
          )}
        </div>

        {/* Status and Priority */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority
            </label>
            <select
              value={formData.priority}
              onChange={(e) => handleChange('priority', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>

        {/* Date and Cost */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date *
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => handleChange('date', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.date ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.date && (
              <p className="text-sm text-red-600 mt-1">{errors.date}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cost
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500">$</span>
              </div>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.cost}
                onChange={(e) => handleChange('cost', e.target.value)}
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0.00"
              />
            </div>
          </div>
        </div>

        {/* Vendor */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Vendor
          </label>
          <input
            type="text"
            value={formData.vendor}
            onChange={(e) => handleChange('vendor', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Vendor or contractor name"
          />
        </div>

        {/* Photos - Categorized */}
        <div className="space-y-4">
          <label className="block text-sm font-medium text-gray-700">
            Photos (Max 5 per category, {formatFileSize(IMAGE_CONFIG.maxInputSize)} each)
          </label>

          {/* Before Photos */}
          <div className="border border-gray-200 rounded-lg p-4 bg-red-50/30">
            <div className="flex items-center space-x-2 mb-3">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="font-medium text-gray-800">Before Work</span>
              <span className="text-xs text-gray-500">({(formData.photos.before || []).length}/5)</span>
            </div>
            <div className="space-y-3">
              {(formData.photos.before || []).length < 5 && (
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handlePhotoUploadEvent(e, 'before')}
                    className="hidden"
                    id="photo-upload-before"
                  />
                  <label
                    htmlFor="photo-upload-before"
                    className="flex items-center justify-center space-x-2 px-4 py-2 border-2 border-dashed border-red-300 rounded-lg hover:border-red-500 hover:bg-red-50 cursor-pointer transition-colors"
                  >
                    <Upload className="w-4 h-4 text-red-400" />
                    <span className="text-sm text-gray-600">Upload Before Photos</span>
                  </label>
                </div>
              )}
              {errors.photos_before && (
                <p className="text-sm text-red-600">{errors.photos_before}</p>
              )}
              {(formData.photos.before || []).length > 0 && (
                <div className="grid grid-cols-4 gap-2">
                  {(formData.photos.before || []).map((photo) => (
                    <div key={photo.id} className="relative group">
                      <img
                        src={photo.data}
                        alt={photo.name}
                        className="w-full h-20 object-cover rounded-lg border-2 border-red-200"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(photo.id, 'before')}
                        className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* During Photos */}
          <div className="border border-gray-200 rounded-lg p-4 bg-yellow-50/30">
            <div className="flex items-center space-x-2 mb-3">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <span className="font-medium text-gray-800">During Work</span>
              <span className="text-xs text-gray-500">({(formData.photos.during || []).length}/5)</span>
            </div>
            <div className="space-y-3">
              {(formData.photos.during || []).length < 5 && (
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handlePhotoUploadEvent(e, 'during')}
                    className="hidden"
                    id="photo-upload-during"
                  />
                  <label
                    htmlFor="photo-upload-during"
                    className="flex items-center justify-center space-x-2 px-4 py-2 border-2 border-dashed border-yellow-300 rounded-lg hover:border-yellow-500 hover:bg-yellow-50 cursor-pointer transition-colors"
                  >
                    <Upload className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm text-gray-600">Upload During Photos</span>
                  </label>
                </div>
              )}
              {errors.photos_during && (
                <p className="text-sm text-red-600">{errors.photos_during}</p>
              )}
              {(formData.photos.during || []).length > 0 && (
                <div className="grid grid-cols-4 gap-2">
                  {(formData.photos.during || []).map((photo) => (
                    <div key={photo.id} className="relative group">
                      <img
                        src={photo.data}
                        alt={photo.name}
                        className="w-full h-20 object-cover rounded-lg border-2 border-yellow-200"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(photo.id, 'during')}
                        className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* After Photos */}
          <div className="border border-gray-200 rounded-lg p-4 bg-green-50/30">
            <div className="flex items-center space-x-2 mb-3">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="font-medium text-gray-800">After Work</span>
              <span className="text-xs text-gray-500">({(formData.photos.after || []).length}/5)</span>
            </div>
            <div className="space-y-3">
              {(formData.photos.after || []).length < 5 && (
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handlePhotoUploadEvent(e, 'after')}
                    className="hidden"
                    id="photo-upload-after"
                  />
                  <label
                    htmlFor="photo-upload-after"
                    className="flex items-center justify-center space-x-2 px-4 py-2 border-2 border-dashed border-green-300 rounded-lg hover:border-green-500 hover:bg-green-50 cursor-pointer transition-colors"
                  >
                    <Upload className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-gray-600">Upload After Photos</span>
                  </label>
                </div>
              )}
              {errors.photos_after && (
                <p className="text-sm text-red-600">{errors.photos_after}</p>
              )}
              {(formData.photos.after || []).length > 0 && (
                <div className="grid grid-cols-4 gap-2">
                  {(formData.photos.after || []).map((photo) => (
                    <div key={photo.id} className="relative group">
                      <img
                        src={photo.data}
                        alt={photo.name}
                        className="w-full h-20 object-cover rounded-lg border-2 border-green-200"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(photo.id, 'after')}
                        className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Documents */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Documents (Max 10, {formatFileSize(DOCUMENT_CONFIG.maxSize)} each)
          </label>
          <div className="space-y-3">
            {formData.documents.length < 10 && (
              <div>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
                  multiple
                  onChange={handleDocumentUploadEvent}
                  className="hidden"
                  id="document-upload"
                />
                <label
                  htmlFor="document-upload"
                  className="flex items-center justify-center space-x-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 cursor-pointer transition-colors"
                >
                  <Upload className="w-5 h-5 text-gray-400" />
                  <span className="text-sm text-gray-600">Upload Documents (Receipts, Invoices, etc.)</span>
                </label>
              </div>
            )}

            {errors.documents && (
              <p className="text-sm text-red-600">{errors.documents}</p>
            )}

            {formData.documents.length > 0 && (
              <div className="space-y-2">
                {formData.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center space-x-3">
                      <FileText className="w-5 h-5 text-gray-400" />
                      <div>
                        <div className="font-medium text-gray-900">{doc.name}</div>
                        <div className="text-xs text-gray-500">{doc.type || 'Document'}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeDocument(doc.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="Contractor info, parts needed, follow-up actions, etc."
          />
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
            <span>{isSaving ? 'Saving...' : isEditing ? 'Update Repair' : 'Add Repair'}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}
