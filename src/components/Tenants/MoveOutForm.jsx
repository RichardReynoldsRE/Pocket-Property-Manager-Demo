import { useState, useMemo, useEffect } from 'react'
import { useApp } from '../../contexts/AppContext'
import Modal from '../common/Modal'
import { LogOut, Calendar, DollarSign, FileText, AlertTriangle, Clock, MapPin, CreditCard, Plus } from 'lucide-react'
import { formatCurrency } from '../../utils/calculations'
import DepositDeductionForm from './DepositDeductionForm'

export default function MoveOutForm({ isOpen, onClose, unitId, tenant, unit, property }) {
  const { deleteTenant, updateTenant } = useApp()

  // Calculate existing deductions
  const existingDeductions = tenant?.depositDeductions || []
  const existingDeductionTotal = existingDeductions.reduce((sum, d) => sum + (d.amount || 0), 0)

  const [formData, setFormData] = useState({
    moveOutDate: new Date().toISOString().split('T')[0],
    reason: '',
    notes: '',
    // Deposit return info
    returnMethod: 'check',
    checkNumber: '',
    forwardingAddress: ''
  })

  const [showDeductionForm, setShowDeductionForm] = useState(false)
  const [localDeductions, setLocalDeductions] = useState(existingDeductions)
  const [editingDeduction, setEditingDeduction] = useState(null)

  const [errors, setErrors] = useState({})

  // Calculate totals
  const totalDeductions = localDeductions.reduce((sum, d) => sum + (d.amount || 0), 0)
  const refundAmount = (tenant?.securityDeposit || 0) - totalDeductions

  // Calculate 30-day deadline from move-out date
  const getReturnDeadline = () => {
    if (!formData.moveOutDate) return null
    const [year, month, day] = formData.moveOutDate.split('-').map(Number)
    const moveOut = new Date(year, month - 1, day)
    const deadline = new Date(moveOut)
    deadline.setDate(deadline.getDate() + 30)
    return deadline
  }

  const returnDeadline = getReturnDeadline()
  const deadlineStr = returnDeadline ? returnDeadline.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }) : ''

  // Deduction handlers
  const handleAddDeduction = (deduction) => {
    setLocalDeductions(prev => [...prev, deduction])
  }

  const handleEditDeduction = (deduction) => {
    setLocalDeductions(prev => prev.map(d => d.id === deduction.id ? deduction : d))
  }

  const handleDeleteDeduction = (deductionId) => {
    if (window.confirm('Are you sure you want to remove this deduction?')) {
      setLocalDeductions(prev => prev.filter(d => d.id !== deductionId))
    }
  }

  const getCategoryLabel = (category) => {
    const labels = {
      'damage': 'Damage Repair',
      'cleaning': 'Cleaning',
      'unpaid-rent': 'Unpaid Rent',
      'utilities': 'Unpaid Utilities',
      'other': 'Other'
    }
    return labels[category] || category
  }

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }))
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    // Validation
    const validationErrors = {}
    if (!formData.moveOutDate) {
      validationErrors.moveOutDate = 'Move-out date is required'
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    // Create deposit status
    const depositStatus = tenant?.securityDeposit > 0 ? {
      moveOutDate: formData.moveOutDate,
      returnDeadline: returnDeadline ? returnDeadline.toISOString().split('T')[0] : null,
      returnedDate: null,
      returnedAmount: refundAmount > 0 ? refundAmount : 0,
      returnMethod: formData.returnMethod,
      checkNumber: formData.checkNumber.trim(),
      mailedTo: formData.forwardingAddress.trim(),
      status: 'pending-return'
    } : null

    // Create move-out details to store with history
    const moveOutDetails = {
      moveOutDate: formData.moveOutDate,
      securityDeposit: tenant?.securityDeposit || 0,
      deductions: localDeductions,
      totalDeductions: totalDeductions,
      refundAmount: refundAmount > 0 ? refundAmount : 0,
      depositStatus: depositStatus,
      reason: formData.reason.trim(),
      notes: formData.notes.trim()
    }

    // Check if move-out date is in the future
    const [year, month, day] = formData.moveOutDate.split('-').map(Number)
    const moveOutDateObj = new Date(year, month - 1, day)
    const today = new Date()
    today.setHours(0, 0, 0, 0) // Compare dates only, not times

    if (moveOutDateObj > today) {
      // Future move-out: Schedule it but keep tenant active
      updateTenant(unitId, {
        depositDeductions: localDeductions,
        depositStatus: depositStatus,
        scheduledMoveOut: moveOutDetails
      })
    } else {
      // Today or past: Archive immediately
      // First update deductions, then archive
      updateTenant(unitId, {
        depositDeductions: localDeductions,
        depositStatus: depositStatus
      })
      deleteTenant(unitId, true, formData.moveOutDate, moveOutDetails)
    }

    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Move Out Tenant" size="md">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Warning Banner */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
            <div>
              <div className="font-medium text-amber-800">Moving Out: {tenant?.name}</div>
              <div className="text-sm text-amber-700 mt-1">
                {property?.address} - Unit {unit?.unit}
              </div>
              <div className="text-sm text-amber-600 mt-2">
                If the move-out date is today or in the past, the tenant will be archived immediately.
                If the date is in the future, the move-out will be scheduled.
              </div>
            </div>
          </div>
        </div>

        {/* Move-Out Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="w-4 h-4 inline mr-2" />
            Move-Out Date *
          </label>
          <input
            type="date"
            value={formData.moveOutDate}
            onChange={(e) => handleChange('moveOutDate', e.target.value)}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.moveOutDate ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.moveOutDate && (
            <p className="text-sm text-red-600 mt-1">{errors.moveOutDate}</p>
          )}
          <p className="text-xs text-gray-500 mt-1">
            The last day the tenant occupied the unit
          </p>
        </div>

        {/* Reason for Moving */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Reason for Moving (Optional)
          </label>
          <select
            value={formData.reason}
            onChange={(e) => handleChange('reason', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select a reason...</option>
            <option value="lease-ended">Lease Ended</option>
            <option value="early-termination">Early Termination</option>
            <option value="eviction">Eviction</option>
            <option value="bought-home">Bought a Home</option>
            <option value="relocation">Relocation</option>
            <option value="upgraded-unit">Upgraded to Another Unit</option>
            <option value="downsized">Downsized</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* Security Deposit Section */}
        {tenant?.securityDeposit > 0 && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-4">
            <h4 className="font-medium text-gray-900 flex items-center">
              <DollarSign className="w-4 h-4 mr-2" />
              Security Deposit Settlement
            </h4>

            {/* Summary Row */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-lg p-3 border border-gray-200">
                <div className="text-xs text-gray-500 mb-1">Original Deposit</div>
                <div className="text-lg font-semibold text-gray-900">
                  {formatCurrency(tenant.securityDeposit)}
                </div>
              </div>
              <div className="bg-white rounded-lg p-3 border border-gray-200">
                <div className="text-xs text-gray-500 mb-1">Deductions</div>
                <div className="text-lg font-semibold text-red-600">
                  -{formatCurrency(totalDeductions)}
                </div>
              </div>
              <div className="bg-white rounded-lg p-3 border border-gray-200">
                <div className="text-xs text-gray-500 mb-1">Refund Due</div>
                <div className={`text-lg font-semibold ${refundAmount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(refundAmount)}
                </div>
              </div>
            </div>

            {/* Deductions List */}
            {localDeductions.length > 0 && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Itemized Deductions
                </label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {localDeductions.map(deduction => (
                    <div key={deduction.id} className="flex items-center justify-between bg-white p-2 rounded border border-gray-200">
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {deduction.description}
                        </div>
                        <div className="text-xs text-gray-500">
                          {getCategoryLabel(deduction.category)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-2">
                        <span className="text-sm font-medium text-red-600">
                          -{formatCurrency(deduction.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDeduction(deduction)
                            setShowDeductionForm(true)
                          }}
                          className="p-1 text-gray-400 hover:text-blue-600"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDeduction(deduction.id)}
                          className="p-1 text-gray-400 hover:text-red-600"
                        >
                          <AlertTriangle className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add Deduction Button */}
            <button
              type="button"
              onClick={() => {
                setEditingDeduction(null)
                setShowDeductionForm(true)
              }}
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
            >
              <Plus className="w-4 h-4" />
              Add Deduction
            </button>

            {/* Return Deadline */}
            {formData.moveOutDate && (
              <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-blue-600 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-blue-800">30-Day Return Deadline</div>
                    <div className="text-sm text-blue-700">{deadlineStr}</div>
                    <div className="text-xs text-blue-600 mt-1">
                      Maine law requires return of security deposit within 30 days
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Return Method */}
            <div className="space-y-3 pt-2 border-t border-gray-200">
              <label className="block text-sm font-medium text-gray-700">
                <CreditCard className="w-4 h-4 inline mr-2" />
                Return Method
              </label>
              <div className="flex gap-2">
                {['check', 'cash', 'transfer'].map(method => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => handleChange('returnMethod', method)}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                      formData.returnMethod === method
                        ? 'bg-blue-600 text-white'
                        : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {method === 'check' ? 'Check' : method === 'cash' ? 'Cash' : 'Transfer'}
                  </button>
                ))}
              </div>

              {formData.returnMethod === 'check' && (
                <input
                  type="text"
                  value={formData.checkNumber}
                  onChange={(e) => handleChange('checkNumber', e.target.value)}
                  placeholder="Check number (optional)"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-2" />
                  Forwarding Address
                </label>
                <textarea
                  value={formData.forwardingAddress}
                  onChange={(e) => handleChange('forwardingAddress', e.target.value)}
                  rows={2}
                  placeholder="Enter tenant's forwarding address for mailing..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FileText className="w-4 h-4 inline mr-2" />
            Additional Notes (Optional)
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="Any additional notes about the move-out..."
          />
        </div>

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
            className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Complete Move-Out</span>
          </button>
        </div>
      </form>

      {/* Deduction Form Modal */}
      <DepositDeductionForm
        isOpen={showDeductionForm}
        onClose={() => {
          setShowDeductionForm(false)
          setEditingDeduction(null)
        }}
        onSave={(deduction) => {
          if (editingDeduction) {
            handleEditDeduction(deduction)
          } else {
            handleAddDeduction(deduction)
          }
        }}
        existingDeduction={editingDeduction}
        maxAmount={refundAmount > 0 ? refundAmount + (editingDeduction?.amount || 0) : tenant?.securityDeposit}
      />
    </Modal>
  )
}
