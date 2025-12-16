import { useState, useMemo } from 'react'
import { useApp } from '../../contexts/AppContext'
import {
  PiggyBank, DollarSign, Calendar, TrendingUp, Clock,
  Building, Hammer, CheckCircle, AlertTriangle, ArrowRight,
  Plus, Trash2, BarChart3, Lightbulb
} from 'lucide-react'

// Common renovation types with typical ranges
const RENOVATION_TYPES = [
  { id: 'kitchen-full', name: 'Kitchen - Full Remodel', costMin: 15000, costMax: 35000, rentMin: 150, rentMax: 350, valueMin: 15000, valueMax: 40000 },
  { id: 'kitchen-minor', name: 'Kitchen - Minor Update', costMin: 5000, costMax: 15000, rentMin: 75, rentMax: 175, valueMin: 5000, valueMax: 18000 },
  { id: 'bathroom-full', name: 'Bathroom - Full Remodel', costMin: 8000, costMax: 20000, rentMin: 75, rentMax: 175, valueMin: 8000, valueMax: 22000 },
  { id: 'bathroom-minor', name: 'Bathroom - Minor Update', costMin: 2000, costMax: 6000, rentMin: 35, rentMax: 75, valueMin: 2000, valueMax: 7000 },
  { id: 'flooring', name: 'New Flooring (LVP/Hardwood)', costMin: 3000, costMax: 10000, rentMin: 50, rentMax: 100, valueMin: 3000, valueMax: 12000 },
  { id: 'paint', name: 'Interior Paint (Full Unit)', costMin: 1500, costMax: 4000, rentMin: 25, rentMax: 50, valueMin: 1000, valueMax: 4000 },
  { id: 'hvac', name: 'HVAC System', costMin: 5000, costMax: 12000, rentMin: 25, rentMax: 75, valueMin: 4000, valueMax: 10000 },
  { id: 'windows', name: 'Window Replacement', costMin: 5000, costMax: 15000, rentMin: 25, rentMax: 50, valueMin: 4000, valueMax: 12000 },
  { id: 'roof', name: 'New Roof', costMin: 8000, costMax: 25000, rentMin: 0, rentMax: 25, valueMin: 6000, valueMax: 20000 },
  { id: 'appliances', name: 'New Appliances (Set)', costMin: 2000, costMax: 5000, rentMin: 25, rentMax: 75, valueMin: 1500, valueMax: 4000 },
  { id: 'washer-dryer', name: 'In-Unit Washer/Dryer', costMin: 1500, costMax: 3500, rentMin: 50, rentMax: 100, valueMin: 1000, valueMax: 3000 },
  { id: 'deck-patio', name: 'Deck/Patio Addition', costMin: 3000, costMax: 12000, rentMin: 25, rentMax: 75, valueMin: 2500, valueMax: 10000 },
  { id: 'custom', name: 'Custom Project', costMin: 0, costMax: 0, rentMin: 0, rentMax: 0, valueMin: 0, valueMax: 0 },
]

export default function RehabROICalculator() {
  const { properties, tenants } = useApp()

  // Unit selection
  const [selectedUnitId, setSelectedUnitId] = useState('')

  // Project inputs
  const [projectType, setProjectType] = useState('')
  const [projectName, setProjectName] = useState('')
  const [totalCost, setTotalCost] = useState(10000)
  const [completionWeeks, setCompletionWeeks] = useState(2)
  const [vacantDuringWork, setVacantDuringWork] = useState(false)

  // Financing
  const [financingType, setFinancingType] = useState('cash') // cash, loan
  const [loanRate, setLoanRate] = useState(8)
  const [loanTermYears, setLoanTermYears] = useState(5)

  // Current and expected
  const [currentRent, setCurrentRent] = useState(1200)
  const [newRent, setNewRent] = useState(1350)
  const [currentValue, setCurrentValue] = useState(200000)
  const [valueIncrease, setValueIncrease] = useState(12000)

  // Comparison projects
  const [compareProjects, setCompareProjects] = useState([])
  const [showComparison, setShowComparison] = useState(false)

  // Get all units
  const allUnits = useMemo(() => {
    const units = []
    properties.forEach(property => {
      property.units?.forEach(unit => {
        const tenant = tenants[unit.id]
        const rentAmount = tenant?.rentOverride || unit.rent || unit.baseRent || 0
        units.push({
          id: unit.id,
          propertyId: property.id,
          address: property.address,
          unitName: unit.unit,
          currentRent: rentAmount,
          tenant: tenant?.name || null
        })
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
        setCurrentRent(unit.currentRent)
        setNewRent(Math.round(unit.currentRent * 1.1)) // Default 10% increase
      }
    }
  }

  // Handle project type selection
  const handleProjectTypeSelect = (typeId) => {
    setProjectType(typeId)
    const type = RENOVATION_TYPES.find(t => t.id === typeId)
    if (type && typeId !== 'custom') {
      setProjectName(type.name)
      setTotalCost(Math.round((type.costMin + type.costMax) / 2))
      const rentIncrease = Math.round((type.rentMin + type.rentMax) / 2)
      setNewRent(currentRent + rentIncrease)
      setValueIncrease(Math.round((type.valueMin + type.valueMax) / 2))
    }
  }

  // Calculations
  const calculations = useMemo(() => {
    const monthlyIncrease = newRent - currentRent
    const annualIncrease = monthlyIncrease * 12

    // Vacancy cost during construction
    const weeklyRent = currentRent * 12 / 52
    const vacancyCost = vacantDuringWork ? weeklyRent * completionWeeks : 0

    // Financing cost
    let financingCost = 0
    if (financingType === 'loan' && loanRate > 0) {
      // Simple interest calculation for the payback period
      const paybackYears = annualIncrease > 0 ? totalCost / annualIncrease : 10
      const yearsToCalculate = Math.min(paybackYears, loanTermYears)
      financingCost = totalCost * (loanRate / 100) * yearsToCalculate
    }

    // True total cost
    const trueCost = totalCost + vacancyCost + financingCost

    // Payback period (in months and years)
    const paybackMonths = monthlyIncrease > 0 ? trueCost / monthlyIncrease : Infinity
    const paybackYears = paybackMonths / 12

    // Cash-on-cash ROI (annual return on investment)
    const cashOnCashROI = totalCost > 0 ? (annualIncrease / totalCost) * 100 : 0

    // Multi-year returns
    const year1Return = annualIncrease - trueCost
    const year3Return = (annualIncrease * 3) - trueCost
    const year5Return = (annualIncrease * 5) - trueCost
    const year10Return = (annualIncrease * 10) - trueCost

    // Value analysis
    const equityCreated = valueIncrease - totalCost
    const costRecoveryPercent = totalCost > 0 ? (valueIncrease / totalCost) * 100 : 0

    // ROI including equity
    const totalROI5Year = totalCost > 0 ? (((annualIncrease * 5) + valueIncrease - trueCost) / totalCost) * 100 : 0

    return {
      monthlyIncrease,
      annualIncrease,
      vacancyCost,
      financingCost,
      trueCost,
      paybackMonths,
      paybackYears,
      cashOnCashROI,
      year1Return,
      year3Return,
      year5Return,
      year10Return,
      equityCreated,
      costRecoveryPercent,
      totalROI5Year
    }
  }, [currentRent, newRent, totalCost, completionWeeks, vacantDuringWork, financingType, loanRate, loanTermYears, valueIncrease])

  // Add to comparison
  const addToComparison = () => {
    if (compareProjects.length >= 3) return

    const project = {
      id: Date.now(),
      name: projectName || 'Unnamed Project',
      type: projectType,
      cost: totalCost,
      monthlyIncrease: calculations.monthlyIncrease,
      paybackYears: calculations.paybackYears,
      cashOnCashROI: calculations.cashOnCashROI,
      year5Return: calculations.year5Return,
      valueIncrease,
      equityCreated: calculations.equityCreated
    }

    setCompareProjects([...compareProjects, project])
    setShowComparison(true)
  }

  const removeFromComparison = (id) => {
    setCompareProjects(compareProjects.filter(p => p.id !== id))
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  const formatPercent = (value) => {
    return value.toFixed(1) + '%'
  }

  // Determine if this is a good investment
  const getInvestmentRating = () => {
    const { paybackYears, cashOnCashROI, equityCreated } = calculations

    if (paybackYears <= 2 && cashOnCashROI >= 50) {
      return { rating: 'Excellent', color: 'green', message: 'Quick payback with strong returns' }
    } else if (paybackYears <= 4 && cashOnCashROI >= 25) {
      return { rating: 'Good', color: 'blue', message: 'Solid investment with reasonable payback' }
    } else if (paybackYears <= 6 && (cashOnCashROI >= 15 || equityCreated > 0)) {
      return { rating: 'Fair', color: 'amber', message: 'Moderate returns, consider alternatives' }
    } else if (paybackYears > 10 || cashOnCashROI < 10) {
      return { rating: 'Poor', color: 'red', message: 'Long payback period, may not be worth it' }
    }
    return { rating: 'Neutral', color: 'gray', message: 'Review the numbers carefully' }
  }

  const rating = getInvestmentRating()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <PiggyBank className="w-8 h-8 text-emerald-600" />
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Rehab ROI Calculator</h2>
          <p className="text-gray-600 mt-1">Analyze if renovations are worth the investment</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input Section */}
        <div className="lg:col-span-1 space-y-4">
          {/* Unit Selection */}
          {allUnits.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <Building className="w-4 h-4 mr-2 text-emerald-600" />
                Select Unit (Optional)
              </h3>

              <select
                value={selectedUnitId}
                onChange={(e) => handleUnitSelect(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              >
                <option value="">-- Enter manually --</option>
                {allUnits.map(unit => (
                  <option key={unit.id} value={unit.id}>
                    {unit.address} - {unit.unitName} ({formatCurrency(unit.currentRent)}/mo)
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Project Type */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <Hammer className="w-4 h-4 mr-2 text-emerald-600" />
              Project Details
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project Type
                </label>
                <select
                  value={projectType}
                  onChange={(e) => handleProjectTypeSelect(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                >
                  <option value="">-- Select type --</option>
                  {RENOVATION_TYPES.map(type => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>

              {projectType === 'custom' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Project Name
                  </label>
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="e.g., Add second bathroom"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total Project Cost
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={totalCost}
                    onChange={(e) => setTotalCost(parseFloat(e.target.value) || 0)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">Materials + Labor + Permits</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Time to Complete (weeks)
                </label>
                <input
                  type="number"
                  value={completionWeeks}
                  onChange={(e) => setCompletionWeeks(parseInt(e.target.value) || 0)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  min="0"
                  onWheel={(e) => e.target.blur()}
                />
              </div>

              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={vacantDuringWork}
                  onChange={(e) => setVacantDuringWork(e.target.checked)}
                  className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-sm text-gray-700">Unit will be vacant during work</span>
              </label>
            </div>
          </div>

          {/* Financing */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <DollarSign className="w-4 h-4 mr-2 text-emerald-600" />
              Financing
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setFinancingType('cash')}
                  className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                    financingType === 'cash'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Cash
                </button>
                <button
                  onClick={() => setFinancingType('loan')}
                  className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                    financingType === 'loan'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Loan/HELOC
                </button>
              </div>

              {financingType === 'loan' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Interest Rate (%)
                    </label>
                    <input
                      type="number"
                      value={loanRate}
                      onChange={(e) => setLoanRate(parseFloat(e.target.value) || 0)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      step="0.25"
                      onWheel={(e) => e.target.blur()}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Loan Term (years)
                    </label>
                    <input
                      type="number"
                      value={loanTermYears}
                      onChange={(e) => setLoanTermYears(parseInt(e.target.value) || 1)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      min="1"
                      onWheel={(e) => e.target.blur()}
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Rent & Value */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <TrendingUp className="w-4 h-4 mr-2 text-emerald-600" />
              Rent & Value
            </h3>

            <div className="space-y-4">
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
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expected Rent After Rehab
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={newRent}
                    onChange={(e) => setNewRent(parseFloat(e.target.value) || 0)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expected Value Increase
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={valueIncrease}
                    onChange={(e) => setValueIncrease(parseFloat(e.target.value) || 0)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">Estimated increase in property value</p>
              </div>
            </div>
          </div>

          {/* Add to Comparison */}
          <button
            onClick={addToComparison}
            disabled={compareProjects.length >= 3}
            className={`w-full py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
              compareProjects.length >= 3
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            <Plus className="w-4 h-4" />
            Add to Comparison ({compareProjects.length}/3)
          </button>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-2 space-y-4">
          {/* Investment Rating */}
          <div className={`rounded-lg border-2 p-4 ${
            rating.color === 'green' ? 'bg-green-50 border-green-300' :
            rating.color === 'blue' ? 'bg-blue-50 border-blue-300' :
            rating.color === 'amber' ? 'bg-amber-50 border-amber-300' :
            rating.color === 'red' ? 'bg-red-50 border-red-300' :
            'bg-gray-50 border-gray-300'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {rating.color === 'green' ? <CheckCircle className="w-6 h-6 text-green-600" /> :
                 rating.color === 'blue' ? <CheckCircle className="w-6 h-6 text-blue-600" /> :
                 rating.color === 'amber' ? <AlertTriangle className="w-6 h-6 text-amber-600" /> :
                 rating.color === 'red' ? <AlertTriangle className="w-6 h-6 text-red-600" /> :
                 <BarChart3 className="w-6 h-6 text-gray-600" />}
                <div>
                  <p className={`font-bold text-lg ${
                    rating.color === 'green' ? 'text-green-900' :
                    rating.color === 'blue' ? 'text-blue-900' :
                    rating.color === 'amber' ? 'text-amber-900' :
                    rating.color === 'red' ? 'text-red-900' :
                    'text-gray-900'
                  }`}>
                    {rating.rating} Investment
                  </p>
                  <p className={`text-sm ${
                    rating.color === 'green' ? 'text-green-700' :
                    rating.color === 'blue' ? 'text-blue-700' :
                    rating.color === 'amber' ? 'text-amber-700' :
                    rating.color === 'red' ? 'text-red-700' :
                    'text-gray-700'
                  }`}>
                    {rating.message}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Payback</p>
                <p className={`text-xl font-bold ${
                  calculations.paybackYears <= 3 ? 'text-green-700' :
                  calculations.paybackYears <= 6 ? 'text-amber-700' :
                  'text-red-700'
                }`}>
                  {calculations.paybackYears === Infinity ? '∞' : calculations.paybackYears.toFixed(1)} years
                </p>
              </div>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Key Metrics</h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-emerald-50 rounded-lg p-4 text-center">
                <p className="text-xs text-emerald-700">Monthly Increase</p>
                <p className="text-2xl font-bold text-emerald-700">+{formatCurrency(calculations.monthlyIncrease)}</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <p className="text-xs text-blue-700">Annual Increase</p>
                <p className="text-2xl font-bold text-blue-700">+{formatCurrency(calculations.annualIncrease)}</p>
              </div>
              <div className="bg-violet-50 rounded-lg p-4 text-center">
                <p className="text-xs text-violet-700">Cash-on-Cash ROI</p>
                <p className="text-2xl font-bold text-violet-700">{formatPercent(calculations.cashOnCashROI)}</p>
              </div>
              <div className="bg-amber-50 rounded-lg p-4 text-center">
                <p className="text-xs text-amber-700">Equity Created</p>
                <p className={`text-2xl font-bold ${calculations.equityCreated >= 0 ? 'text-amber-700' : 'text-red-700'}`}>
                  {formatCurrency(calculations.equityCreated)}
                </p>
              </div>
            </div>

            {/* Rent Comparison */}
            <div className="flex items-center justify-center gap-4 mb-6 py-4 bg-gray-50 rounded-lg">
              <div className="text-center">
                <p className="text-sm text-gray-500">Current</p>
                <p className="text-xl font-bold text-gray-700">{formatCurrency(currentRent)}/mo</p>
              </div>
              <ArrowRight className="w-6 h-6 text-emerald-600" />
              <div className="text-center">
                <p className="text-sm text-gray-500">After Rehab</p>
                <p className="text-xl font-bold text-emerald-700">{formatCurrency(newRent)}/mo</p>
              </div>
            </div>
          </div>

          {/* True Cost Analysis */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">True Cost Analysis</h3>

            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-700">Project Cost</span>
                <span className="font-semibold text-gray-900">{formatCurrency(totalCost)}</span>
              </div>
              {calculations.vacancyCost > 0 && (
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-700">Vacancy Loss ({completionWeeks} weeks)</span>
                  <span className="font-semibold text-red-600">+{formatCurrency(calculations.vacancyCost)}</span>
                </div>
              )}
              {calculations.financingCost > 0 && (
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-700">Financing Cost (estimated)</span>
                  <span className="font-semibold text-red-600">+{formatCurrency(calculations.financingCost)}</span>
                </div>
              )}
              <div className="flex justify-between items-center py-3 bg-gray-50 rounded-lg px-3 -mx-3">
                <span className="font-bold text-gray-900">True Total Cost</span>
                <span className="text-xl font-bold text-gray-900">{formatCurrency(calculations.trueCost)}</span>
              </div>
            </div>
          </div>

          {/* Multi-Year Returns */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Cumulative Returns</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-2 text-left">Time Period</th>
                    <th className="px-4 py-2 text-right">Rent Income</th>
                    <th className="px-4 py-2 text-right">Less True Cost</th>
                    <th className="px-4 py-2 text-right">Net Return</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-100">
                    <td className="px-4 py-2 font-medium">Year 1</td>
                    <td className="px-4 py-2 text-right">{formatCurrency(calculations.annualIncrease)}</td>
                    <td className="px-4 py-2 text-right text-gray-500">-{formatCurrency(calculations.trueCost)}</td>
                    <td className={`px-4 py-2 text-right font-semibold ${calculations.year1Return >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(calculations.year1Return)}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="px-4 py-2 font-medium">Year 3</td>
                    <td className="px-4 py-2 text-right">{formatCurrency(calculations.annualIncrease * 3)}</td>
                    <td className="px-4 py-2 text-right text-gray-500">-{formatCurrency(calculations.trueCost)}</td>
                    <td className={`px-4 py-2 text-right font-semibold ${calculations.year3Return >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(calculations.year3Return)}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100 bg-emerald-50">
                    <td className="px-4 py-2 font-medium">Year 5</td>
                    <td className="px-4 py-2 text-right">{formatCurrency(calculations.annualIncrease * 5)}</td>
                    <td className="px-4 py-2 text-right text-gray-500">-{formatCurrency(calculations.trueCost)}</td>
                    <td className={`px-4 py-2 text-right font-bold ${calculations.year5Return >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                      {formatCurrency(calculations.year5Return)}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="px-4 py-2 font-medium">Year 10</td>
                    <td className="px-4 py-2 text-right">{formatCurrency(calculations.annualIncrease * 10)}</td>
                    <td className="px-4 py-2 text-right text-gray-500">-{formatCurrency(calculations.trueCost)}</td>
                    <td className={`px-4 py-2 text-right font-semibold ${calculations.year10Return >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(calculations.year10Return)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Plus equity created:</strong> {formatCurrency(calculations.equityCreated)} in increased property value
                ({formatPercent(calculations.costRecoveryPercent)} cost recovery)
              </p>
            </div>
          </div>

          {/* Project Comparison */}
          {showComparison && compareProjects.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-violet-50 border-b border-violet-200 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <BarChart3 className="w-5 h-5 text-violet-600" />
                    <h3 className="font-semibold text-violet-900">Project Comparison</h3>
                  </div>
                  <button
                    onClick={() => setCompareProjects([])}
                    className="text-sm text-violet-600 hover:text-violet-800"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <div className="p-6">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="px-4 py-2 text-left">Project</th>
                        <th className="px-4 py-2 text-right">Cost</th>
                        <th className="px-4 py-2 text-right">Monthly +</th>
                        <th className="px-4 py-2 text-right">Payback</th>
                        <th className="px-4 py-2 text-right">ROI</th>
                        <th className="px-4 py-2 text-right">5-Yr Return</th>
                        <th className="px-4 py-2 text-center"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {compareProjects.map((project, index) => (
                        <tr key={project.id} className={`border-b border-gray-100 ${index === 0 ? 'bg-green-50' : ''}`}>
                          <td className="px-4 py-2 font-medium">
                            {project.name}
                            {index === 0 && <span className="ml-2 text-xs text-green-600">(Best ROI)</span>}
                          </td>
                          <td className="px-4 py-2 text-right">{formatCurrency(project.cost)}</td>
                          <td className="px-4 py-2 text-right text-emerald-600">+{formatCurrency(project.monthlyIncrease)}</td>
                          <td className="px-4 py-2 text-right">{project.paybackYears.toFixed(1)} yrs</td>
                          <td className="px-4 py-2 text-right">{formatPercent(project.cashOnCashROI)}</td>
                          <td className={`px-4 py-2 text-right font-semibold ${project.year5Return >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {formatCurrency(project.year5Return)}
                          </td>
                          <td className="px-4 py-2 text-center">
                            <button
                              onClick={() => removeFromComparison(project.id)}
                              className="text-gray-400 hover:text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {compareProjects.length > 1 && (
                  <div className="mt-4 p-3 bg-green-50 rounded-lg">
                    <p className="text-sm text-green-800">
                      <strong>Recommendation:</strong> {compareProjects.sort((a, b) => b.cashOnCashROI - a.cashOnCashROI)[0].name} offers the best return on investment
                      with {formatPercent(compareProjects.sort((a, b) => b.cashOnCashROI - a.cashOnCashROI)[0].cashOnCashROI)} annual ROI.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Common Renovations Reference */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <button
              onClick={() => document.getElementById('reno-reference').classList.toggle('hidden')}
              className="w-full px-6 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Lightbulb className="w-5 h-5 text-amber-500" />
                <div className="text-left">
                  <h3 className="font-semibold text-gray-900">Typical ROI by Project Type</h3>
                  <p className="text-sm text-gray-600">Reference guide for common renovations</p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400" />
            </button>

            <div id="reno-reference" className="hidden p-6 border-t border-gray-200">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="px-3 py-2 text-left">Project</th>
                      <th className="px-3 py-2 text-right">Cost Range</th>
                      <th className="px-3 py-2 text-right">Rent Increase</th>
                      <th className="px-3 py-2 text-right">Value Added</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RENOVATION_TYPES.filter(t => t.id !== 'custom').map(type => (
                      <tr
                        key={type.id}
                        className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                        onClick={() => handleProjectTypeSelect(type.id)}
                      >
                        <td className="px-3 py-2 font-medium">{type.name}</td>
                        <td className="px-3 py-2 text-right text-gray-600">
                          {formatCurrency(type.costMin)} - {formatCurrency(type.costMax)}
                        </td>
                        <td className="px-3 py-2 text-right text-emerald-600">
                          +${type.rentMin} - ${type.rentMax}/mo
                        </td>
                        <td className="px-3 py-2 text-right text-blue-600">
                          {formatCurrency(type.valueMin)} - {formatCurrency(type.valueMax)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-gray-500">
                Click any row to use those values. Ranges are estimates and vary by market, property condition, and quality of work.
              </p>
            </div>
          </div>

          {/* Tips */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
            <h3 className="font-semibold text-emerald-900 mb-2">Rehab ROI Tips</h3>
            <ul className="text-sm text-emerald-800 space-y-1">
              <li>• Kitchen and bathroom updates typically offer the best rent increases</li>
              <li>• In-unit washer/dryer is often a quick win with strong ROI</li>
              <li>• Maintenance items (roof, HVAC) preserve value but rarely increase rent</li>
              <li>• Get multiple quotes and factor in DIY savings where possible</li>
              <li>• Consider timing rehab between tenants to avoid vacancy loss</li>
              <li>• Document improvements for depreciation and future sale basis</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
