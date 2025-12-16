import { useState } from 'react'
import { useApp } from '../../contexts/AppContext'
import Modal from '../common/Modal'
import { X, DollarSign, CheckSquare, Square, Upload, Trash2, ArrowRight, ArrowLeft, Check } from 'lucide-react'
import { generateId } from '../../utils/helpers'
import { getEffectiveRent } from '../../utils/calculations'
import { formatCurrency } from '../../utils/calculations'
import { handleImageUpload, IMAGE_CONFIG, formatFileSize } from '../../utils/imageHelpers'

export default function BulkRentForm({ isOpen, onClose }) {
  const { properties, tenants, addPayment } = useApp()

  // Build list of occupied units
  const occupiedUnits = []
  Object.entries(tenants).forEach(([unitId, tenant]) => {
    const property = properties.find(p => p.units?.some(u => u.id === unitId))
    const unit = property?.units?.find(u => u.id === unitId)

    if (property && unit) {
      occupiedUnits.push({
        unitId,
        tenantName: tenant.name,
        propertyAddress: property.address,
        unitNumber: unit.unit,
        rent: getEffectiveRent(unit, tenant)
      })
    }
  })

  // Sort by property address, then unit number
  occupiedUnits.sort((a, b) => {
    const addressCompare = a.propertyAddress.localeCompare(b.propertyAddress)
    if (addressCompare !== 0) return addressCompare
    return a.unitNumber.localeCompare(b.unitNumber)
  })

  // Helper to get default form data
  const getDefaultFormData = (rent = '') => ({
    amount: rent,
    date: new Date().toISOString().split('T')[0],
    method: '',
    notes: '',
    photo: null
  })

  // State
  const [step, setStep] = useState(1) // 1 = selection, 2 = payment entry
  const [selectedUnits, setSelectedUnits] = useState(new Set())
  const [currentIndex, setCurrentIndex] = useState(0)
  const [payments, setPayments] = useState({}) // Store payment data for each unitId
  const [errors, setErrors] = useState({})
  const [formData, setFormData] = useState(getDefaultFormData())
  const [lastOpenState, setLastOpenState] = useState(false)

  // Get selected units array
  const selectedUnitsArray = occupiedUnits.filter(u => selectedUnits.has(u.unitId))
  const currentUnit = selectedUnitsArray[currentIndex]

  // Reset form when modal opens (using state comparison instead of effect)
  if (isOpen && !lastOpenState) {
    setStep(1)
    setSelectedUnits(new Set())
    setCurrentIndex(0)
    setPayments({})
    setErrors({})
    setFormData(getDefaultFormData())
    setLastOpenState(true)
  } else if (!isOpen && lastOpenState) {
    setLastOpenState(false)
  }

  // Update form when moving to a new unit - computed during render
  const getFormDataForUnit = (unit, savedPayments) => {
    if (!unit) return getDefaultFormData()
    const savedPayment = savedPayments[unit.unitId]
    if (savedPayment) return savedPayment
    return getDefaultFormData(unit.rent)
  }

  // Handle select all toggle
  const handleSelectAll = () => {
    if (selectedUnits.size === occupiedUnits.length) {
      setSelectedUnits(new Set())
    } else {
      setSelectedUnits(new Set(occupiedUnits.map(u => u.unitId)))
    }
  }

  // Handle individual unit toggle
  const handleToggleUnit = (unitId) => {
    const newSelected = new Set(selectedUnits)
    if (newSelected.has(unitId)) {
      newSelected.delete(unitId)
    } else {
      newSelected.add(unitId)
    }
    setSelectedUnits(newSelected)
  }

  // Handle form input changes
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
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
        setFormData(prev => ({ ...prev, photo: photo.data }))
        setErrors(prev => ({ ...prev, photo: null }))
      },
      (error) => setErrors(prev => ({ ...prev, photo: error })),
      1,
      0
    )
  }

  // Handle photo removal
  const handlePhotoRemove = () => {
    setFormData(prev => ({ ...prev, photo: null }))
  }

  // Save current payment and move to next
  const handleNext = () => {
    // Validation
    const validationErrors = {}
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      validationErrors.amount = 'Amount is required and must be greater than 0'
    }
    if (!formData.date) {
      validationErrors.date = 'Payment date is required'
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    // Save current payment
    const updatedPayments = {
      ...payments,
      [currentUnit.unitId]: { ...formData }
    }
    setPayments(updatedPayments)
    setErrors({})

    // Move to next unit and update form data
    if (currentIndex < selectedUnitsArray.length - 1) {
      const nextIndex = currentIndex + 1
      const nextUnit = selectedUnitsArray[nextIndex]
      setFormData(getFormDataForUnit(nextUnit, updatedPayments))
      setCurrentIndex(nextIndex)
    }
  }

  // Go to previous unit
  const handlePrevious = () => {
    // Save current payment first
    const updatedPayments = {
      ...payments,
      [currentUnit.unitId]: { ...formData }
    }
    setPayments(updatedPayments)
    setErrors({})

    if (currentIndex > 0) {
      const prevIndex = currentIndex - 1
      const prevUnit = selectedUnitsArray[prevIndex]
      setFormData(getFormDataForUnit(prevUnit, updatedPayments))
      setCurrentIndex(prevIndex)
    }
  }

  // Skip current unit
  const handleSkip = () => {
    setErrors({})
    if (currentIndex < selectedUnitsArray.length - 1) {
      const nextIndex = currentIndex + 1
      const nextUnit = selectedUnitsArray[nextIndex]
      setFormData(getFormDataForUnit(nextUnit, payments))
      setCurrentIndex(nextIndex)
    } else {
      handleFinish()
    }
  }

  // Finish and save all payments
  const handleFinish = () => {
    // Validation for current unit if it has data
    if (formData.amount || formData.date || formData.method || formData.notes || formData.photo) {
      const validationErrors = {}
      if (!formData.amount || parseFloat(formData.amount) <= 0) {
        validationErrors.amount = 'Amount is required and must be greater than 0'
      }
      if (!formData.date) {
        validationErrors.date = 'Payment date is required'
      }

      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors)
        return
      }

      // Save current payment
      setPayments(prev => ({
        ...prev,
        [currentUnit.unitId]: { ...formData }
      }))
    }

    // Create payment records for all saved payments
    const finalPayments = formData.amount ? {
      ...payments,
      [currentUnit.unitId]: { ...formData }
    } : payments

    Object.entries(finalPayments).forEach(([unitId, paymentData]) => {
      const paymentMonth = paymentData.date.substring(0, 7)
      const payment = {
        id: generateId(),
        unitId,
        amount: parseFloat(paymentData.amount),
        date: paymentData.date,
        paymentMonth,
        type: 'rent',
        method: paymentData.method.trim(),
        notes: paymentData.notes.trim(),
        photo: paymentData.photo || null
      }
      addPayment(payment)
    })

    onClose()
  }

  // Start payment entry
  const handleStartEntry = () => {
    if (selectedUnits.size === 0) {
      setErrors({ selection: 'Please select at least one unit' })
      return
    }
    // Get the first selected unit to initialize form data
    const firstUnit = occupiedUnits.find(u => selectedUnits.has(u.unitId))
    if (firstUnit) {
      setFormData(getFormDataForUnit(firstUnit, payments))
    }
    setStep(2)
    setCurrentIndex(0)
  }

  const allSelected = selectedUnits.size === occupiedUnits.length && occupiedUnits.length > 0
  const someSelected = selectedUnits.size > 0 && selectedUnits.size < occupiedUnits.length

  // Render Step 1: Unit Selection
  if (step === 1) {
    return (
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Bulk Rent Collection - Select Units"
        size="lg"
      >
        <div className="space-y-6">
          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              Select the tenants for whom you want to log rent payments. You'll enter payment details for each one individually.
            </p>
          </div>

          {/* Error Message */}
          {errors.selection && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-600">{errors.selection}</p>
            </div>
          )}

          {/* Unit Selection */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Select Units ({selectedUnits.size} of {occupiedUnits.length} selected)
              </label>
              {occupiedUnits.length > 0 && (
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  {allSelected ? 'Deselect All' : 'Select All'}
                </button>
              )}
            </div>

            {occupiedUnits.length === 0 ? (
              <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-gray-600">No occupied units available</p>
              </div>
            ) : (
              <div className="border border-gray-300 rounded-lg overflow-hidden max-h-96 overflow-y-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-300 sticky top-0">
                    <tr>
                      <th className="px-4 py-3 text-left">
                        <button
                          type="button"
                          onClick={handleSelectAll}
                          className="flex items-center space-x-2"
                        >
                          {allSelected ? (
                            <CheckSquare className="w-5 h-5 text-blue-600" />
                          ) : someSelected ? (
                            <div className="w-5 h-5 border-2 border-blue-600 rounded bg-blue-100 flex items-center justify-center">
                              <div className="w-2 h-2 bg-blue-600 rounded-sm" />
                            </div>
                          ) : (
                            <Square className="w-5 h-5 text-gray-400" />
                          )}
                        </button>
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Tenant</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Property</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Unit</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Rent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {occupiedUnits.map((unit) => {
                      const isSelected = selectedUnits.has(unit.unitId)
                      return (
                        <tr
                          key={unit.unitId}
                          onClick={() => handleToggleUnit(unit.unitId)}
                          className={`cursor-pointer hover:bg-gray-50 transition-colors ${
                            isSelected ? 'bg-blue-50' : ''
                          }`}
                        >
                          <td className="px-4 py-3">
                            {isSelected ? (
                              <CheckSquare className="w-5 h-5 text-blue-600" />
                            ) : (
                              <Square className="w-5 h-5 text-gray-400" />
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">{unit.tenantName}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{unit.propertyAddress}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{unit.unitNumber}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 text-right font-medium">
                            {formatCurrency(unit.rent, false)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Actions */}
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
              type="button"
              onClick={handleStartEntry}
              disabled={selectedUnits.size === 0}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </Modal>
    )
  }

  // Render Step 2: Payment Entry
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Log Payment ${currentIndex + 1} of ${selectedUnitsArray.length}`}
      size="md"
    >
      <div className="space-y-6">
        {/* Current Unit Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-blue-900">{currentUnit?.tenantName}</div>
              <div className="text-xs text-blue-700">
                {currentUnit?.propertyAddress} - {currentUnit?.unitNumber}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-blue-700">Expected Rent</div>
              <div className="text-lg font-bold text-blue-900">
                {formatCurrency(currentUnit?.rent || 0, false)}
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-600">
              Payment {currentIndex + 1} of {selectedUnitsArray.length}
            </span>
            <span className="text-xs text-gray-600">
              {Object.keys(payments).length} completed
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentIndex) / selectedUnitsArray.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Payment Form */}
        <form className="space-y-4">
          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <DollarSign className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={(e) => handleChange('amount', e.target.value)}
                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.amount ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="1200.00"
              />
            </div>
            {errors.amount && (
              <p className="text-sm text-red-600 mt-1">{errors.amount}</p>
            )}
          </div>

          {/* Payment Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Date *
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

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Method (Optional)
            </label>
            <select
              value={formData.method}
              onChange={(e) => handleChange('method', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Not specified</option>
              <option value="cash">Cash</option>
              <option value="check">Check</option>
              <option value="bank-transfer">Bank Transfer</option>
              <option value="credit-card">Credit Card</option>
              <option value="venmo">Venmo</option>
              <option value="cashapp">CashApp</option>
              <option value="paypal">PayPal</option>
              <option value="zelle">Zelle</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes (Optional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              rows={2}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Add any notes about this payment..."
            />
          </div>

          {/* Receipt Photo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Receipt Photo (Optional)
            </label>

            {!formData.photo ? (
              <div>
                <label
                  htmlFor="photo-upload"
                  className="flex items-center justify-center w-full px-4 py-6 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  <div className="text-center">
                    <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">
                      <span className="font-medium text-blue-600">Click to upload</span>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">PNG, JPG, WEBP up to {formatFileSize(IMAGE_CONFIG.maxInputSize)}</p>
                  </div>
                </label>
                <input
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUploadEvent}
                  className="hidden"
                />
              </div>
            ) : (
              <div className="relative">
                <div className="border-2 border-gray-300 rounded-lg overflow-hidden">
                  <img
                    src={formData.photo}
                    alt="Receipt"
                    className="w-full h-40 object-contain bg-gray-50"
                  />
                </div>
                <button
                  type="button"
                  onClick={handlePhotoRemove}
                  className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-lg"
                  title="Remove photo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}

            {errors.photo && (
              <p className="text-sm text-red-600 mt-1">{errors.photo}</p>
            )}
          </div>
        </form>

        {/* Navigation Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={handleSkip}
              className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              Skip
            </button>
          </div>

          <div className="flex items-center space-x-2">
            {currentIndex < selectedUnitsArray.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>Finish</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  )
}
