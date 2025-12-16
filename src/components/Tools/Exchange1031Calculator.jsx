import { useState, useMemo } from 'react'
import { useApp } from '../../contexts/AppContext'
import {
  Scale, DollarSign, Calendar, AlertCircle, Calculator,
  TrendingUp, Clock, CheckCircle, XCircle, ArrowRight,
  Building, FileText, AlertTriangle, Info
} from 'lucide-react'

export default function Exchange1031Calculator() {
  const { properties } = useApp()

  // Property selection
  const [selectedPropertyId, setSelectedPropertyId] = useState('')

  // Relinquished Property (property being sold)
  const [salePrice, setSalePrice] = useState(500000)
  const [purchasePrice, setPurchasePrice] = useState(350000)
  const [improvements, setImprovements] = useState(25000)
  const [accumulatedDepreciation, setAccumulatedDepreciation] = useState(45000)
  const [sellingCosts, setSellingCosts] = useState(30000) // commissions, closing costs
  const [existingMortgage, setExistingMortgage] = useState(200000)

  // Calculate depreciation helper
  const calculateDepreciation = (purchasePrice, purchaseDate) => {
    if (!purchaseDate) return 0
    const [year, month, day] = purchaseDate.split('-').map(Number)
    const purchase = new Date(year, month - 1, day)
    const today = new Date()
    const yearsOwned = (today - purchase) / (1000 * 60 * 60 * 24 * 365.25)
    // Building value is typically 80% of purchase price (land is not depreciable)
    const buildingValue = purchasePrice * 0.80
    // Residential rental depreciation: 27.5 years straight-line
    const annualDepreciation = buildingValue / 27.5
    return Math.min(buildingValue, annualDepreciation * yearsOwned)
  }

  // Handle property selection
  const handlePropertySelect = (propertyId) => {
    setSelectedPropertyId(propertyId)

    if (propertyId) {
      const property = properties.find(p => p.id === propertyId)
      if (property) {
        // Set purchase price
        if (property.purchasePrice) {
          setPurchasePrice(property.purchasePrice)
          // Default sale price to 120% of purchase price as starting estimate
          setSalePrice(Math.round(property.purchasePrice * 1.2))
          // Default selling costs to 6% of estimated sale price
          setSellingCosts(Math.round(property.purchasePrice * 1.2 * 0.06))
        }

        // Set mortgage balance
        if (property.loan?.balance) {
          setExistingMortgage(property.loan.balance)
        } else {
          setExistingMortgage(0)
        }

        // Calculate improvements from capital improvements
        if (property.capitalImprovements?.length > 0) {
          const totalImprovements = property.capitalImprovements.reduce(
            (sum, imp) => sum + (imp.cost || 0), 0
          )
          setImprovements(totalImprovements)
        } else {
          setImprovements(0)
        }

        // Calculate accumulated depreciation
        if (property.purchasePrice && property.purchaseDate) {
          const depreciation = calculateDepreciation(property.purchasePrice, property.purchaseDate)
          setAccumulatedDepreciation(Math.round(depreciation))
        }
      }
    }
  }

  // Get selected property details for display
  const selectedProperty = useMemo(() => {
    if (!selectedPropertyId) return null
    return properties.find(p => p.id === selectedPropertyId)
  }, [selectedPropertyId, properties])

  // Tax situation
  const [filingStatus, setFilingStatus] = useState('married') // single, married, head
  const [taxableIncome, setTaxableIncome] = useState(150000)
  const [includeNIIT, setIncludeNIIT] = useState(false) // Net Investment Income Tax
  const [includeStateTax, setIncludeStateTax] = useState(true)

  // Timeline
  const [saleDate, setSaleDate] = useState('')

  // Replacement property (optional)
  const [showReplacement, setShowReplacement] = useState(false)
  const [replacementPrice, setReplacementPrice] = useState(550000)
  const [newMortgage, setNewMortgage] = useState(250000)

  // Calculate adjusted basis
  const adjustedBasis = useMemo(() => {
    return purchasePrice + improvements - accumulatedDepreciation
  }, [purchasePrice, improvements, accumulatedDepreciation])

  // Calculate realized gain
  const realizedGain = useMemo(() => {
    return salePrice - sellingCosts - adjustedBasis
  }, [salePrice, sellingCosts, adjustedBasis])

  // Separate depreciation recapture from capital gain
  const depreciationRecapture = Math.min(accumulatedDepreciation, Math.max(0, realizedGain))
  const capitalGain = Math.max(0, realizedGain - depreciationRecapture)

  // Determine capital gains tax rate based on income and filing status
  const getCapitalGainsRate = () => {
    const thresholds = {
      single: { zero: 44625, fifteen: 492300 },
      married: { zero: 89250, fifteen: 553850 },
      head: { zero: 59750, fifteen: 523050 }
    }
    const t = thresholds[filingStatus]
    if (taxableIncome <= t.zero) return 0
    if (taxableIncome <= t.fifteen) return 0.15
    return 0.20
  }

  const capitalGainsRate = getCapitalGainsRate()

  // Calculate taxes without 1031
  const taxesWithout1031 = useMemo(() => {
    const depRecaptureTax = depreciationRecapture * 0.25
    const capGainsTax = capitalGain * capitalGainsRate
    const niit = includeNIIT ? (realizedGain * 0.038) : 0
    const stateTax = includeStateTax ? (realizedGain * 0.0715) : 0 // Maine rate

    return {
      depreciationRecapture: depRecaptureTax,
      capitalGains: capGainsTax,
      niit,
      stateTax,
      total: depRecaptureTax + capGainsTax + niit + stateTax
    }
  }, [depreciationRecapture, capitalGain, capitalGainsRate, includeNIIT, includeStateTax, realizedGain])

  // Net proceeds from sale
  const netProceeds = salePrice - sellingCosts - existingMortgage

  // Minimum replacement requirements for full deferral
  const minReplacementPrice = salePrice - sellingCosts // Must buy equal or greater
  const minEquityToReinvest = netProceeds // Must reinvest all equity

  // Calculate boot if replacement property is entered
  const bootCalculation = useMemo(() => {
    if (!showReplacement) return null

    // Cash boot: if you take cash out
    const cashReceived = Math.max(0, netProceeds - (replacementPrice - newMortgage))

    // Mortgage boot: if new mortgage is less than old mortgage
    const mortgageRelief = Math.max(0, existingMortgage - newMortgage)

    // Price boot: if replacement is cheaper
    const priceShortfall = Math.max(0, (salePrice - sellingCosts) - replacementPrice)

    // Total boot (taxable)
    const totalBoot = Math.max(cashReceived, mortgageRelief, priceShortfall)

    // Tax on boot (taxed as gain up to the amount of boot)
    const taxableBoot = Math.min(totalBoot, realizedGain)
    const bootTax = taxableBoot > 0 ? (
      Math.min(taxableBoot, depreciationRecapture) * 0.25 +
      Math.max(0, taxableBoot - depreciationRecapture) * capitalGainsRate +
      (includeNIIT ? taxableBoot * 0.038 : 0) +
      (includeStateTax ? taxableBoot * 0.0715 : 0)
    ) : 0

    return {
      cashReceived,
      mortgageRelief,
      priceShortfall,
      totalBoot,
      taxableBoot,
      bootTax,
      deferredGain: realizedGain - taxableBoot,
      deferredTax: taxesWithout1031.total - bootTax
    }
  }, [showReplacement, netProceeds, replacementPrice, newMortgage, existingMortgage,
      salePrice, sellingCosts, realizedGain, depreciationRecapture, capitalGainsRate,
      includeNIIT, includeStateTax, taxesWithout1031.total])

  // Timeline calculations
  const timelineData = useMemo(() => {
    if (!saleDate) return null

    const [year, month, day] = saleDate.split('-').map(Number)
    const sale = new Date(year, month - 1, day)

    const identification = new Date(sale)
    identification.setDate(identification.getDate() + 45)

    const closing = new Date(sale)
    closing.setDate(closing.getDate() + 180)

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const daysToIdentification = Math.ceil((identification - today) / (1000 * 60 * 60 * 24))
    const daysToClosing = Math.ceil((closing - today) / (1000 * 60 * 60 * 24))

    return {
      saleDate: sale,
      identificationDeadline: identification,
      closingDeadline: closing,
      daysToIdentification,
      daysToClosing,
      identificationPassed: daysToIdentification < 0,
      closingPassed: daysToClosing < 0
    }
  }, [saleDate])

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  const formatPercent = (value) => {
    return (value * 100).toFixed(1) + '%'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <Scale className="w-8 h-8 text-indigo-600" />
        <div>
          <h2 className="text-3xl font-bold text-gray-900">1031 Exchange Estimator</h2>
          <p className="text-gray-600 mt-1">Calculate tax deferral benefits of a like-kind exchange</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input Section */}
        <div className="lg:col-span-1 space-y-4">
          {/* Property Selection */}
          {properties.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <Building className="w-4 h-4 mr-2 text-indigo-600" />
                Select Property
              </h3>

              <select
                value={selectedPropertyId}
                onChange={(e) => handlePropertySelect(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">-- Enter manually --</option>
                {properties.map(property => (
                  <option key={property.id} value={property.id}>
                    {property.address} ({formatCurrency(property.purchasePrice || 0)})
                  </option>
                ))}
              </select>

              {selectedProperty && (
                <div className="mt-3 p-3 bg-indigo-50 rounded-lg">
                  <p className="text-sm font-medium text-indigo-900">{selectedProperty.address}</p>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-indigo-700">
                    <div>Purchased: {selectedProperty.purchaseDate ? new Date(selectedProperty.purchaseDate + 'T00:00:00').toLocaleDateString() : 'N/A'}</div>
                    <div>Price: {formatCurrency(selectedProperty.purchasePrice || 0)}</div>
                    {selectedProperty.loan?.balance && (
                      <div>Loan Balance: {formatCurrency(selectedProperty.loan.balance)}</div>
                    )}
                    {selectedProperty.capitalImprovements?.length > 0 && (
                      <div>Improvements: {selectedProperty.capitalImprovements.length} recorded</div>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-indigo-600">
                    Fields auto-filled from property data. Adjust as needed.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Relinquished Property */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <Building className="w-4 h-4 mr-2 text-indigo-600" />
              Property Being Sold
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sale Price
                  {selectedProperty && <span className="text-indigo-600 ml-1">(estimate - adjust to expected sale price)</span>}
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={salePrice}
                    onChange={(e) => setSalePrice(parseFloat(e.target.value) || 0)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Original Purchase Price
                  {selectedProperty?.purchasePrice && <span className="text-green-600 ml-1 text-xs">(from property)</span>}
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(parseFloat(e.target.value) || 0)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Capital Improvements
                  {selectedProperty?.capitalImprovements?.length > 0 && (
                    <span className="text-green-600 ml-1 text-xs">(from {selectedProperty.capitalImprovements.length} records)</span>
                  )}
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={improvements}
                    onChange={(e) => setImprovements(parseFloat(e.target.value) || 0)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">Major improvements that added value</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Accumulated Depreciation
                  {selectedProperty?.purchaseDate && (
                    <span className="text-amber-600 ml-1 text-xs">(estimated - verify with tax records)</span>
                  )}
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={accumulatedDepreciation}
                    onChange={(e) => setAccumulatedDepreciation(parseFloat(e.target.value) || 0)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {selectedProperty?.purchaseDate
                    ? 'Calculated at 80% building value ÷ 27.5 years. Verify with your tax returns.'
                    : 'Total depreciation claimed on tax returns'
                  }
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Selling Costs
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={sellingCosts}
                    onChange={(e) => setSellingCosts(parseFloat(e.target.value) || 0)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">Commissions, closing costs, etc.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Existing Mortgage Balance
                  {selectedProperty?.loan?.balance && <span className="text-green-600 ml-1 text-xs">(from property)</span>}
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={existingMortgage}
                    onChange={(e) => setExistingMortgage(parseFloat(e.target.value) || 0)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
                {selectedProperty?.loan?.balance && (
                  <p className="text-xs text-gray-500 mt-1">Update if balance has changed since last recorded</p>
                )}
              </div>
            </div>
          </div>

          {/* Tax Situation */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <Calculator className="w-4 h-4 mr-2 text-indigo-600" />
              Tax Situation
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Filing Status
                </label>
                <select
                  value={filingStatus}
                  onChange={(e) => setFilingStatus(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="single">Single</option>
                  <option value="married">Married Filing Jointly</option>
                  <option value="head">Head of Household</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Taxable Income (excluding this sale)
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={taxableIncome}
                    onChange={(e) => setTaxableIncome(parseFloat(e.target.value) || 0)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Your rate: {formatPercent(capitalGainsRate)} capital gains
                </p>
              </div>

              <div className="space-y-2">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeNIIT}
                    onChange={(e) => setIncludeNIIT(e.target.checked)}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-gray-700">
                    Include 3.8% NIIT
                  </span>
                </label>
                <p className="text-xs text-gray-500 ml-6">
                  Net Investment Income Tax applies if AGI &gt; $200k (single) or $250k (married)
                </p>

                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeStateTax}
                    onChange={(e) => setIncludeStateTax(e.target.checked)}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-gray-700">
                    Include Maine state tax (7.15%)
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <Clock className="w-4 h-4 mr-2 text-indigo-600" />
              Exchange Timeline
            </h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sale/Closing Date
              </label>
              <input
                type="date"
                value={saleDate}
                onChange={(e) => setSaleDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                Date you closed (or will close) on the sale
              </p>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-2 space-y-4">
          {/* Gain Calculation Summary */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Gain Calculation</h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500">Sale Price</p>
                <p className="text-lg font-bold text-gray-900">{formatCurrency(salePrice)}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500">Adjusted Basis</p>
                <p className="text-lg font-bold text-gray-900">{formatCurrency(adjustedBasis)}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500">Selling Costs</p>
                <p className="text-lg font-bold text-gray-900">{formatCurrency(sellingCosts)}</p>
              </div>
              <div className={`rounded-lg p-3 ${realizedGain >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                <p className="text-xs text-gray-500">Total Gain</p>
                <p className={`text-lg font-bold ${realizedGain >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                  {formatCurrency(realizedGain)}
                </p>
              </div>
            </div>

            <div className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
              <p className="font-medium mb-1">Basis Calculation:</p>
              <p>{formatCurrency(purchasePrice)} (purchase) + {formatCurrency(improvements)} (improvements) − {formatCurrency(accumulatedDepreciation)} (depreciation) = {formatCurrency(adjustedBasis)}</p>
            </div>
          </div>

          {/* Tax Comparison */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-red-50 border-b border-red-200 px-6 py-4">
              <div className="flex items-center gap-3">
                <XCircle className="w-5 h-5 text-red-600" />
                <div>
                  <h3 className="font-semibold text-red-900">If You Sell WITHOUT a 1031 Exchange</h3>
                  <p className="text-sm text-red-700">Estimated taxes due on the sale</p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <div>
                    <span className="text-gray-700">Depreciation Recapture</span>
                    <span className="text-xs text-gray-500 ml-2">({formatCurrency(depreciationRecapture)} × 25%)</span>
                  </div>
                  <span className="font-semibold text-gray-900">{formatCurrency(taxesWithout1031.depreciationRecapture)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <div>
                    <span className="text-gray-700">Capital Gains Tax</span>
                    <span className="text-xs text-gray-500 ml-2">({formatCurrency(capitalGain)} × {formatPercent(capitalGainsRate)})</span>
                  </div>
                  <span className="font-semibold text-gray-900">{formatCurrency(taxesWithout1031.capitalGains)}</span>
                </div>
                {includeNIIT && (
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <div>
                      <span className="text-gray-700">Net Investment Income Tax</span>
                      <span className="text-xs text-gray-500 ml-2">(3.8%)</span>
                    </div>
                    <span className="font-semibold text-gray-900">{formatCurrency(taxesWithout1031.niit)}</span>
                  </div>
                )}
                {includeStateTax && (
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <div>
                      <span className="text-gray-700">Maine State Tax</span>
                      <span className="text-xs text-gray-500 ml-2">(7.15%)</span>
                    </div>
                    <span className="font-semibold text-gray-900">{formatCurrency(taxesWithout1031.stateTax)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center py-3 bg-red-50 rounded-lg px-3 -mx-3">
                  <span className="font-bold text-red-900">Total Tax Due</span>
                  <span className="text-2xl font-bold text-red-700">{formatCurrency(taxesWithout1031.total)}</span>
                </div>
              </div>

              <div className="mt-4 text-sm text-gray-600">
                <p>Net proceeds after tax: <strong>{formatCurrency(netProceeds - taxesWithout1031.total)}</strong></p>
              </div>
            </div>
          </div>

          {/* 1031 Benefits */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-green-50 border-b border-green-200 px-6 py-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div>
                  <h3 className="font-semibold text-green-900">With a 1031 Exchange</h3>
                  <p className="text-sm text-green-700">Tax deferral benefits</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-green-700">Tax Deferred</p>
                  <p className="text-3xl font-bold text-green-700">{formatCurrency(taxesWithout1031.total)}</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-blue-700">Cash Available to Reinvest</p>
                  <p className="text-3xl font-bold text-blue-700">{formatCurrency(netProceeds)}</p>
                </div>
              </div>

              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                <h4 className="font-semibold text-indigo-900 mb-3">Requirements for Full Tax Deferral</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-indigo-800">Minimum replacement property value:</span>
                    <span className="font-bold text-indigo-900">{formatCurrency(minReplacementPrice)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-indigo-800">Minimum equity to reinvest:</span>
                    <span className="font-bold text-indigo-900">{formatCurrency(minEquityToReinvest)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-indigo-800">Minimum new mortgage (or more cash):</span>
                    <span className="font-bold text-indigo-900">{formatCurrency(existingMortgage)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline Display */}
          {timelineData && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-indigo-50 border-b border-indigo-200 px-6 py-4">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-indigo-600" />
                  <div>
                    <h3 className="font-semibold text-indigo-900">Exchange Timeline</h3>
                    <p className="text-sm text-indigo-700">Critical deadlines for your 1031 exchange</p>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className="relative">
                  {/* Timeline line */}
                  <div className="absolute left-4 top-8 bottom-8 w-0.5 bg-gray-200"></div>

                  {/* Sale Date */}
                  <div className="flex items-start gap-4 mb-6">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0 z-10">
                      <Building className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Sale Closing</p>
                      <p className="text-sm text-gray-600">
                        {timelineData.saleDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  </div>

                  {/* 45-Day Identification */}
                  <div className="flex items-start gap-4 mb-6">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 z-10 ${
                      timelineData.identificationPassed ? 'bg-red-600' : timelineData.daysToIdentification <= 7 ? 'bg-amber-500' : 'bg-green-600'
                    }`}>
                      <FileText className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-gray-900">45-Day Identification Deadline</p>
                        {!timelineData.identificationPassed && (
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            timelineData.daysToIdentification <= 7 ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
                          }`}>
                            {timelineData.daysToIdentification} days left
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">
                        {timelineData.identificationDeadline.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>
                      {timelineData.identificationPassed && (
                        <p className="text-sm text-red-600 font-medium mt-1">Deadline has passed!</p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">Must identify up to 3 replacement properties in writing</p>
                    </div>
                  </div>

                  {/* 180-Day Closing */}
                  <div className="flex items-start gap-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 z-10 ${
                      timelineData.closingPassed ? 'bg-red-600' : timelineData.daysToClosing <= 14 ? 'bg-amber-500' : 'bg-green-600'
                    }`}>
                      <CheckCircle className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-gray-900">180-Day Closing Deadline</p>
                        {!timelineData.closingPassed && (
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            timelineData.daysToClosing <= 14 ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
                          }`}>
                            {timelineData.daysToClosing} days left
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">
                        {timelineData.closingDeadline.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>
                      {timelineData.closingPassed && (
                        <p className="text-sm text-red-600 font-medium mt-1">Deadline has passed!</p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">Must close on replacement property</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Replacement Property Calculator */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <button
              onClick={() => setShowReplacement(!showReplacement)}
              className="w-full px-6 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-indigo-600" />
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900">Replacement Property Calculator</h3>
                  <p className="text-sm text-gray-600">Calculate boot and partial deferrals</p>
                </div>
              </div>
              <ArrowRight className={`w-5 h-5 text-gray-400 transition-transform ${showReplacement ? 'rotate-90' : ''}`} />
            </button>

            {showReplacement && (
              <div className="p-6 border-t border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Replacement Property Price
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="number"
                        value={replacementPrice}
                        onChange={(e) => setReplacementPrice(parseFloat(e.target.value) || 0)}
                        className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        onWheel={(e) => e.target.blur()}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      New Mortgage Amount
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="number"
                        value={newMortgage}
                        onChange={(e) => setNewMortgage(parseFloat(e.target.value) || 0)}
                        className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        onWheel={(e) => e.target.blur()}
                      />
                    </div>
                  </div>
                </div>

                {bootCalculation && (
                  <div className="space-y-4">
                    {bootCalculation.totalBoot > 0 ? (
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <h4 className="font-semibold text-amber-900">Boot Detected</h4>
                            <p className="text-sm text-amber-800 mt-1">
                              "Boot" is taxable value received that wasn't reinvested. You'll owe taxes on this amount.
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 space-y-2 text-sm">
                          {bootCalculation.cashReceived > 0 && (
                            <div className="flex justify-between">
                              <span className="text-amber-800">Cash not reinvested:</span>
                              <span className="font-medium text-amber-900">{formatCurrency(bootCalculation.cashReceived)}</span>
                            </div>
                          )}
                          {bootCalculation.mortgageRelief > 0 && (
                            <div className="flex justify-between">
                              <span className="text-amber-800">Mortgage relief (old − new):</span>
                              <span className="font-medium text-amber-900">{formatCurrency(bootCalculation.mortgageRelief)}</span>
                            </div>
                          )}
                          {bootCalculation.priceShortfall > 0 && (
                            <div className="flex justify-between">
                              <span className="text-amber-800">Price shortfall:</span>
                              <span className="font-medium text-amber-900">{formatCurrency(bootCalculation.priceShortfall)}</span>
                            </div>
                          )}
                          <div className="flex justify-between pt-2 border-t border-amber-200">
                            <span className="font-semibold text-amber-900">Taxable Boot:</span>
                            <span className="font-bold text-amber-900">{formatCurrency(bootCalculation.taxableBoot)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="font-semibold text-amber-900">Tax on Boot:</span>
                            <span className="font-bold text-amber-900">{formatCurrency(bootCalculation.bootTax)}</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <div>
                            <h4 className="font-semibold text-green-900">Full Deferral Achieved!</h4>
                            <p className="text-sm text-green-800">
                              This replacement property qualifies for complete tax deferral.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-gray-50 rounded-lg p-4 text-center">
                        <p className="text-xs text-gray-500">Tax Deferred</p>
                        <p className="text-xl font-bold text-green-700">{formatCurrency(bootCalculation.deferredTax)}</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4 text-center">
                        <p className="text-xs text-gray-500">Tax Due Now</p>
                        <p className="text-xl font-bold text-red-700">{formatCurrency(bootCalculation.bootTax)}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Educational Content */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-indigo-50 border-b border-indigo-200 px-6 py-4">
              <div className="flex items-center gap-3">
                <Info className="w-5 h-5 text-indigo-600" />
                <div>
                  <h3 className="font-semibold text-indigo-900">1031 Exchange Rules</h3>
                  <p className="text-sm text-indigo-700">Key requirements and common pitfalls</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Requirements */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Requirements for a Valid 1031 Exchange</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-start gap-2 bg-gray-50 p-3 rounded-lg">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-900">Like-Kind Property</p>
                      <p className="text-gray-600">Any real property held for investment or business use qualifies</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 bg-gray-50 p-3 rounded-lg">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-900">Qualified Intermediary</p>
                      <p className="text-gray-600">Must use a QI to hold funds—you cannot touch the money</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 bg-gray-50 p-3 rounded-lg">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-900">Same Taxpayer</p>
                      <p className="text-gray-600">The same entity that sells must be the one that buys</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 bg-gray-50 p-3 rounded-lg">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-900">Investment Intent</p>
                      <p className="text-gray-600">Both properties must be held for investment (not personal use or flipping)</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Identification Rules */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Property Identification Rules</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <span className="font-bold text-blue-600 flex-shrink-0">3-Property Rule</span>
                    <p className="text-blue-800">Identify up to 3 properties regardless of value</p>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <span className="font-bold text-blue-600 flex-shrink-0">200% Rule</span>
                    <p className="text-blue-800">Identify any number of properties if total value doesn't exceed 200% of relinquished property</p>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <span className="font-bold text-blue-600 flex-shrink-0">95% Rule</span>
                    <p className="text-blue-800">Identify any number if you acquire 95% of the value identified</p>
                  </div>
                </div>
              </div>

              {/* Common Mistakes */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Common Mistakes to Avoid</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2 text-red-800 bg-red-50 p-3 rounded-lg">
                    <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <p><strong>Touching the money:</strong> If you receive proceeds directly, the exchange fails</p>
                  </div>
                  <div className="flex items-start gap-2 text-red-800 bg-red-50 p-3 rounded-lg">
                    <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <p><strong>Missing deadlines:</strong> 45-day and 180-day deadlines are strict—no extensions</p>
                  </div>
                  <div className="flex items-start gap-2 text-red-800 bg-red-50 p-3 rounded-lg">
                    <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <p><strong>Related party sales:</strong> Selling to family members has special 2-year holding requirements</p>
                  </div>
                  <div className="flex items-start gap-2 text-red-800 bg-red-50 p-3 rounded-lg">
                    <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <p><strong>Reducing debt:</strong> Getting a smaller mortgage creates taxable boot</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-gray-100 border border-gray-300 rounded-lg p-4 text-sm text-gray-600">
        <p className="font-semibold text-gray-700 mb-1">Disclaimer</p>
        <p>
          This calculator provides estimates for educational purposes only. 1031 exchanges are complex transactions
          with strict IRS requirements. Always consult with a qualified tax professional and use an experienced
          Qualified Intermediary before proceeding with an exchange.
        </p>
      </div>
    </div>
  )
}
