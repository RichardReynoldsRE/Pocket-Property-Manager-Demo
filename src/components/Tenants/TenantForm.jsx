import { useState, useEffect } from 'react'
import { useApp } from '../../contexts/AppContext'
import Modal from '../common/Modal'
import { Save, X, Plus, Trash2, Image as ImageIcon, FileText, Upload, History, Calendar } from 'lucide-react'
import { generateId, fileToBase64, roundCurrency } from '../../utils/helpers'
import { handleImageUpload, IMAGE_CONFIG, formatFileSize, processDocumentFile, DOCUMENT_CONFIG } from '../../utils/imageHelpers'

export default function TenantForm({ isOpen, onClose, unitId, tenant = null, addAsHistorical = false }) {
  const { properties, tenants, addTenant, updateTenant, setTenants, setTenantHistory, tenantHistory } = useApp()
  const isEditing = !!tenant

  // Track if adding as historical tenant
  const [isHistorical, setIsHistorical] = useState(addAsHistorical)

  // State for selected unit (allows moving tenant between units)
  const [selectedUnitId, setSelectedUnitId] = useState(unitId)

  // Find the unit
  const unit = properties.flatMap(p => p.units || []).find(u => u.id === selectedUnitId)
  const property = properties.find(p => p.units?.some(u => u.id === selectedUnitId))

  // Get all units across all properties for the dropdown
  const allUnits = properties.flatMap(p =>
    (p.units || []).map(u => ({
      ...u,
      propertyAddress: p.address,
      propertyId: p.id
    }))
  )

  // Initialize form state
  const [formData, setFormData] = useState({
    name: tenant?.name || '',
    email: tenant?.email || '',
    phone: tenant?.phone || '',
    hasLease: tenant?.hasLease ?? false,
    leaseType: tenant?.leaseType || 'month-to-month',
    leaseStart: tenant?.leaseStart || '',
    leaseEnd: tenant?.leaseEnd || '',
    moveOutDate: '', // For historical tenants
    paymentFrequency: tenant?.paymentFrequency || 'monthly',
    rentDueDay: tenant?.rentDueDay || 1,
    monthlyRent: tenant?.monthlyRent || unit?.rent || 0,
    securityDeposit: tenant?.securityDeposit || '',
    roommates: tenant?.roommates || [],
    photos: tenant?.photos || [],
    documents: tenant?.documents || [],
    notes: tenant?.notes || ''
  })

  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)

  // Update form data and selected unit when tenant/unitId props change
  useEffect(() => {
    setSelectedUnitId(unitId)
    setIsHistorical(addAsHistorical)

    if (tenant) {
      setFormData({
        name: tenant.name || '',
        email: tenant.email || '',
        phone: tenant.phone || '',
        hasLease: tenant.hasLease ?? false,
        leaseType: tenant.leaseType || 'month-to-month',
        leaseStart: tenant.leaseStart || '',
        leaseEnd: tenant.leaseEnd || '',
        moveOutDate: '',
        paymentFrequency: tenant.paymentFrequency || 'monthly',
        rentDueDay: tenant.rentDueDay || 1,
        monthlyRent: tenant.monthlyRent || unit?.rent || 0,
        securityDeposit: tenant.securityDeposit || '',
        roommates: tenant.roommates || [],
        photos: tenant.photos || [],
        documents: tenant.documents || [],
        notes: tenant.notes || ''
      })
    } else {
      // Reset form for add mode
      setFormData({
        name: '',
        email: '',
        phone: '',
        hasLease: false,
        leaseType: 'month-to-month',
        leaseStart: '',
        leaseEnd: '',
        moveOutDate: '',
        paymentFrequency: 'monthly',
        rentDueDay: 1,
        monthlyRent: unit?.rent || 0,
        securityDeposit: '',
        roommates: [],
        photos: [],
        documents: [],
        notes: ''
      })
    }
  }, [tenant, unitId, addAsHistorical])

  // Handle input changes
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }))
    }
  }

  // Handle roommate changes
  const addRoommate = () => {
    setFormData(prev => ({
      ...prev,
      roommates: [...prev.roommates, { name: '', email: '', phone: '' }]
    }))
  }

  const updateRoommate = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      roommates: prev.roommates.map((rm, i) =>
        i === index ? { ...rm, [field]: value } : rm
      )
    }))
  }

  const removeRoommate = (index) => {
    setFormData(prev => ({
      ...prev,
      roommates: prev.roommates.filter((_, i) => i !== index)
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
      5,
      formData.photos.length
    )
  }

  // Handle photo removal
  const removePhoto = (photoId) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter(p => p.id !== photoId)
    }))
  }

  // Handle document upload
  const handleDocumentUploadEvent = async (e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return

    if (formData.documents.length + files.length > 10) {
      setErrors({ documents: 'Maximum 10 documents allowed' })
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
        setErrors({ documents: error.message })
      }
    }
  }

  // Handle document removal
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

    if (!formData.name.trim()) {
      validationErrors.name = 'Tenant name is required'
    }
    if (formData.hasLease && !formData.leaseStart) {
      validationErrors.leaseStart = 'Lease start date is required'
    }
    if (formData.hasLease && formData.leaseType === 'fixed' && !formData.leaseEnd) {
      validationErrors.leaseEnd = 'Lease end date is required for fixed-term leases'
    }
    // Historical tenant requires move-out date
    if (isHistorical && !formData.moveOutDate) {
      validationErrors.moveOutDate = 'Move-out date is required for historical tenants'
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSaving(true)

    try {
      const tenantData = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        hasLease: formData.hasLease,
        leaseType: formData.leaseType,
        leaseStart: formData.leaseStart,
        leaseEnd: formData.leaseType === 'fixed' ? formData.leaseEnd : null,
        paymentFrequency: formData.paymentFrequency || 'monthly',
        rentDueDay: parseInt(formData.rentDueDay) || 1,
        monthlyRent: roundCurrency(formData.monthlyRent),
        securityDeposit: roundCurrency(formData.securityDeposit),
        roommates: formData.roommates.filter(rm => rm.name.trim()),
        photos: formData.photos,
        documents: formData.documents,
        notes: formData.notes.trim()
      }

      if (isHistorical) {
        // Add directly to tenant history (not active tenants)
        const historyRecord = {
          ...tenantData,
          unitId: selectedUnitId,
          archivedAt: new Date().toISOString(),
          endDate: formData.moveOutDate,
          moveOut: {
            moveOutDate: formData.moveOutDate,
            reason: 'historical-entry',
            notes: 'Added as historical record'
          }
        }
        setTenantHistory(prev => [...prev, historyRecord])
      } else if (isEditing) {
        // Check if tenant is being moved to a different unit
        if (selectedUnitId !== unitId) {
          // Remove from old unit and add to new unit in a single state update
          const updatedTenants = { ...tenants }
          delete updatedTenants[unitId]
          updatedTenants[selectedUnitId] = tenantData
          setTenants(updatedTenants)
        } else {
          // Update in same unit
          updateTenant(selectedUnitId, tenantData)
        }
      } else {
        addTenant(selectedUnitId, tenantData)
      }

      onClose()
    } catch (error) {
      console.error('Error saving tenant:', error)
      setErrors({ submit: 'Failed to save tenant. Please try again.' })
    } finally {
      setIsSaving(false)
    }
  }

  // Determine modal title
  const getModalTitle = () => {
    if (isEditing) return 'Edit Tenant'
    if (isHistorical) return 'Add Historical Tenant'
    return 'Add Tenant'
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={getModalTitle()}
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Historical Tenant Toggle - only show when adding (not editing) */}
        {!isEditing && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <History className="w-5 h-5 text-amber-600" />
                <div>
                  <div className="font-medium text-amber-900">Add as Historical Tenant</div>
                  <div className="text-sm text-amber-700">
                    Add a past tenant record for rent roll history
                  </div>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isHistorical}
                  onChange={(e) => setIsHistorical(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
              </label>
            </div>
            {isHistorical && (
              <div className="mt-3 text-xs text-amber-600">
                This tenant will be added to history only and won't affect current unit occupancy.
              </div>
            )}
          </div>
        )}

        {/* Unit Selector */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {isHistorical ? 'Unit (for historical record) *' : 'Assign to Unit *'}
          </label>
          <select
            value={selectedUnitId || ''}
            onChange={(e) => setSelectedUnitId(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select a unit...</option>
            {allUnits.map(u => {
              const isOccupied = tenants[u.id] && (!isEditing || u.id !== unitId)
              // Allow occupied units when adding historical tenants
              const shouldDisable = isOccupied && !isHistorical
              return (
                <option
                  key={u.id}
                  value={u.id}
                  disabled={shouldDisable}
                >
                  {u.propertyAddress} - {u.unit} ({u.beds} bed, {u.baths} bath){isOccupied ? ' - Currently Occupied' : ''}
                </option>
              )
            })}
          </select>
          {isHistorical && (
            <p className="text-xs text-gray-500 mt-1">
              You can select any unit, including currently occupied ones, for historical records.
            </p>
          )}
        </div>

        {/* Current Unit Info Display */}
        {property && unit && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="text-sm font-medium text-blue-900">
              {property.address} - {unit.unit}
            </div>
            <div className="text-xs text-blue-700 mt-1">
              {unit.beds} bed, {unit.baths} bath • ${unit.rent}/mo
            </div>
          </div>
        )}

        {/* Tenant Information */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Tenant Information</h3>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.name ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="John Doe"
              />
              {errors.name && (
                <p className="text-sm text-red-600 mt-1">{errors.name}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="123-456-7890"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Lease Information */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Lease Information</h3>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg mb-4">
            <div>
              <div className="font-medium text-gray-900">Has Signed Lease?</div>
              <div className="text-sm text-gray-600">Whether tenant has a formal lease agreement</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.hasLease}
                onChange={(e) => handleChange('hasLease', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          {formData.hasLease && (
            <div className="space-y-4 pl-4 border-l-2 border-blue-200">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lease Type
                </label>
                <select
                  value={formData.leaseType}
                  onChange={(e) => handleChange('leaseType', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="month-to-month">Month-to-Month</option>
                  <option value="fixed">Fixed-Term</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Lease Start Date *
                  </label>
                  <input
                    type="date"
                    value={formData.leaseStart}
                    onChange={(e) => handleChange('leaseStart', e.target.value)}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.leaseStart ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.leaseStart && (
                    <p className="text-sm text-red-600 mt-1">{errors.leaseStart}</p>
                  )}
                </div>

                {formData.leaseType === 'fixed' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Lease End Date *
                    </label>
                    <input
                      type="date"
                      value={formData.leaseEnd}
                      onChange={(e) => handleChange('leaseEnd', e.target.value)}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors.leaseEnd ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.leaseEnd && (
                      <p className="text-sm text-red-600 mt-1">{errors.leaseEnd}</p>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rent Amount ($) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.monthlyRent}
                    onChange={(e) => handleChange('monthlyRent', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="1200"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {formData.paymentFrequency === 'weekly' ? 'Weekly rent for this tenant' :
                     formData.paymentFrequency === 'biweekly' ? 'Bi-weekly rent for this tenant' :
                     'Monthly rent for this tenant'}
                    {unit && formData.monthlyRent !== unit.rent && (
                      <span className="text-blue-600"> (differs from unit base rent of ${unit.rent})</span>
                    )}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    This is the actual rent this tenant pays. Defaults to unit's base rent, but you can adjust for discounts, rent control, or special agreements.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Frequency *
                  </label>
                  <select
                    value={formData.paymentFrequency}
                    onChange={(e) => handleChange('paymentFrequency', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="weekly">Weekly</option>
                    <option value="biweekly">Bi-weekly (Every 2 weeks)</option>
                    <option value="monthly">Monthly</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    How often is rent paid?
                  </p>
                </div>
              </div>

              {formData.paymentFrequency === 'monthly' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rent Due Day *
                  </label>
                  <select
                    value={formData.rentDueDay}
                    onChange={(e) => handleChange('rentDueDay', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {Array.from({ length: 28 }, (_, i) => i + 1).map(day => (
                      <option key={day} value={day}>
                        {day}{day === 1 ? 'st' : day === 2 ? 'nd' : day === 3 ? 'rd' : 'th'} of the month
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Which day of the month is rent due?
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Security Deposit
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.securityDeposit}
                  onChange={(e) => handleChange('securityDeposit', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="1200"
                />
              </div>
            </div>
          )}
        </div>

        {/* Move-Out Date - only for historical tenants */}
        {isHistorical && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-amber-900 mb-4 flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              Move-Out Information
            </h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Move-Out Date *
              </label>
              <input
                type="date"
                value={formData.moveOutDate}
                onChange={(e) => handleChange('moveOutDate', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent ${
                  errors.moveOutDate ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.moveOutDate && (
                <p className="text-sm text-red-600 mt-1">{errors.moveOutDate}</p>
              )}
              <p className="text-xs text-amber-700 mt-1">
                The date this tenant moved out of the unit
              </p>
            </div>
          </div>
        )}

        {/* Roommates */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Roommates (Optional)</h3>
            <button
              type="button"
              onClick={addRoommate}
              className="flex items-center space-x-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Roommate</span>
            </button>
          </div>

          {formData.roommates.length > 0 && (
            <div className="space-y-3">
              {formData.roommates.map((roommate, index) => (
                <div key={index} className="flex items-start space-x-3 p-4 border border-gray-200 rounded-lg">
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={roommate.name}
                      onChange={(e) => updateRoommate(index, 'name', e.target.value)}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Roommate name"
                    />
                    <input
                      type="email"
                      value={roommate.email || ''}
                      onChange={(e) => updateRoommate(index, 'email', e.target.value)}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Email (optional)"
                    />
                    <input
                      type="tel"
                      value={roommate.phone || ''}
                      onChange={(e) => updateRoommate(index, 'phone', e.target.value)}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Phone (optional)"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeRoommate(index)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Photos */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Photos (Optional)</h3>
          <div className="space-y-4">
            {/* Photo Grid */}
            {formData.photos.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {formData.photos.map(photo => (
                  <div key={photo.id} className="relative group">
                    <img
                      src={photo.data}
                      alt={photo.name}
                      className="w-full h-32 object-cover rounded-lg border-2 border-gray-300"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(photo.id)}
                      className="absolute top-2 right-2 p-1.5 bg-white hover:bg-red-50 text-red-600 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Remove photo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
                    (Max 5, up to {formatFileSize(IMAGE_CONFIG.maxInputSize)} each)
                  </span>
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUploadEvent}
                  className="hidden"
                  disabled={formData.photos.length >= 5}
                />
              </label>
              {errors.photos && (
                <p className="text-sm text-red-600 mt-2">{errors.photos}</p>
              )}
            </div>
          </div>
        </div>

        {/* Documents */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Documents (Optional)</h3>
          <div className="space-y-4">
            {/* Documents List */}
            {formData.documents.length > 0 && (
              <div className="space-y-2">
                {formData.documents.map(doc => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center space-x-3">
                      <FileText className="w-5 h-5 text-gray-400" />
                      <div>
                        <div className="font-medium text-gray-900">{doc.name}</div>
                        <div className="text-xs text-gray-500">
                          {doc.type || 'Document'}
                        </div>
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

            {/* Upload Button */}
            <div>
              <label className="flex items-center justify-center space-x-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors cursor-pointer">
                <Upload className="w-5 h-5 text-gray-400" />
                <span className="text-sm text-gray-600">
                  {formData.documents.length === 0 ? 'Upload Documents' : 'Upload More Documents'}
                  <span className="text-xs text-gray-500 ml-1">
                    (Lease, ID, etc. Max 10, up to {formatFileSize(DOCUMENT_CONFIG.maxSize)} each)
                  </span>
                </span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  multiple
                  onChange={handleDocumentUploadEvent}
                  className="hidden"
                  disabled={formData.documents.length >= 10}
                />
              </label>
              {errors.documents && (
                <p className="text-sm text-red-600 mt-2">{errors.documents}</p>
              )}
            </div>
          </div>
        </div>

        {/* Notes */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Notes (Optional)</h3>
          <textarea
            value={formData.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            rows="4"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Add any additional notes about this tenant..."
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
            className={`flex items-center space-x-2 px-4 py-2 text-white rounded-lg transition-colors disabled:opacity-50 ${
              isHistorical
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isHistorical ? <History className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>
              {isSaving
                ? 'Saving...'
                : isEditing
                  ? 'Update Tenant'
                  : isHistorical
                    ? 'Add to History'
                    : 'Add Tenant'}
            </span>
          </button>
        </div>
      </form>
    </Modal>
  )
}
