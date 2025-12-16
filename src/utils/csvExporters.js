import { getEffectiveRent } from './calculations'

// Helper to download CSV
const downloadCSV = (csvContent, filename) => {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// Helper to escape CSV values
const escapeCSV = (value) => {
  if (value === null || value === undefined) return ''
  const stringValue = String(value)
  if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
    return `"${stringValue.replace(/"/g, '""')}"`
  }
  return stringValue
}

// Helper to filter data by date range and property
const filterByDateAndProperty = (items, dateRange, propertyFilter, properties, dateField = 'date') => {
  const start = new Date(dateRange.startDate)
  const end = new Date(dateRange.endDate)
  end.setHours(23, 59, 59, 999)

  return items.filter(item => {
    const itemDate = new Date(item[dateField])
    if (itemDate < start || itemDate > end) return false

    if (propertyFilter === 'all') return true

    const property = properties.find(p =>
      p.units?.some(u => u.id === item.unitId)
    )
    return property?.id === propertyFilter
  })
}

// Export Income Statement CSV
export const exportIncomeStatementCSV = (reportData) => {
  const { properties, payments, dateRange, selectedProperty } = reportData

  const filteredProperties = selectedProperty === 'all'
    ? properties
    : properties.filter(p => p.id === selectedProperty)

  const filteredPayments = filterByDateAndProperty(payments, dateRange, selectedProperty, properties)

  // Calculate income
  const rentIncome = filteredPayments.filter(p => p.type === 'rent').reduce((sum, p) => sum + p.amount, 0)
  const lateFeeIncome = filteredPayments.filter(p => p.type === 'late-fee').reduce((sum, p) => sum + p.amount, 0)
  const otherIncome = filteredPayments.filter(p => p.type !== 'rent' && p.type !== 'late-fee').reduce((sum, p) => sum + p.amount, 0)
  const totalIncome = rentIncome + lateFeeIncome + otherIncome

  // Calculate expenses
  const monthsDiff = Math.max(1, Math.ceil((new Date(dateRange.endDate) - new Date(dateRange.startDate)) / (1000 * 60 * 60 * 24 * 30)))

  const expenseCategories = {
    'Property Taxes': 0,
    'Insurance': 0,
    'Water': 0,
    'Sewer': 0,
    'Gas': 0,
    'Electric': 0,
    'Trash': 0,
    'Maintenance': 0,
    'Management': 0,
    'Vacancy': 0,
    'Other': 0
  }

  filteredProperties.forEach(property => {
    if (property.expenses) {
      expenseCategories['Property Taxes'] += (property.expenses.taxes || 0) * monthsDiff
      expenseCategories['Insurance'] += (property.expenses.insurance || 0) * monthsDiff
      expenseCategories['Water'] += (property.expenses.water || 0) * monthsDiff
      expenseCategories['Sewer'] += (property.expenses.sewer || 0) * monthsDiff
      expenseCategories['Gas'] += (property.expenses.gas || 0) * monthsDiff
      expenseCategories['Electric'] += (property.expenses.electric || 0) * monthsDiff
      expenseCategories['Trash'] += (property.expenses.trash || 0) * monthsDiff
      expenseCategories['Maintenance'] += (property.expenses.maintenance || 0) * monthsDiff
      expenseCategories['Management'] += (property.expenses.management || 0) * monthsDiff
      expenseCategories['Vacancy'] += (property.expenses.vacancy || 0) * monthsDiff
      expenseCategories['Other'] += (property.expenses.other || 0) * monthsDiff
    }
  })

  const totalExpenses = Object.values(expenseCategories).reduce((sum, val) => sum + val, 0)
  const netIncome = totalIncome - totalExpenses

  // Build CSV
  let csv = 'Income Statement (Profit & Loss)\n'
  csv += `Period:,${new Date(dateRange.startDate).toLocaleDateString()} - ${new Date(dateRange.endDate).toLocaleDateString()}\n`
  csv += `Generated:,${new Date().toLocaleDateString()}\n\n`
  csv += 'Category,Amount\n'
  csv += 'INCOME,\n'
  csv += `Rental Income,${rentIncome.toFixed(2)}\n`
  csv += `Late Fees,${lateFeeIncome.toFixed(2)}\n`
  csv += `Other Income,${otherIncome.toFixed(2)}\n`
  csv += `Total Income,${totalIncome.toFixed(2)}\n\n`
  csv += 'EXPENSES,\n'
  Object.entries(expenseCategories).forEach(([category, amount]) => {
    csv += `${category},${amount.toFixed(2)}\n`
  })
  csv += `Total Expenses,${totalExpenses.toFixed(2)}\n\n`
  csv += `NET INCOME,${netIncome.toFixed(2)}\n`

  const filename = `income-statement-${dateRange.startDate}-to-${dateRange.endDate}.csv`
  downloadCSV(csv, filename)
}

// Export Rent Roll CSV
export const exportRentRollCSV = (reportData) => {
  const { properties, tenants, payments, dateRange, selectedProperty } = reportData

  const filteredProperties = selectedProperty === 'all'
    ? properties
    : properties.filter(p => p.id === selectedProperty)

  let csv = 'Rent Roll Report\n'
  csv += `Period:,${new Date(dateRange.startDate).toLocaleDateString()} - ${new Date(dateRange.endDate).toLocaleDateString()}\n`
  csv += `Generated:,${new Date().toLocaleDateString()}\n\n`
  csv += 'Property,Unit,Tenant,Rent Amount,Amount Collected,Status\n'

  let totalRent = 0
  let totalCollected = 0

  filteredProperties.forEach(property => {
    property.units?.forEach(unit => {
      const tenant = tenants[unit.id]
      const rentAmount = getEffectiveRent(unit, tenant)

      const unitPayments = filterByDateAndProperty(
        payments.filter(p => p.unitId === unit.id),
        dateRange,
        selectedProperty,
        properties
      )

      const collected = unitPayments.reduce((sum, p) => sum + p.amount, 0)
      const status = tenant ? (collected >= rentAmount ? 'Paid' : collected > 0 ? 'Partial' : 'Unpaid') : 'Vacant'

      csv += `${escapeCSV(property.address)},${escapeCSV(unit.unit)},${escapeCSV(tenant?.name || 'Vacant')},${rentAmount.toFixed(2)},${collected.toFixed(2)},${status}\n`

      if (tenant) {
        totalRent += rentAmount
        totalCollected += collected
      }
    })
  })

  csv += `\nTOTALS,,,${totalRent.toFixed(2)},${totalCollected.toFixed(2)},${totalRent > 0 ? Math.round((totalCollected / totalRent) * 100) : 0}%\n`

  const filename = `rent-roll-${dateRange.startDate}-to-${dateRange.endDate}.csv`
  downloadCSV(csv, filename)
}

// Export Payment History CSV
export const exportPaymentHistoryCSV = (reportData) => {
  const { properties, tenants, payments, dateRange, selectedProperty } = reportData

  const filteredPayments = filterByDateAndProperty(payments, dateRange, selectedProperty, properties)
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  let csv = 'Payment History Report\n'
  csv += `Period:,${new Date(dateRange.startDate).toLocaleDateString()} - ${new Date(dateRange.endDate).toLocaleDateString()}\n`
  csv += `Generated:,${new Date().toLocaleDateString()}\n\n`
  csv += 'Date,Property,Unit,Tenant,Type,Method,Amount,Notes\n'

  let total = 0

  filteredPayments.forEach(payment => {
    const property = properties.find(p => p.units?.some(u => u.id === payment.unitId))
    const unit = property?.units?.find(u => u.id === payment.unitId)
    const tenant = tenants[payment.unitId]

    csv += `${new Date(payment.date).toLocaleDateString()},`
    csv += `${escapeCSV(property?.address || 'Unknown')},`
    csv += `${escapeCSV(unit?.unit || 'Unknown')},`
    csv += `${escapeCSV(tenant?.name || 'Unknown')},`
    csv += `${escapeCSV(payment.type)},`
    csv += `${escapeCSV(payment.method || 'N/A')},`
    csv += `${payment.amount.toFixed(2)},`
    csv += `${escapeCSV(payment.notes || '')}\n`

    total += payment.amount
  })

  csv += `\nTOTAL,,,,,,${total.toFixed(2)},\n`

  const filename = `payment-history-${dateRange.startDate}-to-${dateRange.endDate}.csv`
  downloadCSV(csv, filename)
}

// Export Expense Summary CSV
export const exportExpenseSummaryCSV = (reportData) => {
  const { properties, dateRange, selectedProperty } = reportData

  const filteredProperties = selectedProperty === 'all'
    ? properties
    : properties.filter(p => p.id === selectedProperty)

  const monthsDiff = Math.max(1, Math.ceil((new Date(dateRange.endDate) - new Date(dateRange.startDate)) / (1000 * 60 * 60 * 24 * 30)))

  let csv = 'Expense Summary Report\n'
  csv += `Period:,${new Date(dateRange.startDate).toLocaleDateString()} - ${new Date(dateRange.endDate).toLocaleDateString()}\n`
  csv += `Generated:,${new Date().toLocaleDateString()}\n\n`
  csv += 'Property,Category,Amount\n'

  let grandTotal = 0

  filteredProperties.forEach(property => {
    if (property.expenses) {
      const expenses = [
        ['Property Taxes', (property.expenses.taxes || 0) * monthsDiff],
        ['Insurance', (property.expenses.insurance || 0) * monthsDiff],
        ['Water', (property.expenses.water || 0) * monthsDiff],
        ['Sewer', (property.expenses.sewer || 0) * monthsDiff],
        ['Gas', (property.expenses.gas || 0) * monthsDiff],
        ['Electric', (property.expenses.electric || 0) * monthsDiff],
        ['Trash', (property.expenses.trash || 0) * monthsDiff],
        ['Maintenance', (property.expenses.maintenance || 0) * monthsDiff],
        ['Management', (property.expenses.management || 0) * monthsDiff],
        ['Vacancy', (property.expenses.vacancy || 0) * monthsDiff],
        ['Other', (property.expenses.other || 0) * monthsDiff]
      ]

      let propertyTotal = 0
      expenses.forEach(([category, amount]) => {
        if (amount > 0) {
          csv += `${escapeCSV(property.address)},${category},${amount.toFixed(2)}\n`
          propertyTotal += amount
        }
      })

      csv += `${escapeCSV(property.address)},Property Total,${propertyTotal.toFixed(2)}\n`
      grandTotal += propertyTotal
    }
  })

  csv += `\nGRAND TOTAL,,${grandTotal.toFixed(2)}\n`

  const filename = `expense-summary-${dateRange.startDate}-to-${dateRange.endDate}.csv`
  downloadCSV(csv, filename)
}

// Export Cash Flow Statement CSV
export const exportCashFlowCSV = (reportData) => {
  const { properties, payments, dateRange, selectedProperty } = reportData

  const filteredProperties = selectedProperty === 'all'
    ? properties
    : properties.filter(p => p.id === selectedProperty)

  const filteredPayments = filterByDateAndProperty(payments, dateRange, selectedProperty, properties)

  // Calculate cash inflows
  const rentIncome = filteredPayments.filter(p => p.type === 'rent').reduce((sum, p) => sum + p.amount, 0)
  const lateFeeIncome = filteredPayments.filter(p => p.type === 'late-fee').reduce((sum, p) => sum + p.amount, 0)
  const otherIncome = filteredPayments.filter(p => p.type !== 'rent' && p.type !== 'late-fee').reduce((sum, p) => sum + p.amount, 0)
  const totalInflows = rentIncome + lateFeeIncome + otherIncome

  // Calculate cash outflows
  const monthsDiff = Math.max(1, Math.ceil((new Date(dateRange.endDate) - new Date(dateRange.startDate)) / (1000 * 60 * 60 * 24 * 30)))

  const expenseCategories = {
    'Property Taxes': 0,
    'Insurance': 0,
    'Utilities': 0,
    'Maintenance & Repairs': 0,
    'Management Fees': 0,
    'Vacancy Costs': 0,
    'Other Expenses': 0
  }

  filteredProperties.forEach(property => {
    if (property.expenses) {
      expenseCategories['Property Taxes'] += (property.expenses.taxes || 0) * monthsDiff
      expenseCategories['Insurance'] += (property.expenses.insurance || 0) * monthsDiff
      expenseCategories['Utilities'] +=
        ((property.expenses.water || 0) + (property.expenses.sewer || 0) +
         (property.expenses.gas || 0) + (property.expenses.electric || 0) +
         (property.expenses.trash || 0)) * monthsDiff
      expenseCategories['Maintenance & Repairs'] += (property.expenses.maintenance || 0) * monthsDiff
      expenseCategories['Management Fees'] += (property.expenses.management || 0) * monthsDiff
      expenseCategories['Vacancy Costs'] += (property.expenses.vacancy || 0) * monthsDiff
      expenseCategories['Other Expenses'] += (property.expenses.other || 0) * monthsDiff
    }
  })

  const totalOutflows = Object.values(expenseCategories).reduce((sum, val) => sum + val, 0)
  const netCashFlow = totalInflows - totalOutflows

  // Build CSV
  let csv = 'Cash Flow Statement\n'
  csv += `Period:,${new Date(dateRange.startDate).toLocaleDateString()} - ${new Date(dateRange.endDate).toLocaleDateString()}\n`
  csv += `Generated:,${new Date().toLocaleDateString()}\n\n`
  csv += 'Category,Amount\n'
  csv += 'CASH INFLOWS,\n'
  csv += `Rent Payments,${rentIncome.toFixed(2)}\n`
  csv += `Late Fee Income,${lateFeeIncome.toFixed(2)}\n`
  csv += `Other Income,${otherIncome.toFixed(2)}\n`
  csv += `Total Cash Inflows,${totalInflows.toFixed(2)}\n\n`
  csv += 'CASH OUTFLOWS,\n'
  Object.entries(expenseCategories).forEach(([category, amount]) => {
    csv += `${category},${amount.toFixed(2)}\n`
  })
  csv += `Total Cash Outflows,${totalOutflows.toFixed(2)}\n\n`
  csv += `NET CASH FLOW,${netCashFlow.toFixed(2)}\n`

  const filename = `cash-flow-${dateRange.startDate}-to-${dateRange.endDate}.csv`
  downloadCSV(csv, filename)
}

// Export Delinquency Report CSV
export const exportDelinquencyCSV = (reportData) => {
  const { properties, tenants, payments, dateRange, selectedProperty } = reportData

  const filteredProperties = selectedProperty === 'all'
    ? properties
    : properties.filter(p => p.id === selectedProperty)

  let csv = 'Delinquency Report\n'
  csv += `Period:,${new Date(dateRange.startDate).toLocaleDateString()} - ${new Date(dateRange.endDate).toLocaleDateString()}\n`
  csv += `Generated:,${new Date().toLocaleDateString()}\n\n`
  csv += 'Property,Unit,Tenant,Rent Due,Paid,Balance,Status\n'

  let totalOwed = 0
  let totalDelinquent = 0
  const delinquentData = []

  filteredProperties.forEach(property => {
    property.units?.forEach(unit => {
      const tenant = tenants[unit.id]
      if (!tenant) return

      const rentAmount = getEffectiveRent(unit, tenant)

      const unitPayments = filterByDateAndProperty(
        payments.filter(p => p.unitId === unit.id),
        dateRange,
        selectedProperty,
        properties
      )

      const collected = unitPayments.reduce((sum, p) => sum + p.amount, 0)
      const balance = rentAmount - collected

      if (balance > 0) {
        const today = new Date()
        const rentDueDate = new Date(dateRange.endDate)
        rentDueDate.setDate(tenant.rentDueDay || 1)
        const daysLate = Math.max(0, Math.floor((today - rentDueDate) / (1000 * 60 * 60 * 24)))

        delinquentData.push({
          property: property.address,
          unit: unit.unit,
          tenant: tenant.name,
          rentAmount,
          collected,
          balance,
          status: daysLate > 0 ? `${daysLate} days` : 'Current'
        })

        totalOwed += balance
        if (daysLate > 0) totalDelinquent += balance
      }
    })
  })

  // Sort by balance (highest first)
  delinquentData.sort((a, b) => b.balance - a.balance)

  // Add to CSV
  delinquentData.forEach(row => {
    csv += `${escapeCSV(row.property)},${escapeCSV(row.unit)},${escapeCSV(row.tenant)},${row.rentAmount.toFixed(2)},${row.collected.toFixed(2)},${row.balance.toFixed(2)},${row.status}\n`
  })

  if (delinquentData.length === 0) {
    csv += 'No delinquent accounts found,,,,,,'
  } else {
    csv += `\nTOTALS,,,,,${totalOwed.toFixed(2)},\n`
    csv += `\nSummary\n`
    csv += `Total Outstanding:,${totalOwed.toFixed(2)}\n`
    csv += `Delinquent Amount:,${totalDelinquent.toFixed(2)}\n`
    csv += `Delinquent Accounts:,${delinquentData.filter(d => d.status !== 'Current').length}\n`
  }

  const filename = `delinquency-${dateRange.startDate}-to-${dateRange.endDate}.csv`
  downloadCSV(csv, filename)
}

// Export Property Analysis (Proforma) CSV
export const exportProformaCSV = (reportData) => {
  const { properties, tenants, dateRange, selectedProperty } = reportData

  const filteredProperties = selectedProperty === 'all'
    ? properties
    : properties.filter(p => p.id === selectedProperty)

  let csv = 'Property Analysis (Proforma)\n'
  csv += `Period:,${new Date(dateRange.startDate).toLocaleDateString()} - ${new Date(dateRange.endDate).toLocaleDateString()}\n`
  csv += `Generated:,${new Date().toLocaleDateString()}\n\n`

  // Calculate metrics for each property
  const propertyMetrics = []
  let portfolioMetrics = {
    potentialGrossIncome: 0,
    effectiveGrossIncome: 0,
    totalOperatingExpenses: 0,
    noi: 0,
    totalPurchasePrice: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0
  }

  filteredProperties.forEach(property => {
    // Calculate potential gross income (all units at their rent rates)
    let potentialMonthlyIncome = 0
    let actualMonthlyIncome = 0
    let occupiedUnits = 0

    property.units?.forEach(unit => {
      const unitRent = unit.rent || 0
      potentialMonthlyIncome += unitRent

      const tenant = tenants[unit.id]
      if (tenant) {
        actualMonthlyIncome += getEffectiveRent(unit, tenant)
        occupiedUnits++
      }
    })

    const potentialAnnualIncome = potentialMonthlyIncome * 12
    const actualAnnualIncome = actualMonthlyIncome * 12
    const vacancyLoss = potentialAnnualIncome - actualAnnualIncome
    const effectiveGrossIncome = actualAnnualIncome

    // Calculate operating expenses (annualized)
    let annualExpenses = 0
    if (property.expenses) {
      annualExpenses = (
        (property.expenses.taxes || 0) +
        (property.expenses.insurance || 0) +
        (property.expenses.water || 0) +
        (property.expenses.sewer || 0) +
        (property.expenses.gas || 0) +
        (property.expenses.electric || 0) +
        (property.expenses.trash || 0) +
        (property.expenses.maintenance || 0) +
        (property.expenses.management || 0) +
        (property.expenses.vacancy || 0) +
        (property.expenses.other || 0)
      ) * 12
    }

    // Calculate Net Operating Income
    const noi = effectiveGrossIncome - annualExpenses

    // Calculate investment metrics
    const purchasePrice = property.purchasePrice || 0
    const capRate = purchasePrice > 0 ? (noi / purchasePrice) * 100 : 0
    const grm = potentialAnnualIncome > 0 ? purchasePrice / potentialAnnualIncome : 0
    const oer = effectiveGrossIncome > 0 ? (annualExpenses / effectiveGrossIncome) * 100 : 0
    const monthlyExpenses = annualExpenses / 12
    const monthlyCashFlow = actualMonthlyIncome - monthlyExpenses
    const annualCashFlow = monthlyCashFlow * 12
    const occupancyRate = property.units?.length > 0 ? (occupiedUnits / property.units.length) * 100 : 0

    propertyMetrics.push({
      property: property.address,
      potentialMonthlyIncome,
      actualMonthlyIncome,
      potentialAnnualIncome,
      actualAnnualIncome,
      vacancyLoss,
      effectiveGrossIncome,
      annualExpenses,
      noi,
      purchasePrice,
      capRate,
      grm,
      oer,
      monthlyExpenses,
      monthlyCashFlow,
      annualCashFlow,
      occupancyRate,
      occupiedUnits,
      totalUnits: property.units?.length || 0
    })

    // Add to portfolio totals
    portfolioMetrics.potentialGrossIncome += potentialAnnualIncome
    portfolioMetrics.effectiveGrossIncome += effectiveGrossIncome
    portfolioMetrics.totalOperatingExpenses += annualExpenses
    portfolioMetrics.noi += noi
    portfolioMetrics.totalPurchasePrice += purchasePrice
    portfolioMetrics.monthlyIncome += actualMonthlyIncome
    portfolioMetrics.monthlyExpenses += monthlyExpenses
  })

  // Portfolio-level metrics
  const portfolioCapRate = portfolioMetrics.totalPurchasePrice > 0
    ? (portfolioMetrics.noi / portfolioMetrics.totalPurchasePrice) * 100
    : 0
  const portfolioGRM = portfolioMetrics.potentialGrossIncome > 0
    ? portfolioMetrics.totalPurchasePrice / portfolioMetrics.potentialGrossIncome
    : 0
  const portfolioOER = portfolioMetrics.effectiveGrossIncome > 0
    ? (portfolioMetrics.totalOperatingExpenses / portfolioMetrics.effectiveGrossIncome) * 100
    : 0

  // If multi-property, show portfolio summary first
  if (selectedProperty === 'all' && filteredProperties.length > 1) {
    csv += 'PORTFOLIO SUMMARY\n'
    csv += `Total Properties,${filteredProperties.length}\n`
    csv += `Total Purchase Price,${portfolioMetrics.totalPurchasePrice.toFixed(2)}\n`
    csv += `Potential Gross Income (Annual),${portfolioMetrics.potentialGrossIncome.toFixed(2)}\n`
    csv += `Effective Gross Income (Annual),${portfolioMetrics.effectiveGrossIncome.toFixed(2)}\n`
    csv += `Vacancy Loss,${(portfolioMetrics.potentialGrossIncome - portfolioMetrics.effectiveGrossIncome).toFixed(2)}\n`
    csv += `Total Operating Expenses,${portfolioMetrics.totalOperatingExpenses.toFixed(2)}\n`
    csv += `Net Operating Income (NOI),${portfolioMetrics.noi.toFixed(2)}\n`
    csv += `Capitalization Rate,${portfolioCapRate.toFixed(2)}%\n`
    csv += `Gross Rent Multiplier,${portfolioGRM.toFixed(2)}\n`
    csv += `Operating Expense Ratio,${portfolioOER.toFixed(2)}%\n`
    csv += `Monthly Cash Flow,${(portfolioMetrics.monthlyIncome - portfolioMetrics.monthlyExpenses).toFixed(2)}\n`
    csv += `Annual Cash Flow,${((portfolioMetrics.monthlyIncome - portfolioMetrics.monthlyExpenses) * 12).toFixed(2)}\n\n`

    // Per-property breakdown
    csv += 'PER-PROPERTY BREAKDOWN\n'
    csv += 'Property,Purchase Price,Potential Income,Effective Income,Expenses,NOI,Cap Rate,GRM,OER,Occupancy,Monthly Cash Flow\n'

    propertyMetrics.forEach(metrics => {
      csv += `${escapeCSV(metrics.property)},`
      csv += `${metrics.purchasePrice.toFixed(2)},`
      csv += `${metrics.potentialAnnualIncome.toFixed(2)},`
      csv += `${metrics.effectiveGrossIncome.toFixed(2)},`
      csv += `${metrics.annualExpenses.toFixed(2)},`
      csv += `${metrics.noi.toFixed(2)},`
      csv += `${metrics.capRate.toFixed(2)}%,`
      csv += `${metrics.grm.toFixed(2)},`
      csv += `${metrics.oer.toFixed(2)}%,`
      csv += `${metrics.occupancyRate.toFixed(0)}%,`
      csv += `${metrics.monthlyCashFlow.toFixed(2)}\n`
    })
  } else {
    // Single property detailed view
    const metrics = propertyMetrics[0]
    if (!metrics) {
      csv += 'No property data available\n'
    } else {
      csv += `Property:,${escapeCSV(metrics.property)}\n\n`

      csv += 'INCOME ANALYSIS\n'
      csv += `Potential Monthly Income,${metrics.potentialMonthlyIncome.toFixed(2)}\n`
      csv += `Potential Gross Income (Annual),${metrics.potentialAnnualIncome.toFixed(2)}\n`
      csv += `Vacancy Loss,${metrics.vacancyLoss.toFixed(2)}\n`
      csv += `Effective Gross Income,${metrics.effectiveGrossIncome.toFixed(2)}\n\n`

      csv += 'OPERATING EXPENSES\n'
      csv += `Total Annual Expenses,${metrics.annualExpenses.toFixed(2)}\n`
      csv += `Monthly Expenses,${metrics.monthlyExpenses.toFixed(2)}\n\n`

      csv += 'NET OPERATING INCOME\n'
      csv += `Annual NOI,${metrics.noi.toFixed(2)}\n`
      csv += `Monthly NOI,${(metrics.noi / 12).toFixed(2)}\n\n`

      csv += 'INVESTMENT METRICS\n'
      csv += `Purchase Price,${metrics.purchasePrice.toFixed(2)}\n`
      csv += `Capitalization Rate,${metrics.capRate.toFixed(2)}%\n`
      csv += `Gross Rent Multiplier,${metrics.grm.toFixed(2)}\n\n`

      csv += 'PERFORMANCE METRICS\n'
      csv += `Operating Expense Ratio,${metrics.oer.toFixed(2)}%\n`
      csv += `Occupancy Rate,${metrics.occupancyRate.toFixed(0)}% (${metrics.occupiedUnits}/${metrics.totalUnits} units)\n\n`

      csv += 'CASH FLOW\n'
      csv += `Monthly Cash Flow,${metrics.monthlyCashFlow.toFixed(2)}\n`
      csv += `Annual Cash Flow,${metrics.annualCashFlow.toFixed(2)}\n`
    }
  }

  const filename = `proforma-${dateRange.startDate}-to-${dateRange.endDate}.csv`
  downloadCSV(csv, filename)
}
