/**
 * Centralized version configuration
 * Update this file when releasing a new version
 */

export const APP_VERSION = '1.1.19'
export const APP_VERSION_DISPLAY = `Demo v${APP_VERSION}`
export const APP_VERSION_DATE = 'December 2025'

/**
 * What's New highlights for dashboard display
 * Keep this concise - full changelog is in SettingsView
 */
export const WHATS_NEW = {
  title: `What's New in ${APP_VERSION_DISPLAY}`,
  sections: [
    {
      title: 'Move-In/Move-Out Checklist:',
      items: [
        'Step-by-step wizard for tenant transitions',
        'Photo documentation & digital signatures',
        'Side-by-side condition comparison',
        'Suggested deductions calculator'
      ]
    },
    {
      title: 'Property & Unit Inspections:',
      items: [
        'Seasonal property inspections (35 items)',
        'Annual unit inspections (26 items)',
        'Schedule tracking with overdue alerts',
        'Print-ready professional reports'
      ]
    },
    {
      title: 'New Tools:',
      items: [
        'Mortgage, Rent Increase, 1031 Exchange, Rehab ROI calculators',
        'Maine legal document templates (5 types)',
        'Quick reference guides for landlords'
      ]
    }
  ]
}
