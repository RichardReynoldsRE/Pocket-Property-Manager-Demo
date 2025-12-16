import { useState, useEffect } from 'react'
import { useApp } from '../../contexts/AppContext'
import Modal from '../common/Modal'
import {
  DollarSign, Calendar, User, Building, FileText, TrendingUp,
  Save, X, AlertTriangle, Calculator, Hammer
} from 'lucide-react'
import { formatCurrency } from '../../utils/calculations'
import { formatDisplayDate } from '../../utils/helpers'

export default function SellPropertyForm({ isOpen, onClose, property, onSold }) {
  const { sellProperty } = useApp()

  // Calculate total logged improvements from property
  const loggedImprovements = property?.improvements || []
  const totalLoggedImprovements = loggedImprovements.reduce((sum, imp) => sum + (imp.cost || 0), 0)

  const [formData, setFormData] = useState({
    salePrice: '',
    saleDate: new Date().toISOString().split('T')[0],
    buyerName: '',
    buyerContact: '',
    agentName: '',
    agentCommission: '',
    closingCosts: '',
    improvements: totalLoggedImprovements > 0 ? totalLoggedImprovements.toString() : '',
    notes: ''
  })

  // Update improvements field when property changes
  useEffect(() => {
    if (property && isOpen) {
      const propImprovements = property.improvements || []
      const total = propImprovements.reduce((sum, imp) => sum + (imp.cost || 0), 0)
      setFormData(prev => ({
        ...prev,
        improvements: total > 0 ? total.toString() : prev.improvements
      }))
    }
  }, [property, isOpen])

  const [errors, setErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  // Calculate preview financials
  const purchasePrice = property?.purchasePrice || 0
  const salePrice = parseFloat(formData.salePrice) || 0
  const closingCosts = parseFloat(formData.closingCosts) || 0
  const agentCommission = parseFloat(formData.agentCommission) || 0
  const improvements = parseFloat(formData.improvements) || 0
  const totalClosingCosts = closingCosts + agentCommission
  const totalInvested = purchasePrice + improvements
  const netProceeds = salePrice - totalClosingCosts
  const grossProfit = salePrice - purchasePrice
  const netProfit = netProceeds - totalInvested

  // Calculate holding period
  const purchaseDate = property?.purchaseDate ? new Date(property.purchaseDate) : null
  const saleDate = formData.saleDate ? new Date(formData.saleDate) : new Date()
  const holdingPeriodDays = purchaseDate ? Math.floor((saleDate - purchaseDate) / (1000 * 60 * 60 * 24)) : null
  const holdingPeriodYears = holdingPeriodDays ? (holdingPeriodDays / 365).toFixed(1) : null

  // Calculate ROI
  const roi = totalInvested > 0 ? ((netProfit / totalInvested) * 100).toFixed(2) : 0
  const annualizedRoi = holdingPeriodYears && parseFloat(holdingPeriodYears) > 0
    ? (roi / parseFloat(holdingPeriodYears)).toFixed(2)
    : roi

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validation
    const validationErrors = {}
    if (!formData.salePrice || parseFloat(formData.salePrice) <= 0) {
      validationErrors.salePrice = 'Sale price is required'
    }
    if (!formData.saleDate) {
      validationErrors.saleDate = 'Sale date is required'
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSaving(true)

    try {
      const saleDetails = {
        salePrice: parseFloat(formData.salePrice),
        saleDate: formData.saleDate,
        buyerName: formData.buyerName.trim(),
        buyerContact: formData.buyerContact.trim(),
        agentName: formData.agentName.trim(),
        agentCommission: parseFloat(formData.agentCommission) || 0,
        closingCosts: (parseFloat(formData.closingCosts) || 0) + (parseFloat(formData.agentCommission) || 0),
        improvements: parseFloat(formData.improvements) || 0,
        notes: formData.notes.trim()
      }

      sellProperty(property.id, saleDetails)

      if (onSold) {
        onSold()
      }
      onClose()
    } catch (error) {
      console.error('Error selling property:', error)
      setErrors({ submit: 'Failed to record sale. Please try again.' })
    } finally {
      setIsSaving(false)
    }
  }

  if (!property) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Sell Property"
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Property Info Header */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <Building className="w-8 h-8 text-blue-600" />
            <div>
              <div className="font-semibold text-blue-900">{property.name || property.address}</div>
              <div className="text-sm text-blue-700">
                {property.address}
                {property.city && `, ${property.city}`}
                {property.state && `, ${property.state}`}
              </div>
              {purchasePrice > 0 && (
                <div className="text-sm text-blue-600 mt-1">
                  Purchase Price: {formatCurrency(purchasePrice, false)}
                  {property.purchaseDate && ` • Purchased: ${formatDisplayDate(property.purchaseDate)}`}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sale Details */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <DollarSign className="w-5 h-5 mr-2 text-green-600" />
            Sale Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sale Price ($) *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.salePrice}
                onChange={(e) => handleChange('salePrice', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.salePrice ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="350000"
              />
              {errors.salePrice && (
                <p className="text-sm text-red-600 mt-1">{errors.salePrice}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sale Date *
              </label>
              <input
                type="date"
                value={formData.saleDate}
                onChange={(e) => handleChange('saleDate', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.saleDate ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.saleDate && (
                <p className="text-sm text-red-600 mt-1">{errors.saleDate}</p>
              )}
            </div>
          </div>
        </div>

        {/* Buyer Information */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <User className="w-5 h-5 mr-2 text-blue-600" />
            Buyer Information (Optional)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Buyer Name
              </label>
              <input
                type="text"
                value={formData.buyerName}
                onChange={(e) => handleChange('buyerName', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="John Smith"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Buyer Contact
              </label>
              <input
                type="text"
                value={formData.buyerContact}
                onChange={(e) => handleChange('buyerContact', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Phone or email"
              />
            </div>
          </div>
        </div>

        {/* Costs & Fees */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Calculator className="w-5 h-5 mr-2 text-orange-600" />
            Costs & Fees
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Agent Name
              </label>
              <input
                type="text"
                value={formData.agentName}
                onChange={(e) => handleChange('agentName', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Jane Realtor"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Agent Commission ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.agentCommission}
                onChange={(e) => handleChange('agentCommission', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="21000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Other Closing Costs ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.closingCosts}
                onChange={(e) => handleChange('closingCosts', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="5000"
              />
              <p className="text-xs text-gray-500 mt-1">Title fees, transfer taxes, etc.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total Improvements ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.improvements}
                onChange={(e) => handleChange('improvements', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="15000"
              />
              {loggedImprovements.length > 0 ? (
                <div className="flex items-center space-x-1 mt-1">
                  <Hammer className="w-3 h-3 text-green-600" />
                  <p className="text-xs text-green-600">
                    Auto-filled from {loggedImprovements.length} logged improvement{loggedImprovements.length !== 1 ? 's' : ''} ({formatCurrency(totalLoggedImprovements, false)})
                  </p>
                </div>
              ) : (
                <p className="text-xs text-gray-500 mt-1">Capital improvements made during ownership</p>
              )}
            </div>
          </div>
        </div>

        {/* Notes */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <FileText className="w-5 h-5 mr-2 text-gray-600" />
            Notes
          </h3>
          <textarea
            value={formData.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            rows="3"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Any additional notes about the sale..."
          />
        </div>

        {/* Financial Preview */}
        {salePrice > 0 && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
              Financial Summary
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="bg-white rounded-lg p-3 border border-gray-200">
                <div className="text-xs text-gray-500 mb-1">Sale Price</div>
                <div className="text-lg font-bold text-gray-900">{formatCurrency(salePrice, false)}</div>
              </div>
              <div className="bg-white rounded-lg p-3 border border-gray-200">
                <div className="text-xs text-gray-500 mb-1">Total Closing Costs</div>
                <div className="text-lg font-bold text-red-600">-{formatCurrency(totalClosingCosts, false)}</div>
              </div>
              <div className="bg-white rounded-lg p-3 border border-gray-200">
                <div className="text-xs text-gray-500 mb-1">Net Proceeds</div>
                <div className="text-lg font-bold text-gray-900">{formatCurrency(netProceeds, false)}</div>
              </div>
              <div className="bg-white rounded-lg p-3 border border-gray-200">
                <div className="text-xs text-gray-500 mb-1">Total Invested</div>
                <div className="text-lg font-bold text-gray-900">{formatCurrency(totalInvested, false)}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className={`bg-white rounded-lg p-3 border-2 ${grossProfit >= 0 ? 'border-green-200' : 'border-red-200'}`}>
                <div className="text-xs text-gray-500 mb-1">Gross Profit</div>
                <div className={`text-lg font-bold ${grossProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {grossProfit >= 0 ? '+' : ''}{formatCurrency(grossProfit, false)}
                </div>
              </div>
              <div className={`bg-white rounded-lg p-3 border-2 ${netProfit >= 0 ? 'border-green-200' : 'border-red-200'}`}>
                <div className="text-xs text-gray-500 mb-1">Net Profit</div>
                <div className={`text-lg font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {netProfit >= 0 ? '+' : ''}{formatCurrency(netProfit, false)}
                </div>
              </div>
              <div className={`bg-white rounded-lg p-3 border-2 ${roi >= 0 ? 'border-green-200' : 'border-red-200'}`}>
                <div className="text-xs text-gray-500 mb-1">Total ROI</div>
                <div className={`text-lg font-bold ${roi >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {roi >= 0 ? '+' : ''}{roi}%
                </div>
              </div>
              {holdingPeriodYears && (
                <div className="bg-white rounded-lg p-3 border border-gray-200">
                  <div className="text-xs text-gray-500 mb-1">Holding Period</div>
                  <div className="text-lg font-bold text-gray-900">{holdingPeriodYears} years</div>
                </div>
              )}
            </div>

            {holdingPeriodYears && parseFloat(holdingPeriodYears) > 0 && (
              <div className="mt-4 text-center">
                <span className="text-sm text-gray-600">Annualized ROI: </span>
                <span className={`text-lg font-bold ${annualizedRoi >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {annualizedRoi >= 0 ? '+' : ''}{annualizedRoi}%
                </span>
                <span className="text-sm text-gray-600"> per year</span>
              </div>
            )}
          </div>
        )}

        {/* Warning */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-medium text-amber-800">Please confirm sale details</div>
            <p className="text-sm text-amber-700 mt-1">
              The property will be moved to your "Sold Properties" section with all associated data preserved for historical records.
              Active tenants will be archived. You can restore the property later from the Sold section if needed.
            </p>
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
            className="flex items-center space-x-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Recording Sale...' : 'Record Sale'}</span>
          </button>
        </div>
      </form>
    </Modal>
  )
}
