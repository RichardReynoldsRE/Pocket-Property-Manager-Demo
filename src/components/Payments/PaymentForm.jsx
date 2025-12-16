import { useState, useEffect, useMemo } from 'react'
import { useApp } from '../../contexts/AppContext'
import Modal from '../common/Modal'
import { Save, X, DollarSign, Upload, Trash2, History } from 'lucide-react'
import { generateId } from '../../utils/helpers'
import { getEffectiveRent } from '../../utils/calculations'
import { handleImageUpload, IMAGE_CONFIG, formatFileSize } from '../../utils/imageHelpers'

export default function PaymentForm({ isOpen, onClose, payment = null, defaultUnitId = null, defaultTenantId = null, defaultMonth = null }) {
  const { properties, tenants, tenantHistory, addPayment, updatePayment } = useApp()
  const isEditing = !!payment

  // Helper to get default date - uses the 1st of the defaultMonth if provided, otherwise today
  const getDefaultDate = () => {
    if (defaultMonth) {
      // defaultMonth is in YYYY-MM format, add -01 to make it the 1st of the month
      return `${defaultMonth}-01`
    }
    return new Date().toISOString().split('T')[0]
  }

  // Initialize form state
  const [formData, setFormData] = useState({
    unitId: '',
    amount: '',
    date: getDefaultDate(),
    type: 'rent',
    method: '',
    paidBy: '',
    notes: '',
    photo: null
  })

  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)

  // Build list of tenants with their property/unit info based on payment date
  // This includes both current tenants AND historical tenants whose lease covered the payment date
  const tenantOptions = useMemo(() => {
    const options = []
    const paymentDate = formData.date
    const [year, month, day] = paymentDate.split('-').map(Number)
    const paymentDateObj = new Date(year, month - 1, day)

    // Helper to check if a tenant was active on the payment date
    const isTenantActiveOnDate = (tenant, endDate = null) => {
      let leaseStart = null
      if (tenant.leaseStart) {
        const [y, m, d] = tenant.leaseStart.split('-').map(Number)
        leaseStart = new Date(y, m - 1, d)
      }

      let leaseEnd = null
      if (endDate) {
        const [y, m, d] = endDate.split('-').map(Number)
        leaseEnd = new Date(y, m - 1, d)
      } else if (tenant.leaseEnd) {
        const [y, m, d] = tenant.leaseEnd.split('-').map(Number)
        leaseEnd = new Date(y, m - 1, d)
      }

      const startedByDate = !leaseStart || leaseStart <= paymentDateObj
      const notEndedByDate = !leaseEnd || leaseEnd >= paymentDateObj

      return startedByDate && notEndedByDate
    }

    // Add current tenants
    Object.entries(tenants).forEach(([unitId, tenant]) => {
      const property = properties.find(p => p.units?.some(u => u.id === unitId))
      const unit = property?.units?.find(u => u.id === unitId)

      if (property && unit && isTenantActiveOnDate(tenant)) {
        options.push({
          unitId,
          tenant,
          label: `${tenant.name} - ${property.address} ${unit.unit}`,
          rent: getEffectiveRent(unit, tenant),
          isHistorical: false
        })
      }
    })

    // Add historical tenants that were active on the payment date
    tenantHistory.forEach((histTenant) => {
      const unitId = histTenant.unitId
      const property = properties.find(p => p.units?.some(u => u.id === unitId))
      const unit = property?.units?.find(u => u.id === unitId)

      if (!property || !unit) return

      // For historical tenants, check if payment date falls within their tenancy
      // Use leaseStart if available, otherwise assume they were active before endDate
      let histLeaseStart = null
      if (histTenant.leaseStart) {
        const [y, m, d] = histTenant.leaseStart.split('-').map(Number)
        histLeaseStart = new Date(y, m - 1, d)
      }

      // endDate is the move-out date
      let histEndDate = null
      if (histTenant.endDate) {
        const [y, m, d] = histTenant.endDate.split('-').map(Number)
        histEndDate = new Date(y, m - 1, d)
      }

      // Tenant is valid if:
      // - Payment date is on or after lease start (or no lease start specified)
      // - Payment date is on or before end date (or no end date specified)
      const startedByDate = !histLeaseStart || histLeaseStart <= paymentDateObj
      const notEndedByDate = !histEndDate || histEndDate >= paymentDateObj

      if (startedByDate && notEndedByDate) {
        options.push({
          unitId,
          // Use a unique key for historical tenants to differentiate from current
          historicalId: `${unitId}-hist-${histTenant.archivedAt}`,
          tenant: histTenant,
          label: `${histTenant.name} - ${property.address} ${unit.unit} (Past Tenant)`,
          rent: getEffectiveRent(unit, histTenant),
          isHistorical: true
        })
      }
    })

    return options
  }, [properties, tenants, tenantHistory, formData.date])

  // Get payer options for selected unit (tenant + roommates)
  const getPayerOptions = (unitIdOrHistId) => {
    const option = tenantOptions.find(t =>
      t.unitId === unitIdOrHistId || t.historicalId === unitIdOrHistId
    )
    if (!option) return []

    const payers = [{ name: option.tenant.name, type: 'tenant' }]
    if (option.tenant.roommates && option.tenant.roommates.length > 0) {
      option.tenant.roommates.forEach(rm => {
        if (rm.name) {
          payers.push({ name: rm.name, type: 'roommate' })
        }
      })
    }
    return payers
  }

  // Reset form when modal opens or payment changes
  useEffect(() => {
    if (isOpen) {
      if (payment) {
        // Editing existing payment - load its data
        setFormData({
          unitId: payment.unitId || '',
          amount: payment.amount || '',
          date: payment.date || new Date().toISOString().split('T')[0],
          type: payment.type || 'rent',
          method: payment.method || '',
          paidBy: payment.paidBy || '',
          notes: payment.notes || '',
          photo: payment.photo || null
        })
      } else {
        // New payment - reset form with defaultMonth and defaultTenantId if provided
        // defaultTenantId can be either a unitId (for current tenants) or "unitId-hist-archivedAt" (for historical)
        const initialTenantId = defaultTenantId || defaultUnitId || ''
        const initialDate = defaultMonth ? `${defaultMonth}-01` : new Date().toISOString().split('T')[0]
        setFormData({
          unitId: initialTenantId,
          amount: '',
          date: initialDate,
          type: 'rent',
          method: '',
          paidBy: '',
          notes: '',
          photo: null
        })
      }
      setErrors({})
    }
  }, [isOpen, payment, defaultUnitId, defaultTenantId, defaultMonth])

  // Auto-fill rent amount and paidBy when tenant changes
  useEffect(() => {
    if (formData.unitId && formData.type === 'rent') {
      const selected = tenantOptions.find(t =>
        t.unitId === formData.unitId || t.historicalId === formData.unitId
      )
      if (selected && !formData.amount) {
        setFormData(prev => ({
          ...prev,
          amount: selected.rent,
          paidBy: prev.paidBy || selected.tenant.name
        }))
      }
    }
  }, [formData.unitId, tenantOptions])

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

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validation
    const validationErrors = {}

    if (!formData.unitId) {
      validationErrors.unitId = 'Tenant is required'
    }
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

    setIsSaving(true)

    try {
      // Calculate payment month from date (YYYY-MM format)
      const paymentMonth = formData.date.substring(0, 7) // Extract YYYY-MM from YYYY-MM-DD

      // Get the real unitId - for historical tenants, extract from the option
      const selectedOption = tenantOptions.find(t =>
        t.unitId === formData.unitId || t.historicalId === formData.unitId
      )
      const realUnitId = selectedOption?.unitId || formData.unitId

      const paymentData = {
        unitId: realUnitId,
        amount: parseFloat(formData.amount),
        date: formData.date,
        paymentMonth, // Add the calculated payment month
        type: formData.type,
        method: formData.method.trim(),
        paidBy: formData.paidBy.trim(),
        notes: formData.notes.trim(),
        photo: formData.photo || null
      }

      if (isEditing) {
        updatePayment(payment.id, paymentData)
      } else {
        const newPayment = {
          id: generateId(),
          ...paymentData
        }
        addPayment(newPayment)
      }

      onClose()
    } catch (error) {
      console.error('Error saving payment:', error)
      setErrors({ submit: 'Failed to save payment. Please try again.' })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Payment' : 'Log Payment'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Tenant Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tenant *
          </label>
          <select
            value={formData.unitId}
            onChange={(e) => handleChange('unitId', e.target.value)}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.unitId ? 'border-red-500' : 'border-gray-300'
            }`}
            disabled={isEditing}
          >
            <option value="">Select a tenant...</option>
            {tenantOptions.map((option) => (
              <option
                key={option.historicalId || option.unitId}
                value={option.historicalId || option.unitId}
              >
                {option.label}
              </option>
            ))}
          </select>
          {errors.unitId && (
            <p className="text-sm text-red-600 mt-1">{errors.unitId}</p>
          )}
          {tenantOptions.length === 0 && (
            <p className="text-sm text-amber-600 mt-1">
              No tenants found for this payment date. Try changing the date to match when a tenant was active.
            </p>
          )}
        </div>

        {/* Payment Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
        </div>

        {/* Payment Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Type
          </label>
          <select
            value={formData.type}
            onChange={(e) => handleChange('type', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="rent">Rent</option>
            <option value="late-fee">Late Fee</option>
            <option value="security-deposit">Security Deposit</option>
            <option value="utility">Utility Payment</option>
            <option value="other">Other</option>
          </select>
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

        {/* Paid By (Tenant/Roommate) */}
        {formData.unitId && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Paid By
            </label>
            {(() => {
              const payerOptions = getPayerOptions(formData.unitId)
              return payerOptions.length > 1 ? (
                <select
                  value={formData.paidBy}
                  onChange={(e) => handleChange('paidBy', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {payerOptions.map((payer, index) => (
                    <option key={index} value={payer.name}>
                      {payer.name} {payer.type === 'roommate' ? '(Roommate)' : '(Primary)'}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={formData.paidBy}
                  onChange={(e) => handleChange('paidBy', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter payer name"
                />
              )
            })()}
            <p className="text-xs text-gray-500 mt-1">
              Track which tenant or roommate made this payment
            </p>
          </div>
        )}

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes (Optional)
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="Add any additional notes about this payment..."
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
                className="flex items-center justify-center w-full px-4 py-8 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
              >
                <div className="text-center">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 mb-1">
                    <span className="font-medium text-blue-600">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">PNG, JPG, WEBP up to {formatFileSize(IMAGE_CONFIG.maxInputSize)}</p>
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
                  className="w-full h-48 object-contain bg-gray-50"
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
            <span>{isSaving ? 'Saving...' : isEditing ? 'Update Payment' : 'Log Payment'}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}
