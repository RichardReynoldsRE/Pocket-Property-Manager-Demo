/**
 * Validation utilities for form inputs and data
 */

/**
 * Validate email address
 * @param {string} email - Email to validate
 * @returns {boolean} - Whether email is valid
 */
export const isValidEmail = (email) => {
  if (!email) return false;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate phone number (US format)
 * Accepts: 123-456-7890, (123) 456-7890, 1234567890, 123.456.7890
 * @param {string} phone - Phone number to validate
 * @returns {boolean} - Whether phone is valid
 */
export const isValidPhone = (phone) => {
  if (!phone) return false;

  const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
  return phoneRegex.test(phone);
};

/**
 * Validate ZIP code (US format)
 * Accepts: 12345 or 12345-6789
 * @param {string} zip - ZIP code to validate
 * @returns {boolean} - Whether ZIP is valid
 */
export const isValidZip = (zip) => {
  if (!zip) return false;

  const zipRegex = /(^\d{5}$)|(^\d{5}-\d{4}$)/;
  return zipRegex.test(zip);
};

/**
 * Validate date string (YYYY-MM-DD)
 * @param {string} date - Date to validate
 * @returns {boolean} - Whether date is valid
 */
export const isValidDate = (date) => {
  if (!date) return false;

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(date)) return false;

  const dateObj = new Date(date);
  return dateObj instanceof Date && !isNaN(dateObj);
};

/**
 * Validate that date is not in the future
 * @param {string} date - Date to validate (YYYY-MM-DD)
 * @returns {boolean} - Whether date is today or in the past
 */
export const isNotFutureDate = (date) => {
  if (!isValidDate(date)) return false;

  const dateObj = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return dateObj <= today;
};

/**
 * Validate required field
 * @param {any} value - Value to validate
 * @returns {boolean} - Whether value is not empty
 */
export const isRequired = (value) => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (typeof value === 'number') return true;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'object') return Object.keys(value).length > 0;
  return !!value;
};

/**
 * Validate numeric value
 * @param {any} value - Value to validate
 * @returns {boolean} - Whether value is a valid number
 */
export const isNumeric = (value) => {
  if (value === null || value === undefined || value === '') return false;
  return !isNaN(parseFloat(value)) && isFinite(value);
};

/**
 * Validate positive number
 * @param {any} value - Value to validate
 * @returns {boolean} - Whether value is a positive number
 */
export const isPositiveNumber = (value) => {
  return isNumeric(value) && parseFloat(value) > 0;
};

/**
 * Validate non-negative number (0 or positive)
 * @param {any} value - Value to validate
 * @returns {boolean} - Whether value is 0 or positive
 */
export const isNonNegativeNumber = (value) => {
  return isNumeric(value) && parseFloat(value) >= 0;
};

/**
 * Validate percentage (0-100)
 * @param {any} value - Value to validate
 * @returns {boolean} - Whether value is between 0 and 100
 */
export const isValidPercentage = (value) => {
  return isNumeric(value) && parseFloat(value) >= 0 && parseFloat(value) <= 100;
};

/**
 * Validate property object
 * @param {object} property - Property object to validate
 * @returns {object} - { valid: boolean, errors: array }
 */
export const validateProperty = (property) => {
  const errors = [];

  if (!isRequired(property.address)) {
    errors.push('Address is required');
  }

  if (!isRequired(property.city)) {
    errors.push('City is required');
  }

  if (!isRequired(property.state)) {
    errors.push('State is required');
  }

  if (property.zip && !isValidZip(property.zip)) {
    errors.push('Invalid ZIP code');
  }

  if (property.purchasePrice && !isPositiveNumber(property.purchasePrice)) {
    errors.push('Purchase price must be a positive number');
  }

  if (property.purchaseDate && !isValidDate(property.purchaseDate)) {
    errors.push('Invalid purchase date');
  }

  if (!property.units || property.units.length === 0) {
    errors.push('Property must have at least one unit');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Validate tenant object
 * @param {object} tenant - Tenant object to validate
 * @returns {object} - { valid: boolean, errors: array }
 */
export const validateTenant = (tenant) => {
  const errors = [];

  if (!isRequired(tenant.name)) {
    errors.push('Tenant name is required');
  }

  if (tenant.email && !isValidEmail(tenant.email)) {
    errors.push('Invalid email address');
  }

  if (tenant.phone && !isValidPhone(tenant.phone)) {
    errors.push('Invalid phone number');
  }

  if (tenant.hasLease) {
    if (!tenant.leaseStart || !isValidDate(tenant.leaseStart)) {
      errors.push('Lease start date is required and must be valid');
    }

    if (tenant.leaseType === 'fixed') {
      if (!tenant.leaseEnd || !isValidDate(tenant.leaseEnd)) {
        errors.push('Lease end date is required for fixed-term leases');
      }

      if (tenant.leaseStart && tenant.leaseEnd) {
        const start = new Date(tenant.leaseStart);
        const end = new Date(tenant.leaseEnd);
        if (end <= start) {
          errors.push('Lease end date must be after start date');
        }
      }
    }
  }

  if (tenant.securityDeposit && !isNonNegativeNumber(tenant.securityDeposit)) {
    errors.push('Security deposit must be a non-negative number');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Validate payment object
 * @param {object} payment - Payment object to validate
 * @returns {object} - { valid: boolean, errors: array }
 */
export const validatePayment = (payment) => {
  const errors = [];

  if (!isRequired(payment.unitId)) {
    errors.push('Unit is required');
  }

  if (!isPositiveNumber(payment.amount)) {
    errors.push('Payment amount must be a positive number');
  }

  if (!payment.date || !isValidDate(payment.date)) {
    errors.push('Payment date is required and must be valid');
  }

  if (payment.date && !isNotFutureDate(payment.date)) {
    errors.push('Payment date cannot be in the future');
  }

  if (!isRequired(payment.method)) {
    errors.push('Payment method is required');
  }

  // Validate payment items if present
  if (payment.items && payment.items.length > 0) {
    const totalItems = payment.items.reduce((sum, item) => sum + (item.amount || 0), 0);
    if (Math.abs(totalItems - payment.amount) > 0.01) {
      errors.push('Payment items must sum to total amount');
    }

    payment.items.forEach((item, index) => {
      if (!isPositiveNumber(item.amount)) {
        errors.push(`Item ${index + 1}: Amount must be positive`);
      }
      if (!isRequired(item.method)) {
        errors.push(`Item ${index + 1}: Payment method is required`);
      }
    });
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Validate repair object
 * @param {object} repair - Repair object to validate
 * @returns {object} - { valid: boolean, errors: array }
 */
export const validateRepair = (repair) => {
  const errors = [];

  if (!isRequired(repair.unitId)) {
    errors.push('Unit is required');
  }

  if (!isRequired(repair.description)) {
    errors.push('Description is required');
  }

  if (!repair.date || !isValidDate(repair.date)) {
    errors.push('Repair date is required and must be valid');
  }

  if (!isRequired(repair.status)) {
    errors.push('Status is required');
  }

  if (repair.cost && !isNonNegativeNumber(repair.cost)) {
    errors.push('Cost must be a non-negative number');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Validate unit object
 * @param {object} unit - Unit object to validate
 * @returns {object} - { valid: boolean, errors: array }
 */
export const validateUnit = (unit) => {
  const errors = [];

  if (!isRequired(unit.unit)) {
    errors.push('Unit name/number is required');
  }

  if (!isPositiveNumber(unit.rent)) {
    errors.push('Rent must be a positive number');
  }

  if (unit.beds !== undefined && !isNonNegativeNumber(unit.beds)) {
    errors.push('Bedrooms must be a non-negative number');
  }

  if (unit.baths !== undefined && !isNonNegativeNumber(unit.baths)) {
    errors.push('Bathrooms must be a non-negative number');
  }

  if (unit.sqft !== undefined && !isPositiveNumber(unit.sqft)) {
    errors.push('Square footage must be a positive number');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Sanitize string input (remove potentially dangerous characters)
 * @param {string} str - String to sanitize
 * @returns {string} - Sanitized string
 */
export const sanitizeString = (str) => {
  if (!str) return '';
  return str.trim().replace(/[<>]/g, '');
};

/**
 * Format phone number to standard format
 * @param {string} phone - Phone number to format
 * @returns {string} - Formatted phone number (123-456-7890)
 */
export const formatPhoneNumber = (phone) => {
  if (!phone) return '';

  // Remove all non-numeric characters
  const cleaned = phone.replace(/\D/g, '');

  // Format as XXX-XXX-XXXX
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }

  return phone; // Return as-is if not 10 digits
};
