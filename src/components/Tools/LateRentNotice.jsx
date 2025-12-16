import { useState, useMemo, useRef } from 'react'
import { useApp } from '../../contexts/AppContext'
import {
  AlertTriangle, FileText, Building, User, Calendar,
  DollarSign, Printer, ChevronDown, ChevronUp
} from 'lucide-react'

export default function LateRentNotice() {
  const { properties, tenants, settings } = useApp()
  const printRef = useRef(null)

  // Form state
  const [selectedUnitId, setSelectedUnitId] = useState('')
  const [noticeDate, setNoticeDate] = useState(new Date().toISOString().split('T')[0])
  const [tenantName, setTenantName] = useState('')
  const [propertyAddress, setPropertyAddress] = useState('')
  const [rentAmount, setRentAmount] = useState('')
  const [rentDueDate, setRentDueDate] = useState('')
  const [daysLate, setDaysLate] = useState(5)
  const [includeLateFee, setIncludeLateFee] = useState(false)
  const [lateFeeAmount, setLateFeeAmount] = useState('')
  const [landlordName, setLandlordName] = useState(settings?.landlordName || '')
  const [landlordPhone, setLandlordPhone] = useState(settings?.landlordPhone || '')
  const [landlordEmail, setLandlordEmail] = useState(settings?.landlordEmail || '')

  // UI state
  const [showPreview, setShowPreview] = useState(false)

  // Get all units with tenant info
  const allUnits = useMemo(() => {
    const units = []
    properties.forEach(property => {
      property.units?.forEach(unit => {
        const tenant = tenants[unit.id]
        if (tenant?.name) {
          const rentAmt = tenant?.rentOverride || unit.rent || unit.baseRent || 0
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
            rent: rentAmt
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
        const fullAddress = `${unit.address}${unit.unitName !== 'Main' && unit.unitName !== 'Single' ? `, ${unit.unitName}` : ''}, ${unit.city}, ${unit.state} ${unit.zip}`
        setPropertyAddress(fullAddress)
        setRentAmount(unit.rent.toString())
        // Calculate max late fee (4% in Maine)
        setLateFeeAmount((unit.rent * 0.04).toFixed(2))
        // Default rent due date to 1st of current month
        const today = new Date()
        const dueDate = new Date(today.getFullYear(), today.getMonth(), 1)
        setRentDueDate(dueDate.toISOString().split('T')[0])
        // Calculate days late
        const diffTime = today - dueDate
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        setDaysLate(Math.max(0, diffDays))
      }
    }
  }

  // Calculate if late fee can be applied (Maine: after 15 days)
  const canApplyLateFee = daysLate > 15

  // Calculate total due
  const totalDue = useMemo(() => {
    const rent = parseFloat(rentAmount) || 0
    const fee = (includeLateFee && canApplyLateFee) ? (parseFloat(lateFeeAmount) || 0) : 0
    return rent + fee
  }, [rentAmount, includeLateFee, canApplyLateFee, lateFeeAmount])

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
        <title>Late Rent Notice</title>
        <style>
          @page {
            margin: 0.5in;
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
            padding-top: 0.3in;
            background: #fff;
          }
          h1 {
            text-align: center;
            font-size: 14pt;
            font-weight: bold;
            margin: 0 0 20px 0;
          }
          p { margin: 0 0 12px 0; }
          .section-header {
            font-weight: bold;
            margin: 18px 0 8px 0;
          }
          .amount-box {
            border: 2px solid #000;
            padding: 15px;
            margin: 15px 0;
            text-align: center;
          }
          .amount-box .total {
            font-size: 16pt;
            font-weight: bold;
          }
          .signature-line { margin: 20px 0; }
          .contact-info { margin: 3px 0; }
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
        <AlertTriangle className="w-8 h-8 text-amber-600" />
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Late Rent Notice</h2>
          <p className="text-gray-600 mt-1">Generate a notice for overdue rent payments (Maine)</p>
        </div>
      </div>

      {/* Maine Late Fee Info */}
      <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <FileText className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-blue-900">Maine Late Fee Rules</p>
            <ul className="text-sm text-blue-800 mt-1 space-y-1">
              <li>• Late fees can only be charged after rent is <strong>more than 15 days overdue</strong></li>
              <li>• Maximum late fee is <strong>4% of the monthly rent</strong></li>
              <li>• Late fee terms must be specified in the lease agreement</li>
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
              <User className="w-4 h-4 mr-2 text-amber-600" />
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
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
                  placeholder="John Doe"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Property Address
                </label>
                <input
                  type="text"
                  value={propertyAddress}
                  onChange={(e) => setPropertyAddress(e.target.value)}
                  placeholder="123 Main St, Apt 2, Portland, ME 04101"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Notice Details */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <Calendar className="w-4 h-4 mr-2 text-amber-600" />
              Notice Details
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notice Date
                  </label>
                  <input
                    type="date"
                    value={noticeDate}
                    onChange={(e) => setNoticeDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rent Due Date
                  </label>
                  <input
                    type="date"
                    value={rentDueDate}
                    onChange={(e) => setRentDueDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rent Amount
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="number"
                      value={rentAmount}
                      onChange={(e) => {
                        setRentAmount(e.target.value)
                        // Auto-calculate 4% late fee
                        const rent = parseFloat(e.target.value) || 0
                        setLateFeeAmount((rent * 0.04).toFixed(2))
                      }}
                      className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      step="0.01"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Days Late
                  </label>
                  <input
                    type="number"
                    value={daysLate}
                    onChange={(e) => setDaysLate(parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    min="1"
                  />
                </div>
              </div>

              {/* Late Fee Section */}
              <div className={`p-3 rounded-lg ${canApplyLateFee ? 'bg-amber-50 border border-amber-200' : 'bg-gray-50 border border-gray-200'}`}>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeLateFee}
                    onChange={(e) => setIncludeLateFee(e.target.checked)}
                    disabled={!canApplyLateFee}
                    className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                  />
                  <span className={`text-sm ${canApplyLateFee ? 'text-gray-700' : 'text-gray-400'}`}>
                    Include Late Fee
                  </span>
                </label>

                {!canApplyLateFee && (
                  <p className="text-xs text-gray-500 mt-2 ml-6">
                    Late fee cannot be applied until rent is more than 15 days overdue.
                    Currently {daysLate} days late.
                  </p>
                )}

                {canApplyLateFee && includeLateFee && (
                  <div className="mt-3 ml-6">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Late Fee Amount (max 4% = {formatCurrency(parseFloat(rentAmount) * 0.04 || 0)})
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="number"
                        value={lateFeeAmount}
                        onChange={(e) => setLateFeeAmount(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                        step="0.01"
                        max={(parseFloat(rentAmount) * 0.04).toFixed(2)}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Landlord Info */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <Building className="w-4 h-4 mr-2 text-amber-600" />
              Landlord Information
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Landlord/Property Manager Name
                </label>
                <input
                  type="text"
                  value={landlordName}
                  onChange={(e) => setLandlordName(e.target.value)}
                  placeholder="Your name or company name"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={landlordPhone}
                    onChange={(e) => setLandlordPhone(e.target.value)}
                    placeholder="(207) 555-1234"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={landlordEmail}
                    onChange={(e) => setLandlordEmail(e.target.value)}
                    placeholder="landlord@email.com"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                  />
                </div>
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
              className="flex-1 py-3 bg-amber-600 text-white rounded-lg font-medium hover:bg-amber-700 transition-colors flex items-center justify-center gap-2"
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
                <h1 className="text-center font-bold text-base mb-5">
                  LATE RENT NOTICE
                </h1>

                <p className="mb-4">Date: {formatDate(noticeDate)}</p>

                <p className="mb-4">To: {tenantName || '________________________________'}</p>

                <p className="mb-4">Property Address: {propertyAddress || '________________________________'}</p>

                <p className="mb-4">
                  This notice is to inform you that your rent payment is past due. According to our records,
                  the rent for the above property was due on {formatDate(rentDueDate)} and remains unpaid
                  as of the date of this notice.
                </p>

                <div className="amount-box border-2 border-black p-4 my-4 text-center">
                  <p className="mb-2">Rent Due: {formatCurrency(rentAmount)}</p>
                  {includeLateFee && canApplyLateFee && (
                    <p className="mb-2">Late Fee: {formatCurrency(lateFeeAmount)}</p>
                  )}
                  <p className="total text-lg font-bold mt-2 pt-2 border-t border-gray-400">
                    Total Amount Due: {formatCurrency(totalDue)}
                  </p>
                </div>

                <p className="mb-4">
                  Your payment is currently <strong>{daysLate} days</strong> past the due date.
                </p>

                {!canApplyLateFee && (
                  <p className="mb-4">
                    Please note that under Maine law, a late fee may be assessed if payment is not received
                    within 15 days of the due date. The maximum late fee permitted is 4% of the monthly rent.
                  </p>
                )}

                {includeLateFee && canApplyLateFee && (
                  <p className="mb-4">
                    As your payment is more than 15 days overdue, a late fee of {formatCurrency(lateFeeAmount)} has
                    been assessed in accordance with Maine law and your lease agreement.
                  </p>
                )}

                <p className="mb-4">
                  Please remit payment immediately to avoid further action. If you have already sent your payment,
                  please disregard this notice and accept our thanks.
                </p>

                <p className="mb-4">
                  If you are experiencing financial difficulties and are unable to pay the full amount at this time,
                  please contact us immediately to discuss possible arrangements.
                </p>

                <p className="font-bold mt-5 mb-2">Payment Methods:</p>
                <p className="mb-1">• Mail payment to landlord address</p>
                <p className="mb-1">• Contact landlord for other payment arrangements</p>

                <p className="font-bold mt-5 mb-2">Contact Information:</p>
                <p className="contact-info">{landlordName || '________________________________'}</p>
                {landlordPhone && <p className="contact-info">Phone: {landlordPhone}</p>}
                {landlordEmail && <p className="contact-info">Email: {landlordEmail}</p>}

                <p className="mt-8 mb-4">
                  Please be advised that continued non-payment may result in further legal action,
                  including but not limited to a formal Notice to Quit and eviction proceedings.
                </p>

                <p className="signature-line mt-8">Signature: ____________________________</p>
                <p className="signature-line">Date: ____________________________</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
