/**
 * Late Payment Calculation Utilities
 */

/**
 * Calculate if a payment is late and how many days overdue
 * @param {Object} tenant - Tenant object with rentDueDay, paymentFrequency, leaseStart
 * @param {string} paymentDate - Date string when payment was made (or today if null)
 * @param {string} paymentMonth - Month for which rent is being calculated (YYYY-MM format)
 * @returns {Object} { isLate: boolean, daysLate: number, dueDate: Date }
 */
export function calculateLateDays(tenant, paymentDate, paymentMonth) {
  if (!tenant) {
    return { isLate: false, daysLate: 0, dueDate: null }
  }

  // Check if tenant's lease had started by the selected month
  if (tenant.leaseStart) {
    const leaseStartDate = new Date(tenant.leaseStart)
    const [pmYear, pmMonth] = paymentMonth.split('-').map(Number)
    const paymentMonthStart = new Date(pmYear, pmMonth - 1, 1)

    // If lease starts after this month, tenant doesn't owe rent for this month
    if (leaseStartDate > paymentMonthStart) {
      // Check if lease starts within this month
      const paymentMonthEnd = new Date(pmYear, pmMonth, 0) // Last day of month
      if (leaseStartDate > paymentMonthEnd) {
        // Lease hasn't started yet for this month
        return { isLate: false, daysLate: 0, dueDate: null, notYetLeased: true }
      }
    }
  }

  const frequency = tenant.paymentFrequency || 'monthly'
  let dueDate

  // Use payment date or today
  const checkDate = paymentDate ? new Date(paymentDate) : new Date()

  if (frequency === 'monthly') {
    // Monthly payment: use rentDueDay
    if (!tenant.rentDueDay) {
      return { isLate: false, daysLate: 0, dueDate: null }
    }

    // Parse the payment month (e.g., "2025-01")
    const [year, month] = paymentMonth.split('-').map(Number)

    // Create due date (e.g., rent due on the 1st of the month)
    dueDate = new Date(year, month - 1, tenant.rentDueDay)
  } else if (frequency === 'weekly' || frequency === 'biweekly') {
    // Weekly/Biweekly: calculate based on lease start date
    if (!tenant.leaseStart) {
      return { isLate: false, daysLate: 0, dueDate: null }
    }

    const leaseStartDate = new Date(tenant.leaseStart)
    const daysBetweenPayments = frequency === 'weekly' ? 7 : 14

    // Parse the payment month to get the target month
    const [year, month] = paymentMonth.split('-').map(Number)
    const monthStart = new Date(year, month - 1, 1)
    const monthEnd = new Date(year, month, 0)

    // Find the first due date on or after the month start
    let currentDueDate = new Date(leaseStartDate)

    // Move forward to the target month
    while (currentDueDate < monthStart) {
      currentDueDate = new Date(currentDueDate.getTime() + daysBetweenPayments * 24 * 60 * 60 * 1000)
    }

    // Use the first due date in this month
    if (currentDueDate <= monthEnd) {
      dueDate = currentDueDate
    } else {
      // No payment due this month
      return { isLate: false, daysLate: 0, dueDate: null }
    }
  } else {
    return { isLate: false, daysLate: 0, dueDate: null }
  }

  // Calculate days difference
  const diffTime = checkDate - dueDate
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  return {
    isLate: diffDays > 0,
    daysLate: Math.max(0, diffDays),
    dueDate
  }
}

/**
 * Calculate late fee based on policy and days late
 * @param {Object} lateFeePolicy - Late fee policy from preferences
 * @param {number} daysLate - Number of days payment is late
 * @param {number} rentAmount - Monthly rent amount
 * @param {Object} tenant - Tenant object (to check for waivers)
 * @param {string} month - Month being calculated (YYYY-MM format)
 * @returns {Object} { lateFeeAmount: number, shouldApplyFee: boolean, reason: string, isWaived: boolean }
 */
export function calculateLateFee(lateFeePolicy, daysLate, rentAmount, tenant = null, month = null) {
  if (!lateFeePolicy || !lateFeePolicy.enabled) {
    return { lateFeeAmount: 0, shouldApplyFee: false, reason: 'Late fees not enabled', isWaived: false }
  }

  // Check if late fee is waived for this tenant/month
  if (tenant && tenant.lateFeeWaivers && month) {
    const waiver = tenant.lateFeeWaivers.find(w => w.month === month)
    if (waiver) {
      return {
        lateFeeAmount: 0,
        shouldApplyFee: false,
        reason: `Waived: ${waiver.reason}`,
        isWaived: true,
        waiverInfo: waiver
      }
    }
  }

  // Check grace period
  if (daysLate <= (lateFeePolicy.gracePeriodDays || 0)) {
    return {
      lateFeeAmount: 0,
      shouldApplyFee: false,
      reason: `Within grace period (${lateFeePolicy.gracePeriodDays} days)`,
      isWaived: false
    }
  }

  let lateFeeAmount = 0

  // Calculate based on fee type
  if (lateFeePolicy.flatFee && lateFeePolicy.flatFee > 0) {
    // Flat fee (e.g., $50 flat)
    lateFeeAmount = lateFeePolicy.flatFee
  } else if (lateFeePolicy.percentageFee && lateFeePolicy.percentageFee > 0) {
    // Percentage of rent (e.g., 5% of monthly rent)
    lateFeeAmount = (rentAmount * lateFeePolicy.percentageFee) / 100
  } else if (lateFeePolicy.dailyFee && lateFeePolicy.dailyFee > 0) {
    // Daily fee (e.g., $10 per day after grace period)
    const daysAfterGrace = daysLate - (lateFeePolicy.gracePeriodDays || 0)
    lateFeeAmount = daysAfterGrace * lateFeePolicy.dailyFee
  }

  // Apply maximum late fee cap if configured
  if (lateFeePolicy.maxLateFee && lateFeeAmount > lateFeePolicy.maxLateFee) {
    lateFeeAmount = lateFeePolicy.maxLateFee
  }

  return {
    lateFeeAmount: Math.round(lateFeeAmount * 100) / 100, // Round to 2 decimal places
    shouldApplyFee: lateFeeAmount > 0,
    reason: `${daysLate} days late (${daysLate - (lateFeePolicy.gracePeriodDays || 0)} days after grace period)`,
    isWaived: false
  }
}

/**
 * Add a late fee waiver for a specific month
 * @param {Object} tenant - Tenant object
 * @param {string} month - Month to waive (YYYY-MM format)
 * @param {string} reason - Reason for waiver
 * @returns {Object} Updated tenant object with waiver added
 */
export function addLateFeeWaiver(tenant, month, reason) {
  const waivers = tenant.lateFeeWaivers || []

  // Check if waiver already exists for this month
  if (waivers.some(w => w.month === month)) {
    return tenant // Already waived
  }

  const newWaiver = {
    month,
    reason,
    waivedAt: new Date().toISOString(),
    waivedBy: 'Manager' // Could be customized later
  }

  return {
    ...tenant,
    lateFeeWaivers: [...waivers, newWaiver]
  }
}

/**
 * Remove a late fee waiver for a specific month
 * @param {Object} tenant - Tenant object
 * @param {string} month - Month to remove waiver from (YYYY-MM format)
 * @returns {Object} Updated tenant object with waiver removed
 */
export function removeLateFeeWaiver(tenant, month) {
  if (!tenant.lateFeeWaivers) {
    return tenant
  }

  return {
    ...tenant,
    lateFeeWaivers: tenant.lateFeeWaivers.filter(w => w.month !== month)
  }
}

/**
 * Check if a payment for a specific month exists
 * @param {Array} payments - Array of all payments
 * @param {string} unitId - Unit ID
 * @param {string} month - Month in YYYY-MM format
 * @returns {Object|null} Payment object if found, null otherwise
 */
export function findPaymentForMonth(payments, unitId, month) {
  return payments.find(p =>
    p.unitId === unitId &&
    p.date &&
    p.date.startsWith(month)
  ) || null
}

/**
 * Get all overdue payments (rent not received for current/past months)
 * @param {Object} tenants - Tenants object { unitId: tenantData }
 * @param {Array} payments - Array of all payments
 * @param {Object} lateFeePolicy - Late fee policy from preferences
 * @returns {Array} Array of overdue payment objects
 */
export function getOverduePayments(tenants, payments, lateFeePolicy) {
  const today = new Date()
  const currentYear = today.getFullYear()
  const currentMonth = today.getMonth() + 1 // 1-12

  const overduePayments = []

  Object.entries(tenants).forEach(([unitId, tenant]) => {
    if (!tenant.hasLease || !tenant.monthlyRent) return

    // Check if rent for current month is overdue
    const currentMonthStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}`
    const paymentForMonth = findPaymentForMonth(payments, unitId, currentMonthStr)

    if (!paymentForMonth) {
      // No payment found for this month
      const lateInfo = calculateLateDays(tenant, null, currentMonthStr)

      if (lateInfo.isLate) {
        const feeInfo = calculateLateFee(lateFeePolicy, lateInfo.daysLate, tenant.monthlyRent)

        overduePayments.push({
          unitId,
          tenant,
          month: currentMonthStr,
          dueDate: lateInfo.dueDate,
          daysLate: lateInfo.daysLate,
          rentAmount: tenant.monthlyRent,
          lateFeeAmount: feeInfo.lateFeeAmount,
          totalOwed: tenant.monthlyRent + feeInfo.lateFeeAmount,
          reason: feeInfo.reason
        })
      }
    }
  })

  return overduePayments
}

/**
 * Format a date as a readable string
 * @param {Date} date - Date object
 * @returns {string} Formatted date string
 */
export function formatDueDate(date) {
  if (!date) return ''
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}
