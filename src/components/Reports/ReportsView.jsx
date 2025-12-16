import { useState } from 'react'
import { useApp } from '../../contexts/AppContext'
import {
  FileText, Download, Calendar, Building, DollarSign,
  TrendingUp, Receipt, Filter, FileSpreadsheet, Wallet, AlertTriangle, Calculator, Shield
} from 'lucide-react'
import {
  generateProformaPDF,
  generateIncomeStatementPDF,
  generateCashFlowPDF,
  generateRentRollPDF,
  generateDelinquencyPDF,
  generatePaymentHistoryPDF,
  generateExpenseSummaryPDF,
  generateDepositSummaryPDF
} from '../../utils/reportGenerators'
import {
  exportProformaCSV,
  exportIncomeStatementCSV,
  exportCashFlowCSV,
  exportRentRollCSV,
  exportDelinquencyCSV,
  exportPaymentHistoryCSV,
  exportExpenseSummaryCSV
} from '../../utils/csvExporters'
import { formatDisplayDate } from '../../utils/helpers'

export default function ReportsView() {
  const { properties, tenants, payments, repairs, preferences, archivedTenants } = useApp()
  const [selectedReport, setSelectedReport] = useState('income-statement')
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0], // Jan 1 this year
    endDate: new Date().toISOString().split('T')[0] // Today
  })
  const [selectedProperty, setSelectedProperty] = useState('all')
  const [isGenerating, setIsGenerating] = useState(false)

  const reports = [
    {
      id: 'proforma',
      name: 'Property Analysis (Proforma)',
      description: 'Investment metrics, NOI, Cap Rate, projections',
      icon: Calculator,
      color: 'indigo'
    },
    {
      id: 'income-statement',
      name: 'Income Statement',
      description: 'Profit & Loss summary with rent and expenses',
      icon: TrendingUp,
      color: 'green'
    },
    {
      id: 'cash-flow',
      name: 'Cash Flow Statement',
      description: 'Track money in and out of your properties',
      icon: Wallet,
      color: 'teal'
    },
    {
      id: 'rent-roll',
      name: 'Rent Roll',
      description: 'Current rent collection status by unit',
      icon: Building,
      color: 'blue'
    },
    {
      id: 'delinquency',
      name: 'Delinquency Report',
      description: 'Late payments and outstanding balances',
      icon: AlertTriangle,
      color: 'red'
    },
    {
      id: 'payment-history',
      name: 'Payment History',
      description: 'Detailed payment transactions',
      icon: Receipt,
      color: 'purple'
    },
    {
      id: 'expense-summary',
      name: 'Expense Summary',
      description: 'Operating expenses by category',
      icon: DollarSign,
      color: 'orange'
    },
    {
      id: 'deposit-summary',
      name: 'Security Deposit Summary',
      description: 'All deposits, deductions, and return deadlines',
      icon: Shield,
      color: 'cyan'
    }
  ]

  const handleGeneratePDF = async () => {
    setIsGenerating(true)
    try {
      const reportData = {
        properties,
        tenants,
        payments,
        repairs,
        dateRange,
        selectedProperty,
        preferences,
        archivedTenants
      }

      switch (selectedReport) {
        case 'proforma':
          await generateProformaPDF(reportData)
          break
        case 'income-statement':
          await generateIncomeStatementPDF(reportData)
          break
        case 'cash-flow':
          await generateCashFlowPDF(reportData)
          break
        case 'rent-roll':
          await generateRentRollPDF(reportData)
          break
        case 'delinquency':
          await generateDelinquencyPDF(reportData)
          break
        case 'payment-history':
          await generatePaymentHistoryPDF(reportData)
          break
        case 'expense-summary':
          await generateExpenseSummaryPDF(reportData)
          break
        case 'deposit-summary':
          await generateDepositSummaryPDF(reportData)
          break
        default:
          throw new Error('Unknown report type')
      }
    } catch (error) {
      console.error('Error generating PDF:', error)
      alert('Failed to generate PDF. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleExportCSV = () => {
    try {
      const reportData = {
        properties,
        tenants,
        payments,
        repairs,
        dateRange,
        selectedProperty,
        preferences,
        archivedTenants
      }

      switch (selectedReport) {
        case 'proforma':
          exportProformaCSV(reportData)
          break
        case 'income-statement':
          exportIncomeStatementCSV(reportData)
          break
        case 'cash-flow':
          exportCashFlowCSV(reportData)
          break
        case 'rent-roll':
          exportRentRollCSV(reportData)
          break
        case 'delinquency':
          exportDelinquencyCSV(reportData)
          break
        case 'payment-history':
          exportPaymentHistoryCSV(reportData)
          break
        case 'expense-summary':
          exportExpenseSummaryCSV(reportData)
          break
        case 'deposit-summary':
          alert('CSV export for Security Deposit Summary is not yet available. Please use PDF export.')
          break
        default:
          throw new Error('Unknown report type')
      }
    } catch (error) {
      console.error('Error exporting CSV:', error)
      alert('Failed to export CSV. Please try again.')
    }
  }

  const currentReport = reports.find(r => r.id === selectedReport)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Reports & Analytics</h2>
          <p className="text-gray-600 mt-1">Generate financial reports and export data</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Report Selection */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
                <FileText className="w-4 h-4 mr-2" />
                Select Report
              </h3>
              <div className="space-y-2">
                {reports.map(report => {
                  const Icon = report.icon
                  const isSelected = selectedReport === report.id
                  return (
                    <button
                      key={report.id}
                      onClick={() => setSelectedReport(report.id)}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        isSelected
                          ? 'bg-blue-50 border-2 border-blue-500'
                          : 'border-2 border-transparent hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <Icon className={`w-5 h-5 flex-shrink-0 ${
                          isSelected ? 'text-blue-600' : 'text-gray-400'
                        }`} />
                        <div className="flex-1 min-w-0">
                          <div className={`font-medium ${
                            isSelected ? 'text-blue-900' : 'text-gray-900'
                          }`}>
                            {report.name}
                          </div>
                          <div className="text-xs text-gray-600 mt-0.5">
                            {report.description}
                          </div>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Right: Filters & Preview */}
          <div className="lg:col-span-2 space-y-6">
          {/* Filters */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
              <Filter className="w-4 h-4 mr-2" />
              Report Filters
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Date Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="date"
                    value={dateRange.startDate}
                    onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="date"
                    value={dateRange.endDate}
                    onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Property Filter */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Property
                </label>
                <select
                  value={selectedProperty}
                  onChange={(e) => setSelectedProperty(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Properties</option>
                  {properties.map(property => (
                    <option key={property.id} value={property.id}>
                      {property.address}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quick Date Presets
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    const today = new Date()
                    setDateRange({
                      startDate: new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0],
                      endDate: today.toISOString().split('T')[0]
                    })
                  }}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  This Month
                </button>
                <button
                  onClick={() => {
                    const today = new Date()
                    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1)
                    setDateRange({
                      startDate: lastMonth.toISOString().split('T')[0],
                      endDate: new Date(today.getFullYear(), today.getMonth(), 0).toISOString().split('T')[0]
                    })
                  }}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Last Month
                </button>
                <button
                  onClick={() => {
                    const today = new Date()
                    setDateRange({
                      startDate: new Date(today.getFullYear(), 0, 1).toISOString().split('T')[0],
                      endDate: today.toISOString().split('T')[0]
                    })
                  }}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Year to Date
                </button>
                <button
                  onClick={() => {
                    const today = new Date()
                    setDateRange({
                      startDate: new Date(today.getFullYear() - 1, 0, 1).toISOString().split('T')[0],
                      endDate: new Date(today.getFullYear() - 1, 11, 31).toISOString().split('T')[0]
                    })
                  }}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Last Year
                </button>
                <button
                  onClick={() => {
                    const today = new Date()
                    setDateRange({
                      startDate: '2000-01-01',
                      endDate: today.toISOString().split('T')[0]
                    })
                  }}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  All Time
                </button>
              </div>
            </div>
          </div>

          {/* Report Preview/Info */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {currentReport?.name}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {currentReport?.description}
                </p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Report Details</h4>
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-600">Date Range:</dt>
                  <dd className="font-medium text-gray-900">
                    {formatDisplayDate(dateRange.startDate)} - {formatDisplayDate(dateRange.endDate)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Property:</dt>
                  <dd className="font-medium text-gray-900">
                    {selectedProperty === 'all'
                      ? 'All Properties'
                      : properties.find(p => p.id === selectedProperty)?.address}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Total Properties:</dt>
                  <dd className="font-medium text-gray-900">
                    {selectedProperty === 'all' ? properties.length : 1}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Export Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleGeneratePDF}
                disabled={isGenerating}
                className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Download PDF</span>
                  </>
                )}
              </button>

              <button
                onClick={handleExportCSV}
                className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
