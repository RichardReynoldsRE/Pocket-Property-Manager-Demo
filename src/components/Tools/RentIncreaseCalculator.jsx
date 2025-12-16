import { useState, useMemo } from 'react'
import { useApp } from '../../contexts/AppContext'
import { Percent, DollarSign, TrendingUp, Calendar, AlertCircle, Calculator, Building, FileText, CheckCircle } from 'lucide-react'

export default function RentIncreaseCalculator() {
  const { properties, tenants } = useApp()

  const [selectedUnit, setSelectedUnit] = useState('')
  const [currentRent, setCurrentRent] = useState(1500)
  const [increaseType, setIncreaseType] = useState('percentage') // 'percentage' or 'amount'
  const [increaseValue, setIncreaseValue] = useState(5)
  const [projectionYears, setProjectionYears] = useState(5)
  const [annualIncreaseRate, setAnnualIncreaseRate] = useState(3)

  // Default effective date to first of next month
  const getDefaultEffectiveDate = () => {
    const today = new Date()
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 2, 1)
    return nextMonth.toISOString().split('T')[0]
  }
  const [effectiveDate, setEffectiveDate] = useState(getDefaultEffectiveDate)

  // Get all units with current rent info
  const allUnits = useMemo(() => {
    const units = []
    properties.forEach(property => {
      property.units?.forEach(unit => {
        const tenant = tenants[unit.id]
        const currentRentAmount = tenant?.rentOverride || unit.rent || unit.baseRent || 0
        units.push({
          id: unit.id,
          propertyId: property.id,
          address: property.address,
          unitName: unit.unit,
          currentRent: currentRentAmount,
          tenant: tenant?.name || null,
          leaseEnd: tenant?.leaseEnd || null
        })
      })
    })
    return units
  }, [properties, tenants])

  // Load unit data when selected
  const handleUnitSelect = (unitId) => {
    setSelectedUnit(unitId)
    if (unitId) {
      const unit = allUnits.find(u => u.id === unitId)
      if (unit) {
        setCurrentRent(unit.currentRent)
      }
    }
  }

  // Calculate new rent
  const newRent = useMemo(() => {
    if (increaseType === 'percentage') {
      return currentRent * (1 + increaseValue / 100)
    }
    return currentRent + increaseValue
  }, [currentRent, increaseType, increaseValue])

  // Calculate increase amount and percentage
  const increaseAmount = newRent - currentRent
  const increasePercent = currentRent > 0 ? ((newRent - currentRent) / currentRent) * 100 : 0

  // Calculate annual impact
  const annualCurrentRent = currentRent * 12
  const annualNewRent = newRent * 12
  const annualIncrease = annualNewRent - annualCurrentRent

  // Generate projection
  const projection = useMemo(() => {
    const years = []
    let rent = newRent

    for (let year = 1; year <= projectionYears; year++) {
      if (year > 1) {
        rent = rent * (1 + annualIncreaseRate / 100)
      }
      years.push({
        year,
        monthlyRent: rent,
        annualRent: rent * 12,
        cumulativeIncrease: rent - currentRent,
        percentFromOriginal: ((rent - currentRent) / currentRent) * 100
      })
    }

    return years
  }, [newRent, currentRent, projectionYears, annualIncreaseRate])

  // Maine-specific notice requirements
  const getNoticeRequirement = () => {
    if (increasePercent >= 10) {
      return { days: 75, warning: true }
    }
    return { days: 45, warning: false }
  }

  const noticeReq = getNoticeRequirement()

  // Calculate notice deadline based on effective date
  const noticeDeadline = useMemo(() => {
    if (!effectiveDate) return null
    // Parse the date string as local date
    const [year, month, day] = effectiveDate.split('-').map(Number)
    const effective = new Date(year, month - 1, day)
    const deadline = new Date(effective)
    deadline.setDate(deadline.getDate() - noticeReq.days)
    return deadline
  }, [effectiveDate, noticeReq.days])

  // Check if notice deadline has passed
  const isDeadlinePassed = noticeDeadline && noticeDeadline < new Date()

  // Calculate days until deadline
  const daysUntilDeadline = useMemo(() => {
    if (!noticeDeadline) return null
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const diff = Math.ceil((noticeDeadline - today) / (1000 * 60 * 60 * 24))
    return diff
  }, [noticeDeadline])

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  const formatCurrencyExact = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value)
  }

  // Common increase percentages
  const quickPercentages = [3, 5, 7, 10]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <Percent className="w-8 h-8 text-orange-600" />
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Rent Increase Calculator</h2>
          <p className="text-gray-600 mt-1">Calculate increases and understand notice requirements</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input Section */}
        <div className="lg:col-span-1 space-y-4">
          {/* Unit Selection */}
          {allUnits.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <Building className="w-4 h-4 mr-2 text-orange-600" />
                Select Unit (Optional)
              </h3>
              <select
                value={selectedUnit}
                onChange={(e) => handleUnitSelect(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="">-- Enter manually --</option>
                {allUnits.map(unit => (
                  <option key={unit.id} value={unit.id}>
                    {unit.address} - {unit.unitName} ({formatCurrency(unit.currentRent)}/mo)
                  </option>
                ))}
              </select>
              {selectedUnit && (
                <div className="mt-2 text-sm text-gray-600">
                  {allUnits.find(u => u.id === selectedUnit)?.tenant ? (
                    <span>Tenant: {allUnits.find(u => u.id === selectedUnit)?.tenant}</span>
                  ) : (
                    <span className="text-amber-600">Unit is vacant</span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Current Rent */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <Calculator className="w-4 h-4 mr-2 text-orange-600" />
              Rent Details
            </h3>

            <div className="space-y-4">
              {/* Current Rent */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Monthly Rent
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={currentRent}
                    onChange={(e) => setCurrentRent(parseFloat(e.target.value) || 0)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
              </div>

              {/* Increase Type Toggle */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Increase By
                </label>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <button
                    onClick={() => setIncreaseType('percentage')}
                    className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                      increaseType === 'percentage'
                        ? 'bg-orange-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Percentage (%)
                  </button>
                  <button
                    onClick={() => setIncreaseType('amount')}
                    className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                      increaseType === 'amount'
                        ? 'bg-orange-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Dollar Amount ($)
                  </button>
                </div>

                {/* Quick Percentages */}
                {increaseType === 'percentage' && (
                  <div className="flex gap-2 mb-3">
                    {quickPercentages.map(pct => (
                      <button
                        key={pct}
                        onClick={() => setIncreaseValue(pct)}
                        className={`flex-1 py-1 px-2 rounded text-sm transition-colors ${
                          increaseValue === pct
                            ? 'bg-orange-100 text-orange-700 border-2 border-orange-300'
                            : 'bg-gray-100 text-gray-600 border-2 border-transparent hover:bg-gray-200'
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                )}

                {/* Increase Value Input */}
                <div className="relative">
                  {increaseType === 'percentage' ? (
                    <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  ) : (
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  )}
                  <input
                    type="number"
                    value={increaseValue}
                    onChange={(e) => setIncreaseValue(parseFloat(e.target.value) || 0)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    step={increaseType === 'percentage' ? '0.5' : '25'}
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Projection Settings */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <TrendingUp className="w-4 h-4 mr-2 text-orange-600" />
              Future Projection
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project for how many years?
                </label>
                <div className="flex gap-2">
                  {[3, 5, 10].map(years => (
                    <button
                      key={years}
                      onClick={() => setProjectionYears(years)}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                        projectionYears === years
                          ? 'bg-orange-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {years} years
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Annual increase rate (after year 1)
                </label>
                <div className="relative">
                  <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={annualIncreaseRate}
                    onChange={(e) => setAnnualIncreaseRate(parseFloat(e.target.value) || 0)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    step="0.5"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Average rent increase is 3-5% annually
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-2 space-y-4">
          {/* New Rent Summary */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">New Rent</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {/* Current */}
              <div className="text-center">
                <p className="text-sm text-gray-500 mb-1">Current Rent</p>
                <p className="text-2xl font-bold text-gray-600">{formatCurrency(currentRent)}</p>
                <p className="text-xs text-gray-400">{formatCurrency(annualCurrentRent)}/year</p>
              </div>

              {/* Arrow */}
              <div className="flex items-center justify-center">
                <div className="text-center">
                  <div className="bg-orange-100 text-orange-700 px-4 py-2 rounded-full font-semibold">
                    +{formatCurrency(increaseAmount)}
                  </div>
                  <p className="text-sm text-orange-600 mt-1">+{increasePercent.toFixed(1)}%</p>
                </div>
              </div>

              {/* New */}
              <div className="text-center">
                <p className="text-sm text-gray-500 mb-1">New Rent</p>
                <p className="text-3xl font-bold text-orange-600">{formatCurrency(newRent)}</p>
                <p className="text-xs text-gray-400">{formatCurrency(annualNewRent)}/year</p>
              </div>
            </div>

            {/* Annual Impact */}
            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-green-800">Additional Annual Revenue</span>
                <span className="text-xl font-bold text-green-700">+{formatCurrency(annualIncrease)}</span>
              </div>
            </div>
          </div>

          {/* Maine Notice Requirements - Comprehensive */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className={`px-6 py-4 ${noticeReq.warning ? 'bg-amber-50 border-b border-amber-200' : 'bg-blue-50 border-b border-blue-200'}`}>
              <div className="flex items-center gap-3">
                <FileText className={`w-5 h-5 ${noticeReq.warning ? 'text-amber-600' : 'text-blue-600'}`} />
                <div>
                  <h3 className={`font-semibold ${noticeReq.warning ? 'text-amber-900' : 'text-blue-900'}`}>
                    Maine Rent Increase Requirements
                  </h3>
                  <p className="text-sm text-gray-600">Legal requirements for raising rent in Maine</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Notice Period Explanation */}
              <div className={`rounded-lg p-4 ${noticeReq.warning ? 'bg-amber-50 border border-amber-200' : 'bg-blue-50 border border-blue-200'}`}>
                <div className="flex items-start gap-3">
                  <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${noticeReq.warning ? 'text-amber-600' : 'text-blue-600'}`} />
                  <div>
                    <p className={`font-semibold ${noticeReq.warning ? 'text-amber-900' : 'text-blue-900'}`}>
                      Required Notice: {noticeReq.days} Days
                    </p>
                    <p className={`text-sm mt-1 ${noticeReq.warning ? 'text-amber-800' : 'text-blue-800'}`}>
                      {noticeReq.warning ? (
                        <>
                          Since this increase is <strong>10% or more ({increasePercent.toFixed(1)}%)</strong>, Maine law (14 M.R.S. § 6015)
                          requires at least <strong>75 days</strong> written notice before the increase takes effect.
                        </>
                      ) : (
                        <>
                          Maine law (14 M.R.S. § 6015) requires at least <strong>45 days</strong> written notice
                          before any rent increase takes effect for tenancies at will.
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Date Calculator */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                  When should the new rent take effect?
                </label>
                <input
                  type="date"
                  value={effectiveDate}
                  onChange={(e) => setEffectiveDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />

                {noticeDeadline && (
                  <div className={`rounded-lg p-4 ${
                    isDeadlinePassed
                      ? 'bg-red-50 border-2 border-red-300'
                      : daysUntilDeadline <= 7
                        ? 'bg-amber-50 border-2 border-amber-300'
                        : 'bg-green-50 border-2 border-green-300'
                  }`}>
                    <div className="flex items-center gap-3">
                      <Calendar className={`w-5 h-5 ${
                        isDeadlinePassed ? 'text-red-600' : daysUntilDeadline <= 7 ? 'text-amber-600' : 'text-green-600'
                      }`} />
                      <div>
                        <p className={`font-semibold ${
                          isDeadlinePassed ? 'text-red-900' : daysUntilDeadline <= 7 ? 'text-amber-900' : 'text-green-900'
                        }`}>
                          {isDeadlinePassed ? (
                            <>Notice Deadline Has Passed</>
                          ) : (
                            <>Send Notice By: {noticeDeadline.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</>
                          )}
                        </p>
                        <p className={`text-sm ${
                          isDeadlinePassed ? 'text-red-700' : daysUntilDeadline <= 7 ? 'text-amber-700' : 'text-green-700'
                        }`}>
                          {isDeadlinePassed ? (
                            <>Choose a later effective date to allow {noticeReq.days} days notice.</>
                          ) : daysUntilDeadline === 0 ? (
                            <>Today is the last day to send notice!</>
                          ) : daysUntilDeadline === 1 ? (
                            <>Only 1 day left to send notice.</>
                          ) : (
                            <>{daysUntilDeadline} days until deadline.</>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* How to Give Notice */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  How to Properly Give Notice
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                    <span className="font-bold text-orange-600 flex-shrink-0">1.</span>
                    <div>
                      <p className="font-medium text-gray-900">Written Notice Required</p>
                      <p className="text-gray-600">Notice must be in writing. Verbal notice is not legally sufficient.</p>
                    </div>
                  </div>
                  <div className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                    <span className="font-bold text-orange-600 flex-shrink-0">2.</span>
                    <div>
                      <p className="font-medium text-gray-900">Delivery Methods</p>
                      <p className="text-gray-600">Hand-deliver with signed acknowledgment, send via certified mail with return receipt, or post conspicuously on the premises if tenant is absent.</p>
                    </div>
                  </div>
                  <div className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                    <span className="font-bold text-orange-600 flex-shrink-0">3.</span>
                    <div>
                      <p className="font-medium text-gray-900">Keep Records</p>
                      <p className="text-gray-600">Keep a copy of the notice and proof of delivery (signed receipt or certified mail tracking).</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* What to Include */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Your Notice Must Include:</h4>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="text-green-600 mt-0.5">&#10003;</span>
                    <span className="text-gray-700">Tenant name and rental property address</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-600 mt-0.5">&#10003;</span>
                    <span className="text-gray-700">Current rent amount: <strong>{formatCurrency(currentRent)}</strong></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-600 mt-0.5">&#10003;</span>
                    <span className="text-gray-700">New rent amount: <strong>{formatCurrency(newRent)}</strong></span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-600 mt-0.5">&#10003;</span>
                    <span className="text-gray-700">
                      Effective date: <strong>{effectiveDate ? new Date(effectiveDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'Select a date above'}</strong>
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-600 mt-0.5">&#10003;</span>
                    <span className="text-gray-700">Date of the notice and your signature</span>
                  </li>
                </ul>
              </div>

              {/* Important Restrictions */}
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h4 className="font-semibold text-red-900 mb-2">Important Restrictions</h4>
                <ul className="space-y-1 text-sm text-red-800">
                  <li>• Cannot raise rent in retaliation for tenant complaints or code violation reports (within 6 months)</li>
                  <li>• Cannot raise rent during a fixed-term lease unless the lease allows it</li>
                  <li>• Portland and South Portland have rent control ordinances with additional restrictions</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Future Projection */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">
              {projectionYears}-Year Rent Projection
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Assuming {annualIncreaseRate}% annual increase after year 1
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-2 text-left">Year</th>
                    <th className="px-4 py-2 text-right">Monthly Rent</th>
                    <th className="px-4 py-2 text-right">Annual Rent</th>
                    <th className="px-4 py-2 text-right">Increase from Today</th>
                    <th className="px-4 py-2 text-right">% from Today</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <td className="px-4 py-2 font-medium">Today</td>
                    <td className="px-4 py-2 text-right">{formatCurrency(currentRent)}</td>
                    <td className="px-4 py-2 text-right">{formatCurrency(currentRent * 12)}</td>
                    <td className="px-4 py-2 text-right text-gray-400">—</td>
                    <td className="px-4 py-2 text-right text-gray-400">—</td>
                  </tr>
                  {projection.map((year, index) => (
                    <tr
                      key={year.year}
                      className={`border-b border-gray-100 ${index === 0 ? 'bg-orange-50' : 'hover:bg-gray-50'}`}
                    >
                      <td className="px-4 py-2 font-medium">
                        Year {year.year}
                        {index === 0 && <span className="ml-2 text-xs text-orange-600">(New rent)</span>}
                      </td>
                      <td className="px-4 py-2 text-right font-semibold">
                        {formatCurrency(year.monthlyRent)}
                      </td>
                      <td className="px-4 py-2 text-right">
                        {formatCurrency(year.annualRent)}
                      </td>
                      <td className="px-4 py-2 text-right text-green-600">
                        +{formatCurrency(year.cumulativeIncrease)}
                      </td>
                      <td className="px-4 py-2 text-right text-green-600">
                        +{year.percentFromOriginal.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Total Additional Revenue */}
            <div className="mt-4 bg-green-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-green-800">
                  Total Additional Revenue Over {projectionYears} Years
                </span>
                <span className="text-xl font-bold text-green-700">
                  +{formatCurrency(
                    projection.reduce((sum, year) => sum + (year.annualRent - annualCurrentRent), 0)
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Comparison Tool */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Quick Comparison</h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[3, 5, 7, 10].map(pct => {
                const compareRent = currentRent * (1 + pct / 100)
                const compareAnnual = (compareRent - currentRent) * 12
                return (
                  <div
                    key={pct}
                    className={`rounded-lg p-4 cursor-pointer transition-all ${
                      increaseType === 'percentage' && increaseValue === pct
                        ? 'bg-orange-100 border-2 border-orange-400'
                        : 'bg-gray-50 border-2 border-transparent hover:border-gray-300'
                    }`}
                    onClick={() => {
                      setIncreaseType('percentage')
                      setIncreaseValue(pct)
                    }}
                  >
                    <p className="text-lg font-bold text-gray-900">{pct}%</p>
                    <p className="text-sm text-gray-600">{formatCurrency(compareRent)}/mo</p>
                    <p className="text-xs text-green-600">+{formatCurrency(compareAnnual)}/yr</p>
                    {pct >= 10 && (
                      <p className="text-xs text-amber-600 mt-1">75-day notice</p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
        <h3 className="font-semibold text-orange-900 mb-2">Rent Increase Best Practices</h3>
        <ul className="text-sm text-orange-800 space-y-1">
          <li>• Research comparable rents in your area before setting increase amounts</li>
          <li>• Consider the tenant's payment history and length of tenancy</li>
          <li>• Factor in any recent property improvements or increased expenses</li>
          <li>• Always provide written notice well before the legal minimum</li>
          <li>• In Maine, landlords cannot raise rent within 6 months of a tenant reporting code violations</li>
          <li>• Portland and South Portland have local rent control ordinances with additional restrictions</li>
        </ul>
      </div>
    </div>
  )
}
