import { useState, useEffect } from 'react'
import { X, DollarSign, Camera, Trash2, AlertTriangle } from 'lucide-react'

const DEDUCTION_CATEGORIES = [
  { id: 'damage', label: 'Damage Repair', description: 'Repairs beyond normal wear and tear' },
  { id: 'cleaning', label: 'Cleaning', description: 'Professional cleaning costs' },
  { id: 'unpaid-rent', label: 'Unpaid Rent', description: 'Outstanding rent balance' },
  { id: 'utilities', label: 'Unpaid Utilities', description: 'Outstanding utility charges' },
  { id: 'other', label: 'Other', description: 'Other lease-related charges' }
]

export default function DepositDeductionForm({
  isOpen,
  onClose,
  onSave,
  existingDeduction = null,
  maxAmount = null // Optional: limit deduction to remaining deposit
}) {
  const [formData, setFormData] = useState({
    id: '',
    category: 'damage',
    description: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    photos: []
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (existingDeduction) {
      setFormData({
        id: existingDeduction.id,
        category: existingDeduction.category || 'damage',
        description: existingDeduction.description || '',
        amount: existingDeduction.amount?.toString() || '',
        date: existingDeduction.date || new Date().toISOString().split('T')[0],
        photos: existingDeduction.photos || []
      })
    } else {
      setFormData({
        id: `deduction-${Date.now()}`,
        category: 'damage',
        description: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        photos: []
      })
    }
    setErrors({})
  }, [existingDeduction, isOpen])

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }))
    }
  }

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return

    // Limit to 5 photos total
    const remainingSlots = 5 - formData.photos.length
    const filesToProcess = files.slice(0, remainingSlots)

    filesToProcess.forEach(file => {
      const reader = new FileReader()
      reader.onload = (event) => {
        setFormData(prev => ({
          ...prev,
          photos: [...prev.photos, {
            id: `photo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: file.name,
            data: event.target.result
          }]
        }))
      }
      reader.readAsDataURL(file)
    })
  }

  const removePhoto = (photoId) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter(p => p.id !== photoId)
    }))
  }

  const validate = () => {
    const newErrors = {}

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required'
    }

    const amount = parseFloat(formData.amount)
    if (!formData.amount || isNaN(amount) || amount <= 0) {
      newErrors.amount = 'Please enter a valid amount'
    } else if (maxAmount && amount > maxAmount) {
      newErrors.amount = `Amount cannot exceed remaining deposit (${formatCurrency(maxAmount)})`
    }

    if (!formData.date) {
      newErrors.date = 'Date is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    onSave({
      ...formData,
      amount: parseFloat(formData.amount)
    })
    onClose()
  }

  const formatCurrency = (value) => {
    const num = parseFloat(value) || 0
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(num)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            {existingDeduction ? 'Edit Deduction' : 'Add Deduction'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {DEDUCTION_CATEGORIES.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              {DEDUCTION_CATEGORIES.find(c => c.id === formData.category)?.description}
            </p>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
              placeholder="Describe the deduction (e.g., 'Repair hole in drywall in bedroom')"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.description ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.description && (
              <p className="text-sm text-red-600 mt-1">{errors.description}</p>
            )}
          </div>

          {/* Amount and Date */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => handleChange('amount', e.target.value)}
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  className={`w-full pl-9 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.amount ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
              </div>
              {errors.amount && (
                <p className="text-sm text-red-600 mt-1">{errors.amount}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date <span className="text-red-500">*</span>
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
          </div>

          {/* Photo Evidence */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Photo Evidence (Optional)
            </label>
            <p className="text-xs text-gray-500 mb-2">
              Add photos documenting the damage or issue. Up to 5 photos allowed.
            </p>

            {/* Photo Grid */}
            {formData.photos.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-3">
                {formData.photos.map(photo => (
                  <div key={photo.id} className="relative group">
                    <img
                      src={photo.data}
                      alt={photo.name}
                      className="w-full h-20 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(photo.id)}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {formData.photos.length < 5 && (
              <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                <Camera className="w-5 h-5 text-gray-400" />
                <span className="text-sm text-gray-600">Add Photos</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Maine Law Notice */}
          <div className="bg-amber-50 rounded-lg p-3 border border-amber-200">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-800">
                Under Maine law, deductions must be for actual damages beyond normal wear and tear,
                unpaid rent, or other charges permitted under the lease agreement. Keep documentation
                to support all deductions.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {existingDeduction ? 'Save Changes' : 'Add Deduction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
