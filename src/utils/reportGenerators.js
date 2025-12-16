import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { formatCurrency } from './calculations'
import { getEffectiveRent, calculateMonthlyExpenses } from './calculations'
import { formatDisplayDate } from './helpers'

// Helper to add report header
const addReportHeader = (doc, title, dateRange, propertyFilter, properties) => {
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text(title, 14, 22)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  const subtitle = `Generated: ${new Date().toLocaleDateString()}`
  doc.text(subtitle, 14, 30)

  const dateRangeText = `Period: ${formatDisplayDate(dateRange.startDate)} - ${formatDisplayDate(dateRange.endDate)}`
  doc.text(dateRangeText, 14, 36)

  const propertyText = propertyFilter === 'all'
    ? 'All Properties'
    : properties.find(p => p.id === propertyFilter)?.address || 'Unknown Property'
  doc.text(`Property: ${propertyText}`, 14, 42)

  return 48 // Return Y position for next content
}

// Helper to parse date string as local date (avoids timezone issues)
const parseLocalDate = (dateStr) => {
  if (!dateStr) return new Date()
  if (typeof dateStr !== 'string') return new Date(dateStr)

  // Handle YYYY-MM-DD format as local date
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [year, month, day] = dateStr.split('-').map(Number)
    return new Date(year, month - 1, day)
  }
  return new Date(dateStr)
}

// Helper to filter data by date range and property
const filterByDateAndProperty = (items, dateRange, propertyFilter, properties, dateField = 'date') => {
  const start = parseLocalDate(dateRange.startDate)
  const end = parseLocalDate(dateRange.endDate)
  end.setHours(23, 59, 59, 999) // Include the entire end date

  return items.filter(item => {
    // Date filter
    const itemDate = parseLocalDate(item[dateField])
    if (itemDate < start || itemDate > end) return false

    // Property filter
    if (propertyFilter === 'all') return true

    // Find which property this item belongs to
    const property = properties.find(p =>
      p.units?.some(u => u.id === item.unitId)
    )
    return property?.id === propertyFilter
  })
}

// Generate Income Statement PDF
export const generateIncomeStatementPDF = async (reportData) => {
  const { properties, payments, dateRange, selectedProperty } = reportData
  const doc = new jsPDF()

  // Add header
  let yPos = addReportHeader(doc, 'Income Statement (Profit & Loss)', dateRange, selectedProperty, properties)

  // Filter properties
  const filteredProperties = selectedProperty === 'all'
    ? properties
    : properties.filter(p => p.id === selectedProperty)

  // Filter payments by date range
  const filteredPayments = filterByDateAndProperty(payments, dateRange, selectedProperty, properties)

  // Calculate income
  const rentIncome = filteredPayments
    .filter(p => p.type === 'rent')
    .reduce((sum, p) => sum + p.amount, 0)

  const lateFeeIncome = filteredPayments
    .filter(p => p.type === 'late-fee')
    .reduce((sum, p) => sum + p.amount, 0)

  const otherIncome = filteredPayments
    .filter(p => p.type !== 'rent' && p.type !== 'late-fee')
    .reduce((sum, p) => sum + p.amount, 0)

  const totalIncome = rentIncome + lateFeeIncome + otherIncome

  // Calculate expenses
  const monthsDiff = Math.max(1, Math.ceil((parseLocalDate(dateRange.endDate) - parseLocalDate(dateRange.startDate)) / (1000 * 60 * 60 * 24 * 30)))

  let totalExpenses = 0
  const expenseCategories = {
    'Property Taxes': 0,
    'Insurance': 0,
    'Water': 0,
    'Sewer': 0,
    'Gas': 0,
    'Electric': 0,
    'Trash': 0,
    'Maintenance & Repairs': 0,
    'Management Fees': 0,
    'Vacancy': 0,
    'Other': 0
  }

  filteredProperties.forEach(property => {
    if (property.expenses) {
      const months = monthsDiff
      expenseCategories['Property Taxes'] += (property.expenses.taxes || 0) * months
      expenseCategories['Insurance'] += (property.expenses.insurance || 0) * months
      expenseCategories['Water'] += (property.expenses.water || 0) * months
      expenseCategories['Sewer'] += (property.expenses.sewer || 0) * months
      expenseCategories['Gas'] += (property.expenses.gas || 0) * months
      expenseCategories['Electric'] += (property.expenses.electric || 0) * months
      expenseCategories['Trash'] += (property.expenses.trash || 0) * months
      expenseCategories['Maintenance & Repairs'] += (property.expenses.maintenance || 0) * months
      expenseCategories['Management Fees'] += (property.expenses.management || 0) * months
      expenseCategories['Vacancy'] += (property.expenses.vacancy || 0) * months
      expenseCategories['Other'] += (property.expenses.other || 0) * months
    }
  })

  totalExpenses = Object.values(expenseCategories).reduce((sum, val) => sum + val, 0)

  // Net Income
  const netIncome = totalIncome - totalExpenses

  // Build table data
  const tableData = [
    [{ content: 'INCOME', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } }],
    ['Rental Income', formatCurrency(rentIncome)],
    ['Late Fees', formatCurrency(lateFeeIncome)],
    ['Other Income', formatCurrency(otherIncome)],
    [{ content: 'Total Income', styles: { fontStyle: 'bold' } }, { content: formatCurrency(totalIncome), styles: { fontStyle: 'bold' } }],
    ['', ''],
    [{ content: 'EXPENSES', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } }],
    ...Object.entries(expenseCategories).map(([category, amount]) => [category, formatCurrency(amount)]),
    [{ content: 'Total Expenses', styles: { fontStyle: 'bold' } }, { content: formatCurrency(totalExpenses), styles: { fontStyle: 'bold' } }],
    ['', ''],
    [
      { content: 'NET INCOME', styles: { fontStyle: 'bold', fontSize: 12, fillColor: netIncome >= 0 ? [220, 252, 231] : [254, 226, 226] } },
      { content: formatCurrency(netIncome), styles: { fontStyle: 'bold', fontSize: 12, fillColor: netIncome >= 0 ? [220, 252, 231] : [254, 226, 226] } }
    ]
  ]

  autoTable(doc, {
    startY: yPos + 4,
    head: [['Category', 'Amount']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246] },
    columnStyles: {
      0: { cellWidth: 130 },
      1: { cellWidth: 50, halign: 'right' }
    },
    margin: { left: 14, right: 14 }
  })

  // Save PDF
  const filename = `income-statement-${dateRange.startDate}-to-${dateRange.endDate}.pdf`
  doc.save(filename)
}

// Generate Rent Roll PDF
export const generateRentRollPDF = async (reportData) => {
  const { properties, tenants, payments, dateRange, selectedProperty } = reportData
  const doc = new jsPDF()

  // Add header
  let yPos = addReportHeader(doc, 'Rent Roll Report', dateRange, selectedProperty, properties)

  // Filter properties
  const filteredProperties = selectedProperty === 'all'
    ? properties
    : properties.filter(p => p.id === selectedProperty)

  // Build table data
  const tableData = []
  let totalRent = 0
  let totalCollected = 0

  filteredProperties.forEach(property => {
    property.units?.forEach(unit => {
      const tenant = tenants[unit.id]
      const rentAmount = getEffectiveRent(unit, tenant)

      // Get payments for this unit in date range
      const unitPayments = filterByDateAndProperty(
        payments.filter(p => p.unitId === unit.id),
        dateRange,
        selectedProperty,
        properties
      )

      const collected = unitPayments.reduce((sum, p) => sum + p.amount, 0)
      const status = tenant ? (collected >= rentAmount ? 'Paid' : collected > 0 ? 'Partial' : 'Unpaid') : 'Vacant'

      tableData.push([
        property.address,
        unit.unit,
        tenant?.name || 'Vacant',
        formatCurrency(rentAmount),
        formatCurrency(collected),
        status
      ])

      if (tenant) {
        totalRent += rentAmount
        totalCollected += collected
      }
    })
  })

  // Add totals row
  tableData.push([
    { content: 'TOTALS', colSpan: 3, styles: { fontStyle: 'bold' } },
    { content: formatCurrency(totalRent), styles: { fontStyle: 'bold' } },
    { content: formatCurrency(totalCollected), styles: { fontStyle: 'bold' } },
    { content: `${totalRent > 0 ? Math.round((totalCollected / totalRent) * 100) : 0}%`, styles: { fontStyle: 'bold' } }
  ])

  autoTable(doc, {
    startY: yPos + 4,
    head: [['Property', 'Unit', 'Tenant', 'Rent', 'Collected', 'Status']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [59, 130, 246] },
    columnStyles: {
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'center' }
    },
    margin: { left: 14, right: 14 }
  })

  // Save PDF
  const filename = `rent-roll-${dateRange.startDate}-to-${dateRange.endDate}.pdf`
  doc.save(filename)
}

// Generate Payment History PDF
export const generatePaymentHistoryPDF = async (reportData) => {
  const { properties, tenants, payments, dateRange, selectedProperty } = reportData
  const doc = new jsPDF()

  // Add header
  let yPos = addReportHeader(doc, 'Payment History Report', dateRange, selectedProperty, properties)

  // Filter and sort payments
  const filteredPayments = filterByDateAndProperty(payments, dateRange, selectedProperty, properties)
    .sort((a, b) => parseLocalDate(b.date) - parseLocalDate(a.date))

  // Build table data
  const tableData = filteredPayments.map(payment => {
    const property = properties.find(p => p.units?.some(u => u.id === payment.unitId))
    const unit = property?.units?.find(u => u.id === payment.unitId)
    const tenant = tenants[payment.unitId]

    return [
      formatDisplayDate(payment.date),
      property?.address || 'Unknown',
      unit?.unit || 'Unknown',
      tenant?.name || 'Unknown',
      payment.type.charAt(0).toUpperCase() + payment.type.slice(1),
      payment.method || 'N/A',
      formatCurrency(payment.amount)
    ]
  })

  // Add total row
  const total = filteredPayments.reduce((sum, p) => sum + p.amount, 0)
  tableData.push([
    { content: 'TOTAL', colSpan: 6, styles: { fontStyle: 'bold' } },
    { content: formatCurrency(total), styles: { fontStyle: 'bold' } }
  ])

  autoTable(doc, {
    startY: yPos + 4,
    head: [['Date', 'Property', 'Unit', 'Tenant', 'Type', 'Method', 'Amount']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [59, 130, 246] },
    columnStyles: {
      0: { cellWidth: 25 },
      6: { halign: 'right' }
    },
    margin: { left: 14, right: 14 },
    styles: { fontSize: 8 }
  })

  // Save PDF
  const filename = `payment-history-${dateRange.startDate}-to-${dateRange.endDate}.pdf`
  doc.save(filename)
}

// Generate Expense Summary PDF
export const generateExpenseSummaryPDF = async (reportData) => {
  const { properties, dateRange, selectedProperty } = reportData
  const doc = new jsPDF()

  // Add header
  let yPos = addReportHeader(doc, 'Expense Summary Report', dateRange, selectedProperty, properties)

  // Filter properties
  const filteredProperties = selectedProperty === 'all'
    ? properties
    : properties.filter(p => p.id === selectedProperty)

  // Calculate months in date range
  const monthsDiff = Math.max(1, Math.ceil((parseLocalDate(dateRange.endDate) - parseLocalDate(dateRange.startDate)) / (1000 * 60 * 60 * 24 * 30)))

  // Build table data
  const tableData = []
  const categoryTotals = {}

  filteredProperties.forEach(property => {
    const monthlyExpenses = calculateMonthlyExpenses(property.expenses)
    const periodExpenses = monthlyExpenses * monthsDiff

    tableData.push([
      { content: property.address, colSpan: 2, styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } }
    ])

    if (property.expenses) {
      const expenseItems = [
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

      expenseItems.forEach(([category, amount]) => {
        if (amount > 0) {
          tableData.push([`  ${category}`, formatCurrency(amount)])
          categoryTotals[category] = (categoryTotals[category] || 0) + amount
        }
      })

      tableData.push([
        { content: 'Property Total', styles: { fontStyle: 'bold' } },
        { content: formatCurrency(periodExpenses), styles: { fontStyle: 'bold' } }
      ])
    }

    tableData.push(['', ''])
  })

  // Add grand total
  const grandTotal = Object.values(categoryTotals).reduce((sum, val) => sum + val, 0)
  tableData.push([
    { content: 'GRAND TOTAL', styles: { fontStyle: 'bold', fontSize: 12, fillColor: [220, 252, 231] } },
    { content: formatCurrency(grandTotal), styles: { fontStyle: 'bold', fontSize: 12, fillColor: [220, 252, 231] } }
  ])

  autoTable(doc, {
    startY: yPos + 4,
    head: [['Category', 'Amount']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246] },
    columnStyles: {
      0: { cellWidth: 130 },
      1: { cellWidth: 50, halign: 'right' }
    },
    margin: { left: 14, right: 14 }
  })

  // Save PDF
  const filename = `expense-summary-${dateRange.startDate}-to-${dateRange.endDate}.pdf`
  doc.save(filename)
}

// Generate Cash Flow Statement PDF
export const generateCashFlowPDF = async (reportData) => {
  const { properties, payments, dateRange, selectedProperty } = reportData
  const doc = new jsPDF()

  // Add header
  let yPos = addReportHeader(doc, 'Cash Flow Statement', dateRange, selectedProperty, properties)

  // Filter properties
  const filteredProperties = selectedProperty === 'all'
    ? properties
    : properties.filter(p => p.id === selectedProperty)

  // Filter payments by date range
  const filteredPayments = filterByDateAndProperty(payments, dateRange, selectedProperty, properties)

  // CASH INFLOWS
  const rentIncome = filteredPayments.filter(p => p.type === 'rent').reduce((sum, p) => sum + p.amount, 0)
  const lateFeeIncome = filteredPayments.filter(p => p.type === 'late-fee').reduce((sum, p) => sum + p.amount, 0)
  const otherIncome = filteredPayments.filter(p => p.type !== 'rent' && p.type !== 'late-fee').reduce((sum, p) => sum + p.amount, 0)
  const totalInflows = rentIncome + lateFeeIncome + otherIncome

  // CASH OUTFLOWS (Operating Expenses)
  const monthsDiff = Math.max(1, Math.ceil((parseLocalDate(dateRange.endDate) - parseLocalDate(dateRange.startDate)) / (1000 * 60 * 60 * 24 * 30)))

  let totalOutflows = 0
  const expenseCategories = {}

  filteredProperties.forEach(property => {
    if (property.expenses) {
      const months = monthsDiff
      expenseCategories['Property Taxes'] = (expenseCategories['Property Taxes'] || 0) + (property.expenses.taxes || 0) * months
      expenseCategories['Insurance'] = (expenseCategories['Insurance'] || 0) + (property.expenses.insurance || 0) * months
      expenseCategories['Utilities'] = (expenseCategories['Utilities'] || 0) +
        ((property.expenses.water || 0) + (property.expenses.sewer || 0) +
         (property.expenses.gas || 0) + (property.expenses.electric || 0) +
         (property.expenses.trash || 0)) * months
      expenseCategories['Maintenance & Repairs'] = (expenseCategories['Maintenance & Repairs'] || 0) + (property.expenses.maintenance || 0) * months
      expenseCategories['Management Fees'] = (expenseCategories['Management Fees'] || 0) + (property.expenses.management || 0) * months
      expenseCategories['Vacancy Costs'] = (expenseCategories['Vacancy Costs'] || 0) + (property.expenses.vacancy || 0) * months
      expenseCategories['Other Expenses'] = (expenseCategories['Other Expenses'] || 0) + (property.expenses.other || 0) * months
    }
  })

  totalOutflows = Object.values(expenseCategories).reduce((sum, val) => sum + val, 0)

  // Net Cash Flow
  const netCashFlow = totalInflows - totalOutflows

  // Build table data
  const tableData = [
    [{ content: 'CASH INFLOWS', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [220, 252, 231] } }],
    ['Rent Payments', formatCurrency(rentIncome)],
    ['Late Fee Income', formatCurrency(lateFeeIncome)],
    ['Other Income', formatCurrency(otherIncome)],
    [{ content: 'Total Cash Inflows', styles: { fontStyle: 'bold' } }, { content: formatCurrency(totalInflows), styles: { fontStyle: 'bold' } }],
    ['', ''],
    [{ content: 'CASH OUTFLOWS', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [254, 226, 226] } }],
    ...Object.entries(expenseCategories).map(([category, amount]) => [category, formatCurrency(amount)]),
    [{ content: 'Total Cash Outflows', styles: { fontStyle: 'bold' } }, { content: formatCurrency(totalOutflows), styles: { fontStyle: 'bold' } }],
    ['', ''],
    [
      { content: 'NET CASH FLOW', styles: { fontStyle: 'bold', fontSize: 12, fillColor: netCashFlow >= 0 ? [220, 252, 231] : [254, 226, 226] } },
      { content: formatCurrency(netCashFlow), styles: { fontStyle: 'bold', fontSize: 12, fillColor: netCashFlow >= 0 ? [220, 252, 231] : [254, 226, 226] } }
    ]
  ]

  autoTable(doc, {
    startY: yPos + 4,
    head: [['Category', 'Amount']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246] },
    columnStyles: {
      0: { cellWidth: 130 },
      1: { cellWidth: 50, halign: 'right' }
    },
    margin: { left: 14, right: 14 }
  })

  // Save PDF
  const filename = `cash-flow-${dateRange.startDate}-to-${dateRange.endDate}.pdf`
  doc.save(filename)
}

// Generate Delinquency Report PDF
export const generateDelinquencyPDF = async (reportData) => {
  const { properties, tenants, payments, dateRange, selectedProperty } = reportData
  const doc = new jsPDF()

  // Add header
  let yPos = addReportHeader(doc, 'Delinquency Report', dateRange, selectedProperty, properties)

  // Filter properties
  const filteredProperties = selectedProperty === 'all'
    ? properties
    : properties.filter(p => p.id === selectedProperty)

  // Build table data - find tenants with missing or partial payments
  const tableData = []
  let totalOwed = 0
  let totalDelinquent = 0

  // Calculate months in date range
  const rangeStart = parseLocalDate(dateRange.startDate)
  const rangeEnd = parseLocalDate(dateRange.endDate)

  // Helper to format month as YYYY-MM
  const formatMonth = (date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    return `${year}-${month}`
  }

  filteredProperties.forEach(property => {
    property.units?.forEach(unit => {
      const tenant = tenants[unit.id]
      if (!tenant) return // Skip vacant units

      const rentAmount = getEffectiveRent(unit, tenant)

      // Get lease start to know when to expect rent
      const leaseStart = tenant.leaseStart ? parseLocalDate(tenant.leaseStart) : rangeStart
      const effectiveStart = new Date(Math.max(rangeStart.getTime(), leaseStart.getTime()))

      // Get all rent payments for this unit (use paymentMonth for matching)
      const unitRentPayments = payments.filter(p => p.unitId === unit.id && p.type === 'rent')

      // Check each month in range for missing/partial payments
      const missingMonths = []
      let totalMissing = 0
      let checkDate = new Date(effectiveStart.getFullYear(), effectiveStart.getMonth(), 1)

      while (checkDate <= rangeEnd) {
        const monthStr = formatMonth(checkDate)

        // Find payment for this specific month
        const monthPayment = unitRentPayments.find(p => p.paymentMonth === monthStr)

        if (!monthPayment) {
          // No payment for this month
          missingMonths.push(monthStr)
          totalMissing += rentAmount
        } else if (monthPayment.amount < rentAmount * 0.95) {
          // Partial payment (less than 95% of rent - allowing small rounding)
          missingMonths.push(`${monthStr} (partial)`)
          totalMissing += (rentAmount - monthPayment.amount)
        }

        checkDate.setMonth(checkDate.getMonth() + 1)
      }

      if (missingMonths.length > 0) {
        // Calculate days late from the oldest missing month
        const today = new Date()
        const oldestMissing = missingMonths[0].replace(' (partial)', '')
        const [year, month] = oldestMissing.split('-').map(Number)
        const rentDueDate = new Date(year, month - 1, tenant.rentDueDay || 1)
        const daysLate = Math.max(0, Math.floor((today - rentDueDate) / (1000 * 60 * 60 * 24)))

        // Show missing months (limit to 3 for display)
        const missingDisplay = missingMonths.length <= 3
          ? missingMonths.join(', ')
          : `${missingMonths.slice(0, 2).join(', ')} +${missingMonths.length - 2} more`

        tableData.push([
          property.address,
          unit.unit,
          tenant.name,
          missingDisplay,
          formatCurrency(rentAmount),
          formatCurrency(totalMissing),
          daysLate > 0 ? `${daysLate} days` : 'Current'
        ])

        totalOwed += totalMissing
        if (daysLate > 0) totalDelinquent += totalMissing
      }
    })
  })

  // Sort by balance owed (highest first)
  tableData.sort((a, b) => {
    const balanceA = parseFloat(a[5].replace('$', '').replace(',', ''))
    const balanceB = parseFloat(b[5].replace('$', '').replace(',', ''))
    return balanceB - balanceA
  })

  // Add summary row
  if (tableData.length > 0) {
    tableData.push([
      { content: 'TOTALS', colSpan: 5, styles: { fontStyle: 'bold' } },
      { content: formatCurrency(totalOwed), styles: { fontStyle: 'bold', fillColor: [254, 226, 226] } },
      { content: '', styles: { fontStyle: 'bold' } }
    ])
  } else {
    tableData.push([
      { content: 'No delinquent accounts found', colSpan: 7, styles: { halign: 'center', fontStyle: 'italic', fillColor: [220, 252, 231] } }
    ])
  }

  autoTable(doc, {
    startY: yPos + 4,
    head: [['Property', 'Unit', 'Tenant', 'Missing Months', 'Rent', 'Owed', 'Status']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [220, 38, 38] }, // Red header for delinquency
    columnStyles: {
      3: { cellWidth: 50 }, // Missing months column wider
      4: { halign: 'right' },
      5: { halign: 'right', fillColor: [254, 242, 242] },
      6: { halign: 'center' }
    },
    margin: { left: 14, right: 14 },
    styles: { fontSize: 8 }
  })

  // Add summary box
  const finalY = doc.lastAutoTable.finalY + 10
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('Summary:', 14, finalY)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(`Total Outstanding: ${formatCurrency(totalOwed)}`, 14, finalY + 6)
  doc.text(`Delinquent Amount: ${formatCurrency(totalDelinquent)}`, 14, finalY + 12)
  doc.text(`Delinquent Accounts: ${tableData.filter(row => row[6] && row[6] !== 'Current' && row[6] !== '').length}`, 14, finalY + 18)

  // Save PDF
  const filename = `delinquency-${dateRange.startDate}-to-${dateRange.endDate}.pdf`
  doc.save(filename)
}

// Generate Property Analysis (Proforma) PDF
export const generateProformaPDF = async (reportData) => {
  const { properties, tenants, dateRange, selectedProperty } = reportData
  const doc = new jsPDF()

  // Add header
  let yPos = addReportHeader(doc, 'Property Analysis (Proforma)', dateRange, selectedProperty, properties)

  // Filter properties
  const filteredProperties = selectedProperty === 'all'
    ? properties
    : properties.filter(p => p.id === selectedProperty)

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
      const unitRent = unit.customRent || unit.baseRent || 0
      potentialMonthlyIncome += unitRent

      const tenant = tenants[unit.id]
      if (tenant) {
        actualMonthlyIncome += unitRent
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

    // Calculate metrics
    const purchasePrice = property.purchasePrice || 0
    const capRate = purchasePrice > 0 ? (noi / purchasePrice) * 100 : 0
    const grm = potentialAnnualIncome > 0 ? purchasePrice / potentialAnnualIncome : 0
    const oer = effectiveGrossIncome > 0 ? (annualExpenses / effectiveGrossIncome) * 100 : 0
    const monthlyExpenses = annualExpenses / 12
    const monthlyCashFlow = actualMonthlyIncome - monthlyExpenses
    const annualCashFlow = monthlyCashFlow * 12
    const occupancyRate = property.units?.length > 0 ? (occupiedUnits / property.units.length) * 100 : 0

    propertyMetrics.push({
      address: property.address,
      potentialAnnualIncome,
      vacancyLoss,
      effectiveGrossIncome,
      annualExpenses,
      noi,
      purchasePrice,
      capRate,
      grm,
      oer,
      monthlyIncome: actualMonthlyIncome,
      monthlyExpenses,
      monthlyCashFlow,
      annualCashFlow,
      occupancyRate,
      totalUnits: property.units?.length || 0,
      occupiedUnits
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

  // Build table data
  const tableData = []

  if (selectedProperty === 'all' && filteredProperties.length > 1) {
    // Show per-property breakdown
    propertyMetrics.forEach(metrics => {
      tableData.push([
        { content: metrics.address, colSpan: 2, styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } }
      ])
      tableData.push(['Potential Gross Income (Annual)', formatCurrency(metrics.potentialAnnualIncome)])
      tableData.push(['Vacancy Loss', formatCurrency(metrics.vacancyLoss)])
      tableData.push([{ content: 'Effective Gross Income', styles: { fontStyle: 'bold' } }, { content: formatCurrency(metrics.effectiveGrossIncome), styles: { fontStyle: 'bold' } }])
      tableData.push(['Operating Expenses (Annual)', formatCurrency(metrics.annualExpenses)])
      tableData.push([{ content: 'Net Operating Income (NOI)', styles: { fontStyle: 'bold', fillColor: [220, 252, 231] } }, { content: formatCurrency(metrics.noi), styles: { fontStyle: 'bold', fillColor: [220, 252, 231] } }])

      if (metrics.purchasePrice > 0) {
        tableData.push(['Purchase Price', formatCurrency(metrics.purchasePrice)])
        tableData.push(['Cap Rate', `${metrics.capRate.toFixed(2)}%`])
        tableData.push(['GRM (Gross Rent Multiplier)', metrics.grm.toFixed(2)])
      }

      tableData.push(['Operating Expense Ratio', `${metrics.oer.toFixed(1)}%`])
      tableData.push(['Occupancy Rate', `${metrics.occupancyRate.toFixed(1)}% (${metrics.occupiedUnits}/${metrics.totalUnits} units)`])
      tableData.push(['Monthly Cash Flow', formatCurrency(metrics.monthlyCashFlow)])
      tableData.push(['Annual Cash Flow', formatCurrency(metrics.annualCashFlow)])
      tableData.push(['', '']) // Spacer
    })

    // Portfolio totals
    const portfolioCapRate = portfolioMetrics.totalPurchasePrice > 0 ? (portfolioMetrics.noi / portfolioMetrics.totalPurchasePrice) * 100 : 0
    const portfolioGRM = portfolioMetrics.potentialGrossIncome > 0 ? portfolioMetrics.totalPurchasePrice / portfolioMetrics.potentialGrossIncome : 0
    const portfolioOER = portfolioMetrics.effectiveGrossIncome > 0 ? (portfolioMetrics.totalOperatingExpenses / portfolioMetrics.effectiveGrossIncome) * 100 : 0

    tableData.push([{ content: 'PORTFOLIO TOTALS', colSpan: 2, styles: { fontStyle: 'bold', fontSize: 11, fillColor: [59, 130, 246], textColor: [255, 255, 255] } }])
    tableData.push(['Total Potential Gross Income', formatCurrency(portfolioMetrics.potentialGrossIncome)])
    tableData.push(['Total Effective Gross Income', formatCurrency(portfolioMetrics.effectiveGrossIncome)])
    tableData.push(['Total Operating Expenses', formatCurrency(portfolioMetrics.totalOperatingExpenses)])
    tableData.push([{ content: 'Total NOI', styles: { fontStyle: 'bold', fillColor: [220, 252, 231] } }, { content: formatCurrency(portfolioMetrics.noi), styles: { fontStyle: 'bold', fillColor: [220, 252, 231] } }])

    if (portfolioMetrics.totalPurchasePrice > 0) {
      tableData.push(['Total Purchase Price', formatCurrency(portfolioMetrics.totalPurchasePrice)])
      tableData.push(['Portfolio Cap Rate', `${portfolioCapRate.toFixed(2)}%`])
      tableData.push(['Portfolio GRM', portfolioGRM.toFixed(2)])
    }

    tableData.push(['Portfolio OER', `${portfolioOER.toFixed(1)}%`])
    tableData.push(['Total Monthly Income', formatCurrency(portfolioMetrics.monthlyIncome)])
    tableData.push(['Total Monthly Expenses', formatCurrency(portfolioMetrics.monthlyExpenses)])
    tableData.push(['Total Monthly Cash Flow', formatCurrency(portfolioMetrics.monthlyIncome - portfolioMetrics.monthlyExpenses)])
  } else {
    // Single property detailed analysis
    const metrics = propertyMetrics[0]

    tableData.push([{ content: 'INCOME ANALYSIS', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [220, 252, 231] } }])
    tableData.push(['Potential Gross Income (Annual)', formatCurrency(metrics.potentialAnnualIncome)])
    tableData.push(['Vacancy & Credit Loss', `(${formatCurrency(metrics.vacancyLoss)})`])
    tableData.push([{ content: 'Effective Gross Income', styles: { fontStyle: 'bold' } }, { content: formatCurrency(metrics.effectiveGrossIncome), styles: { fontStyle: 'bold' } }])
    tableData.push(['', ''])

    tableData.push([{ content: 'OPERATING EXPENSES', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [254, 226, 226] } }])
    tableData.push(['Annual Operating Expenses', formatCurrency(metrics.annualExpenses)])
    tableData.push(['Monthly Operating Expenses', formatCurrency(metrics.monthlyExpenses)])
    tableData.push(['', ''])

    tableData.push([{ content: 'NET OPERATING INCOME', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [220, 252, 231] } }])
    tableData.push([{ content: 'NOI (Annual)', styles: { fontStyle: 'bold', fontSize: 11 } }, { content: formatCurrency(metrics.noi), styles: { fontStyle: 'bold', fontSize: 11 } }])
    tableData.push(['', ''])

    if (metrics.purchasePrice > 0) {
      tableData.push([{ content: 'INVESTMENT METRICS', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } }])
      tableData.push(['Purchase Price', formatCurrency(metrics.purchasePrice)])
      tableData.push(['Capitalization Rate (Cap Rate)', `${metrics.capRate.toFixed(2)}%`])
      tableData.push(['Gross Rent Multiplier (GRM)', metrics.grm.toFixed(2)])
      tableData.push(['', ''])
    }

    tableData.push([{ content: 'PERFORMANCE METRICS', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } }])
    tableData.push(['Operating Expense Ratio (OER)', `${metrics.oer.toFixed(1)}%`])
    tableData.push(['Occupancy Rate', `${metrics.occupancyRate.toFixed(1)}% (${metrics.occupiedUnits} of ${metrics.totalUnits} units)`])
    tableData.push(['', ''])

    tableData.push([{ content: 'CASH FLOW', colSpan: 2, styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } }])
    tableData.push(['Monthly Income', formatCurrency(metrics.monthlyIncome)])
    tableData.push(['Monthly Expenses', formatCurrency(metrics.monthlyExpenses)])
    tableData.push([{ content: 'Monthly Cash Flow', styles: { fontStyle: 'bold' } }, { content: formatCurrency(metrics.monthlyCashFlow), styles: { fontStyle: 'bold' } }])
    tableData.push([{ content: 'Annual Cash Flow', styles: { fontStyle: 'bold' } }, { content: formatCurrency(metrics.annualCashFlow), styles: { fontStyle: 'bold' } }])
  }

  autoTable(doc, {
    startY: yPos + 4,
    head: [['Metric', 'Value']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [99, 102, 241] }, // Indigo color
    columnStyles: {
      0: { cellWidth: 130 },
      1: { cellWidth: 50, halign: 'right' }
    },
    margin: { left: 14, right: 14 }
  })

  // Save PDF
  const filename = `property-analysis-${dateRange.startDate}-to-${dateRange.endDate}.pdf`
  doc.save(filename)
}

// Generate Security Deposit Summary PDF
export const generateDepositSummaryPDF = async (reportData) => {
  const { properties, tenants, archivedTenants, dateRange, selectedProperty } = reportData
  const doc = new jsPDF('landscape') // Landscape for more columns

  // Add header
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('Security Deposit Summary Report', 14, 22)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30)
  doc.text(`Period: ${formatDisplayDate(dateRange.startDate)} - ${formatDisplayDate(dateRange.endDate)}`, 14, 36)

  const propertyText = selectedProperty === 'all'
    ? 'All Properties'
    : properties.find(p => p.id === selectedProperty)?.address || 'Unknown Property'
  doc.text(`Property: ${propertyText}`, 14, 42)

  const yPos = 48

  // Filter properties
  const filteredProperties = selectedProperty === 'all'
    ? properties
    : properties.filter(p => p.id === selectedProperty)

  // Build table data
  const tableData = []
  let totalDeposits = 0
  let totalDeductions = 0
  let totalRefundsDue = 0
  let pendingCount = 0
  let overdueCount = 0

  // Current tenants with deposits
  filteredProperties.forEach(property => {
    property.units?.forEach(unit => {
      const tenant = tenants[unit.id]
      if (!tenant?.securityDeposit) return

      const depositAmount = tenant.securityDeposit
      const deductions = (tenant.depositDeductions || []).reduce((sum, d) => sum + (d.amount || 0), 0)
      const refundDue = depositAmount - deductions

      // Calculate deadline if moved out or scheduled
      let deadlineStr = 'N/A'
      let status = 'Active'
      let isOverdue = false

      const moveOutDate = tenant.scheduledMoveOut?.moveOutDate || tenant.depositStatus?.moveOutDate
      if (moveOutDate) {
        const [year, month, day] = moveOutDate.split('-').map(Number)
        const moveOut = new Date(year, month - 1, day)
        const deadline = new Date(moveOut)
        deadline.setDate(deadline.getDate() + 30)
        deadlineStr = formatDisplayDate(deadline.toISOString().split('T')[0])

        const today = new Date()
        today.setHours(0, 0, 0, 0)

        if (tenant.depositStatus?.status === 'returned') {
          status = 'Returned'
        } else if (deadline < today) {
          status = 'OVERDUE'
          isOverdue = true
          overdueCount++
        } else {
          status = 'Pending'
          pendingCount++
        }
      }

      tableData.push({
        property: property.address,
        unit: unit.unit,
        tenant: tenant.name,
        deposit: depositAmount,
        deductions: deductions,
        refundDue: refundDue,
        moveOutDate: moveOutDate ? formatDisplayDate(moveOutDate) : 'Active',
        deadline: deadlineStr,
        status: status,
        isOverdue: isOverdue
      })

      totalDeposits += depositAmount
      totalDeductions += deductions
      if (status === 'Pending' || status === 'OVERDUE') {
        totalRefundsDue += refundDue
      }
    })
  })

  // Recently archived tenants with pending deposits
  const ninetyDaysAgo = new Date()
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90)

  archivedTenants?.forEach(archived => {
    if (!archived.securityDeposit) return
    if (archived.depositStatus?.status === 'returned') return

    const archiveDate = parseLocalDate(archived.archivedAt || archived.moveOutDate)
    if (archiveDate < ninetyDaysAgo) return

    // Check property filter
    if (selectedProperty !== 'all') {
      const matchesProperty = filteredProperties.some(p => p.address === archived.propertyAddress)
      if (!matchesProperty) return
    }

    const depositAmount = archived.securityDeposit
    const deductionsList = archived.depositDeductions || archived.moveOutDetails?.deductions || []
    const deductions = Array.isArray(deductionsList)
      ? deductionsList.reduce((sum, d) => sum + (d.amount || 0), 0)
      : 0
    const refundDue = depositAmount - deductions

    // Calculate deadline
    let deadlineStr = 'N/A'
    let status = 'Archived'
    let isOverdue = false

    const moveOutDate = archived.moveOutDate
    if (moveOutDate) {
      const [year, month, day] = moveOutDate.split('-').map(Number)
      const moveOut = new Date(year, month - 1, day)
      const deadline = new Date(moveOut)
      deadline.setDate(deadline.getDate() + 30)
      deadlineStr = formatDisplayDate(deadline.toISOString().split('T')[0])

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      if (deadline < today) {
        status = 'OVERDUE'
        isOverdue = true
        overdueCount++
      } else {
        status = 'Pending'
        pendingCount++
      }
    }

    tableData.push({
      property: archived.propertyAddress || 'Unknown',
      unit: archived.unitName || 'Unknown',
      tenant: archived.name + ' (Moved Out)',
      deposit: depositAmount,
      deductions: deductions,
      refundDue: refundDue,
      moveOutDate: moveOutDate ? formatDisplayDate(moveOutDate) : 'Unknown',
      deadline: deadlineStr,
      status: status,
      isOverdue: isOverdue
    })

    totalDeposits += depositAmount
    totalDeductions += deductions
    totalRefundsDue += refundDue
  })

  // Convert to array format for autoTable
  const tableRows = tableData.map(row => [
    row.property,
    row.unit,
    row.tenant,
    formatCurrency(row.deposit),
    formatCurrency(row.deductions),
    formatCurrency(row.refundDue),
    row.moveOutDate,
    row.deadline,
    {
      content: row.status,
      styles: row.isOverdue ? { fillColor: [254, 226, 226], textColor: [185, 28, 28], fontStyle: 'bold' } : {}
    }
  ])

  // Add totals row
  tableRows.push([
    { content: 'TOTALS', colSpan: 3, styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } },
    { content: formatCurrency(totalDeposits), styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } },
    { content: formatCurrency(totalDeductions), styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } },
    { content: formatCurrency(totalRefundsDue), styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } },
    { content: '', colSpan: 3, styles: { fillColor: [240, 240, 240] } }
  ])

  autoTable(doc, {
    startY: yPos + 4,
    head: [['Property', 'Unit', 'Tenant', 'Deposit', 'Deductions', 'Refund Due', 'Move-Out', 'Deadline', 'Status']],
    body: tableRows,
    theme: 'striped',
    headStyles: { fillColor: [59, 130, 246] },
    columnStyles: {
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'right' },
      8: { halign: 'center' }
    },
    margin: { left: 14, right: 14 },
    styles: { fontSize: 8 }
  })

  // Add summary section
  const finalY = doc.lastAutoTable.finalY + 10
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('Summary:', 14, finalY)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(`Total Deposits Held: ${formatCurrency(totalDeposits)}`, 14, finalY + 6)
  doc.text(`Total Deductions: ${formatCurrency(totalDeductions)}`, 14, finalY + 12)
  doc.text(`Total Refunds Pending: ${formatCurrency(totalRefundsDue)}`, 14, finalY + 18)
  doc.text(`Pending Returns: ${pendingCount}`, 120, finalY + 6)
  doc.text(`Overdue Returns: ${overdueCount}`, 120, finalY + 12)

  if (overdueCount > 0) {
    doc.setTextColor(185, 28, 28)
    doc.setFont('helvetica', 'bold')
    doc.text('WARNING: Overdue deposits may be subject to forfeiture under Maine law!', 14, finalY + 28)
    doc.setTextColor(0, 0, 0)
    doc.setFont('helvetica', 'normal')
  }

  // Save PDF
  const filename = `deposit-summary-${dateRange.startDate}-to-${dateRange.endDate}.pdf`
  doc.save(filename)
}

// Generate Individual Security Deposit Statement PDF
export const generateDepositStatementPDF = async (reportData) => {
  const { tenant, property, unit, landlordName, landlordAddress } = reportData
  const doc = new jsPDF()

  // Title
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('SECURITY DEPOSIT ITEMIZATION STATEMENT', 105, 20, { align: 'center' })

  let yPos = 35

  // Date
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(`Date: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, 14, yPos)
  yPos += 10

  // Tenant Info
  doc.setFont('helvetica', 'bold')
  doc.text('Tenant Information:', 14, yPos)
  doc.setFont('helvetica', 'normal')
  yPos += 6
  doc.text(`Name: ${tenant.name}`, 14, yPos)
  yPos += 6

  const propertyAddress = property
    ? `${property.address}${unit?.unit !== 'Main' && unit?.unit !== 'Single' ? `, ${unit?.unit}` : ''}, ${property.city}, ${property.state} ${property.zip}`
    : 'Unknown Property'
  doc.text(`Rental Property: ${propertyAddress}`, 14, yPos)
  yPos += 6

  if (tenant.depositStatus?.mailedTo) {
    doc.text(`Forwarding Address: ${tenant.depositStatus.mailedTo}`, 14, yPos)
    yPos += 6
  }

  const moveOutDate = tenant.depositStatus?.moveOutDate || tenant.scheduledMoveOut?.moveOutDate
  if (moveOutDate) {
    doc.text(`Move-Out Date: ${formatDisplayDate(moveOutDate)}`, 14, yPos)
    yPos += 6

    // Calculate deadline
    const [year, month, day] = moveOutDate.split('-').map(Number)
    const moveOut = new Date(year, month - 1, day)
    const deadline = new Date(moveOut)
    deadline.setDate(deadline.getDate() + 30)
    doc.text(`Return Deadline: ${formatDisplayDate(deadline.toISOString().split('T')[0])}`, 14, yPos)
    yPos += 6
  }

  yPos += 8

  // Deposit Summary
  doc.setFont('helvetica', 'bold')
  doc.text('Security Deposit Summary:', 14, yPos)
  yPos += 8

  const depositAmount = tenant.securityDeposit || 0
  const deductions = tenant.depositDeductions || []
  const totalDeductions = deductions.reduce((sum, d) => sum + (d.amount || 0), 0)
  const refundAmount = depositAmount - totalDeductions

  // Summary table
  autoTable(doc, {
    startY: yPos,
    body: [
      ['Original Security Deposit Received', formatCurrency(depositAmount)]
    ],
    theme: 'plain',
    columnStyles: {
      0: { cellWidth: 130 },
      1: { cellWidth: 50, halign: 'right', fontStyle: 'bold' }
    },
    margin: { left: 14, right: 14 }
  })

  yPos = doc.lastAutoTable.finalY + 10

  // Deductions section
  doc.setFont('helvetica', 'bold')
  doc.text('Itemized Deductions:', 14, yPos)
  yPos += 6

  if (deductions.length > 0) {
    const getCategoryLabel = (cat) => {
      const labels = {
        'damage': 'Damage Repair',
        'cleaning': 'Cleaning',
        'unpaid-rent': 'Unpaid Rent',
        'utilities': 'Unpaid Utilities',
        'other': 'Other'
      }
      return labels[cat] || cat
    }

    const deductionRows = deductions.map(d => [
      getCategoryLabel(d.category),
      d.description,
      formatCurrency(d.amount)
    ])

    // Add total row
    deductionRows.push([
      { content: 'Total Deductions:', colSpan: 2, styles: { fontStyle: 'bold' } },
      { content: formatCurrency(totalDeductions), styles: { fontStyle: 'bold' } }
    ])

    autoTable(doc, {
      startY: yPos,
      head: [['Category', 'Description', 'Amount']],
      body: deductionRows,
      theme: 'grid',
      headStyles: { fillColor: [100, 100, 100] },
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 100 },
        2: { cellWidth: 40, halign: 'right' }
      },
      margin: { left: 14, right: 14 }
    })
  } else {
    doc.setFont('helvetica', 'italic')
    doc.text('No deductions. Full deposit to be returned.', 14, yPos)
    yPos += 6
  }

  yPos = doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : yPos + 10

  // Refund amount (prominent)
  autoTable(doc, {
    startY: yPos,
    body: [
      [
        { content: 'AMOUNT TO BE RETURNED TO TENANT:', styles: { fontStyle: 'bold', fontSize: 11 } },
        { content: formatCurrency(refundAmount), styles: { fontStyle: 'bold', fontSize: 11 } }
      ]
    ],
    theme: 'plain',
    tableLineWidth: 1,
    tableLineColor: [0, 0, 0],
    columnStyles: {
      0: { cellWidth: 130, fillColor: [240, 240, 240] },
      1: { cellWidth: 50, halign: 'right', fillColor: [240, 240, 240] }
    },
    margin: { left: 14, right: 14 }
  })

  yPos = doc.lastAutoTable.finalY + 15

  // Maine Law Notice
  doc.setFillColor(249, 250, 251)
  doc.rect(14, yPos, 182, 35, 'F')
  doc.setDrawColor(200, 200, 200)
  doc.rect(14, yPos, 182, 35, 'S')

  yPos += 6
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.text('Maine Law Requirements (14 M.R.S. § 6033):', 18, yPos)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  yPos += 5
  doc.text('• Security deposit must be returned within 30 days after termination of tenancy', 18, yPos)
  yPos += 4
  doc.text('• This itemized statement must accompany any deductions from the deposit', 18, yPos)
  yPos += 4
  doc.text('• Deductions limited to: unpaid rent, damage beyond normal wear and tear, other amounts owed under lease', 18, yPos)
  yPos += 4
  doc.text('• Landlord forfeits right to withhold any portion if statement not provided within 30 days', 18, yPos)

  yPos += 20

  // Landlord signature section
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('Landlord/Agent:', 14, yPos)
  doc.setFont('helvetica', 'normal')
  yPos += 6
  doc.text(landlordName || '________________________________', 14, yPos)
  yPos += 6
  doc.text(landlordAddress || '________________________________', 14, yPos)

  yPos += 15
  doc.line(14, yPos, 100, yPos)
  yPos += 4
  doc.setFontSize(8)
  doc.text('Signature', 14, yPos)

  yPos += 10
  doc.line(14, yPos, 100, yPos)
  yPos += 4
  doc.text('Date', 14, yPos)

  // Save PDF
  const filename = `deposit-statement-${tenant.name.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.pdf`
  doc.save(filename)
}
