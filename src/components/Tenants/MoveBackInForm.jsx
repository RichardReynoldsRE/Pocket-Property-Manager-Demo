import { useState, useEffect } from 'react'
import { useApp } from '../../contexts/AppContext'
import Modal from '../common/Modal'
import { MoveRight, Calendar, Home, User, Phone, Mail } from 'lucide-react'
import { formatCurrency } from '../../utils/calculations'
import { formatDisplayDate, roundCurrency } from '../../utils/helpers'

export default function MoveBackInForm({ isOpen, onClose, historicalTenant }) {
  const { properties, tenants, addTenant } = useApp()

  // Get all available (vacant) units
  const availableUnits = properties.flatMap(p =>
    (p.units || [])
      .filter(u => !tenants[u.id]) // Only vacant units
      .map(u => ({
        ...u,
        propertyAddress: p.address,
        propertyId: p.id
      }))
  )

  // Get previous property/unit info for the historical tenant
  const getPreviousLocationInfo = () => {
    if (!historicalTenant?.unitId) return null
    for (const property of properties) {
      const unit = property.units?.find(u => u.id === historicalTenant.unitId)
      if (unit) {
        return { property, unit }
      }
    }
    return null
  }

  const [formData, setFormData] = useState({
    unitId: '',
    leaseStart: new Date().toISOString().split('T')[0],
    leaseType: 'month-to-month',
    leaseEnd: '',
    monthlyRent: '',
    securityDeposit: ''
  })

  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen && historicalTenant) {
      setFormData({
        unitId: '',
        leaseStart: new Date().toISOString().split('T')[0],
        leaseType: historicalTenant.leaseType || 'month-to-month',
        leaseEnd: '',
        monthlyRent: historicalTenant.monthlyRent ? roundCurrency(historicalTenant.monthlyRent) : '',
        securityDeposit: ''
      })
      setErrors({})
    }
  }, [isOpen, historicalTenant])

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }))
    }

    // Auto-fill rent when unit is selected
    if (field === 'unitId' && value) {
      const unit = availableUnits.find(u => u.id === value)
      if (unit && !formData.monthlyRent) {
        setFormData(prev => ({ ...prev, monthlyRent: roundCurrency(unit.rent) }))
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validation
    const validationErrors = {}
    if (!formData.unitId) {
      validationErrors.unitId = 'Please select a unit'
    }
    if (!formData.leaseStart) {
      validationErrors.leaseStart = 'Lease start date is required'
    }
    if (formData.leaseType === 'fixed' && !formData.leaseEnd) {
      validationErrors.leaseEnd = 'Lease end date is required for fixed-term leases'
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSaving(true)

    try {
      // Get previous location info for a friendly note
      const prevLocation = getPreviousLocationInfo()
      let previousLocationText = ''
      if (prevLocation) {
        previousLocationText = `${prevLocation.property.address}, Unit ${prevLocation.unit.unit}`
      }

      // Format the move-out date nicely
      const moveOutDateText = historicalTenant.endDate
        ? formatDisplayDate(historicalTenant.endDate)
        : 'unknown date'

      // Build the returning tenant note
      let returningNote = 'Returning tenant.'
      if (previousLocationText) {
        returningNote += ` Previously resided at ${previousLocationText} until ${moveOutDateText}.`
      }

      // Create new tenant from historical data
      const newTenant = {
        name: historicalTenant.name,
        email: historicalTenant.email || '',
        phone: historicalTenant.phone || '',
        hasLease: true,
        leaseType: formData.leaseType,
        leaseStart: formData.leaseStart,
        leaseEnd: formData.leaseType === 'fixed' ? formData.leaseEnd : null,
        paymentFrequency: historicalTenant.paymentFrequency || 'monthly',
        rentDueDay: historicalTenant.rentDueDay || 1,
        monthlyRent: roundCurrency(formData.monthlyRent),
        securityDeposit: roundCurrency(formData.securityDeposit),
        roommates: historicalTenant.roommates || [],
        photos: [], // Don't copy photos - they may be outdated
        documents: [], // Don't copy documents - new lease needed
        notes: historicalTenant.notes
          ? `${returningNote}\n\nPrevious notes:\n${historicalTenant.notes}`
          : returningNote
      }

      addTenant(formData.unitId, newTenant)
      onClose()
    } catch (error) {
      console.error('Error moving tenant back in:', error)
      setErrors({ submit: 'Failed to move tenant back in. Please try again.' })
    } finally {
      setIsSaving(false)
    }
  }

  if (!historicalTenant) return null

  const selectedUnit = availableUnits.find(u => u.id === formData.unitId)

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Move Tenant Back In" size="md">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Tenant Info Banner */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <div className="font-semibold text-green-900">{historicalTenant.name}</div>
              <div className="text-sm text-green-700">
                {historicalTenant.email && (
                  <span className="flex items-center">
                    <Mail className="w-3 h-3 mr-1" />
                    {historicalTenant.email}
                  </span>
                )}
                {historicalTenant.phone && (
                  <span className="flex items-center">
                    <Phone className="w-3 h-3 mr-1" />
                    {historicalTenant.phone}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Unit Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Home className="w-4 h-4 inline mr-2" />
            Select New Unit *
          </label>
          {availableUnits.length === 0 ? (
            <div className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg p-3">
              No vacant units available. Please vacate a unit first or add a new unit.
            </div>
          ) : (
            <>
              <select
                value={formData.unitId}
                onChange={(e) => handleChange('unitId', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                  errors.unitId ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select a unit...</option>
                {availableUnits.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.propertyAddress} - {u.unit} ({u.beds} bed, {u.baths} bath) - {formatCurrency(u.rent, false)}/mo
                  </option>
                ))}
              </select>
              {errors.unitId && (
                <p className="text-sm text-red-600 mt-1">{errors.unitId}</p>
              )}
            </>
          )}
        </div>

        {/* Selected Unit Info */}
        {selectedUnit && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="text-sm font-medium text-blue-900">
              {selectedUnit.propertyAddress} - {selectedUnit.unit}
            </div>
            <div className="text-xs text-blue-700 mt-1">
              {selectedUnit.beds} bed, {selectedUnit.baths} bath
              {selectedUnit.sqft && ` • ${selectedUnit.sqft} sqft`}
              {' • '}{formatCurrency(selectedUnit.rent, false)}/mo
            </div>
          </div>
        )}

        {/* Lease Details */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">New Lease Details</h4>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Lease Type
            </label>
            <select
              value={formData.leaseType}
              onChange={(e) => handleChange('leaseType', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="month-to-month">Month-to-Month</option>
              <option value="fixed">Fixed-Term</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Lease Start *
              </label>
              <input
                type="date"
                value={formData.leaseStart}
                onChange={(e) => handleChange('leaseStart', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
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
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Lease End *
                </label>
                <input
                  type="date"
                  value={formData.leaseEnd}
                  onChange={(e) => handleChange('leaseEnd', e.target.value)}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                    errors.leaseEnd ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.leaseEnd && (
                  <p className="text-sm text-red-600 mt-1">{errors.leaseEnd}</p>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Monthly Rent ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.monthlyRent}
                onChange={(e) => handleChange('monthlyRent', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="1200"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Security Deposit ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.securityDeposit}
                onChange={(e) => handleChange('securityDeposit', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="1200"
              />
            </div>
          </div>
        </div>

        {/* Info Note */}
        <div className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3">
          <strong>Note:</strong> Contact information and roommates will be copied from the historical record.
          Photos and documents will not be copied - please upload new documents for the new lease.
        </div>

        {/* Error Message */}
        {errors.submit && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-600">{errors.submit}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving || availableUnits.length === 0}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            <MoveRight className="w-4 h-4" />
            <span>{isSaving ? 'Moving In...' : 'Move Back In'}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}
