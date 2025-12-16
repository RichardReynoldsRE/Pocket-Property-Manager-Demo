/**
 * Financial calculations utility
 * Formulas for real estate investment analysis
 */

/**
 * Get the effective rent for a unit/tenant
 * RENT HIERARCHY:
 * 1. If tenant exists and has monthlyRent set -> use tenant.monthlyRent (actual negotiated rent)
 * 2. Otherwise -> use unit.rent (base/market rent)
 *
 * This allows tenants to have different rent than the unit's base rent
 * (e.g., discounts, rent control, special agreements)
 *
 * @param {object} unit - Unit object with base rent
 * @param {object} tenant - Optional tenant object with actual rent
 * @returns {number} - The effective rent amount to use for calculations
 */
export const getEffectiveRent = (unit, tenant = null) => {
  if (!unit) return 0;

  let rent = 0;

  // If tenant exists and has a specific monthly rent, use it
  if (tenant && tenant.monthlyRent !== undefined && tenant.monthlyRent !== null) {
    rent = tenant.monthlyRent;
  } else {
    // Otherwise, use the unit's base rent
    rent = unit.rent || 0;
  }

  // Round to 2 decimal places to avoid floating point precision issues
  return Math.round(rent * 100) / 100;
};

/**
 * Calculate monthly rent for a property
 * @param {object} property - Property object with units
 * @returns {number} - Total monthly rent
 */
export const calculateMonthlyRent = (property) => {
  if (!property || !property.units) return 0;
  const total = property.units.reduce((sum, unit) => {
    const rent = parseFloat(unit.rent) || 0;
    return sum + rent;
  }, 0);
  // Round to nearest cent to avoid floating point precision issues
  return Math.round(total * 100) / 100;
};

/**
 * Calculate total annual rent for a property
 * @param {object} property - Property object with units
 * @returns {number} - Total annual rent
 */
export const calculateAnnualRent = (property) => {
  return calculateMonthlyRent(property) * 12;
};

/**
 * Calculate total monthly expenses
 * @param {object} expenses - Expenses object
 * @returns {number} - Total monthly expenses
 */
export const calculateMonthlyExpenses = (expenses) => {
  if (!expenses) return 0;

  return (
    (expenses.taxes || 0) +
    (expenses.insurance || 0) +
    (expenses.water || 0) +
    (expenses.sewer || 0) +
    (expenses.gas || 0) +
    (expenses.electric || 0) +
    (expenses.trash || 0) +
    (expenses.maintenance || 0) +
    (expenses.management || 0) +
    (expenses.vacancy || 0) +
    (expenses.other || 0)
  );
};

/**
 * Calculate Net Operating Income (NOI)
 * @param {number} annualRent - Annual rental income
 * @param {number} annualExpenses - Annual operating expenses
 * @returns {number} - NOI
 */
export const calculateNOI = (annualRent, annualExpenses) => {
  return annualRent - annualExpenses;
};

/**
 * Calculate Cap Rate (Capitalization Rate)
 * @param {number} noi - Net Operating Income
 * @param {number} purchasePrice - Property purchase price
 * @returns {number} - Cap Rate as percentage (e.g., 8.5 for 8.5%)
 */
export const calculateCapRate = (noi, purchasePrice) => {
  if (!purchasePrice || purchasePrice === 0) return 0;
  return (noi / purchasePrice) * 100;
};

/**
 * Calculate Cash on Cash Return
 * @param {number} annualCashFlow - Annual cash flow after debt service
 * @param {number} cashInvested - Total cash invested (down payment + closing costs)
 * @returns {number} - Cash on Cash return as percentage
 */
export const calculateCashOnCash = (annualCashFlow, cashInvested) => {
  if (!cashInvested || cashInvested === 0) return 0;
  return (annualCashFlow / cashInvested) * 100;
};

/**
 * Calculate Debt Service Coverage Ratio (DSCR)
 * @param {number} noi - Net Operating Income
 * @param {number} annualDebtService - Annual debt payments
 * @returns {number} - DSCR (e.g., 1.25)
 */
export const calculateDSCR = (noi, annualDebtService) => {
  if (!annualDebtService || annualDebtService === 0) return 0;
  return noi / annualDebtService;
};

/**
 * Calculate monthly cash flow
 * @param {number} monthlyRent - Monthly rental income
 * @param {number} monthlyExpenses - Monthly operating expenses
 * @param {number} monthlyLoanPayment - Monthly loan payment
 * @returns {number} - Monthly cash flow
 */
export const calculateMonthlyCashFlow = (monthlyRent, monthlyExpenses, monthlyLoanPayment) => {
  return monthlyRent - monthlyExpenses - (monthlyLoanPayment || 0);
};

/**
 * Calculate annual cash flow
 * @param {number} monthlyCashFlow - Monthly cash flow
 * @returns {number} - Annual cash flow
 */
export const calculateAnnualCashFlow = (monthlyCashFlow) => {
  return monthlyCashFlow * 12;
};

/**
 * Calculate property proforma (complete financial analysis)
 * @param {object} property - Property object
 * @returns {object} - Complete proforma analysis
 */
export const calculateProforma = (property) => {
  const monthlyRent = calculateMonthlyRent(property);
  const annualRent = calculateAnnualRent(property);
  const monthlyExpenses = calculateMonthlyExpenses(property.expenses);
  const annualExpenses = monthlyExpenses * 12;

  const noi = calculateNOI(annualRent, annualExpenses);

  const monthlyLoanPayment = property.loan?.payment || 0;
  const annualDebtService = monthlyLoanPayment * 12;

  const monthlyCashFlow = calculateMonthlyCashFlow(monthlyRent, monthlyExpenses, monthlyLoanPayment);
  const annualCashFlow = calculateAnnualCashFlow(monthlyCashFlow);

  const capRate = calculateCapRate(noi, property.purchasePrice);

  // Calculate total cash invested (for Cash on Cash)
  // Typically 20% down + 3% closing costs, but this could be customized
  const downPaymentPercent = 0.20;
  const closingCostPercent = 0.03;
  const cashInvested = property.purchasePrice * (downPaymentPercent + closingCostPercent);

  const cashOnCash = calculateCashOnCash(annualCashFlow, cashInvested);
  const dscr = calculateDSCR(noi, annualDebtService);

  return {
    monthlyRent,
    annualRent,
    monthlyExpenses,
    annualExpenses,
    noi,
    monthlyLoanPayment,
    annualDebtService,
    monthlyCashFlow,
    annualCashFlow,
    capRate,
    cashInvested,
    cashOnCash,
    dscr
  };
};

/**
 * Calculate total payments for a month
 * @param {array} payments - Array of payment objects
 * @param {string} month - Month in YYYY-MM format
 * @returns {number} - Total payments for the month
 */
export const calculateMonthlyPaymentTotal = (payments, month) => {
  if (!payments || !month) return 0;

  return payments
    .filter(p => p.paymentMonth === month)
    .reduce((total, p) => total + (p.amount || 0), 0);
};

/**
 * Calculate expected rent for a month
 * @param {array} properties - Array of property objects
 * @param {string} _month - Month in YYYY-MM format (unused for now, but useful for future vacancy tracking)
 * @returns {number} - Expected total rent
 */
export const calculateExpectedMonthlyRent = (properties) => {
  if (!properties) return 0;

  return properties.reduce((total, property) => {
    return total + calculateMonthlyRent(property);
  }, 0);
};

/**
 * Calculate collection percentage for a month
 * @param {number} collected - Amount collected
 * @param {number} expected - Amount expected
 * @returns {number} - Collection percentage (0-100)
 */
export const calculateCollectionPercentage = (collected, expected) => {
  if (!expected || expected === 0) return 0;
  return Math.min((collected / expected) * 100, 100);
};

/**
 * Calculate days late for a payment
 * @param {string} dueDate - Due date (YYYY-MM-DD)
 * @param {string} paidDate - Paid date (YYYY-MM-DD)
 * @returns {number} - Days late (0 if on time)
 */
export const calculateDaysLate = (dueDate, paidDate) => {
  if (!dueDate || !paidDate) return 0;

  const due = new Date(dueDate);
  const paid = new Date(paidDate);

  const diffTime = paid - due;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return Math.max(diffDays, 0);
};

/**
 * Calculate late fee based on policy
 * @param {number} rent - Rent amount
 * @param {number} daysLate - Days late
 * @param {object} policy - Late fee policy
 * @returns {number} - Late fee amount
 */
export const calculateLateFee = (rent, daysLate, policy) => {
  if (!policy || !policy.enabled || daysLate <= policy.gracePeriodDays) {
    return 0;
  }

  let fee = 0;

  if (policy.flatFee) {
    fee = policy.flatFee;
  } else if (policy.percentageFee) {
    fee = rent * (policy.percentageFee / 100);
  } else if (policy.dailyFee) {
    const chargeableDays = daysLate - policy.gracePeriodDays;
    fee = policy.dailyFee * chargeableDays;
  }

  // Apply maximum cap
  if (policy.maxLateFee && fee > policy.maxLateFee) {
    fee = policy.maxLateFee;
  }

  return Math.round(fee * 100) / 100; // Round to 2 decimal places
};

/**
 * Format currency
 * @param {number} amount - Amount to format
 * @param {boolean} showCents - Whether to show cents
 * @returns {string} - Formatted currency string
 */
export const formatCurrency = (amount, showCents = true) => {
  if (amount === null || amount === undefined) return '$0';

  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: showCents ? 2 : 0,
    maximumFractionDigits: showCents ? 2 : 0
  }).format(amount);

  return formatted;
};

/**
 * Format percentage
 * @param {number} value - Percentage value
 * @param {number} decimals - Number of decimal places
 * @returns {string} - Formatted percentage string
 */
export const formatPercentage = (value, decimals = 1) => {
  if (value === null || value === undefined) return '0%';
  return `${value.toFixed(decimals)}%`;
};
