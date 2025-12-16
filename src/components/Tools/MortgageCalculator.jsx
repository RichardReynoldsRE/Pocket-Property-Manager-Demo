import { useState, useMemo } from 'react'
import { Home, Calculator, DollarSign, Percent, Calendar, TrendingDown, PiggyBank, ChevronDown, ChevronUp } from 'lucide-react'

export default function MortgageCalculator() {
  const [inputs, setInputs] = useState({
    purchasePrice: 250000,
    downPayment: 50000,
    downPaymentPercent: 20,
    interestRate: 7.0,
    loanTerm: 30,
    propertyTax: 3000,
    insurance: 1200,
    pmi: 0,
    hoa: 0
  })

  const [usePercentDown, setUsePercentDown] = useState(true)
  const [showAmortization, setShowAmortization] = useState(false)
  const [amortizationYear, setAmortizationYear] = useState(1)

  // Calculate loan amount based on down payment
  const loanAmount = useMemo(() => {
    if (usePercentDown) {
      return inputs.purchasePrice - (inputs.purchasePrice * inputs.downPaymentPercent / 100)
    }
    return inputs.purchasePrice - inputs.downPayment
  }, [inputs.purchasePrice, inputs.downPayment, inputs.downPaymentPercent, usePercentDown])

  // Calculate monthly mortgage payment (P&I only)
  const monthlyPI = useMemo(() => {
    const principal = loanAmount
    const monthlyRate = inputs.interestRate / 100 / 12
    const numPayments = inputs.loanTerm * 12

    if (monthlyRate === 0) return principal / numPayments

    const payment = principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
                   (Math.pow(1 + monthlyRate, numPayments) - 1)

    return payment
  }, [loanAmount, inputs.interestRate, inputs.loanTerm])

  // Calculate monthly escrow amounts
  const monthlyTax = inputs.propertyTax / 12
  const monthlyInsurance = inputs.insurance / 12
  const monthlyPMI = inputs.pmi
  const monthlyHOA = inputs.hoa

  // Total monthly payment (PITI + HOA)
  const totalMonthlyPayment = monthlyPI + monthlyTax + monthlyInsurance + monthlyPMI + monthlyHOA

  // Calculate totals over loan life
  const totalPayments = monthlyPI * inputs.loanTerm * 12
  const totalInterest = totalPayments - loanAmount

  // Generate amortization schedule
  const amortizationSchedule = useMemo(() => {
    const schedule = []
    let balance = loanAmount
    const monthlyRate = inputs.interestRate / 100 / 12
    const numPayments = inputs.loanTerm * 12

    for (let month = 1; month <= numPayments; month++) {
      const interestPayment = balance * monthlyRate
      const principalPayment = monthlyPI - interestPayment
      balance = Math.max(0, balance - principalPayment)

      schedule.push({
        month,
        year: Math.ceil(month / 12),
        payment: monthlyPI,
        principal: principalPayment,
        interest: interestPayment,
        balance
      })
    }

    return schedule
  }, [loanAmount, inputs.interestRate, inputs.loanTerm, monthlyPI])

  // Get yearly summary
  const yearlySummary = useMemo(() => {
    const summary = []
    for (let year = 1; year <= inputs.loanTerm; year++) {
      const yearPayments = amortizationSchedule.filter(p => p.year === year)
      const totalPrincipal = yearPayments.reduce((sum, p) => sum + p.principal, 0)
      const totalInterest = yearPayments.reduce((sum, p) => sum + p.interest, 0)
      const endBalance = yearPayments[yearPayments.length - 1]?.balance || 0

      summary.push({
        year,
        totalPrincipal,
        totalInterest,
        totalPayment: totalPrincipal + totalInterest,
        endBalance
      })
    }
    return summary
  }, [amortizationSchedule, inputs.loanTerm])

  const handleInputChange = (field, value) => {
    const numValue = parseFloat(value) || 0
    setInputs(prev => {
      const updated = { ...prev, [field]: numValue }

      // Sync down payment amount and percentage
      if (field === 'downPayment' && !usePercentDown) {
        updated.downPaymentPercent = (numValue / updated.purchasePrice) * 100
      } else if (field === 'downPaymentPercent' && usePercentDown) {
        updated.downPayment = (numValue / 100) * updated.purchasePrice
      } else if (field === 'purchasePrice') {
        if (usePercentDown) {
          updated.downPayment = (updated.downPaymentPercent / 100) * numValue
        } else {
          updated.downPaymentPercent = (updated.downPayment / numValue) * 100
        }
      }

      return updated
    })
  }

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

  // Determine if PMI might be needed
  const downPaymentPercent = usePercentDown ? inputs.downPaymentPercent : (inputs.downPayment / inputs.purchasePrice) * 100
  const mightNeedPMI = downPaymentPercent < 20

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <Home className="w-8 h-8 text-violet-600" />
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Mortgage Calculator</h2>
          <p className="text-gray-600 mt-1">Calculate monthly payments, amortization, and total interest</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input Section */}
        <div className="lg:col-span-1 space-y-4">
          {/* Loan Details */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <Calculator className="w-4 h-4 mr-2 text-violet-600" />
              Loan Details
            </h3>

            <div className="space-y-4">
              {/* Purchase Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Purchase Price
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={inputs.purchasePrice}
                    onChange={(e) => handleInputChange('purchasePrice', e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
              </div>

              {/* Down Payment */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Down Payment
                  </label>
                  <button
                    onClick={() => setUsePercentDown(!usePercentDown)}
                    className="text-xs text-violet-600 hover:text-violet-700"
                  >
                    Switch to {usePercentDown ? '$' : '%'}
                  </button>
                </div>
                <div className="relative">
                  {usePercentDown ? (
                    <>
                      <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="number"
                        value={inputs.downPaymentPercent}
                        onChange={(e) => handleInputChange('downPaymentPercent', e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                        step="0.5"
                        onWheel={(e) => e.target.blur()}
                      />
                    </>
                  ) : (
                    <>
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="number"
                        value={inputs.downPayment}
                        onChange={(e) => handleInputChange('downPayment', e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                        onWheel={(e) => e.target.blur()}
                      />
                    </>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {formatCurrency(usePercentDown ? inputs.downPayment : inputs.downPayment)} ({downPaymentPercent.toFixed(1)}%)
                </p>
              </div>

              {/* Interest Rate */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Interest Rate (%)
                </label>
                <div className="relative">
                  <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={inputs.interestRate}
                    onChange={(e) => handleInputChange('interestRate', e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                    step="0.125"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
              </div>

              {/* Loan Term */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Loan Term
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[15, 20, 30].map(term => (
                    <button
                      key={term}
                      onClick={() => handleInputChange('loanTerm', term)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                        inputs.loanTerm === term
                          ? 'bg-violet-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {term} years
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Additional Costs */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <PiggyBank className="w-4 h-4 mr-2 text-violet-600" />
              Additional Monthly Costs
            </h3>

            <div className="space-y-4">
              {/* Property Tax */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Annual Property Tax
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={inputs.propertyTax}
                    onChange={(e) => handleInputChange('propertyTax', e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">{formatCurrency(monthlyTax)}/month</p>
              </div>

              {/* Insurance */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Annual Insurance
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={inputs.insurance}
                    onChange={(e) => handleInputChange('insurance', e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">{formatCurrency(monthlyInsurance)}/month</p>
              </div>

              {/* PMI */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Monthly PMI
                  {mightNeedPMI && (
                    <span className="ml-2 text-xs text-amber-600">(Down payment &lt; 20%)</span>
                  )}
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={inputs.pmi}
                    onChange={(e) => handleInputChange('pmi', e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
              </div>

              {/* HOA */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Monthly HOA
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="number"
                    value={inputs.hoa}
                    onChange={(e) => handleInputChange('hoa', e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                    onWheel={(e) => e.target.blur()}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="lg:col-span-2 space-y-4">
          {/* Monthly Payment Summary */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Monthly Payment</h3>

            <div className="text-center mb-6">
              <div className="text-5xl font-bold text-violet-600">
                {formatCurrency(totalMonthlyPayment)}
              </div>
              <p className="text-gray-500 mt-1">per month</p>
            </div>

            {/* Payment Breakdown */}
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600">Principal & Interest</span>
                <span className="font-semibold">{formatCurrencyExact(monthlyPI)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600">Property Tax</span>
                <span className="font-semibold">{formatCurrencyExact(monthlyTax)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600">Insurance</span>
                <span className="font-semibold">{formatCurrencyExact(monthlyInsurance)}</span>
              </div>
              {monthlyPMI > 0 && (
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-600">PMI</span>
                  <span className="font-semibold">{formatCurrencyExact(monthlyPMI)}</span>
                </div>
              )}
              {monthlyHOA > 0 && (
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-600">HOA</span>
                  <span className="font-semibold">{formatCurrencyExact(monthlyHOA)}</span>
                </div>
              )}
            </div>

            {/* Visual Breakdown */}
            <div className="mt-6">
              <div className="h-4 rounded-full overflow-hidden flex bg-gray-200">
                <div
                  className="bg-violet-600"
                  style={{ width: `${(monthlyPI / totalMonthlyPayment) * 100}%` }}
                  title="Principal & Interest"
                />
                <div
                  className="bg-blue-500"
                  style={{ width: `${(monthlyTax / totalMonthlyPayment) * 100}%` }}
                  title="Property Tax"
                />
                <div
                  className="bg-green-500"
                  style={{ width: `${(monthlyInsurance / totalMonthlyPayment) * 100}%` }}
                  title="Insurance"
                />
                {monthlyPMI > 0 && (
                  <div
                    className="bg-amber-500"
                    style={{ width: `${(monthlyPMI / totalMonthlyPayment) * 100}%` }}
                    title="PMI"
                  />
                )}
                {monthlyHOA > 0 && (
                  <div
                    className="bg-red-500"
                    style={{ width: `${(monthlyHOA / totalMonthlyPayment) * 100}%` }}
                    title="HOA"
                  />
                )}
              </div>
              <div className="flex flex-wrap gap-4 mt-2 text-xs">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-violet-600 rounded mr-1"></div>
                  <span>P&I</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-blue-500 rounded mr-1"></div>
                  <span>Tax</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-500 rounded mr-1"></div>
                  <span>Insurance</span>
                </div>
                {monthlyPMI > 0 && (
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-amber-500 rounded mr-1"></div>
                    <span>PMI</span>
                  </div>
                )}
                {monthlyHOA > 0 && (
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-red-500 rounded mr-1"></div>
                    <span>HOA</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Loan Summary */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Loan Summary</h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">Loan Amount</p>
                <p className="text-xl font-bold text-gray-900">{formatCurrency(loanAmount)}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">Down Payment</p>
                <p className="text-xl font-bold text-gray-900">{formatCurrency(inputs.purchasePrice - loanAmount)}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">Total Interest</p>
                <p className="text-xl font-bold text-red-600">{formatCurrency(totalInterest)}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">Total Cost</p>
                <p className="text-xl font-bold text-gray-900">{formatCurrency(totalPayments + (inputs.purchasePrice - loanAmount))}</p>
              </div>
            </div>
          </div>

          {/* Amortization Schedule */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <button
              onClick={() => setShowAmortization(!showAmortization)}
              className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center">
                <TrendingDown className="w-5 h-5 text-violet-600 mr-2" />
                <span className="font-semibold text-gray-900">Amortization Schedule</span>
              </div>
              {showAmortization ? (
                <ChevronUp className="w-5 h-5 text-gray-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-400" />
              )}
            </button>

            {showAmortization && (
              <div className="border-t border-gray-200 p-4">
                {/* Year Selector */}
                <div className="mb-4 flex items-center gap-2">
                  <label className="text-sm font-medium text-gray-700">Year:</label>
                  <select
                    value={amortizationYear}
                    onChange={(e) => setAmortizationYear(parseInt(e.target.value))}
                    className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                  >
                    {Array.from({ length: inputs.loanTerm }, (_, i) => i + 1).map(year => (
                      <option key={year} value={year}>Year {year}</option>
                    ))}
                  </select>
                </div>

                {/* Yearly Summary */}
                <div className="bg-violet-50 rounded-lg p-4 mb-4">
                  <h4 className="font-medium text-violet-900 mb-2">Year {amortizationYear} Summary</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-violet-600">Principal Paid</p>
                      <p className="font-semibold">{formatCurrency(yearlySummary[amortizationYear - 1]?.totalPrincipal || 0)}</p>
                    </div>
                    <div>
                      <p className="text-violet-600">Interest Paid</p>
                      <p className="font-semibold">{formatCurrency(yearlySummary[amortizationYear - 1]?.totalInterest || 0)}</p>
                    </div>
                    <div>
                      <p className="text-violet-600">Total Paid</p>
                      <p className="font-semibold">{formatCurrency(yearlySummary[amortizationYear - 1]?.totalPayment || 0)}</p>
                    </div>
                    <div>
                      <p className="text-violet-600">End Balance</p>
                      <p className="font-semibold">{formatCurrency(yearlySummary[amortizationYear - 1]?.endBalance || 0)}</p>
                    </div>
                  </div>
                </div>

                {/* Monthly Detail Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="px-3 py-2 text-left">Month</th>
                        <th className="px-3 py-2 text-right">Payment</th>
                        <th className="px-3 py-2 text-right">Principal</th>
                        <th className="px-3 py-2 text-right">Interest</th>
                        <th className="px-3 py-2 text-right">Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {amortizationSchedule
                        .filter(p => p.year === amortizationYear)
                        .map(payment => (
                          <tr key={payment.month} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="px-3 py-2">{payment.month}</td>
                            <td className="px-3 py-2 text-right">{formatCurrencyExact(payment.payment)}</td>
                            <td className="px-3 py-2 text-right text-green-600">{formatCurrencyExact(payment.principal)}</td>
                            <td className="px-3 py-2 text-right text-red-600">{formatCurrencyExact(payment.interest)}</td>
                            <td className="px-3 py-2 text-right">{formatCurrency(payment.balance)}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-violet-50 border border-violet-200 rounded-lg p-4">
        <h3 className="font-semibold text-violet-900 mb-2">Investment Property Tips</h3>
        <ul className="text-sm text-violet-800 space-y-1">
          <li>• Investment property loans typically require 15-25% down payment</li>
          <li>• Interest rates are usually 0.5-0.75% higher than primary residence rates</li>
          <li>• PMI is not available for investment properties - you must put 20%+ down</li>
          <li>• Mortgage interest on rental properties is fully tax-deductible (Schedule E)</li>
          <li>• Consider both the monthly payment and cash flow when analyzing deals</li>
        </ul>
      </div>
    </div>
  )
}
