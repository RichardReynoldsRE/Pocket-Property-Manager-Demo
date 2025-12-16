import { useState, useMemo, useRef } from 'react'
import { useApp } from '../../contexts/AppContext'
import {
  FileX, FileText, Building, User, Calendar,
  Printer, ChevronDown, ChevronUp, Info
} from 'lucide-react'

export default function NonRenewalNotice() {
  const { properties, tenants, settings } = useApp()
  const printRef = useRef(null)

  // Form state
  const [selectedUnitId, setSelectedUnitId] = useState('')
  const [noticeDate, setNoticeDate] = useState(new Date().toISOString().split('T')[0])
  const [tenantName, setTenantName] = useState('')
  const [tenantStreet, setTenantStreet] = useState('')
  const [tenantCityStateZip, setTenantCityStateZip] = useState('')
  const [propertyAddress, setPropertyAddress] = useState('')
  const [leaseEndDate, setLeaseEndDate] = useState('')

  // Landlord info
  const [landlordName, setLandlordName] = useState(settings?.landlordName || '')
  const [landlordCompany, setLandlordCompany] = useState(settings?.landlordCompany || '')
  const [landlordStreet, setLandlordStreet] = useState('')
  const [landlordCityStateZip, setLandlordCityStateZip] = useState('')
  const [landlordPhone, setLandlordPhone] = useState(settings?.landlordPhone || '')

  // UI state
  const [showPreview, setShowPreview] = useState(false)
  const [showLandlordSection, setShowLandlordSection] = useState(true)

  // Parse landlord address from settings
  useMemo(() => {
    if (settings?.landlordAddress && !landlordStreet) {
      const parts = settings.landlordAddress.split(',').map(p => p.trim())
      if (parts.length >= 1) {
        setLandlordStreet(parts[0])
      }
      if (parts.length >= 2) {
        setLandlordCityStateZip(parts.slice(1).join(', '))
      }
    }
  }, [settings])

  // Get all units with tenant info
  const allUnits = useMemo(() => {
    const units = []
    properties.forEach(property => {
      property.units?.forEach(unit => {
        const tenant = tenants[unit.id]
        if (tenant?.name) {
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

        // Set tenant address (same as property address)
        const streetAddress = `${unit.address}${unit.unitName !== 'Main' && unit.unitName !== 'Single' ? `, ${unit.unitName}` : ''}`
        setTenantStreet(streetAddress)
        setTenantCityStateZip(`${unit.city}, ${unit.state} ${unit.zip}`)

        // Set property address
        const fullAddress = `${streetAddress}, ${unit.city}, ${unit.state} ${unit.zip}`
        setPropertyAddress(fullAddress)

        // Set lease end date
        if (unit.leaseEnd) {
          setLeaseEndDate(unit.leaseEnd)
        }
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

  // Calculate required notice based on lease end date
  const getNoticeRequirement = () => {
    if (!leaseEndDate) return null

    const today = new Date()
    const endDate = new Date(leaseEndDate + 'T00:00:00')
    const daysUntilEnd = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24))

    // Maine requires at least 30 days notice for non-renewal
    const requiredNoticeDays = 30
    const deadlineDate = new Date(endDate)
    deadlineDate.setDate(deadlineDate.getDate() - requiredNoticeDays)

    const daysUntilDeadline = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24))

    return {
      daysUntilEnd,
      requiredNoticeDays,
      deadlineDate,
      daysUntilDeadline,
      isPastDeadline: daysUntilDeadline < 0
    }
  }

  const noticeRequirement = getNoticeRequirement()

  // Print function
  const handlePrint = () => {
    const printContent = printRef.current
    const printWindow = window.open('', '_blank')

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Notice of Non-Renewal of Lease</title>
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
            text-align: center;
            font-size: 14pt;
            font-weight: bold;
            font-style: italic;
            margin: 0 0 25px 0;
          }
          p { margin: 0 0 15px 0; }
          .tenant-address {
            margin-bottom: 3px;
          }
          .tenant-address:last-of-type {
            margin-bottom: 20px;
          }
          .section-header {
            font-weight: bold;
          }
          .legal-notice {
            text-transform: uppercase;
            margin: 20px 0;
          }
          .signature-block {
            margin-top: 35px;
          }
          .signature-line {
            margin: 15px 0 8px 0;
          }
          .landlord-info {
            margin: 2px 0;
            padding-left: 35px;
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
        <FileX className="w-8 h-8 text-orange-600" />
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Notice of Non-Renewal</h2>
          <p className="text-gray-600 mt-1">Generate a lease non-renewal notice (Maine)</p>
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-blue-900">Maine Non-Renewal Requirements</p>
            <p className="text-sm text-blue-800 mt-1">
              Under Maine law, landlords must provide written notice at least <strong>30 days</strong> before
              the lease termination date if they do not intend to renew the lease. This notice informs
              the tenant that the lease will not be renewed and they must vacate by the end date.
            </p>
          </div>
        </div>
      </div>

      {/* Notice Deadline Warning */}
      {noticeRequirement && (
        <div className={`rounded-lg p-4 border-2 ${
          noticeRequirement.isPastDeadline
            ? 'bg-red-50 border-red-300'
            : noticeRequirement.daysUntilDeadline <= 7
              ? 'bg-amber-50 border-amber-300'
              : 'bg-green-50 border-green-300'
        }`}>
          <div className="flex items-start gap-3">
            <Calendar className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
              noticeRequirement.isPastDeadline
                ? 'text-red-600'
                : noticeRequirement.daysUntilDeadline <= 7
                  ? 'text-amber-600'
                  : 'text-green-600'
            }`} />
            <div>
              {noticeRequirement.isPastDeadline ? (
                <>
                  <p className="font-semibold text-red-900">Notice Deadline Has Passed</p>
                  <p className="text-sm text-red-800 mt-1">
                    The 30-day notice deadline was {formatDate(noticeRequirement.deadlineDate.toISOString().split('T')[0])}.
                    The lease ends on {formatDate(leaseEndDate)}. You may need to wait until the next renewal
                    period or consult with an attorney about your options.
                  </p>
                </>
              ) : noticeRequirement.daysUntilDeadline <= 7 ? (
                <>
                  <p className="font-semibold text-amber-900">Notice Deadline Approaching</p>
                  <p className="text-sm text-amber-800 mt-1">
                    You have <strong>{noticeRequirement.daysUntilDeadline} days</strong> until the notice deadline
                    ({formatDate(noticeRequirement.deadlineDate.toISOString().split('T')[0])}).
                    Serve this notice promptly to ensure compliance.
                  </p>
                </>
              ) : (
                <>
                  <p className="font-semibold text-green-900">Notice Can Be Given</p>
                  <p className="text-sm text-green-800 mt-1">
                    Lease ends: {formatDate(leaseEndDate)}. Notice deadline: {formatDate(noticeRequirement.deadlineDate.toISOString().split('T')[0])} ({noticeRequirement.daysUntilDeadline} days from today).
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Section */}
        <div className="space-y-4">
          {/* Tenant Selection */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <User className="w-4 h-4 mr-2 text-orange-600" />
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tenant Street Address
                </label>
                <input
                  type="text"
                  value={tenantStreet}
                  onChange={(e) => setTenantStreet(e.target.value)}
                  placeholder="123 Main St, Apt 2"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City, State ZIP
                </label>
                <input
                  type="text"
                  value={tenantCityStateZip}
                  onChange={(e) => setTenantCityStateZip(e.target.value)}
                  placeholder="Portland, ME 04101"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Notice Details */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <FileText className="w-4 h-4 mr-2 text-orange-600" />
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Premises Address
                </label>
                <input
                  type="text"
                  value={propertyAddress}
                  onChange={(e) => setPropertyAddress(e.target.value)}
                  placeholder="123 Main St, Apt 2, Portland, ME 04101"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lease End Date
                </label>
                <input
                  type="date"
                  value={leaseEndDate}
                  onChange={(e) => setLeaseEndDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  The date the current lease agreement expires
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
                <Building className="w-4 h-4 text-orange-600" />
                <span className="font-semibold text-gray-900">Landlord Information</span>
              </div>
              {showLandlordSection ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showLandlordSection && (
              <div className="p-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Landlord/Agent Name
                  </label>
                  <input
                    type="text"
                    value={landlordName}
                    onChange={(e) => setLandlordName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Company Name (optional)
                  </label>
                  <input
                    type="text"
                    value={landlordCompany}
                    onChange={(e) => setLandlordCompany(e.target.value)}
                    placeholder="Company or LLC name"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={landlordStreet}
                    onChange={(e) => setLandlordStreet(e.target.value)}
                    placeholder="Your street address"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    City, State ZIP
                  </label>
                  <input
                    type="text"
                    value={landlordCityStateZip}
                    onChange={(e) => setLandlordCityStateZip(e.target.value)}
                    placeholder="Portland, ME 04101"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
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
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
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
              className="flex-1 py-3 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-colors flex items-center justify-center gap-2"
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
                <h1 className="text-center font-bold text-base italic mb-6">
                  NOTICE OF NON-RENEWAL OF LEASE
                </h1>

                <p className="mb-5">{formatDate(noticeDate)}</p>

                <p className="mb-1">{tenantName || '________________________________'}</p>
                <p className="mb-1">{tenantStreet || '________________________________'}</p>
                <p className="mb-5">{tenantCityStateZip || '________________________________'}</p>

                <p className="mb-4">
                  <span className="font-bold">TO TENANT(S) AND ALL OTHERS IN POSSESSION OF THE PREMISES LOCATED AT:</span>
                </p>

                <p className="mb-4">{propertyAddress || '________________________________'}</p>

                <p className="mb-4">
                  <span className="font-bold">PLEASE TAKE NOTICE</span> that the lease under which you hold
                  possession of the above described property will terminate pursuant to its own terms
                  on {formatDate(leaseEndDate)} and will not be renewed for a new term, nor allowed to
                  be converted to a month-to-month tenancy. Please do not tender any money that will pay
                  rent beyond the end of the term. Please further be advised that any money tendered, if
                  accepted, will have been accepted in error and will be returned.
                </p>

                <p className="mb-4">
                  <span className="font-bold">PLEASE TAKE FURTHER NOTICE</span> that you are required to
                  surrender the premises to {landlordName || '________________'} upon the termination date.
                  Please return the premises in the same condition as you found it upon move-in, normal
                  wear and tear excepted. Furthermore, you are required to return all keys upon vacating
                  the premises. Failure to vacate the premises on or before the termination date will
                  result in legal proceedings against you to recover possession of said premises.
                </p>

                <p className="uppercase my-5 text-xs">
                  LANDLORD RESERVES ALL THE RIGHTS AND REMEDIES PROVIDED UNDER THE RENTAL AGREEMENT AND
                  UNDER APPLICABLE LAWS OF THE STATE OF MAINE INCLUDING BUT NOT LIMITED TO DAMAGES FOR
                  UNPAID RENT OR PROPERTY AND NOTHING IN THIS NOTICE MAY BE CONSTRUED AS A WAIVER OF
                  SUCH RIGHTS AND REMEDIES.
                </p>

                <div className="mt-10">
                  <p className="mb-4">Dated: {formatDate(noticeDate)}</p>

                  <p className="my-4">By: ______________________________</p>
                  <p className="ml-10 mb-1">{landlordName || '________________________________'}</p>
                  {landlordCompany && <p className="ml-10 mb-1">{landlordCompany}</p>}
                  <p className="ml-10 mb-1">{landlordStreet || '________________________________'}</p>
                  <p className="ml-10 mb-1">{landlordCityStateZip || '________________________________'}</p>
                  {landlordPhone && <p className="ml-10 mb-1">{landlordPhone}</p>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
