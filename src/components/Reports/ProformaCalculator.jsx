import { useState, useEffect } from 'react'
import {
  DollarSign, Home, Percent, TrendingUp, TrendingDown,
  Save, Download, BarChart3, AlertCircle, CheckCircle2,
  ArrowUpCircle, ArrowDownCircle, Calculator, FileText, Building
} from 'lucide-react'
import { formatCurrency, formatPercentage } from '../../utils/calculations'
import { formatDisplayDate } from '../../utils/helpers'
import { useApp } from '../../contexts/AppContext'

export default function ProformaCalculator() {
  const { properties, tenants } = useApp()
  const [selectedPropertyId, setSelectedPropertyId] = useState('')

  // Input state
  const [inputs, setInputs] = useState({
    // Property Details
    purchasePrice: 250000,
    downPaymentPercent: 20,
    closingCostsPercent: 3,

    // Income
    monthlyRent: 2000,
    otherMonthlyIncome: 0,
    vacancyRate: 5,
    annualRentIncrease: 2,

    // Operating Expenses (monthly)
    propertyTax: 200,
    insurance: 150,
    hoaFees: 0,
    utilities: 100,
    maintenance: 150,
    propertyManagement: 10, // percentage of rent
    other: 50,

    // Financing
    interestRate: 6.5,
    loanTermYears: 30,

    // Market Assumptions
    appreciationRate: 3,
    holdPeriodYears: 5,

    // Seller's Asking Price Analysis
    askingPrice: 0
  })

  const [calculations, setCalculations] = useState({})
  const [savedScenarios, setSavedScenarios] = useState([])

  // Load saved scenarios from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('proformaScenarios')
    if (saved) {
      try {
        setSavedScenarios(JSON.parse(saved))
      } catch (e) {
        console.error('Error loading scenarios:', e)
      }
    }
  }, [])

  // Load property data when selected
  useEffect(() => {
    if (selectedPropertyId) {
      loadPropertyData(selectedPropertyId)
    }
  }, [selectedPropertyId])

  const loadPropertyData = (propertyId) => {
    const property = properties.find(p => p.id === propertyId)
    if (!property) return

    // Calculate total monthly rent from all units
    let totalMonthlyRent = 0
    let occupiedUnits = 0
    let totalUnits = property.units?.length || 0

    property.units?.forEach(unit => {
      const unitRent = unit.customRent || unit.baseRent || 0
      const tenant = tenants[unit.id]

      if (tenant) {
        totalMonthlyRent += unitRent
        occupiedUnits++
      }
    })

    // Calculate vacancy rate from actual occupancy
    const actualVacancyRate = totalUnits > 0
      ? ((totalUnits - occupiedUnits) / totalUnits) * 100
      : 5

    // Update inputs with property data
    setInputs(prev => ({
      ...prev,
      purchasePrice: property.purchasePrice || prev.purchasePrice,
      monthlyRent: totalMonthlyRent || prev.monthlyRent,
      vacancyRate: actualVacancyRate,

      // Expenses (convert monthly to match input format)
      propertyTax: property.expenses?.taxes || prev.propertyTax,
      insurance: property.expenses?.insurance || prev.insurance,
      utilities: (
        (property.expenses?.water || 0) +
        (property.expenses?.sewer || 0) +
        (property.expenses?.gas || 0) +
        (property.expenses?.electric || 0) +
        (property.expenses?.trash || 0)
      ) || prev.utilities,
      maintenance: property.expenses?.maintenance || prev.maintenance,
      propertyManagement: property.expenses?.management
        ? (property.expenses.management / (totalMonthlyRent || 1)) * 100
        : prev.propertyManagement,
      other: property.expenses?.other || prev.other
    }))
  }

  const handlePropertySelect = (propertyId) => {
    if (propertyId === '') {
      // Reset to defaults if "New Analysis" is selected
      setSelectedPropertyId('')
      return
    }
    setSelectedPropertyId(propertyId)
  }

  // Calculate all metrics whenever inputs change
  useEffect(() => {
    calculateMetrics()
  }, [inputs])

  const calculateMetrics = () => {
    const {
      purchasePrice,
      downPaymentPercent,
      closingCostsPercent,
      monthlyRent,
      otherMonthlyIncome,
      vacancyRate,
      propertyTax,
      insurance,
      hoaFees,
      utilities,
      maintenance,
      propertyManagement,
      other,
      interestRate,
      loanTermYears,
      appreciationRate,
      holdPeriodYears
    } = inputs

    // Purchase Costs
    const downPayment = purchasePrice * (downPaymentPercent / 100)
    const closingCosts = purchasePrice * (closingCostsPercent / 100)
    const loanAmount = purchasePrice - downPayment
    const totalCashNeeded = downPayment + closingCosts

    // Income
    const potentialMonthlyIncome = monthlyRent + otherMonthlyIncome
    const potentialAnnualIncome = potentialMonthlyIncome * 12
    const vacancyLoss = potentialAnnualIncome * (vacancyRate / 100)
    const effectiveGrossIncome = potentialAnnualIncome - vacancyLoss

    // Operating Expenses
    const managementFee = monthlyRent * (propertyManagement / 100)
    const totalMonthlyExpenses = propertyTax + insurance + hoaFees + utilities + maintenance + managementFee + other
    const totalAnnualExpenses = totalMonthlyExpenses * 12

    // NOI
    const noi = effectiveGrossIncome - totalAnnualExpenses
    const monthlyNOI = noi / 12

    // Mortgage Payment (if financed)
    const monthlyInterestRate = (interestRate / 100) / 12
    const numberOfPayments = loanTermYears * 12
    const monthlyMortgage = loanAmount > 0
      ? (loanAmount * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, numberOfPayments)) /
        (Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1)
      : 0
    const annualMortgage = monthlyMortgage * 12

    // Cash Flow
    const annualCashFlow = noi - annualMortgage
    const monthlyCashFlow = annualCashFlow / 12

    // Investment Metrics
    const capRate = purchasePrice > 0 ? (noi / purchasePrice) * 100 : 0
    const cashOnCashReturn = totalCashNeeded > 0 ? (annualCashFlow / totalCashNeeded) * 100 : 0
    const grm = potentialAnnualIncome > 0 ? purchasePrice / potentialAnnualIncome : 0
    const oer = effectiveGrossIncome > 0 ? (totalAnnualExpenses / effectiveGrossIncome) * 100 : 0

    // Break-even occupancy
    const breakEvenOccupancy = potentialAnnualIncome > 0
      ? ((totalAnnualExpenses + annualMortgage) / potentialAnnualIncome) * 100
      : 0

    // Future projections
    const futureValue = purchasePrice * Math.pow(1 + (appreciationRate / 100), holdPeriodYears)
    const totalAppreciation = futureValue - purchasePrice
    const remainingLoanBalance = loanAmount > 0 ? calculateRemainingBalance(
      loanAmount,
      monthlyInterestRate,
      numberOfPayments,
      holdPeriodYears * 12
    ) : 0
    const equityBuildup = loanAmount - remainingLoanBalance

    // Total return calculation
    const totalCashFlowOverPeriod = annualCashFlow * holdPeriodYears
    const profitAtSale = futureValue - remainingLoanBalance - (purchasePrice * 0.06) // 6% selling costs
    const netProceeds = profitAtSale - totalCashNeeded
    const totalReturn = netProceeds + totalCashFlowOverPeriod
    const totalROI = totalCashNeeded > 0 ? (totalReturn / totalCashNeeded) * 100 : 0
    const annualizedROI = totalROI / holdPeriodYears

    // DSCR (Debt Service Coverage Ratio) - key metric for DSCR loans
    const dscr = annualMortgage > 0 ? noi / annualMortgage : 0

    // Suggested sales prices at different cap rates
    const suggestedPriceAt5Cap = noi > 0 ? noi / 0.05 : 0
    const suggestedPriceAt6Cap = noi > 0 ? noi / 0.06 : 0
    const suggestedPriceAt7Cap = noi > 0 ? noi / 0.07 : 0
    const suggestedPriceAt8Cap = noi > 0 ? noi / 0.08 : 0

    // For DSCR loan viability (minimum 1.25 DSCR required by most lenders)
    // Calculate what the max loan amount would be for this NOI at 1.25 DSCR
    // Max Annual Debt Service = NOI / 1.25
    const maxAnnualDebtServiceForDSCR = noi / 1.25
    const maxMonthlyDebtServiceForDSCR = maxAnnualDebtServiceForDSCR / 12

    // Calculate max loan amount that would result in this monthly payment
    // Using the mortgage payment formula solved for principal
    const maxLoanForDSCR = monthlyInterestRate > 0 && numberOfPayments > 0
      ? maxMonthlyDebtServiceForDSCR * (Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1) /
        (monthlyInterestRate * Math.pow(1 + monthlyInterestRate, numberOfPayments))
      : 0

    // Max purchase price = max loan / (1 - down payment %)
    const maxPurchasePriceForDSCR = downPaymentPercent < 100
      ? maxLoanForDSCR / (1 - (downPaymentPercent / 100))
      : maxLoanForDSCR

    // DSCR loan viability
    const dscrLoanViable = dscr >= 1.25

    // Asking Price Analysis (if seller has entered one)
    const askingPrice = inputs.askingPrice || 0
    let askingPriceAnalysis = null

    if (askingPrice > 0) {
      // Cap rate at asking price
      const askingCapRate = noi > 0 ? (noi / askingPrice) * 100 : 0

      // Buyer's financing at asking price
      const askingDownPayment = askingPrice * (downPaymentPercent / 100)
      const askingLoanAmount = askingPrice - askingDownPayment
      const askingClosingCosts = askingPrice * (closingCostsPercent / 100)
      const askingTotalCashNeeded = askingDownPayment + askingClosingCosts

      // Monthly mortgage at asking price
      const askingMonthlyMortgage = askingLoanAmount > 0 && monthlyInterestRate > 0
        ? (askingLoanAmount * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, numberOfPayments)) /
          (Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1)
        : 0
      const askingAnnualMortgage = askingMonthlyMortgage * 12

      // Cash flow at asking price
      const askingAnnualCashFlow = noi - askingAnnualMortgage
      const askingMonthlyCashFlow = askingAnnualCashFlow / 12

      // DSCR at asking price
      const askingDSCR = askingAnnualMortgage > 0 ? noi / askingAnnualMortgage : 0
      const askingDSCRViable = askingDSCR >= 1.25

      // Cash on cash at asking price
      const askingCashOnCash = askingTotalCashNeeded > 0 ? (askingAnnualCashFlow / askingTotalCashNeeded) * 100 : 0

      // Price comparison
      const priceVsSuggested6Cap = askingPrice - suggestedPriceAt6Cap
      const priceVsSuggested7Cap = askingPrice - suggestedPriceAt7Cap
      const overpriced = askingCapRate < 5 // Generally considered overpriced if cap rate < 5%

      askingPriceAnalysis = {
        askingPrice,
        askingCapRate,
        askingDownPayment,
        askingLoanAmount,
        askingClosingCosts,
        askingTotalCashNeeded,
        askingMonthlyMortgage,
        askingAnnualMortgage,
        askingAnnualCashFlow,
        askingMonthlyCashFlow,
        askingDSCR,
        askingDSCRViable,
        askingCashOnCash,
        priceVsSuggested6Cap,
        priceVsSuggested7Cap,
        overpriced
      }
    }

    setCalculations({
      downPayment,
      closingCosts,
      loanAmount,
      totalCashNeeded,
      potentialMonthlyIncome,
      potentialAnnualIncome,
      vacancyLoss,
      effectiveGrossIncome,
      totalMonthlyExpenses,
      totalAnnualExpenses,
      noi,
      monthlyNOI,
      monthlyMortgage,
      annualMortgage,
      annualCashFlow,
      monthlyCashFlow,
      capRate,
      cashOnCashReturn,
      grm,
      oer,
      breakEvenOccupancy,
      futureValue,
      totalAppreciation,
      equityBuildup,
      remainingLoanBalance,
      totalCashFlowOverPeriod,
      profitAtSale,
      netProceeds,
      totalReturn,
      totalROI,
      annualizedROI,
      dscr,
      suggestedPriceAt5Cap,
      suggestedPriceAt6Cap,
      suggestedPriceAt7Cap,
      suggestedPriceAt8Cap,
      maxPurchasePriceForDSCR,
      dscrLoanViable,
      askingPriceAnalysis
    })
  }

  const calculateRemainingBalance = (principal, monthlyRate, totalPayments, paymentsMade) => {
    if (monthlyRate === 0) return principal - (principal / totalPayments) * paymentsMade

    const monthlyPayment = (principal * monthlyRate * Math.pow(1 + monthlyRate, totalPayments)) /
      (Math.pow(1 + monthlyRate, totalPayments) - 1)

    return principal * Math.pow(1 + monthlyRate, paymentsMade) -
      monthlyPayment * ((Math.pow(1 + monthlyRate, paymentsMade) - 1) / monthlyRate)
  }

  const handleInputChange = (field, value) => {
    setInputs(prev => ({
      ...prev,
      [field]: parseFloat(value) || 0
    }))
  }

  const saveScenario = () => {
    const scenarioName = prompt('Enter a name for this scenario:')
    if (!scenarioName) return

    const scenario = {
      id: Date.now(),
      name: scenarioName,
      date: new Date().toISOString(),
      inputs: { ...inputs },
      calculations: { ...calculations }
    }

    const updated = [...savedScenarios, scenario]
    setSavedScenarios(updated)
    localStorage.setItem('proformaScenarios', JSON.stringify(updated))
    alert('Scenario saved successfully!')
  }

  const loadScenario = (scenario) => {
    setInputs(scenario.inputs)
  }

  const deleteScenario = (id) => {
    if (!confirm('Delete this scenario?')) return
    const updated = savedScenarios.filter(s => s.id !== id)
    setSavedScenarios(updated)
    localStorage.setItem('proformaScenarios', JSON.stringify(updated))
  }

  const exportScenario = () => {
    // Create a simple text export
    let text = '=== PROFORMA ANALYSIS ===\n\n'
    text += `Generated: ${new Date().toLocaleString()}\n\n`

    text += '--- PROPERTY DETAILS ---\n'
    text += `Purchase Price: ${formatCurrency(inputs.purchasePrice)}\n`
    text += `Down Payment: ${inputs.downPaymentPercent}% (${formatCurrency(calculations.downPayment)})\n`
    text += `Closing Costs: ${formatCurrency(calculations.closingCosts)}\n`
    text += `Total Cash Needed: ${formatCurrency(calculations.totalCashNeeded)}\n\n`

    text += '--- INCOME ---\n'
    text += `Monthly Rent: ${formatCurrency(inputs.monthlyRent)}\n`
    text += `Potential Annual Income: ${formatCurrency(calculations.potentialAnnualIncome)}\n`
    text += `Vacancy Rate: ${inputs.vacancyRate}%\n`
    text += `Effective Gross Income: ${formatCurrency(calculations.effectiveGrossIncome)}\n\n`

    text += '--- EXPENSES ---\n'
    text += `Total Monthly Expenses: ${formatCurrency(calculations.totalMonthlyExpenses)}\n`
    text += `Total Annual Expenses: ${formatCurrency(calculations.totalAnnualExpenses)}\n\n`

    text += '--- INVESTMENT METRICS ---\n'
    text += `Net Operating Income: ${formatCurrency(calculations.noi)}\n`
    text += `Cap Rate: ${formatPercentage(calculations.capRate)}\n`
    text += `Cash-on-Cash Return: ${formatPercentage(calculations.cashOnCashReturn)}\n`
    text += `Monthly Cash Flow: ${formatCurrency(calculations.monthlyCashFlow)}\n`
    text += `Annual Cash Flow: ${formatCurrency(calculations.annualCashFlow)}\n\n`

    text += '--- PROJECTIONS ---\n'
    text += `Hold Period: ${inputs.holdPeriodYears} years\n`
    text += `Future Value: ${formatCurrency(calculations.futureValue)}\n`
    text += `Total ROI: ${formatPercentage(calculations.totalROI)}\n`
    text += `Annualized ROI: ${formatPercentage(calculations.annualizedROI)}\n`

    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `proforma-analysis-${Date.now()}.txt`
    a.click()
  }

  const getMetricStatus = (value, type) => {
    switch (type) {
      case 'capRate':
        return value >= 8 ? 'good' : value >= 5 ? 'warning' : 'bad'
      case 'cashOnCash':
        return value >= 10 ? 'good' : value >= 6 ? 'warning' : 'bad'
      case 'oer':
        return value <= 50 ? 'good' : value <= 65 ? 'warning' : 'bad'
      case 'cashFlow':
        return value > 0 ? 'good' : value === 0 ? 'warning' : 'bad'
      default:
        return 'neutral'
    }
  }

  const MetricCard = ({ label, value, type, icon: Icon, info }) => {
    const status = getMetricStatus(value, type)
    const colors = {
      good: 'bg-green-50 border-green-200 text-green-900',
      warning: 'bg-yellow-50 border-yellow-200 text-yellow-900',
      bad: 'bg-red-50 border-red-200 text-red-900',
      neutral: 'bg-gray-50 border-gray-200 text-gray-900'
    }

    const iconColors = {
      good: 'text-green-600',
      warning: 'text-yellow-600',
      bad: 'text-red-600',
      neutral: 'text-gray-600'
    }

    return (
      <div className={`p-4 rounded-lg border-2 ${colors[status]}`}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            {Icon && <Icon className={`w-4 h-4 ${iconColors[status]}`} />}
            <span className="text-sm font-medium">{label}</span>
          </div>
          {status === 'good' && <CheckCircle2 className="w-4 h-4 text-green-600" />}
          {status === 'warning' && <AlertCircle className="w-4 h-4 text-yellow-600" />}
          {status === 'bad' && <AlertCircle className="w-4 h-4 text-red-600" />}
        </div>
        <div className="text-2xl font-bold">{value}</div>
        {info && <div className="text-xs mt-1 opacity-75">{info}</div>}
      </div>
    )
  }

  const InputField = ({ label, value, field, prefix = '', suffix = '', step = '1', info }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {info && <span className="ml-1 text-xs text-gray-500">({info})</span>}
      </label>
      <div className="relative">
        {prefix && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-gray-500">{prefix}</span>
          </div>
        )}
        <input
          type="number"
          value={value}
          onChange={(e) => handleInputChange(field, e.target.value)}
          step={step}
          className={`w-full ${prefix ? 'pl-8' : 'pl-4'} ${suffix ? 'pr-12' : 'pr-4'} py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
        />
        {suffix && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <span className="text-gray-500">{suffix}</span>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Calculator className="w-6 h-6 text-violet-600" />
          <div>
            <h3 className="text-xl font-bold text-gray-900">Interactive Proforma Calculator</h3>
            <p className="text-sm text-gray-600">Model investment scenarios and analyze returns</p>
          </div>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={saveScenario}
            className="flex items-center space-x-2 px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Save Scenario</span>
          </button>
          <button
            onClick={exportScenario}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Property Selector */}
      {properties.length > 0 && (
        <div className="bg-gradient-to-r from-violet-50 to-purple-50 rounded-lg border-2 border-violet-200 p-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 flex-shrink-0">
              <Building className="w-5 h-5 text-violet-600" />
              <label className="font-medium text-violet-900">Load Property Data:</label>
            </div>
            <select
              value={selectedPropertyId}
              onChange={(e) => handlePropertySelect(e.target.value)}
              className="flex-1 px-4 py-2 border-2 border-violet-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent bg-white"
            >
              <option value="">New Analysis (Manual Entry)</option>
              {properties.map(property => (
                <option key={property.id} value={property.id}>
                  {property.address} {property.units?.length > 0 && `(${property.units.length} units)`}
                </option>
              ))}
            </select>
          </div>
          {selectedPropertyId && (
            <div className="mt-2 text-sm text-violet-700">
              ✓ Property data loaded. You can adjust any values below to run what-if scenarios.
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT: Inputs */}
        <div className="space-y-6">
          {/* Property Details */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
              <Home className="w-4 h-4 mr-2 text-violet-600" />
              Property Details
            </h4>
            <div className="space-y-4">
              <InputField
                label="Purchase Price"
                value={inputs.purchasePrice}
                field="purchasePrice"
                prefix="$"
                step="1000"
              />
              <InputField
                label="Down Payment"
                value={inputs.downPaymentPercent}
                field="downPaymentPercent"
                suffix="%"
                step="1"
                info={formatCurrency(calculations.downPayment)}
              />
              <InputField
                label="Closing Costs"
                value={inputs.closingCostsPercent}
                field="closingCostsPercent"
                suffix="%"
                step="0.5"
                info={formatCurrency(calculations.closingCosts)}
              />
              <div className="pt-2 border-t border-gray-200">
                <div className="text-sm font-medium text-gray-700">Total Cash Needed</div>
                <div className="text-2xl font-bold text-violet-600">
                  {formatCurrency(calculations.totalCashNeeded)}
                </div>
              </div>
            </div>
          </div>

          {/* Income */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
              <DollarSign className="w-4 h-4 mr-2 text-green-600" />
              Income
            </h4>
            <div className="space-y-4">
              <InputField
                label="Monthly Rent"
                value={inputs.monthlyRent}
                field="monthlyRent"
                prefix="$"
                step="50"
              />
              <InputField
                label="Other Monthly Income"
                value={inputs.otherMonthlyIncome}
                field="otherMonthlyIncome"
                prefix="$"
                step="10"
                info="parking, laundry, etc."
              />
              <InputField
                label="Vacancy Rate"
                value={inputs.vacancyRate}
                field="vacancyRate"
                suffix="%"
                step="1"
              />
              <InputField
                label="Annual Rent Increase"
                value={inputs.annualRentIncrease}
                field="annualRentIncrease"
                suffix="%"
                step="0.5"
              />
            </div>
          </div>

          {/* Operating Expenses */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
              <TrendingDown className="w-4 h-4 mr-2 text-red-600" />
              Operating Expenses (Monthly)
            </h4>
            <div className="space-y-4">
              <InputField
                label="Property Tax"
                value={inputs.propertyTax}
                field="propertyTax"
                prefix="$"
                step="10"
              />
              <InputField
                label="Insurance"
                value={inputs.insurance}
                field="insurance"
                prefix="$"
                step="10"
              />
              <InputField
                label="HOA Fees"
                value={inputs.hoaFees}
                field="hoaFees"
                prefix="$"
                step="10"
              />
              <InputField
                label="Utilities"
                value={inputs.utilities}
                field="utilities"
                prefix="$"
                step="10"
              />
              <InputField
                label="Maintenance Reserve"
                value={inputs.maintenance}
                field="maintenance"
                prefix="$"
                step="10"
              />
              <InputField
                label="Property Management"
                value={inputs.propertyManagement}
                field="propertyManagement"
                suffix="% of rent"
                step="1"
                info={formatCurrency(inputs.monthlyRent * (inputs.propertyManagement / 100))}
              />
              <InputField
                label="Other Expenses"
                value={inputs.other}
                field="other"
                prefix="$"
                step="10"
              />
              <div className="pt-2 border-t border-gray-200">
                <div className="text-sm font-medium text-gray-700">Total Monthly Expenses</div>
                <div className="text-xl font-bold text-red-600">
                  {formatCurrency(calculations.totalMonthlyExpenses)}
                </div>
              </div>
            </div>
          </div>

          {/* Financing */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
              <Percent className="w-4 h-4 mr-2 text-blue-600" />
              Financing
            </h4>
            <div className="space-y-4">
              <InputField
                label="Interest Rate"
                value={inputs.interestRate}
                field="interestRate"
                suffix="%"
                step="0.25"
              />
              <InputField
                label="Loan Term"
                value={inputs.loanTermYears}
                field="loanTermYears"
                suffix="years"
                step="5"
              />
              <div className="pt-2 border-t border-gray-200 space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Loan Amount:</span>
                  <span className="font-medium">{formatCurrency(calculations.loanAmount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Monthly Payment:</span>
                  <span className="font-medium">{formatCurrency(calculations.monthlyMortgage)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Market Assumptions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
              <TrendingUp className="w-4 h-4 mr-2 text-purple-600" />
              Market Assumptions
            </h4>
            <div className="space-y-4">
              <InputField
                label="Annual Appreciation"
                value={inputs.appreciationRate}
                field="appreciationRate"
                suffix="%"
                step="0.5"
              />
              <InputField
                label="Hold Period"
                value={inputs.holdPeriodYears}
                field="holdPeriodYears"
                suffix="years"
                step="1"
              />
            </div>
          </div>
        </div>

        {/* RIGHT: Live Calculations */}
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
              <BarChart3 className="w-4 h-4 mr-2 text-violet-600" />
              Investment Metrics
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <MetricCard
                label="Cap Rate"
                value={formatPercentage(calculations.capRate)}
                type="capRate"
                icon={Percent}
                info="Industry: 5-10%"
              />
              <MetricCard
                label="Cash-on-Cash"
                value={formatPercentage(calculations.cashOnCashReturn)}
                type="cashOnCash"
                icon={DollarSign}
                info="Target: 8-12%"
              />
              <MetricCard
                label="Monthly Cash Flow"
                value={formatCurrency(calculations.monthlyCashFlow)}
                type="cashFlow"
                icon={TrendingUp}
              />
              <MetricCard
                label="Annual Cash Flow"
                value={formatCurrency(calculations.annualCashFlow)}
                type="cashFlow"
                icon={TrendingUp}
              />
            </div>
          </div>

          {/* Income & Expenses Summary */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h4 className="text-sm font-semibold text-gray-900 mb-4">Income & Expenses</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="text-sm font-medium text-green-900">Effective Gross Income</span>
                <span className="text-lg font-bold text-green-700">
                  {formatCurrency(calculations.effectiveGrossIncome)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                <span className="text-sm font-medium text-red-900">Total Operating Expenses</span>
                <span className="text-lg font-bold text-red-700">
                  {formatCurrency(calculations.totalAnnualExpenses)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg border-2 border-blue-300">
                <span className="text-sm font-bold text-blue-900">Net Operating Income</span>
                <span className="text-xl font-bold text-blue-700">
                  {formatCurrency(calculations.noi)}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Annual Debt Service</span>
                <span className="text-lg font-bold text-gray-700">
                  {formatCurrency(calculations.annualMortgage)}
                </span>
              </div>
            </div>
          </div>

          {/* Additional Metrics */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h4 className="text-sm font-semibold text-gray-900 mb-4">Additional Analysis</h4>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Gross Rent Multiplier:</span>
                <span className="font-medium">{calculations.grm?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Operating Expense Ratio:</span>
                <MetricCard
                  label=""
                  value={formatPercentage(calculations.oer)}
                  type="oer"
                />
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Break-even Occupancy:</span>
                <span className="font-medium">{formatPercentage(calculations.breakEvenOccupancy)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Vacancy Loss:</span>
                <span className="font-medium text-red-600">{formatCurrency(calculations.vacancyLoss)}/year</span>
              </div>
            </div>
          </div>

          {/* Projections */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
              <ArrowUpCircle className="w-4 h-4 mr-2 text-purple-600" />
              {inputs.holdPeriodYears}-Year Projections
            </h4>
            <div className="space-y-3">
              <div className="p-3 bg-purple-50 rounded-lg">
                <div className="text-sm text-purple-700 mb-1">Future Property Value</div>
                <div className="text-xl font-bold text-purple-900">
                  {formatCurrency(calculations.futureValue)}
                </div>
                <div className="text-xs text-purple-600 mt-1">
                  +{formatCurrency(calculations.totalAppreciation)} appreciation
                </div>
              </div>

              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="text-sm text-blue-700 mb-1">Equity Build-up</div>
                <div className="text-xl font-bold text-blue-900">
                  {formatCurrency(calculations.equityBuildup)}
                </div>
                <div className="text-xs text-blue-600 mt-1">
                  Remaining balance: {formatCurrency(calculations.remainingLoanBalance)}
                </div>
              </div>

              <div className="p-3 bg-green-50 rounded-lg">
                <div className="text-sm text-green-700 mb-1">Total Cash Flow</div>
                <div className="text-xl font-bold text-green-900">
                  {formatCurrency(calculations.totalCashFlowOverPeriod)}
                </div>
                <div className="text-xs text-green-600 mt-1">
                  Over {inputs.holdPeriodYears} years
                </div>
              </div>

              <div className="p-4 bg-gradient-to-r from-violet-50 to-purple-50 rounded-lg border-2 border-violet-300">
                <div className="text-sm text-violet-700 mb-2">Total Return on Investment</div>
                <div className="text-3xl font-bold text-violet-900">
                  {formatPercentage(calculations.totalROI)}
                </div>
                <div className="text-sm text-violet-600 mt-2">
                  Annualized: {formatPercentage(calculations.annualizedROI)}
                </div>
                <div className="text-xs text-violet-500 mt-1">
                  Total profit: {formatCurrency(calculations.totalReturn)}
                </div>
              </div>
            </div>
          </div>

          {/* Sale Price Analysis */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
              <DollarSign className="w-4 h-4 mr-2 text-green-600" />
              Sale Price Analysis
            </h4>

            {/* Your Asking Price Input */}
            <div className="mb-4">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                Test Your Asking Price
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500">$</span>
                </div>
                <input
                  type="number"
                  value={inputs.askingPrice || ''}
                  onChange={(e) => handleInputChange('askingPrice', e.target.value)}
                  placeholder="Enter your desired sale price"
                  className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Enter a price to see how it looks to buyers
              </p>
            </div>

            {/* Asking Price Analysis Results */}
            {calculations.askingPriceAnalysis && (
              <div className="mb-4 p-4 rounded-lg border-2 bg-gradient-to-r from-amber-50 to-orange-50 border-amber-300">
                <div className="text-sm font-semibold text-amber-900 mb-3 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-2" />
                  Buyer's Perspective at {formatCurrency(calculations.askingPriceAnalysis.askingPrice)}
                </div>

                {/* Cap Rate Warning */}
                <div className={`p-3 rounded-lg mb-3 ${
                  calculations.askingPriceAnalysis.askingCapRate >= 6
                    ? 'bg-green-100 border border-green-300'
                    : calculations.askingPriceAnalysis.askingCapRate >= 5
                    ? 'bg-yellow-100 border border-yellow-300'
                    : 'bg-red-100 border border-red-300'
                }`}>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Cap Rate at This Price:</span>
                    <span className={`text-lg font-bold ${
                      calculations.askingPriceAnalysis.askingCapRate >= 6
                        ? 'text-green-700'
                        : calculations.askingPriceAnalysis.askingCapRate >= 5
                        ? 'text-yellow-700'
                        : 'text-red-700'
                    }`}>
                      {formatPercentage(calculations.askingPriceAnalysis.askingCapRate)}
                    </span>
                  </div>
                  <div className={`text-xs mt-1 ${
                    calculations.askingPriceAnalysis.askingCapRate >= 6
                      ? 'text-green-600'
                      : calculations.askingPriceAnalysis.askingCapRate >= 5
                      ? 'text-yellow-600'
                      : 'text-red-600'
                  }`}>
                    {calculations.askingPriceAnalysis.askingCapRate >= 7
                      ? '✓ Excellent - Very attractive to investors'
                      : calculations.askingPriceAnalysis.askingCapRate >= 6
                      ? '✓ Good - Competitive cap rate'
                      : calculations.askingPriceAnalysis.askingCapRate >= 5
                      ? '⚠ Below average - May limit buyer pool'
                      : '✗ Low cap rate - Most investors will pass'}
                  </div>
                </div>

                {/* DSCR Loan Warning */}
                <div className={`p-3 rounded-lg mb-3 ${
                  calculations.askingPriceAnalysis.askingDSCRViable
                    ? 'bg-green-100 border border-green-300'
                    : 'bg-red-100 border border-red-300'
                }`}>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">DSCR at This Price:</span>
                    <span className={`text-lg font-bold ${
                      calculations.askingPriceAnalysis.askingDSCRViable ? 'text-green-700' : 'text-red-700'
                    }`}>
                      {calculations.askingPriceAnalysis.askingDSCR.toFixed(2)}x
                    </span>
                  </div>
                  <div className={`text-xs mt-1 ${
                    calculations.askingPriceAnalysis.askingDSCRViable ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {calculations.askingPriceAnalysis.askingDSCRViable
                      ? '✓ Buyer can get DSCR financing'
                      : '✗ Buyer CANNOT get DSCR loan - eliminates many investors'}
                  </div>
                </div>

                {/* Cash Flow Analysis */}
                <div className={`p-3 rounded-lg mb-3 ${
                  calculations.askingPriceAnalysis.askingMonthlyCashFlow >= 200
                    ? 'bg-green-100 border border-green-300'
                    : calculations.askingPriceAnalysis.askingMonthlyCashFlow >= 0
                    ? 'bg-yellow-100 border border-yellow-300'
                    : 'bg-red-100 border border-red-300'
                }`}>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Buyer's Monthly Cash Flow:</span>
                    <span className={`text-lg font-bold ${
                      calculations.askingPriceAnalysis.askingMonthlyCashFlow >= 200
                        ? 'text-green-700'
                        : calculations.askingPriceAnalysis.askingMonthlyCashFlow >= 0
                        ? 'text-yellow-700'
                        : 'text-red-700'
                    }`}>
                      {formatCurrency(calculations.askingPriceAnalysis.askingMonthlyCashFlow)}
                    </span>
                  </div>
                  <div className={`text-xs mt-1 ${
                    calculations.askingPriceAnalysis.askingMonthlyCashFlow >= 200
                      ? 'text-green-600'
                      : calculations.askingPriceAnalysis.askingMonthlyCashFlow >= 0
                      ? 'text-yellow-600'
                      : 'text-red-600'
                  }`}>
                    {calculations.askingPriceAnalysis.askingMonthlyCashFlow >= 200
                      ? '✓ Positive cash flow - Attractive investment'
                      : calculations.askingPriceAnalysis.askingMonthlyCashFlow >= 0
                      ? '⚠ Minimal cash flow - Buyer relies on appreciation'
                      : '✗ NEGATIVE cash flow - Buyer loses money monthly'}
                  </div>
                </div>

                {/* Cash on Cash Return */}
                <div className="p-3 bg-gray-100 rounded-lg mb-3 border border-gray-300">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Buyer's Cash-on-Cash Return:</span>
                    <span className={`text-lg font-bold ${
                      calculations.askingPriceAnalysis.askingCashOnCash >= 8
                        ? 'text-green-700'
                        : calculations.askingPriceAnalysis.askingCashOnCash >= 5
                        ? 'text-yellow-700'
                        : 'text-red-700'
                    }`}>
                      {formatPercentage(calculations.askingPriceAnalysis.askingCashOnCash)}
                    </span>
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    Buyer needs {formatCurrency(calculations.askingPriceAnalysis.askingTotalCashNeeded)} to close
                  </div>
                </div>

                {/* Price Comparison */}
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-sm font-medium text-blue-900 mb-2">How Your Price Compares:</div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-blue-700">vs 6% Cap Price:</span>
                      <span className={`font-medium ${
                        calculations.askingPriceAnalysis.priceVsSuggested6Cap > 0 ? 'text-red-600' : 'text-green-600'
                      }`}>
                        {calculations.askingPriceAnalysis.priceVsSuggested6Cap > 0 ? '+' : ''}
                        {formatCurrency(calculations.askingPriceAnalysis.priceVsSuggested6Cap)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700">vs 7% Cap Price:</span>
                      <span className={`font-medium ${
                        calculations.askingPriceAnalysis.priceVsSuggested7Cap > 0 ? 'text-red-600' : 'text-green-600'
                      }`}>
                        {calculations.askingPriceAnalysis.priceVsSuggested7Cap > 0 ? '+' : ''}
                        {formatCurrency(calculations.askingPriceAnalysis.priceVsSuggested7Cap)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Overall Verdict */}
                {calculations.askingPriceAnalysis.overpriced && (
                  <div className="mt-3 p-3 bg-red-100 rounded-lg border-2 border-red-400">
                    <div className="text-sm font-bold text-red-800 flex items-center">
                      <AlertCircle className="w-4 h-4 mr-2" />
                      Price May Be Too High
                    </div>
                    <div className="text-xs text-red-700 mt-1">
                      At this price, most investors will not see adequate returns. Consider pricing closer to {formatCurrency(calculations.suggestedPriceAt6Cap)} (6% cap) to attract more buyers.
                    </div>
                  </div>
                )}

                {!calculations.askingPriceAnalysis.overpriced && calculations.askingPriceAnalysis.askingDSCRViable && calculations.askingPriceAnalysis.askingMonthlyCashFlow >= 0 && (
                  <div className="mt-3 p-3 bg-green-100 rounded-lg border-2 border-green-400">
                    <div className="text-sm font-bold text-green-800 flex items-center">
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Price Looks Reasonable
                    </div>
                    <div className="text-xs text-green-700 mt-1">
                      This price should attract investor interest with acceptable returns and DSCR loan eligibility.
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Projected Sale Price */}
            <div className="mb-4">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                Projected Sale Price (After {inputs.holdPeriodYears} Years)
              </div>
              <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="text-2xl font-bold text-green-700">
                  {formatCurrency(calculations.futureValue)}
                </div>
                <div className="text-xs text-green-600 mt-1">
                  Based on {inputs.appreciationRate}% annual appreciation
                </div>
              </div>
            </div>

            {/* Suggested Prices by Cap Rate */}
            <div className="mb-4">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                Suggested Sale Prices by Cap Rate
              </div>
              <div className="text-xs text-gray-500 mb-2">
                Based on current NOI of {formatCurrency(calculations.noi)}/year
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 bg-gray-50 rounded-lg text-center">
                  <div className="text-xs text-gray-500">5% Cap</div>
                  <div className="font-bold text-gray-900">{formatCurrency(calculations.suggestedPriceAt5Cap)}</div>
                </div>
                <div className="p-2 bg-gray-50 rounded-lg text-center">
                  <div className="text-xs text-gray-500">6% Cap</div>
                  <div className="font-bold text-gray-900">{formatCurrency(calculations.suggestedPriceAt6Cap)}</div>
                </div>
                <div className="p-2 bg-gray-50 rounded-lg text-center">
                  <div className="text-xs text-gray-500">7% Cap</div>
                  <div className="font-bold text-gray-900">{formatCurrency(calculations.suggestedPriceAt7Cap)}</div>
                </div>
                <div className="p-2 bg-gray-50 rounded-lg text-center">
                  <div className="text-xs text-gray-500">8% Cap</div>
                  <div className="font-bold text-gray-900">{formatCurrency(calculations.suggestedPriceAt8Cap)}</div>
                </div>
              </div>
            </div>

            {/* DSCR Loan Analysis */}
            <div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                DSCR Loan Analysis
              </div>
              <div className={`p-3 rounded-lg border-2 ${
                calculations.dscrLoanViable
                  ? 'bg-green-50 border-green-300'
                  : 'bg-red-50 border-red-300'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Current DSCR:</span>
                  <span className={`text-xl font-bold ${
                    calculations.dscrLoanViable ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {calculations.dscr?.toFixed(2)}x
                  </span>
                </div>
                <div className={`text-xs ${
                  calculations.dscrLoanViable ? 'text-green-600' : 'text-red-600'
                }`}>
                  {calculations.dscrLoanViable
                    ? '✓ Qualifies for DSCR loan (≥1.25x required)'
                    : '✗ Does not qualify for DSCR loan (≥1.25x required)'}
                </div>
              </div>

              <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="text-xs text-blue-700 mb-1">
                  Max Purchase Price for DSCR Loan Qualification
                </div>
                <div className="text-lg font-bold text-blue-900">
                  {formatCurrency(calculations.maxPurchasePriceForDSCR)}
                </div>
                <div className="text-xs text-blue-600 mt-1">
                  At {inputs.downPaymentPercent}% down, {inputs.interestRate}% rate, {inputs.loanTermYears}-year term
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Saved Scenarios */}
      {savedScenarios.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
            <FileText className="w-4 h-4 mr-2 text-violet-600" />
            Saved Scenarios ({savedScenarios.length})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedScenarios.map(scenario => (
              <div key={scenario.id} className="p-4 border border-gray-200 rounded-lg hover:border-violet-300 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <div className="font-medium text-gray-900">{scenario.name}</div>
                  <button
                    onClick={() => deleteScenario(scenario.id)}
                    className="text-gray-400 hover:text-red-600 text-xs"
                  >
                    Delete
                  </button>
                </div>
                <div className="text-xs text-gray-500 mb-3">
                  {formatDisplayDate(scenario.date)}
                </div>
                <div className="space-y-1 text-sm mb-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Price:</span>
                    <span className="font-medium">{formatCurrency(scenario.inputs.purchasePrice)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cap Rate:</span>
                    <span className="font-medium">{formatPercentage(scenario.calculations.capRate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cash Flow:</span>
                    <span className="font-medium">{formatCurrency(scenario.calculations.monthlyCashFlow)}/mo</span>
                  </div>
                </div>
                <button
                  onClick={() => loadScenario(scenario)}
                  className="w-full px-3 py-1.5 bg-violet-100 text-violet-700 rounded hover:bg-violet-200 transition-colors text-sm font-medium"
                >
                  Load Scenario
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
