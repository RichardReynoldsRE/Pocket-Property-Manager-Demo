import { useState, useMemo, useRef } from 'react'
import { useApp } from '../../contexts/AppContext'
import {
  Shield, FileText, Building, User, Calendar,
  DollarSign, Printer, ChevronDown, ChevronUp, Plus, Trash2,
  AlertTriangle, Clock, MapPin, CheckCircle
} from 'lucide-react'

const DEDUCTION_CATEGORIES = [
  { id: 'damage', label: 'Damage Repair' },
  { id: 'cleaning', label: 'Cleaning' },
  { id: 'unpaid-rent', label: 'Unpaid Rent' },
  { id: 'utilities', label: 'Unpaid Utilities' },
  { id: 'other', label: 'Other' }
]

export default function SecurityDepositItemization() {
  const { properties, tenants, archivedTenants, settings } = useApp()
  const printRef = useRef(null)

  // Form state
  const [selectedTenantId, setSelectedTenantId] = useState('')
  const [statementDate, setStatementDate] = useState(new Date().toISOString().split('T')[0])
  const [tenantName, setTenantName] = useState('')
  const [propertyAddress, setPropertyAddress] = useState('')
  const [forwardingAddress, setForwardingAddress] = useState('')
  const [moveOutDate, setMoveOutDate] = useState('')
  const [depositAmount, setDepositAmount] = useState('')
  const [landlordName, setLandlordName] = useState(settings?.landlordName || '')
  const [landlordAddress, setLandlordAddress] = useState(settings?.landlordAddress || '')

  // Deductions
  const [deductions, setDeductions] = useState([])
  const [newDeduction, setNewDeduction] = useState({
    category: 'damage',
    description: '',
    amount: ''
  })

  // UI state
  const [showPreview, setShowPreview] = useState(false)
  const [showDeductionForm, setShowDeductionForm] = useState(false)

  // Get all tenants (current with deposits + recently archived with deposits)
  const eligibleTenants = useMemo(() => {
    const tenantList = []

    // Current tenants with security deposits
    properties.forEach(property => {
      property.units?.forEach(unit => {
        const tenant = tenants[unit.id]
        if (tenant?.name && tenant?.securityDeposit > 0) {
          tenantList.push({
            id: unit.id,
            type: 'current',
            name: tenant.name,
            propertyAddress: property.address,
            city: property.city,
            state: property.state,
            zip: property.zip,
            unitName: unit.unit,
            securityDeposit: tenant.securityDeposit,
            moveOutDate: tenant.scheduledMoveOut?.moveOutDate || tenant.depositStatus?.moveOutDate || '',
            depositDeductions: tenant.depositDeductions || [],
            depositStatus: tenant.depositStatus,
            forwardingAddress: tenant.depositStatus?.mailedTo || ''
          })
        }
      })
    })

    // Archived tenants (last 90 days) with deposits
    const ninetyDaysAgo = new Date()
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90)

    archivedTenants?.forEach(archived => {
      if (archived.securityDeposit > 0) {
        const archiveDate = new Date(archived.archivedAt || archived.moveOutDate)
        if (archiveDate >= ninetyDaysAgo) {
          tenantList.push({
            id: `archived-${archived.id || archived.name}`,
            type: 'archived',
            name: archived.name,
            propertyAddress: archived.propertyAddress || '',
            city: archived.city || '',
            state: archived.state || '',
            zip: archived.zip || '',
            unitName: archived.unitName || '',
            securityDeposit: archived.securityDeposit,
            moveOutDate: archived.moveOutDate || '',
            depositDeductions: archived.depositDeductions || archived.moveOutDetails?.deductions || [],
            depositStatus: archived.depositStatus || archived.moveOutDetails?.depositStatus,
            forwardingAddress: archived.depositStatus?.mailedTo || archived.moveOutDetails?.depositStatus?.mailedTo || ''
          })
        }
      }
    })

    return tenantList
  }, [properties, tenants, archivedTenants])

  // Handle tenant selection
  const handleTenantSelect = (tenantId) => {
    setSelectedTenantId(tenantId)
    if (tenantId) {
      const tenant = eligibleTenants.find(t => t.id === tenantId)
      if (tenant) {
        setTenantName(tenant.name)
        const fullAddress = `${tenant.propertyAddress}${tenant.unitName !== 'Main' && tenant.unitName !== 'Single' ? `, ${tenant.unitName}` : ''}, ${tenant.city}, ${tenant.state} ${tenant.zip}`
        setPropertyAddress(fullAddress)
        setDepositAmount(tenant.securityDeposit.toString())
        setMoveOutDate(tenant.moveOutDate || '')
        setForwardingAddress(tenant.forwardingAddress || '')
        setDeductions(tenant.depositDeductions || [])
      }
    }
  }

  // Calculate totals
  const totalDeductions = deductions.reduce((sum, d) => sum + (parseFloat(d.amount) || 0), 0)
  const refundAmount = (parseFloat(depositAmount) || 0) - totalDeductions

  // Calculate deadline
  const getDeadlineInfo = () => {
    if (!moveOutDate) return null
    const [year, month, day] = moveOutDate.split('-').map(Number)
    const moveOut = new Date(year, month - 1, day)
    const deadline = new Date(moveOut)
    deadline.setDate(deadline.getDate() + 30)

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const daysRemaining = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24))

    return {
      deadline,
      deadlineStr: deadline.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      daysRemaining,
      isOverdue: daysRemaining < 0,
      isUrgent: daysRemaining >= 0 && daysRemaining <= 7
    }
  }

  const deadlineInfo = getDeadlineInfo()

  // Add deduction
  const handleAddDeduction = () => {
    if (!newDeduction.description.trim() || !newDeduction.amount) return

    setDeductions(prev => [...prev, {
      id: `deduction-${Date.now()}`,
      category: newDeduction.category,
      description: newDeduction.description.trim(),
      amount: parseFloat(newDeduction.amount) || 0,
      date: new Date().toISOString().split('T')[0]
    }])

    setNewDeduction({ category: 'damage', description: '', amount: '' })
    setShowDeductionForm(false)
  }

  // Remove deduction
  const handleRemoveDeduction = (id) => {
    setDeductions(prev => prev.filter(d => d.id !== id))
  }

  // Format helpers
  const formatDate = (dateStr) => {
    if (!dateStr) return '________________'
    const [year, month, day] = dateStr.split('-').map(Number)
    const date = new Date(year, month - 1, day)
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  }

  const formatCurrency = (value) => {
    const num = parseFloat(value) || 0
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(num)
  }

  const getCategoryLabel = (categoryId) => {
    return DEDUCTION_CATEGORIES.find(c => c.id === categoryId)?.label || categoryId
  }

  // Print function
  const handlePrint = () => {
    const printContent = printRef.current
    const printWindow = window.open('', '_blank')

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Security Deposit Itemization Statement</title>
        <style>
          @page {
            margin: 0.75in;
          }
          @media print {
            body { margin: 0; }
            .page {
              box-shadow: none;
              padding: 0;
              max-width: none;
            }
          }
          * { box-sizing: border-box; }
          body {
            font-family: Arial, sans-serif;
            font-size: 11pt;
            line-height: 1.4;
            color: #000;
            margin: 0;
            padding: 0;
          }
          .page {
            max-width: 8.5in;
            margin: 0 auto;
            padding: 0.5in;
            background: #fff;
          }
          h1 {
            text-align: center;
            font-size: 14pt;
            font-weight: bold;
            margin: 0 0 20px 0;
            text-transform: uppercase;
          }
          .header-info {
            margin-bottom: 20px;
          }
          .header-info p {
            margin: 4px 0;
          }
          .section {
            margin: 20px 0;
          }
          .section-title {
            font-weight: bold;
            font-size: 12pt;
            margin-bottom: 10px;
            border-bottom: 1px solid #000;
            padding-bottom: 5px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
          }
          th, td {
            border: 1px solid #000;
            padding: 8px;
            text-align: left;
          }
          th {
            background-color: #f0f0f0;
            font-weight: bold;
          }
          .amount-col {
            text-align: right;
            width: 120px;
          }
          .summary-row {
            font-weight: bold;
          }
          .total-row {
            font-weight: bold;
            background-color: #f0f0f0;
          }
          .refund-row {
            font-weight: bold;
            font-size: 12pt;
          }
          .signature-section {
            margin-top: 40px;
          }
          .signature-line {
            margin: 30px 0 5px 0;
            border-bottom: 1px solid #000;
            width: 300px;
          }
          .signature-label {
            font-size: 10pt;
            color: #666;
          }
          .legal-notice {
            margin-top: 30px;
            padding: 15px;
            border: 1px solid #666;
            background-color: #f9f9f9;
            font-size: 10pt;
          }
          .deadline-notice {
            margin-top: 20px;
            padding: 10px;
            border: 2px solid #000;
            font-weight: bold;
          }
        </style>
      </head>
      <body>
        ${printContent.innerHTML}
      </body>
      </html>
    `)

    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => {
      printWindow.print()
    }, 250)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <Shield className="w-8 h-8 text-blue-600" />
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Security Deposit Itemization</h2>
          <p className="text-gray-600 mt-1">Generate an itemized security deposit statement (Maine)</p>
        </div>
      </div>

      {/* Maine Law Info */}
      <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-blue-900">Maine Security Deposit Law (14 M.R.S. § 6033)</p>
            <ul className="text-sm text-blue-800 mt-2 space-y-1">
              <li>Landlord must return security deposit within <strong>30 days</strong> after termination of tenancy</li>
              <li>Must provide an <strong>itemized written statement</strong> of any deductions</li>
              <li>Allowable deductions: unpaid rent, damage beyond normal wear and tear, cleaning costs, other lease violations</li>
              <li>Failure to comply may result in forfeiture of right to withhold any portion of the deposit</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Section */}
        <div className="space-y-4">
          {/* Tenant Selection */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <User className="w-4 h-4 mr-2 text-blue-600" />
              Tenant Information
            </h3>

            {eligibleTenants.length > 0 && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Import from Tenant
                </label>
                <select
                  value={selectedTenantId}
                  onChange={(e) => handleTenantSelect(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">-- Select tenant --</option>
                  <optgroup label="Current Tenants">
                    {eligibleTenants.filter(t => t.type === 'current').map(tenant => (
                      <option key={tenant.id} value={tenant.id}>
                        {tenant.name} - {tenant.propertyAddress}
                      </option>
                    ))}
                  </optgroup>
                  {eligibleTenants.filter(t => t.type === 'archived').length > 0 && (
                    <optgroup label="Recently Moved Out">
                      {eligibleTenants.filter(t => t.type === 'archived').map(tenant => (
                        <option key={tenant.id} value={tenant.id}>
                          {tenant.name} - {tenant.propertyAddress}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tenant Name(s)
                </label>
                <input
                  type="text"
                  value={tenantName}
                  onChange={(e) => setTenantName(e.target.value)}
                  placeholder="John Doe and Jane Doe"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Rental Property Address
                </label>
                <input
                  type="text"
                  value={propertyAddress}
                  onChange={(e) => setPropertyAddress(e.target.value)}
                  placeholder="123 Main St, Apt 2, Portland, ME 04101"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Forwarding Address
                </label>
                <textarea
                  value={forwardingAddress}
                  onChange={(e) => setForwardingAddress(e.target.value)}
                  rows={2}
                  placeholder="Tenant's new address for mailing statement..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
            </div>
          </div>

          {/* Deposit Details */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <DollarSign className="w-4 h-4 mr-2 text-blue-600" />
              Deposit Details
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Statement Date
                  </label>
                  <input
                    type="date"
                    value={statementDate}
                    onChange={(e) => setStatementDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Move-Out Date
                  </label>
                  <input
                    type="date"
                    value={moveOutDate}
                    onChange={(e) => setMoveOutDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Original Security Deposit
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* Deadline Alert */}
              {deadlineInfo && (
                <div className={`rounded-lg p-3 border ${
                  deadlineInfo.isOverdue
                    ? 'bg-red-50 border-red-300'
                    : deadlineInfo.isUrgent
                      ? 'bg-amber-50 border-amber-300'
                      : 'bg-green-50 border-green-300'
                }`}>
                  <div className="flex items-start gap-2">
                    <Clock className={`w-4 h-4 mt-0.5 ${
                      deadlineInfo.isOverdue
                        ? 'text-red-600'
                        : deadlineInfo.isUrgent
                          ? 'text-amber-600'
                          : 'text-green-600'
                    }`} />
                    <div>
                      <div className={`text-sm font-medium ${
                        deadlineInfo.isOverdue
                          ? 'text-red-800'
                          : deadlineInfo.isUrgent
                            ? 'text-amber-800'
                            : 'text-green-800'
                      }`}>
                        30-Day Return Deadline: {deadlineInfo.deadlineStr}
                      </div>
                      <div className={`text-xs mt-1 ${
                        deadlineInfo.isOverdue
                          ? 'text-red-700'
                          : deadlineInfo.isUrgent
                            ? 'text-amber-700'
                            : 'text-green-700'
                      }`}>
                        {deadlineInfo.isOverdue
                          ? `OVERDUE by ${Math.abs(deadlineInfo.daysRemaining)} days!`
                          : deadlineInfo.isUrgent
                            ? `Only ${deadlineInfo.daysRemaining} days remaining!`
                            : `${deadlineInfo.daysRemaining} days remaining`
                        }
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Deductions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center justify-between">
              <span className="flex items-center">
                <FileText className="w-4 h-4 mr-2 text-blue-600" />
                Itemized Deductions
              </span>
              <button
                onClick={() => setShowDeductionForm(!showDeductionForm)}
                className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add Deduction
              </button>
            </h3>

            {/* Add Deduction Form */}
            {showDeductionForm && (
              <div className="mb-4 p-3 bg-gray-50 rounded-lg space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={newDeduction.category}
                    onChange={(e) => setNewDeduction(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {DEDUCTION_CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    value={newDeduction.description}
                    onChange={(e) => setNewDeduction(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe the deduction..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Amount
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="number"
                      value={newDeduction.amount}
                      onChange={(e) => setNewDeduction(prev => ({ ...prev, amount: e.target.value }))}
                      className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      step="0.01"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleAddDeduction}
                    className="flex-1 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => setShowDeductionForm(false)}
                    className="flex-1 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Deductions List */}
            {deductions.length > 0 ? (
              <div className="space-y-2">
                {deductions.map(deduction => (
                  <div key={deduction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">
                        {deduction.description}
                      </div>
                      <div className="text-xs text-gray-500">
                        {getCategoryLabel(deduction.category)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-red-600">
                        -{formatCurrency(deduction.amount)}
                      </span>
                      <button
                        onClick={() => handleRemoveDeduction(deduction.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}

                {/* Totals */}
                <div className="pt-3 border-t border-gray-200 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Original Deposit:</span>
                    <span className="font-medium">{formatCurrency(depositAmount)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Deductions:</span>
                    <span className="font-medium text-red-600">-{formatCurrency(totalDeductions)}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold pt-2 border-t border-gray-200">
                    <span className="text-gray-900">Amount to Return:</span>
                    <span className={refundAmount >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {formatCurrency(refundAmount)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">
                No deductions added. Full deposit will be returned.
              </p>
            )}
          </div>

          {/* Landlord Info */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <Building className="w-4 h-4 mr-2 text-blue-600" />
              Landlord Information
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Landlord/Agent Name
                </label>
                <input
                  type="text"
                  value={landlordName}
                  onChange={(e) => setLandlordName(e.target.value)}
                  placeholder="Your name or company name"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Landlord Address
                </label>
                <input
                  type="text"
                  value={landlordAddress}
                  onChange={(e) => setLandlordAddress(e.target.value)}
                  placeholder="Your mailing address"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="flex-1 py-3 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4" />
              {showPreview ? 'Hide Preview' : 'Show Preview'}
            </button>
            <button
              onClick={handlePrint}
              className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print Statement
            </button>
          </div>
        </div>

        {/* Preview Section */}
        <div className={`${showPreview ? 'block' : 'hidden lg:block'}`}>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4">Document Preview</h3>

            <div
              ref={printRef}
              className="bg-white border border-gray-300 p-8 text-sm leading-relaxed overflow-auto max-h-[800px]"
              style={{ fontFamily: 'Arial, sans-serif' }}
            >
              <div className="page">
                <h1 className="text-center font-bold text-base mb-6" style={{ textTransform: 'uppercase' }}>
                  Security Deposit Itemization Statement
                </h1>

                <div className="header-info mb-6">
                  <p className="mb-1"><strong>Date:</strong> {formatDate(statementDate)}</p>
                  <p className="mb-1"><strong>Tenant(s):</strong> {tenantName || '________________________________'}</p>
                  <p className="mb-1"><strong>Rental Property:</strong> {propertyAddress || '________________________________'}</p>
                  <p className="mb-1"><strong>Move-Out Date:</strong> {formatDate(moveOutDate)}</p>
                  {forwardingAddress && (
                    <p className="mb-1"><strong>Forwarding Address:</strong> {forwardingAddress}</p>
                  )}
                </div>

                <div className="section">
                  <div className="section-title">Security Deposit Summary</div>
                  <table className="w-full border-collapse mb-4">
                    <tbody>
                      <tr>
                        <td className="border border-black p-2">Original Security Deposit Received</td>
                        <td className="border border-black p-2 text-right w-32">{formatCurrency(depositAmount)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="section">
                  <div className="section-title">Itemized Deductions</div>
                  {deductions.length > 0 ? (
                    <table className="w-full border-collapse mb-4">
                      <thead>
                        <tr>
                          <th className="border border-black p-2 bg-gray-100 text-left">Category</th>
                          <th className="border border-black p-2 bg-gray-100 text-left">Description</th>
                          <th className="border border-black p-2 bg-gray-100 text-right w-32">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {deductions.map((d, i) => (
                          <tr key={i}>
                            <td className="border border-black p-2">{getCategoryLabel(d.category)}</td>
                            <td className="border border-black p-2">{d.description}</td>
                            <td className="border border-black p-2 text-right">{formatCurrency(d.amount)}</td>
                          </tr>
                        ))}
                        <tr className="font-bold bg-gray-100">
                          <td colSpan={2} className="border border-black p-2 text-right">Total Deductions:</td>
                          <td className="border border-black p-2 text-right">{formatCurrency(totalDeductions)}</td>
                        </tr>
                      </tbody>
                    </table>
                  ) : (
                    <p className="mb-4 italic">No deductions. Full deposit to be returned.</p>
                  )}
                </div>

                <div className="section">
                  <table className="w-full border-collapse mb-4">
                    <tbody>
                      <tr className="font-bold text-base">
                        <td className="border-2 border-black p-3 bg-gray-100">AMOUNT TO BE RETURNED TO TENANT</td>
                        <td className="border-2 border-black p-3 bg-gray-100 text-right w-32">
                          {formatCurrency(refundAmount)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {deadlineInfo && (
                  <div className="deadline-notice mb-6" style={{ border: '2px solid #000', padding: '10px' }}>
                    <strong>NOTICE:</strong> Per Maine law (14 M.R.S. § 6033), the security deposit balance
                    must be returned within 30 days of the termination of tenancy.
                    <br />
                    <strong>Return Deadline:</strong> {deadlineInfo.deadlineStr}
                  </div>
                )}

                <div className="legal-notice" style={{ border: '1px solid #666', backgroundColor: '#f9f9f9', padding: '15px', marginTop: '20px', fontSize: '10pt' }}>
                  <strong>Maine Law Requirements (14 M.R.S. § 6033):</strong>
                  <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                    <li>Security deposit must be returned within 30 days after termination of tenancy</li>
                    <li>This itemized statement must accompany any deductions from the deposit</li>
                    <li>Deductions are limited to: unpaid rent, damage beyond normal wear and tear, and other amounts owed under the lease</li>
                    <li>Landlord forfeits the right to withhold any portion if statement is not provided within 30 days</li>
                  </ul>
                </div>

                <div className="signature-section" style={{ marginTop: '40px' }}>
                  <p><strong>Landlord/Agent:</strong></p>
                  <p style={{ marginTop: '5px' }}>{landlordName || '________________________________'}</p>
                  <p>{landlordAddress || '________________________________'}</p>

                  <div style={{ marginTop: '30px', borderBottom: '1px solid #000', width: '300px' }}></div>
                  <p style={{ fontSize: '10pt', color: '#666' }}>Signature</p>

                  <div style={{ marginTop: '20px', borderBottom: '1px solid #000', width: '300px' }}></div>
                  <p style={{ fontSize: '10pt', color: '#666' }}>Date</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
