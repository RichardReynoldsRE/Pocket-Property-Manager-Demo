import { createContext, useContext, useState, useEffect } from 'react';
import { loadFromStorage, saveToStorage } from '../utils/storage';

const AppContext = createContext(null);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  // Core data state
  const [properties, setProperties] = useState([]);
  const [tenants, setTenants] = useState({});
  const [tenantHistory, setTenantHistory] = useState([]); // Historical tenant records
  const [payments, setPayments] = useState([]);
  const [repairs, setRepairs] = useState([]);
  const [soldProperties, setSoldProperties] = useState([]);

  // UI state
  const [currentView, setCurrentView] = useState('dashboard');
  const [theme, setTheme] = useState('light');
  const [preferences, setPreferences] = useState({
    userName: '',
    wizardCompleted: false,
    wizardCompletedAt: null,
    isUsingDemoData: false,
    defaultPaymentMethod: 'Check',
    defaultLeaseType: 'month-to-month',
    lastBackup: null,
    lateFeePolicy: {
      enabled: false,
      gracePeriodDays: 5,
      flatFee: 50,
      percentageFee: null,
      dailyFee: null,
      maxLateFee: 100,
      autoApply: false
    }
  });

  // Onboarding state
  const [isFirstLaunch, setIsFirstLaunch] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Track if initial data has been loaded
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Load data from localStorage on mount
  useEffect(() => {
    const loadedProperties = loadFromStorage('properties', []);
    const loadedTenants = loadFromStorage('tenants', {});
    const loadedTenantHistory = loadFromStorage('tenantHistory', []);
    const loadedPayments = loadFromStorage('payments', []);
    const loadedRepairs = loadFromStorage('repairs', []);
    const loadedSoldProperties = loadFromStorage('soldProperties', []);
    const loadedTheme = loadFromStorage('theme', 'light');
    const loadedPreferences = loadFromStorage('preferences', {
      userName: '',
      wizardCompleted: false,
      wizardCompletedAt: null,
      isUsingDemoData: false,
      defaultPaymentMethod: 'Check',
      defaultLeaseType: 'month-to-month',
      lastBackup: null,
      lateFeePolicy: {
        enabled: false,
        gracePeriodDays: 5,
        flatFee: 50,
        percentageFee: null,
        dailyFee: null,
        maxLateFee: 100,
        autoApply: false
      }
    });

    setProperties(loadedProperties);
    setTenants(loadedTenants);
    setTenantHistory(loadedTenantHistory);
    setPayments(loadedPayments);
    setRepairs(loadedRepairs);
    setSoldProperties(loadedSoldProperties);
    setTheme(loadedTheme);
    setPreferences(loadedPreferences);

    // Check if wizard should be shown (not completed AND no properties AND no userName)
    const shouldShowWizard =
      !loadedPreferences.wizardCompleted &&
      loadedProperties.length === 0 &&
      !loadedPreferences.userName;

    setIsFirstLaunch(shouldShowWizard);
    setShowOnboarding(shouldShowWizard);

    // Mark data as loaded
    setIsDataLoaded(true);
  }, []);

  // Auto-save properties (skip first save on mount)
  useEffect(() => {
    if (isDataLoaded) {
      saveToStorage('properties', properties);
    }
  }, [properties, isDataLoaded]);

  // Auto-save tenants (skip first save on mount)
  useEffect(() => {
    if (isDataLoaded) {
      saveToStorage('tenants', tenants);
    }
  }, [tenants, isDataLoaded]);

  // Auto-save tenant history (skip first save on mount)
  useEffect(() => {
    if (isDataLoaded) {
      saveToStorage('tenantHistory', tenantHistory);
    }
  }, [tenantHistory, isDataLoaded]);

  // Auto-save payments (skip first save on mount)
  useEffect(() => {
    if (isDataLoaded) {
      saveToStorage('payments', payments);
    }
  }, [payments, isDataLoaded]);

  // Auto-save repairs (skip first save on mount)
  useEffect(() => {
    if (isDataLoaded) {
      saveToStorage('repairs', repairs);
    }
  }, [repairs, isDataLoaded]);

  // Auto-save soldProperties (skip first save on mount)
  useEffect(() => {
    if (isDataLoaded) {
      saveToStorage('soldProperties', soldProperties);
    }
  }, [soldProperties, isDataLoaded]);

  // Auto-save theme (skip first save on mount)
  useEffect(() => {
    if (isDataLoaded) {
      saveToStorage('theme', theme);
    }
    // Apply theme to document (always do this)
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme, isDataLoaded]);

  // Auto-save preferences (skip first save on mount)
  useEffect(() => {
    if (isDataLoaded) {
      saveToStorage('preferences', preferences);
    }
  }, [preferences, isDataLoaded]);

  // Property operations
  const addProperty = (property) => {
    setProperties([...properties, property]);
  };

  const updateProperty = (propertyId, updates) => {
    setProperties(properties.map(p =>
      p.id === propertyId ? { ...p, ...updates } : p
    ));
  };

  // Update a specific unit within a property (for unit inspections, etc.)
  const updateUnit = (propertyId, unitId, updates) => {
    setProperties(properties.map(p => {
      if (p.id !== propertyId) return p;
      return {
        ...p,
        units: (p.units || []).map(u =>
          u.id === unitId ? { ...u, ...updates } : u
        )
      };
    }));
  };

  const deleteProperty = (propertyId) => {
    setProperties(properties.filter(p => p.id !== propertyId));
    // Also clean up related tenants
    const updatedTenants = { ...tenants };
    Object.keys(updatedTenants).forEach(unitId => {
      if (unitId.startsWith(propertyId)) {
        delete updatedTenants[unitId];
      }
    });
    setTenants(updatedTenants);
  };

  // Sell property - moves to sold section with sale details
  const sellProperty = (propertyId, saleDetails) => {
    const property = properties.find(p => p.id === propertyId);
    if (!property) return;

    // Get associated tenants for historical record
    const propertyTenants = {};
    property.units?.forEach(unit => {
      if (tenants[unit.id]) {
        propertyTenants[unit.id] = tenants[unit.id];
      }
    });

    // Get associated payments for historical record
    const propertyPayments = payments.filter(p => {
      const unitIds = property.units?.map(u => u.id) || [];
      return unitIds.includes(p.unitId);
    });

    // Get associated repairs for historical record
    const propertyRepairs = repairs.filter(r => {
      const unitIds = property.units?.map(u => u.id) || [];
      return unitIds.includes(r.unitId);
    });

    // Calculate financials
    const purchasePrice = property.purchasePrice || 0;
    const salePrice = saleDetails.salePrice || 0;
    const closingCosts = saleDetails.closingCosts || 0;
    const improvements = saleDetails.improvements || 0;
    const totalInvested = purchasePrice + improvements;
    const netProceeds = salePrice - closingCosts;
    const grossProfit = salePrice - purchasePrice;
    const netProfit = netProceeds - totalInvested;

    // Calculate holding period
    const purchaseDate = property.purchaseDate ? new Date(property.purchaseDate) : null;
    const saleDate = new Date(saleDetails.saleDate);
    const holdingPeriodDays = purchaseDate ? Math.floor((saleDate - purchaseDate) / (1000 * 60 * 60 * 24)) : null;
    const holdingPeriodYears = holdingPeriodDays ? (holdingPeriodDays / 365).toFixed(1) : null;

    // Calculate ROI
    const roi = totalInvested > 0 ? ((netProfit / totalInvested) * 100).toFixed(2) : 0;
    const annualizedRoi = holdingPeriodYears && holdingPeriodYears > 0
      ? (roi / holdingPeriodYears).toFixed(2)
      : roi;

    // Create sold property record
    const soldProperty = {
      id: `sold-${propertyId}-${Date.now()}`,
      originalPropertyId: propertyId,
      property: { ...property },
      tenants: propertyTenants,
      payments: propertyPayments,
      repairs: propertyRepairs,
      sale: {
        ...saleDetails,
        salePrice,
        closingCosts,
        improvements,
        netProceeds,
        grossProfit,
        netProfit,
        totalInvested,
        roi: parseFloat(roi),
        annualizedRoi: parseFloat(annualizedRoi),
        holdingPeriodDays,
        holdingPeriodYears: holdingPeriodYears ? parseFloat(holdingPeriodYears) : null
      },
      soldAt: new Date().toISOString()
    };

    // Add to sold properties
    setSoldProperties([...soldProperties, soldProperty]);

    // Remove from active properties
    setProperties(properties.filter(p => p.id !== propertyId));

    // Clean up tenants
    const updatedTenants = { ...tenants };
    property.units?.forEach(unit => {
      delete updatedTenants[unit.id];
    });
    setTenants(updatedTenants);

    return soldProperty;
  };

  // Restore sold property - moves back to active properties
  const restoreProperty = (soldPropertyId) => {
    const soldProperty = soldProperties.find(sp => sp.id === soldPropertyId);
    if (!soldProperty) return;

    // Restore the property (without the sale data)
    const restoredProperty = { ...soldProperty.property };
    setProperties([...properties, restoredProperty]);

    // Restore the tenants
    const restoredTenants = { ...tenants, ...soldProperty.tenants };
    setTenants(restoredTenants);

    // Note: We don't restore payments/repairs as they should still reference the unit IDs
    // which are still valid in the restored property

    // Remove from sold properties
    setSoldProperties(soldProperties.filter(sp => sp.id !== soldPropertyId));

    return restoredProperty;
  };

  // Tenant operations
  const addTenant = (unitId, tenant) => {
    setTenants({ ...tenants, [unitId]: tenant });
  };

  const updateTenant = (unitId, updates) => {
    setTenants({ ...tenants, [unitId]: { ...tenants[unitId], ...updates } });
  };

  const deleteTenant = (unitId, archiveToHistory = true, moveOutDate = null, moveOutDetails = null) => {
    const tenant = tenants[unitId];

    // Archive tenant to history before deleting
    if (tenant && archiveToHistory) {
      const historyRecord = {
        ...tenant,
        unitId,
        archivedAt: new Date().toISOString(),
        // Use provided move-out date, or lease end date, or today
        endDate: moveOutDate || tenant.leaseEnd || new Date().toISOString().split('T')[0],
        // Store move-out details if provided
        moveOut: moveOutDetails || null
      };
      setTenantHistory(prev => [...prev, historyRecord]);
    }

    const updatedTenants = { ...tenants };
    delete updatedTenants[unitId];
    setTenants(updatedTenants);
  };

  // Payment operations
  const addPayment = (payment) => {
    setPayments([...payments, payment]);
  };

  const updatePayment = (paymentId, updates) => {
    setPayments(payments.map(p =>
      p.id === paymentId ? { ...p, ...updates } : p
    ));
  };

  const deletePayment = (paymentId) => {
    setPayments(payments.filter(p => p.id !== paymentId));
  };

  // Repair operations
  const addRepair = (repair) => {
    setRepairs([...repairs, repair]);
  };

  const updateRepair = (repairId, updates) => {
    setRepairs(repairs.map(r =>
      r.id === repairId ? { ...r, ...updates } : r
    ));
  };

  const deleteRepair = (repairId) => {
    setRepairs(repairs.filter(r => r.id !== repairId));
  };

  // Preferences operations
  const updatePreferences = (updates) => {
    setPreferences({ ...preferences, ...updates });
  };

  // Helper function to get security deposits needing attention
  const getDepositAlerts = () => {
    const alerts = {
      approaching: [], // Within 7 days of deadline
      overdue: [],     // Past deadline
      pending: []      // Moved out but not yet returned
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Check tenant history for moved-out tenants with pending deposits
    tenantHistory.forEach(tenant => {
      if (!tenant.securityDeposit || tenant.securityDeposit <= 0) return

      // Skip if deposit already returned
      if (tenant.depositStatus?.status === 'returned') return

      // Calculate deadline (30 days from move-out)
      const moveOutDate = tenant.moveOut?.moveOutDate || tenant.endDate
      if (!moveOutDate) return

      const [year, month, day] = moveOutDate.split('-').map(Number)
      const deadline = new Date(year, month - 1, day)
      deadline.setDate(deadline.getDate() + 30)

      const daysUntilDeadline = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24))

      const alertData = {
        tenant,
        moveOutDate,
        deadline: deadline.toISOString().split('T')[0],
        daysUntilDeadline,
        depositAmount: tenant.securityDeposit,
        deductions: tenant.depositDeductions || [],
        totalDeductions: (tenant.depositDeductions || []).reduce((sum, d) => sum + (d.amount || 0), 0)
      }
      alertData.refundDue = alertData.depositAmount - alertData.totalDeductions

      if (daysUntilDeadline < 0) {
        alerts.overdue.push(alertData)
      } else if (daysUntilDeadline <= 7) {
        alerts.approaching.push(alertData)
      } else {
        alerts.pending.push(alertData)
      }
    })

    // Sort by urgency
    alerts.overdue.sort((a, b) => a.daysUntilDeadline - b.daysUntilDeadline)
    alerts.approaching.sort((a, b) => a.daysUntilDeadline - b.daysUntilDeadline)
    alerts.pending.sort((a, b) => a.daysUntilDeadline - b.daysUntilDeadline)

    return alerts
  }

  // Helper function to get tenant for a unit at a specific month
  // Returns current tenant if their lease covers the month, or historical tenant if one exists
  const getTenantForMonth = (unitId, month) => {
    const currentTenant = tenants[unitId];

    // Parse the month (YYYY-MM format)
    const [year, monthNum] = month.split('-').map(Number);
    const monthStart = new Date(year, monthNum - 1, 1);
    const monthEnd = new Date(year, monthNum, 0); // Last day of month

    // Check if current tenant's lease covers this month
    if (currentTenant) {
      const leaseStart = currentTenant.leaseStart ? new Date(currentTenant.leaseStart.split('T')[0].split('-').map(Number).reduce((acc, val, i) => {
        if (i === 0) return new Date(val, 0, 1);
        if (i === 1) { acc.setMonth(val - 1); return acc; }
        if (i === 2) { acc.setDate(val); return acc; }
        return acc;
      }, new Date())) : null;

      // Parse lease start properly to avoid timezone issues
      let leaseStartDate = null;
      if (currentTenant.leaseStart) {
        const [y, m, d] = currentTenant.leaseStart.split('-').map(Number);
        leaseStartDate = new Date(y, m - 1, d);
      }

      let leaseEndDate = null;
      if (currentTenant.leaseEnd) {
        const [y, m, d] = currentTenant.leaseEnd.split('-').map(Number);
        leaseEndDate = new Date(y, m - 1, d);
      }

      // Tenant is valid for this month if:
      // - Lease started before or during this month AND
      // - Lease hasn't ended before this month (or has no end date for month-to-month)
      const leaseStartedByMonth = !leaseStartDate || leaseStartDate <= monthEnd;
      const leaseNotEndedBeforeMonth = !leaseEndDate || leaseEndDate >= monthStart;

      if (leaseStartedByMonth && leaseNotEndedBeforeMonth) {
        return { tenant: currentTenant, isCurrent: true };
      }
    }

    // Look for historical tenant for this unit and month
    const historicalTenants = tenantHistory.filter(h => h.unitId === unitId);

    for (const histTenant of historicalTenants) {
      let histLeaseStart = null;
      if (histTenant.leaseStart) {
        const [y, m, d] = histTenant.leaseStart.split('-').map(Number);
        histLeaseStart = new Date(y, m - 1, d);
      }

      let histLeaseEnd = null;
      if (histTenant.endDate) {
        const [y, m, d] = histTenant.endDate.split('-').map(Number);
        histLeaseEnd = new Date(y, m - 1, d);
      }

      const startedByMonth = !histLeaseStart || histLeaseStart <= monthEnd;
      const notEndedBeforeMonth = !histLeaseEnd || histLeaseEnd >= monthStart;

      if (startedByMonth && notEndedBeforeMonth) {
        return { tenant: histTenant, isCurrent: false, isHistorical: true };
      }
    }

    // No tenant found for this month
    return { tenant: null, isCurrent: false };
  };

  // Data export/import
  const exportData = () => {
    const data = {
      version: '1.0.0',
      exportDate: new Date().toISOString(),
      properties,
      tenants,
      tenantHistory,
      payments,
      repairs,
      soldProperties,
      preferences
    };
    return JSON.stringify(data, null, 2);
  };

  const importData = (jsonString) => {
    try {
      const data = JSON.parse(jsonString);
      if (data.properties) setProperties(data.properties);
      if (data.tenants) setTenants(data.tenants);
      if (data.tenantHistory) setTenantHistory(data.tenantHistory);
      if (data.payments) setPayments(data.payments);
      if (data.repairs) setRepairs(data.repairs);
      if (data.soldProperties) setSoldProperties(data.soldProperties);
      if (data.preferences) setPreferences({ ...preferences, ...data.preferences });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const clearAllData = () => {
    setProperties([]);
    setTenants({});
    setTenantHistory([]);
    setPayments([]);
    setRepairs([]);
    setSoldProperties([]);
    setPreferences({
      userName: '',
      wizardCompleted: false,
      wizardCompletedAt: null,
      isUsingDemoData: false,
      defaultPaymentMethod: 'Check',
      defaultLeaseType: 'month-to-month',
      lastBackup: null,
      lateFeePolicy: {
        enabled: false,
        gracePeriodDays: 5,
        flatFee: 50,
        percentageFee: null,
        dailyFee: null,
        maxLateFee: 100,
        autoApply: false
      }
    });
  };

  const value = {
    // Data
    properties,
    tenants,
    tenantHistory,
    payments,
    repairs,
    soldProperties,
    preferences,
    theme,
    currentView,
    isFirstLaunch,
    showOnboarding,

    // State Setters (for bulk operations like import/demo data)
    setProperties,
    setTenants,
    setTenantHistory,
    setPayments,
    setRepairs,
    setSoldProperties,

    // UI Setters
    setCurrentView,
    setTheme,
    setShowOnboarding,

    // Property operations
    addProperty,
    updateProperty,
    updateUnit,
    deleteProperty,
    sellProperty,
    restoreProperty,

    // Tenant operations
    addTenant,
    updateTenant,
    deleteTenant,

    // Payment operations
    addPayment,
    updatePayment,
    deletePayment,

    // Repair operations
    addRepair,
    updateRepair,
    deleteRepair,

    // Preferences
    updatePreferences,

    // Helper functions
    getTenantForMonth,
    getDepositAlerts,

    // Data management
    exportData,
    importData,
    clearAllData
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
