import { useState, useMemo, useRef } from 'react'
import { useApp } from '../../contexts/AppContext'
import {
  DollarSign, FileText, Building, User, Calendar,
  Printer, ChevronDown, ChevronUp, Info, TrendingUp, AlertTriangle, Percent
} from 'lucide-react'

export default function RentIncreaseNotice() {
  const { properties, tenants, settings } = useApp()
  const printRef = useRef(null)

  // Form state
  const [selectedUnitId, setSelectedUnitId] = useState('')
  const [noticeDate, setNoticeDate] = useState(new Date().toISOString().split('T')[0])
  const [tenantName, setTenantName] = useState('')
  const [tenantFirstName, setTenantFirstName] = useState('')
  const [tenantAddress, setTenantAddress] = useState('')
  const [propertyAddress, setPropertyAddress] = useState('')
  const [currentRent, setCurrentRent] = useState('')
  const [newRent, setNewRent] = useState('')
  const [increaseMethod, setIncreaseMethod] = useState('direct') // 'direct', 'dollar', 'percent'
  const [increaseAmount, setIncreaseAmount] = useState('')
  const [effectiveDate, setEffectiveDate] = useState('')
  const [responseDays, setResponseDays] = useState(45)
  const [isProtectedTenant, setIsProtectedTenant] = useState(false)

  // Landlord info
  const [landlordName, setLandlordName] = useState(settings?.landlordName || '')
  const [landlordTitle, setLandlordTitle] = useState('Landlord')
  const [landlordAddress, setLandlordAddress] = useState(settings?.landlordAddress || '')
  const [landlordPhone, setLandlordPhone] = useState(settings?.landlordPhone || '')

  // UI state
  const [showPreview, setShowPreview] = useState(false)
  const [showLandlordSection, setShowLandlordSection] = useState(true)

  // Get all units with tenant info
  const allUnits = useMemo(() => {
    const units = []
    properties.forEach(property => {
      property.units?.forEach(unit => {
        const tenant = tenants[unit.id]
        if (tenant?.name) {
          const rentAmount = tenant?.rentOverride || unit.rent || unit.baseRent || 0
          units.push({
            id: unit.id,
            propertyId: property.id,
            address: property.address,
            city: property.city,
            state: property.state,
            zip: property.zip,
            unitName: unit.unit,
            tenantName: tenant.name,
            roommates: tenant.roommates || [],
            rent: rentAmount,
            leaseStart: tenant.leaseStart,
            leaseEnd: tenant.leaseEnd
          })
        }
      })
    })
    return units
  }, [properties, tenants])

  // Handle unit selection
  const handleUnitSelect = (unitId) => {
    setSelectedUnitId(unitId)
    if (unitId) {
      const unit = allUnits.find(u => u.id === unitId)
      if (unit) {
        // Build tenant name with roommates
        let names = unit.tenantName
        if (unit.roommates && unit.roommates.length > 0) {
          const roommateNames = unit.roommates
            .filter(rm => rm.name && rm.name.trim())
            .map(rm => rm.name.trim())
          if (roommateNames.length > 0) {
            names += ', ' + roommateNames.join(', ')
          }
        }
        setTenantName(names)

        // Get first name for greeting
        const firstName = unit.tenantName.split(' ')[0]
        setTenantFirstName(firstName)

        // Set tenant/property address
        const streetAddress = `${unit.address}${unit.unitName !== 'Main' && unit.unitName !== 'Single' ? `, ${unit.unitName}` : ''}`
        const fullAddress = `${streetAddress}, ${unit.city}, ${unit.state} ${unit.zip}`
        setTenantAddress(fullAddress)
        setPropertyAddress(fullAddress)

        // Set current rent
        setCurrentRent(unit.rent.toString())

        // Calculate default effective date (45 days from today for at-will)
        const today = new Date()
        const defaultEffective = new Date(today)
        defaultEffective.setDate(defaultEffective.getDate() + 45)
        setEffectiveDate(defaultEffective.toISOString().split('T')[0])
      }
    }
  }

  // Calculate notice requirement
  const getNoticeRequirement = () => {
    if (!effectiveDate) return null

    const today = new Date()
    const effective = new Date(effectiveDate + 'T00:00:00')
    const daysUntilEffective = Math.ceil((effective - today) / (1000 * 60 * 60 * 24))

    // Calculate if increase is 10% or more
    const current = parseFloat(currentRent) || 0
    const newAmount = parseFloat(newRent) || 0
    const increasePercent = current > 0 ? ((newAmount - current) / current * 100) : 0
    const isLargeIncrease = increasePercent >= 10

    // Maine requires:
    // - 45 days for standard at-will tenancy
    // - 75 days for protected tenants (65+ or disability)
    // - 75 days for rent increases of 10% or more
    const requiredDays = (isProtectedTenant || isLargeIncrease) ? 75 : 45
    const reason = isProtectedTenant && isLargeIncrease
      ? 'protected tenant and 10%+ increase'
      : isProtectedTenant
        ? 'protected tenant'
        : isLargeIncrease
          ? '10%+ rent increase'
          : 'standard at-will tenancy'

    return {
      daysUntilEffective,
      requiredDays,
      meetsRequirement: daysUntilEffective >= requiredDays,
      shortfall: requiredDays - daysUntilEffective,
      reason,
      isLargeIncrease
    }
  }

  const noticeRequirement = getNoticeRequirement()

  // Handle increase method change
  const handleIncreaseMethodChange = (method) => {
    setIncreaseMethod(method)
    setIncreaseAmount('')
    if (method === 'direct') {
      // Keep newRent as is
    } else {
      setNewRent('')
    }
  }

  // Handle increase amount change and calculate new rent
  const handleIncreaseAmountChange = (value) => {
    setIncreaseAmount(value)
    const current = parseFloat(currentRent) || 0
    const amount = parseFloat(value) || 0

    if (current > 0 && amount > 0) {
      if (increaseMethod === 'dollar') {
        setNewRent((current + amount).toFixed(2))
      } else if (increaseMethod === 'percent') {
        setNewRent((current * (1 + amount / 100)).toFixed(2))
      }
    } else if (amount === 0 || value === '') {
      setNewRent('')
    }
  }

  // Recalculate when current rent changes (for dollar/percent methods)
  const handleCurrentRentChange = (value) => {
    setCurrentRent(value)
    const current = parseFloat(value) || 0
    const amount = parseFloat(increaseAmount) || 0

    if (increaseMethod !== 'direct' && current > 0 && amount > 0) {
      if (increaseMethod === 'dollar') {
        setNewRent((current + amount).toFixed(2))
      } else if (increaseMethod === 'percent') {
        setNewRent((current * (1 + amount / 100)).toFixed(2))
      }
    }
  }

  // Calculate rent increase percentage and dollar amount
  const rentIncrease = useMemo(() => {
    const current = parseFloat(currentRent) || 0
    const newAmount = parseFloat(newRent) || 0
    if (current === 0 || newAmount === 0) return { percent: 0, dollar: 0 }
    return {
      percent: ((newAmount - current) / current * 100).toFixed(1),
      dollar: (newAmount - current).toFixed(2)
    }
  }, [currentRent, newRent])

  // Format date for display
  const formatDate = (dateStr) => {
    if (!dateStr) return '________________'
    const [year, month, day] = dateStr.split('-').map(Number)
    const date = new Date(year, month - 1, day)
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  }

  // Format currency
  const formatCurrency = (value) => {
    const num = parseFloat(value) || 0
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(num)
  }

  // Print function
  const handlePrint = () => {
    const printContent = printRef.current
    const printWindow = window.open('', '_blank')

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Rent Increase Notice</title>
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
            font-size: 12pt;
            line-height: 1.5;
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
            font-size: 16pt;
            font-weight: bold;
            margin: 0 0 20px 0;
          }
          p { margin: 0 0 15px 0; }
          .header-info {
            margin-bottom: 8px;
          }
          .re-line {
            margin: 20px 0;
            font-weight: bold;
          }
          .section-header {
            font-weight: bold;
            margin: 20px 0 10px 0;
          }
          .new-rent {
            font-weight: bold;
          }
          .signature-block {
            margin-top: 30px;
          }
          .signature-line {
            margin: 20px 0 15px 0;
          }
          .contact-info {
            margin: 5px 0;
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
        <TrendingUp className="w-8 h-8 text-green-600" />
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Rent Increase Notice</h2>
          <p className="text-gray-600 mt-1">Generate a rent increase notice (Maine)</p>
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-blue-900">Maine Rent Increase Requirements</p>
            <p className="text-sm text-blue-800 mt-1">
              Under Maine law (14 M.R.S. § 6015), landlords must provide written notice at least:
            </p>
            <ul className="text-sm text-blue-800 mt-2 ml-4 list-disc">
              <li><strong>45 days</strong> for at-will tenancies (increases under 10%)</li>
              <li><strong>75 days</strong> for rent increases of <strong>10% or more</strong></li>
              <li><strong>75 days</strong> if the tenant is 65 years or older, or has a physical or mental disability</li>
            </ul>
            <p className="text-sm text-blue-800 mt-2">
              The notice must be in writing and include the new rent amount and effective date.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Section */}
        <div className="space-y-4">
          {/* Tenant Selection */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <User className="w-4 h-4 mr-2 text-green-600" />
              Tenant Information
            </h3>

            {allUnits.length > 0 && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Tenant
                </label>
                <select
                  value={selectedUnitId}
                  onChange={(e) => handleUnitSelect(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">-- Select tenant --</option>
                  {allUnits.map(unit => (
                    <option key={unit.id} value={unit.id}>
                      {unit.tenantName} - {unit.address} {unit.unitName !== 'Main' && unit.unitName !== 'Single' ? `(${unit.unitName})` : ''}
                    </option>
                  ))}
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tenant Address
                </label>
                <input
                  type="text"
                  value={tenantAddress}
                  onChange={(e) => setTenantAddress(e.target.value)}
                  placeholder="123 Main St, Apt 2, Portland, ME 04101"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isProtectedTenant}
                    onChange={(e) => setIsProtectedTenant(e.target.checked)}
                    className="rounded text-green-600 focus:ring-green-500"
                  />
                  <span className="text-sm text-gray-700">
                    Tenant is 65+ years old or has a disability (requires 75-day notice)
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Rent Details */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <DollarSign className="w-4 h-4 mr-2 text-green-600" />
              Rent Details
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Property Address
                </label>
                <input
                  type="text"
                  value={propertyAddress}
                  onChange={(e) => setPropertyAddress(e.target.value)}
                  placeholder="123 Main St, Apt 2, Portland, ME 04101"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Rent
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={currentRent}
                    onChange={(e) => handleCurrentRentChange(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* Increase Method Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Calculate Increase By
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleIncreaseMethodChange('direct')}
                    className={`py-2 px-3 rounded-lg border-2 text-sm font-medium transition-colors ${
                      increaseMethod === 'direct'
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-600'
                    }`}
                  >
                    New Amount
                  </button>
                  <button
                    type="button"
                    onClick={() => handleIncreaseMethodChange('dollar')}
                    className={`py-2 px-3 rounded-lg border-2 text-sm font-medium transition-colors ${
                      increaseMethod === 'dollar'
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-600'
                    }`}
                  >
                    + Dollar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleIncreaseMethodChange('percent')}
                    className={`py-2 px-3 rounded-lg border-2 text-sm font-medium transition-colors ${
                      increaseMethod === 'percent'
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-600'
                    }`}
                  >
                    + Percent
                  </button>
                </div>
              </div>

              {/* Conditional input based on method */}
              {increaseMethod === 'direct' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    New Rent Amount
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="number"
                      value={newRent}
                      onChange={(e) => setNewRent(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      step="0.01"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              ) : increaseMethod === 'dollar' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Increase Amount ($)
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="number"
                      value={increaseAmount}
                      onChange={(e) => handleIncreaseAmountChange(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      step="0.01"
                      placeholder="50.00"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Enter the dollar amount to add to current rent
                  </p>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Increase Percentage (%)
                  </label>
                  <div className="relative">
                    <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="number"
                      value={increaseAmount}
                      onChange={(e) => handleIncreaseAmountChange(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      step="0.1"
                      placeholder="5"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Enter the percentage increase (e.g., 5 for 5%)
                  </p>
                </div>
              )}

              {/* Summary showing calculated new rent */}
              {currentRent && newRent && parseFloat(newRent) > parseFloat(currentRent) && (
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-800">New Monthly Rent</p>
                      <p className="text-2xl font-bold text-green-900">{formatCurrency(newRent)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-green-800">Increase</p>
                      <p className="text-lg font-semibold text-green-900">
                        +{formatCurrency(rentIncrease.dollar)} ({rentIncrease.percent}%)
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Warning for large increases */}
              {currentRent && newRent && parseFloat(rentIncrease.percent) >= 10 && (
                <div className="bg-amber-50 rounded-lg p-4 border-2 border-amber-300">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-amber-900">Large Rent Increase Warning</p>
                      <p className="text-sm text-amber-800 mt-1">
                        A {rentIncrease.percent}% increase is significant and may:
                      </p>
                      <ul className="text-sm text-amber-800 mt-2 ml-4 list-disc space-y-1">
                        <li>Cause the tenant to vacate rather than accept the increase</li>
                        <li>Damage your landlord-tenant relationship</li>
                        <li>Lead to longer vacancy periods if the tenant leaves</li>
                        <li>Draw scrutiny if challenged in court during an eviction</li>
                        {parseFloat(rentIncrease.percent) >= 20 && (
                          <li className="font-medium">Increases over 20% may be viewed as retaliatory or in bad faith</li>
                        )}
                      </ul>
                      <p className="text-sm text-amber-800 mt-2">
                        Consider whether market conditions justify this increase and if a smaller,
                        gradual increase might be more appropriate.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notice Date
                  </label>
                  <input
                    type="date"
                    value={noticeDate}
                    onChange={(e) => setNoticeDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Effective Date
                  </label>
                  <input
                    type="date"
                    value={effectiveDate}
                    onChange={(e) => setEffectiveDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Response Days
                </label>
                <input
                  type="number"
                  value={responseDays}
                  onChange={(e) => setResponseDays(parseInt(e.target.value) || 0)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Number of days tenant has to respond to this notice
                </p>
              </div>
            </div>
          </div>

          {/* Landlord Info */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <button
              onClick={() => setShowLandlordSection(!showLandlordSection)}
              className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-green-600" />
                <span className="font-semibold text-gray-900">Landlord Information</span>
              </div>
              {showLandlordSection ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showLandlordSection && (
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Landlord Name
                    </label>
                    <input
                      type="text"
                      value={landlordName}
                      onChange={(e) => setLandlordName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      value={landlordTitle}
                      onChange={(e) => setLandlordTitle(e.target.value)}
                      placeholder="Landlord"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    value={landlordAddress}
                    onChange={(e) => setLandlordAddress(e.target.value)}
                    placeholder="Your mailing address"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={landlordPhone}
                    onChange={(e) => setLandlordPhone(e.target.value)}
                    placeholder="(207) 555-0123"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Notice Deadline Status */}
          {noticeRequirement && (
            <div className={`rounded-lg p-4 border-2 ${
              noticeRequirement.meetsRequirement
                ? 'bg-green-50 border-green-300'
                : 'bg-red-50 border-red-300'
            }`}>
              <div className="flex items-start gap-3">
                {noticeRequirement.meetsRequirement ? (
                  <Calendar className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  {noticeRequirement.meetsRequirement ? (
                    <>
                      <p className="font-semibold text-green-900">Notice Period Satisfied</p>
                      <p className="text-sm text-green-800 mt-1">
                        Effective date is {noticeRequirement.daysUntilEffective} days from today, which meets
                        the {noticeRequirement.requiredDays}-day requirement ({noticeRequirement.reason}).
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold text-red-900">Insufficient Notice Period</p>
                      <p className="text-sm text-red-800 mt-1">
                        Effective date is only {noticeRequirement.daysUntilEffective} days from today.
                        Maine requires at least <strong>{noticeRequirement.requiredDays} days</strong> notice
                        for {noticeRequirement.reason}.
                        Extend the effective date by at least {noticeRequirement.shortfall} more days.
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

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
              className="flex-1 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print Notice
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
                <h1 className="text-lg font-bold mb-5">Rent Increase Notice</h1>

                <p className="mb-2">{propertyAddress || '________________________________'}</p>

                <p className="mb-2">Tenant Name(s): {tenantName || '________________________________'}</p>

                <p className="mb-5">Address: {tenantAddress || '________________________________'}</p>

                <p className="font-bold my-5">RE: THIS IS OFFICIAL NOTICE THAT YOUR RENT WILL INCREASE.</p>

                <p className="mb-4">Date: {formatDate(noticeDate)}</p>

                <p className="mb-4">Dear {tenantFirstName || '________'},</p>

                <p className="font-bold mt-5 mb-2">Notice of Rent Increase</p>
                <p className="mb-4">
                  Your rent will increase to <span className="font-bold">{newRent ? formatCurrency(newRent) : '$________'}</span> starting
                  on {formatDate(effectiveDate)}. You have {responseDays || '____'} days to respond.
                </p>

                <p className="font-bold mt-5 mb-2">Acceptance of Rent Increase</p>
                <p className="mb-4">
                  If no response is provided within the timeframe specified above, and you remain on the
                  property after the effective date, this will be considered your acceptance of the new rental terms.
                </p>

                <p className="font-bold mt-5 mb-2">Rejection of Rent Increase</p>
                <p className="mb-4">
                  If you choose to reject the rent increase, your at-will lease will terminate, and you must
                  vacate the property no later than the effective date of your new rent. Failure to vacate by
                  this date may result in legal action, including eviction.
                </p>

                <p className="mb-4">
                  If you have any questions or would like to discuss this notice, feel free to contact me at any time.
                </p>

                <div className="mt-8">
                  <p className="mb-4">Sincerely,</p>

                  <p className="mb-4">
                    {landlordName || '________________'}, {landlordTitle || 'Landlord'}
                  </p>

                  <p className="my-5">Signature ______________________________________</p>

                  <p className="mb-1">{landlordAddress || '________________________________'}</p>
                  <p className="mb-1">Phone Number: {landlordPhone || '________________'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
