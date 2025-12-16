import { useState } from 'react'
import {
  Calculator, FileText, Download, DollarSign, Percent,
  Home, TrendingUp, ClipboardList, FileCheck, AlertTriangle,
  ArrowLeft, Briefcase, PiggyBank, Building, Scale, BookOpen
} from 'lucide-react'
import ProformaCalculator from '../Reports/ProformaCalculator'
import LeaseGlossary from './LeaseGlossary'
import RentersRights from './RentersRights'
import TaxDeductions from './TaxDeductions'
import MortgageCalculator from './MortgageCalculator'
import RentIncreaseCalculator from './RentIncreaseCalculator'
import Exchange1031Calculator from './Exchange1031Calculator'
import RehabROICalculator from './RehabROICalculator'
import SevenDayNotice from './SevenDayNotice'
import LateRentNotice from './LateRentNotice'
import NonRenewalNotice from './NonRenewalNotice'
import RentIncreaseNotice from './RentIncreaseNotice'
import SecurityDepositItemization from './SecurityDepositItemization'
import MoveInOutChecklist from './MoveInOutChecklist'
import PropertyUnitInspection from './PropertyUnitInspection'

export default function ToolsHub() {
  const [activeTool, setActiveTool] = useState(null)

  // Tool categories and items
  const toolCategories = [
    {
      id: 'calculators',
      name: 'Calculators',
      description: 'Financial analysis and investment tools',
      icon: Calculator,
      color: 'violet',
      tools: [
        {
          id: 'proforma',
          name: 'Investment Proforma',
          description: 'Full investment analysis with NOI, cap rate, cash flow, DSCR, and sale price analysis',
          icon: TrendingUp,
          available: true
        },
        {
          id: 'mortgage',
          name: 'Mortgage Calculator',
          description: 'Calculate monthly payments, amortization, and total interest',
          icon: Home,
          available: true
        },
        {
          id: 'rent-increase',
          name: 'Rent Increase Calculator',
          description: 'Calculate percentage increases and compare to market rates',
          icon: Percent,
          available: true
        },
        {
          id: 'rehab-roi',
          name: 'Rehab ROI Calculator',
          description: 'Analyze if renovations are worth the investment',
          icon: PiggyBank,
          available: true
        },
        {
          id: '1031-exchange',
          name: '1031 Exchange Estimator',
          description: 'Calculate tax deferral benefits of a like-kind exchange',
          icon: Scale,
          available: true
        }
      ]
    },
    {
      id: 'templates',
      name: 'Document Templates',
      description: 'Downloadable forms and notices',
      icon: FileText,
      color: 'blue',
      tools: [
        {
          id: 'rent-increase-letter',
          name: 'Rent Increase Notice',
          description: 'Professional letter template for notifying tenants of rent changes (Maine)',
          icon: DollarSign,
          available: true
        },
        {
          id: 'move-checklist',
          name: 'Move-In/Move-Out Checklist',
          description: 'Document property condition at move-in and move-out',
          icon: ClipboardList,
          available: true
        },
        {
          id: 'late-notice',
          name: 'Late Rent Notice',
          description: 'Formal notice for overdue rent payments (Maine)',
          icon: AlertTriangle,
          available: true
        },
        {
          id: 'deposit-itemization',
          name: 'Security Deposit Itemization',
          description: 'Itemized list of deductions from security deposit (Maine)',
          icon: FileCheck,
          available: true
        },
        {
          id: 'inspection-checklist',
          name: 'Property & Unit Inspections',
          description: 'Seasonal property inspections and annual unit maintenance checks',
          icon: Building,
          available: true
        },
        {
          id: '7-day-notice',
          name: '7-Day Notice to Quit',
          description: 'Notice for nonpayment of rent (Maine)',
          icon: AlertTriangle,
          available: true
        },
        {
          id: 'non-renewal',
          name: 'Notice of Non-Renewal',
          description: 'Notice that lease will not be renewed (Maine)',
          icon: FileText,
          available: true
        }
      ]
    },
    {
      id: 'references',
      name: 'Quick References',
      description: 'Guides and reference materials',
      icon: FileText,
      color: 'green',
      tools: [
        {
          id: 'renters-rights',
          name: 'Renters Rights (Maine)',
          description: 'Maine landlord-tenant laws and tenant protections',
          icon: Scale,
          available: true
        },
        {
          id: 'tax-deductions',
          name: 'Landlord Tax Deductions',
          description: 'Common tax deductions for rental property owners',
          icon: DollarSign,
          available: true
        },
        {
          id: 'lease-glossary',
          name: 'Lease Terms Glossary',
          description: 'Definitions of common lease and rental terms',
          icon: BookOpen,
          available: true
        }
      ]
    }
  ]

  const handleToolClick = (tool) => {
    if (tool.available) {
      setActiveTool(tool.id)
    }
  }

  const colorClasses = {
    violet: {
      bg: 'bg-violet-50',
      border: 'border-violet-200',
      text: 'text-violet-700',
      icon: 'text-violet-600',
      hover: 'hover:border-violet-400'
    },
    blue: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-700',
      icon: 'text-blue-600',
      hover: 'hover:border-blue-400'
    },
    green: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-700',
      icon: 'text-green-600',
      hover: 'hover:border-green-400'
    }
  }

  // If a tool is active, show that tool
  if (activeTool === 'proforma') {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setActiveTool(null)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tools</span>
        </button>
        <ProformaCalculator />
      </div>
    )
  }

  if (activeTool === 'lease-glossary') {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setActiveTool(null)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tools</span>
        </button>
        <LeaseGlossary />
      </div>
    )
  }

  if (activeTool === 'renters-rights') {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setActiveTool(null)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tools</span>
        </button>
        <RentersRights />
      </div>
    )
  }

  if (activeTool === 'tax-deductions') {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setActiveTool(null)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tools</span>
        </button>
        <TaxDeductions />
      </div>
    )
  }

  if (activeTool === 'mortgage') {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setActiveTool(null)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tools</span>
        </button>
        <MortgageCalculator />
      </div>
    )
  }

  if (activeTool === 'rent-increase') {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setActiveTool(null)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tools</span>
        </button>
        <RentIncreaseCalculator />
      </div>
    )
  }

  if (activeTool === '1031-exchange') {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setActiveTool(null)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tools</span>
        </button>
        <Exchange1031Calculator />
      </div>
    )
  }

  if (activeTool === 'rehab-roi') {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setActiveTool(null)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tools</span>
        </button>
        <RehabROICalculator />
      </div>
    )
  }

  if (activeTool === '7-day-notice') {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setActiveTool(null)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tools</span>
        </button>
        <SevenDayNotice />
      </div>
    )
  }

  if (activeTool === 'late-notice') {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setActiveTool(null)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tools</span>
        </button>
        <LateRentNotice />
      </div>
    )
  }

  if (activeTool === 'non-renewal') {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setActiveTool(null)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tools</span>
        </button>
        <NonRenewalNotice />
      </div>
    )
  }

  if (activeTool === 'rent-increase-letter') {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setActiveTool(null)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tools</span>
        </button>
        <RentIncreaseNotice />
      </div>
    )
  }

  if (activeTool === 'deposit-itemization') {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setActiveTool(null)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tools</span>
        </button>
        <SecurityDepositItemization />
      </div>
    )
  }

  if (activeTool === 'move-checklist') {
    return <MoveInOutChecklist onBack={() => setActiveTool(null)} />
  }

  if (activeTool === 'inspection-checklist') {
    return <PropertyUnitInspection onBack={() => setActiveTool(null)} />
  }

  // Show the tools hub
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Briefcase className="w-8 h-8 text-violet-600" />
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Tools</h2>
            <p className="text-gray-600 mt-1">Calculators, templates, and resources for property management</p>
          </div>
        </div>
      </div>

      {/* Tool Categories */}
      {toolCategories.map(category => {
        const CategoryIcon = category.icon
        const colors = colorClasses[category.color]

        return (
          <div key={category.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            {/* Category Header */}
            <div className={`px-6 py-4 ${colors.bg} border-b ${colors.border}`}>
              <div className="flex items-center space-x-3">
                <CategoryIcon className={`w-5 h-5 ${colors.icon}`} />
                <div>
                  <h3 className={`font-semibold ${colors.text}`}>{category.name}</h3>
                  <p className="text-sm text-gray-600">{category.description}</p>
                </div>
              </div>
            </div>

            {/* Tools Grid */}
            <div className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {category.tools.map(tool => {
                  const ToolIcon = tool.icon
                  return (
                    <button
                      key={tool.id}
                      onClick={() => handleToolClick(tool)}
                      disabled={!tool.available}
                      className={`
                        text-left p-4 rounded-lg border-2 transition-all
                        ${tool.available
                          ? `border-gray-200 ${colors.hover} hover:shadow-md cursor-pointer`
                          : 'border-gray-100 bg-gray-50 cursor-not-allowed opacity-60'
                        }
                      `}
                    >
                      <div className="flex items-start space-x-3">
                        <div className={`p-2 rounded-lg ${tool.available ? colors.bg : 'bg-gray-100'}`}>
                          <ToolIcon className={`w-5 h-5 ${tool.available ? colors.icon : 'text-gray-400'}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <span className={`font-medium ${tool.available ? 'text-gray-900' : 'text-gray-500'}`}>
                              {tool.name}
                            </span>
                            {!tool.available && (
                              <span className="px-2 py-0.5 text-xs bg-gray-200 text-gray-600 rounded-full">
                                Coming Soon
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                            {tool.description}
                          </p>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )
      })}

      {/* Quick Stats / Info */}
      <div className="bg-gradient-to-r from-violet-50 to-blue-50 rounded-lg border-2 border-violet-200 p-6">
        <div className="flex items-start space-x-4">
          <div className="p-3 bg-white rounded-lg shadow-sm">
            <Calculator className="w-6 h-6 text-violet-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">More Tools Coming Soon</h3>
            <p className="text-sm text-gray-600 mt-1">
              We're actively building more calculators, templates, and resources to help you manage your properties more effectively.
              Check back regularly for updates!
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-white rounded-full text-xs font-medium text-violet-700 border border-violet-200">
                Mortgage Calculator
              </span>
              <span className="px-3 py-1 bg-white rounded-full text-xs font-medium text-blue-700 border border-blue-200">
                Rent Increase Letter
              </span>
              <span className="px-3 py-1 bg-white rounded-full text-xs font-medium text-green-700 border border-green-200">
                Tax Deductions Guide
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
