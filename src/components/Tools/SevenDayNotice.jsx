import { useState, useMemo, useRef } from 'react'
import { useApp } from '../../contexts/AppContext'
import {
  AlertTriangle, FileText, Building, User, Calendar,
  DollarSign, Printer, Download, ChevronDown, ChevronUp
} from 'lucide-react'

export default function SevenDayNotice() {
  const { properties, tenants, settings } = useApp()
  const printRef = useRef(null)

  // Form state
  const [selectedUnitId, setSelectedUnitId] = useState('')
  const [noticeDate, setNoticeDate] = useState(new Date().toISOString().split('T')[0])
  const [tenantName, setTenantName] = useState('')
  const [propertyAddress, setPropertyAddress] = useState('')
  const [daysInArrears, setDaysInArrears] = useState(30)
  const [rentAmount, setRentAmount] = useState('')
  const [rentPeriodStart, setRentPeriodStart] = useState('')
  const [rentPeriodEnd, setRentPeriodEnd] = useState('')
  const [leaseDate, setLeaseDate] = useState('')
  const [landlordName, setLandlordName] = useState(settings?.landlordName || '')
  const [landlordAddress, setLandlordAddress] = useState(settings?.landlordAddress || '')

  // Service info
  const [serviceDate, setServiceDate] = useState(new Date().toISOString().split('T')[0])
  const [serviceMethod, setServiceMethod] = useState('')
  const [attempt1Date, setAttempt1Date] = useState('')
  const [attempt1Time, setAttempt1Time] = useState('')
  const [attempt2Date, setAttempt2Date] = useState('')
  const [attempt2Time, setAttempt2Time] = useState('')
  const [attempt3Date, setAttempt3Date] = useState('')
  const [attempt3Time, setAttempt3Time] = useState('')
  const [executedBy, setExecutedBy] = useState('')

  // UI state
  const [showPreview, setShowPreview] = useState(false)
  const [showServiceSection, setShowServiceSection] = useState(false)

  // Get all units with tenant info
  const allUnits = useMemo(() => {
    const units = []
    properties.forEach(property => {
      property.units?.forEach(unit => {
        const tenant = tenants[unit.id]
        if (tenant?.name) { // Only show units with tenants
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
        const fullAddress = `${unit.address}${unit.unitName !== 'Main' && unit.unitName !== 'Single' ? `, ${unit.unitName}` : ''}, ${unit.city}, ${unit.state} ${unit.zip}`
        setPropertyAddress(fullAddress)
        setRentAmount(unit.rent.toString())
        if (unit.leaseStart) {
          setLeaseDate(unit.leaseStart)
        }
        // Default rent period to last month
        const today = new Date()
        const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1)
        const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0)
        setRentPeriodStart(lastMonthStart.toISOString().split('T')[0])
        setRentPeriodEnd(lastMonthEnd.toISOString().split('T')[0])
      }
    }
  }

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

  // Get service date parts
  const getServiceDateParts = () => {
    if (!serviceDate) return { day: '____', month: '________', year: '____' }
    const [year, month, day] = serviceDate.split('-').map(Number)
    const date = new Date(year, month - 1, day)
    return {
      day: day.toString(),
      month: date.toLocaleDateString('en-US', { month: 'long' }),
      year: year.toString()
    }
  }

  const serviceParts = getServiceDateParts()

  // Print function
  const handlePrint = () => {
    const printContent = printRef.current
    const printWindow = window.open('', '_blank')

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>7-Day Notice to Quit</title>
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
            font-size: 10pt;
            line-height: 1.3;
            color: #000;
            margin: 0;
            padding: 0;
          }
          .page {
            max-width: 8.5in;
            margin: 0 auto;
            padding: 0.4in;
            padding-top: 0.2in;
            background: #fff;
          }
          h1 {
            text-align: center;
            font-size: 12pt;
            font-weight: bold;
            margin: 0 0 15px 0;
          }
          h2 {
            text-align: center;
            font-size: 12pt;
            font-weight: bold;
            margin: 20px 0 12px 0;
          }
          .page-break {
            page-break-before: always;
            margin-top: 0;
            padding-top: 0.2in;
          }
          p { margin: 0 0 10px 0; }
          .section-header {
            font-weight: bold;
            margin: 12px 0 6px 0;
          }
          .indent { margin-left: 25px; }
          .signature-line { margin: 10px 0; }
          .checkbox-item { margin: 5px 0 5px 25px; }
          .attempt-line { margin: 5px 0; }
          .landlord-info { margin: 5px 0; }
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
        <AlertTriangle className="w-8 h-8 text-red-600" />
        <div>
          <h2 className="text-3xl font-bold text-gray-900">7-Day Notice to Quit</h2>
          <p className="text-gray-600 mt-1">Generate a notice for nonpayment of rent (Maine)</p>
        </div>
      </div>

      {/* Warning */}
      <div className="bg-amber-50 border-2 border-amber-300 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-900">Important Legal Notice</p>
            <p className="text-sm text-amber-800 mt-1">
              This template is for informational purposes only and does not constitute legal advice.
              Eviction laws are complex and vary by situation. Consult with an attorney before proceeding
              with any eviction action. Improper service or notice can invalidate the eviction process.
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
              <User className="w-4 h-4 mr-2 text-red-600" />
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Notice Details */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <FileText className="w-4 h-4 mr-2 text-red-600" />
              Notice Details
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notice Date
                </label>
                <input
                  type="date"
                  value={noticeDate}
                  onChange={(e) => setNoticeDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Days in Arrears
                  </label>
                  <input
                    type="number"
                    value={daysInArrears}
                    onChange={(e) => setDaysInArrears(parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Amount Owed
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="number"
                      value={rentAmount}
                      onChange={(e) => setRentAmount(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      step="0.01"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rent Period Start
                  </label>
                  <input
                    type="date"
                    value={rentPeriodStart}
                    onChange={(e) => setRentPeriodStart(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rent Period End
                  </label>
                  <input
                    type="date"
                    value={rentPeriodEnd}
                    onChange={(e) => setRentPeriodEnd(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lease Date
                </label>
                <input
                  type="date"
                  value={leaseDate}
                  onChange={(e) => setLeaseDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Landlord Info */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <Building className="w-4 h-4 mr-2 text-red-600" />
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Certificate of Service */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <button
              onClick={() => setShowServiceSection(!showServiceSection)}
              className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-red-600" />
                <span className="font-semibold text-gray-900">Certificate of Service</span>
              </div>
              {showServiceSection ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showServiceSection && (
              <div className="p-4 space-y-4">
                <p className="text-sm text-gray-600">
                  Fill this out after serving the notice to the tenant.
                </p>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Service Date
                  </label>
                  <input
                    type="date"
                    value={serviceDate}
                    onChange={(e) => setServiceDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Service Method
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="serviceMethod"
                        value="in-hand"
                        checked={serviceMethod === 'in-hand'}
                        onChange={(e) => setServiceMethod(e.target.value)}
                        className="text-red-600 focus:ring-red-500"
                      />
                      <span className="text-sm text-gray-700">In-hand delivery to tenant</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="serviceMethod"
                        value="left-with"
                        checked={serviceMethod === 'left-with'}
                        onChange={(e) => setServiceMethod(e.target.value)}
                        className="text-red-600 focus:ring-red-500"
                      />
                      <span className="text-sm text-gray-700">Left with person of suitable age</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="serviceMethod"
                        value="certified-mail"
                        checked={serviceMethod === 'certified-mail'}
                        onChange={(e) => setServiceMethod(e.target.value)}
                        className="text-red-600 focus:ring-red-500"
                      />
                      <span className="text-sm text-gray-700">Certified mail, return receipt</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Service Attempts (if applicable)
                  </label>
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        value={attempt1Date}
                        onChange={(e) => setAttempt1Date(e.target.value)}
                        placeholder="Date"
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                      <input
                        type="time"
                        value={attempt1Time}
                        onChange={(e) => setAttempt1Time(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        value={attempt2Date}
                        onChange={(e) => setAttempt2Date(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                      <input
                        type="time"
                        value={attempt2Time}
                        onChange={(e) => setAttempt2Time(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        value={attempt3Date}
                        onChange={(e) => setAttempt3Date(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                      <input
                        type="time"
                        value={attempt3Time}
                        onChange={(e) => setAttempt3Time(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Executed By
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={executedBy === 'landlord'}
                        onChange={(e) => setExecutedBy(e.target.checked ? 'landlord' : '')}
                        className="rounded text-red-600 focus:ring-red-500"
                      />
                      <span className="text-sm text-gray-700">Landlord/Agent</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={executedBy === 'sheriff'}
                        onChange={(e) => setExecutedBy(e.target.checked ? 'sheriff' : '')}
                        className="rounded text-red-600 focus:ring-red-500"
                      />
                      <span className="text-sm text-gray-700">Deputy Sheriff</span>
                    </label>
                  </div>
                </div>
              </div>
            )}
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
              className="flex-1 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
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
                  7-DAY NOTICE TO QUIT FOR NONPAYMENT OF RENT
                </h1>

                <p className="mb-4">Date: {formatDate(noticeDate)}</p>

                <p className="mb-4">To: {tenantName || '________________________________'}, and all other persons residing at the premises located at {propertyAddress || '________________________________'}</p>

                <p className="mb-4">
                  You are hereby notified, pursuant to 14 M.R.S. § 6002(1)(A) and § 6028, that you are
                  in default of your tenancy due to nonpayment of rent.
                </p>

                <p className="mb-4">
                  As of the date of this Notice, you are {daysInArrears || '____'} days or more in arrears
                  in the payment of rent in the total amount of {rentAmount ? formatCurrency(rentAmount) : '$________'},
                  representing unpaid rent for the period of {formatDate(rentPeriodStart)} - {formatDate(rentPeriodEnd)},
                  including utilities as provided in your lease agreement dated {formatDate(leaseDate)}.
                </p>

                <p className="mb-4">
                  Because of this default, your tenancy is hereby terminated, and you are required to vacate
                  and surrender possession of the Property within seven (7) calendar days after service of this Notice.
                </p>

                <p className="font-bold mt-5 mb-2">Right to Cure</p>
                <p className="mb-4">
                  You may negate the effect of this Notice by paying the full amount of rent due
                  ({rentAmount ? formatCurrency(rentAmount) : '$________'}) within seven (7) calendar days of service.
                </p>

                <p className="ml-8 mb-2">• Partial payment will NOT cancel this Notice.</p>
                <p className="ml-8 mb-4">
                  • Acceptance of any partial payment shall NOT constitute a waiver of the Landlord's
                  right to proceed with termination.
                </p>

                <p className="font-bold mt-5 mb-2">After Expiration of This Notice</p>
                <p className="mb-4">
                  If you do not pay the full amount due and do not vacate within seven (7) days, the Landlord
                  may commence a Forcible Entry and Detainer (eviction) proceeding in District Court.
                </p>

                <p className="mb-4">
                  If an eviction action is filed and you wish to remain in the Property, you may still reinstate
                  your tenancy by paying all rental arrears, all rent due as of the date of payment, plus any
                  filing fees and service of process fees actually paid by the Landlord, before the Writ of
                  Possession issues at the completion of the eviction process.
                </p>

                <p className="font-bold mt-5 mb-2">Notice of Right to a Defense</p>
                <p className="mb-4">
                  If a judicial proceeding is instituted, you have the right to appear and present a defense.
                </p>

                <p className="mt-5 mb-1">Landlord/Agent for Landlord:</p>
                <p className="mb-1">{landlordName || '________________________________'}</p>
                <p className="mb-4">{landlordAddress || '________________________________'}</p>

                <p className="my-4">Signature: ____________________________</p>
                <p className="my-4">Print Name: ____________________________</p>

                <div className="page-break">
                <h2 className="text-center font-bold text-base mb-4" style={{ marginTop: 0 }}>CERTIFICATE OF SERVICE</h2>

                <p className="mb-4">
                  I hereby certify that on the {serviceParts.day} day of {serviceParts.month}, {serviceParts.year},
                  I served a true and correct copy of this 7-Day Notice to Quit for Nonpayment of Rent on the
                  above-named tenant(s) in the following manner (check one):
                </p>

                <p className="ml-8 mb-2">[{serviceMethod === 'in-hand' ? 'X' : ' '}] By in-hand delivery to the tenant(s).</p>
                <p className="ml-8 mb-2">
                  [{serviceMethod === 'left-with' ? 'X' : ' '}] By leaving a copy at the tenant's last known place
                  of abode with a person of suitable age and discretion residing therein.
                </p>
                <p className="ml-8 mb-4">
                  [{serviceMethod === 'certified-mail' ? 'X' : ' '}] By certified mail, return receipt requested,
                  sent to the tenant's last known address.
                </p>

                <p className="mt-5">Attempts at service (if applicable):</p>
                <p className="my-1">
                  DATE: {attempt1Date ? formatDate(attempt1Date) : '________________'}&nbsp;&nbsp;&nbsp;
                  TIME: {attempt1Time || '________'}
                </p>
                <p className="my-1">
                  DATE: {attempt2Date ? formatDate(attempt2Date) : '________________'}&nbsp;&nbsp;&nbsp;
                  TIME: {attempt2Time || '________'}
                </p>
                <p className="my-1">
                  DATE: {attempt3Date ? formatDate(attempt3Date) : '________________'}&nbsp;&nbsp;&nbsp;
                  TIME: {attempt3Time || '________'} (left notice at dwelling)
                </p>

                <p className="mt-5">Executed by:</p>
                <p className="my-2">____________________________________</p>
                <p>[{executedBy === 'sheriff' ? 'X' : ' '}] Deputy Sheriff&nbsp;&nbsp;&nbsp;&nbsp;[{executedBy === 'landlord' ? 'X' : ' '}] Landlord/Agent</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
