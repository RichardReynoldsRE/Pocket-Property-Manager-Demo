import { useState } from 'react'
import { Search, Receipt, ChevronDown, ChevronRight, ExternalLink, AlertCircle, Calculator } from 'lucide-react'

export default function TaxDeductions() {
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedSections, setExpandedSections] = useState(['operating-expenses'])

  // Landlord tax deduction categories
  const deductionsData = [
    {
      id: 'operating-expenses',
      name: 'Operating Expenses (Schedule E Lines 5-17)',
      description: 'Day-to-day costs of running your rental property',
      items: [
        {
          title: 'Advertising (Line 5)',
          content: 'Costs to advertise your rental property including Zillow, Apartments.com, Craigslist, newspaper listings, "For Rent" signs, photography, and virtual tour services.',
          example: 'Zillow listing fee: $30/week, professional photos: $150',
          important: false
        },
        {
          title: 'Auto and Travel (Line 6)',
          content: 'Mileage or actual expenses for trips related to your rental property. Includes driving to show the property, collect rent, make repairs, meet contractors, or purchase supplies. For 2025, the standard mileage rate is 70 cents per mile.',
          example: '500 miles @ $0.70 = $350 deduction',
          important: true
        },
        {
          title: 'Cleaning and Maintenance (Line 7)',
          content: 'Regular upkeep costs including janitorial services, landscaping, lawn care, snow removal, pest control, HVAC maintenance, gutter cleaning, and general cleaning between tenants.',
          example: 'Monthly lawn service: $150/month = $1,800/year',
          important: false
        },
        {
          title: 'Commissions (Line 8)',
          content: 'Fees paid to real estate agents or leasing agents for finding tenants. This includes tenant placement fees and lease renewal commissions.',
          example: 'Tenant placement fee: 1 month rent ($1,500)',
          important: false
        },
        {
          title: 'Insurance (Line 9)',
          content: 'Premiums for landlord liability insurance, property insurance, flood insurance, earthquake coverage, umbrella policies, and rent guarantee insurance.',
          example: 'Annual landlord policy: $1,200',
          important: false
        },
        {
          title: 'Legal and Professional Fees (Line 10)',
          content: 'Attorney fees for evictions, lease preparation, and legal advice. CPA/accountant fees for rental tax preparation. Fees for property management software and landlord associations.',
          example: 'Eviction attorney: $500, Tax prep allocation: $200',
          important: false
        },
        {
          title: 'Management Fees (Line 11)',
          content: 'Fees paid to property management companies, typically 8-12% of monthly rent collected. Includes leasing fees, maintenance coordination fees, and other management charges.',
          example: '10% of $18,000 annual rent = $1,800',
          important: false
        },
        {
          title: 'Mortgage Interest (Line 12)',
          content: 'Interest paid on loans used to acquire, improve, or maintain the rental property. Only the interest portion is deductible, NOT principal payments. Report the amount from Form 1098.',
          example: 'Annual mortgage interest: $8,500',
          important: true
        },
        {
          title: 'Other Interest (Line 13)',
          content: 'Interest on other loans used for rental property purposes, such as home equity loans used for improvements or credit cards used for repairs.',
          example: 'HELOC interest for new roof: $450',
          important: false
        },
        {
          title: 'Repairs (Line 14)',
          content: 'Costs to maintain the property in its current condition without adding value. Includes fixing leaks, repainting, replacing broken windows, repairing appliances, patching drywall, and unclogging drains.',
          example: 'Plumber for leak: $200, Repaint unit: $800',
          important: true
        },
        {
          title: 'Supplies (Line 15)',
          content: 'Materials and supplies used for the rental property including cleaning supplies, light bulbs, smoke detector batteries, locks and keys, and small tools.',
          example: 'Cleaning supplies: $150, Locks/keys: $75',
          important: false
        },
        {
          title: 'Property Taxes (Line 16)',
          content: 'Real estate taxes paid to state and local governments. Deduct only taxes related to the rental property, not your personal residence.',
          example: 'Annual property tax: $4,200',
          important: true
        },
        {
          title: 'Utilities (Line 17)',
          content: 'Utility costs you pay for the rental property including electricity, gas, water, sewer, trash removal, and internet/cable if provided to tenants.',
          example: 'Water/sewer: $1,200/year, Trash: $480/year',
          important: false
        }
      ]
    },
    {
      id: 'depreciation',
      name: 'Depreciation (Line 18)',
      description: 'Recovering the cost of your property over time',
      items: [
        {
          title: 'Building Depreciation',
          content: 'Residential rental property is depreciated over 27.5 years using the straight-line method. Only the building value is depreciated, NOT the land. You must separate land value from total purchase price.',
          example: '$200,000 building / 27.5 years = $7,273/year',
          important: true
        },
        {
          title: 'Cost Basis Calculation',
          content: 'Your depreciable basis includes: purchase price (minus land), closing costs (title insurance, legal fees, recording fees), and capital improvements. It does NOT include points paid on a mortgage.',
          example: 'Purchase: $250,000, Land: $50,000, Basis: $200,000',
          important: true
        },
        {
          title: 'Capital Improvements',
          content: 'Major improvements that add value or extend the property\'s life must be depreciated, not expensed. Includes new roof, HVAC system, additions, major renovations, and appliance upgrades.',
          example: 'New roof ($12,000) depreciated over 27.5 years = $436/year',
          important: true
        },
        {
          title: 'Section 179 Deduction',
          content: 'Allows immediate expensing of certain property improvements instead of depreciating over time. For 2024/2025, the maximum deduction is $1,220,000. Applies to HVAC, roofing, fire protection, and security systems.',
          example: 'New HVAC ($8,000) fully deducted in year 1',
          important: true
        },
        {
          title: 'Bonus Depreciation',
          content: 'Additional first-year depreciation for qualified property. For 2025, bonus depreciation is 40% (phasing down from 100% in 2022). Applies to property improvements with a recovery period of 20 years or less.',
          example: '40% bonus on $10,000 improvement = $4,000 extra deduction',
          important: true
        },
        {
          title: 'Cost Segregation',
          content: 'A strategy to accelerate depreciation by identifying property components that can be depreciated over 5, 7, or 15 years instead of 27.5 years. Typically requires a professional cost segregation study.',
          example: 'Carpeting (5-year), appliances (5-year), landscaping (15-year)',
          important: false
        }
      ]
    },
    {
      id: 'other-deductions',
      name: 'Other Deductions',
      description: 'Additional tax benefits for landlords',
      items: [
        {
          title: 'Home Office Deduction',
          content: 'If you use part of your home exclusively and regularly for rental property management, you may deduct a portion of home expenses. Use the simplified method ($5/sq ft, max 300 sq ft) or actual expense method.',
          example: '100 sq ft office x $5 = $500 deduction',
          important: false
        },
        {
          title: 'Startup Costs',
          content: 'Costs incurred before your rental activity begins, such as travel to find property, legal fees for purchase, and initial advertising. Up to $5,000 can be deducted in the first year; the rest is amortized over 15 years.',
          example: 'Pre-rental expenses: $3,000 (fully deductible year 1)',
          important: false
        },
        {
          title: 'Education and Training',
          content: 'Costs for maintaining or improving skills as a landlord, including landlord association memberships, real estate investing courses, books, and seminars. Must be related to your existing rental business.',
          example: 'Landlord association: $150, Course: $300',
          important: false
        },
        {
          title: 'Bank and Credit Card Fees',
          content: 'Fees related to your rental business including bank account fees, credit card processing fees for rent payments, wire transfer fees, and overdraft charges on business accounts.',
          example: 'Credit card processing: $30/month = $360/year',
          important: false
        },
        {
          title: 'Casualty and Theft Losses',
          content: 'Losses from sudden, unexpected events like fire, storm, flood, or theft that aren\'t covered by insurance. Must be reported in the year of the loss and reduced by any insurance reimbursement.',
          example: 'Unreimbursed flood damage: $5,000',
          important: false
        },
        {
          title: 'Bad Debt (Unpaid Rent)',
          content: 'Only deductible if you use the accrual method of accounting (most landlords use cash method). Cash-basis landlords cannot deduct unpaid rent because it was never included in income.',
          example: 'Note: Most landlords cannot deduct unpaid rent',
          important: true
        }
      ]
    },
    {
      id: 'qbi-deduction',
      name: 'Qualified Business Income (QBI) Deduction',
      description: 'The 20% pass-through deduction',
      items: [
        {
          title: 'QBI Deduction Overview',
          content: 'The Section 199A deduction allows eligible landlords to deduct up to 20% of qualified business income from rental activities. This can significantly reduce your tax liability on rental income.',
          example: '$10,000 net rental income x 20% = $2,000 deduction',
          important: true
        },
        {
          title: 'Safe Harbor Requirements',
          content: 'To qualify under the IRS safe harbor, you must: maintain separate books and records, perform 250+ hours of rental services per year, and keep contemporaneous records (logs, time sheets).',
          example: '250 hours = ~5 hours/week on rental activities',
          important: true
        },
        {
          title: 'Rental Services That Count',
          content: 'Qualifying activities include: advertising, tenant screening, negotiating leases, collecting rent, managing repairs, supervising contractors, property inspections, and handling tenant issues.',
          example: 'Keep a log: "3/15 - 2 hrs showing unit, tenant screening"',
          important: false
        },
        {
          title: 'Income Limitations',
          content: 'The full 20% deduction phases out for single filers above $191,950 and married filing jointly above $383,900 (2024 thresholds, adjusted annually for inflation).',
          example: 'Below threshold: full 20% QBI deduction',
          important: false
        }
      ]
    },
    {
      id: 'passive-activity',
      name: 'Passive Activity Rules',
      description: 'Understanding loss limitations',
      items: [
        {
          title: 'Passive Activity Classification',
          content: 'The IRS classifies most rental real estate as passive activity. This means rental losses can generally only offset other passive income, not wages or active business income.',
          example: '$10,000 rental loss cannot offset $100,000 salary',
          important: true
        },
        {
          title: '$25,000 Special Allowance',
          content: 'If you actively participate in rental activities, you may deduct up to $25,000 of rental losses against non-passive income. "Active participation" means making management decisions like approving tenants and repairs.',
          example: 'Active landlord with $15,000 loss can deduct against wages',
          important: true
        },
        {
          title: 'Income Phase-Out',
          content: 'The $25,000 allowance phases out when your modified adjusted gross income (MAGI) exceeds $100,000 and is completely eliminated at $150,000. The phase-out is $1 for every $2 over $100,000.',
          example: 'MAGI $125,000 = only $12,500 allowance ($25K - $12.5K phase-out)',
          important: true
        },
        {
          title: 'Suspended Losses',
          content: 'Rental losses that cannot be deducted in the current year are suspended and carried forward. They can be used in future years against passive income or released when you sell the property.',
          example: '$8,000 suspended loss used when property sells',
          important: false
        },
        {
          title: 'Real Estate Professional Status',
          content: 'If you qualify as a real estate professional (750+ hours and majority of work time in real estate), rental activities are not automatically passive. This allows unlimited loss deductions against any income.',
          example: 'RE professional can deduct $50,000 rental loss against wages',
          important: true
        }
      ]
    },
    {
      id: 'record-keeping',
      name: 'Record Keeping Requirements',
      description: 'Documentation the IRS expects',
      items: [
        {
          title: 'What Records to Keep',
          content: 'Keep records of all income and expenses including receipts, invoices, bank statements, canceled checks, lease agreements, 1099s received, and mileage logs. Organize by property and year.',
          example: 'Create folders: "123 Main St/2025/Repairs"',
          important: true
        },
        {
          title: 'How Long to Keep Records',
          content: 'Keep tax records for at least 3 years from filing date (or 6 years if you underreported income by 25%+). Keep property records (purchase docs, improvements) for the life of the property plus 3 years.',
          example: 'Property purchased 2020, sold 2030 = keep until 2033',
          important: true
        },
        {
          title: 'Mileage Documentation',
          content: 'For auto deductions, keep a contemporaneous log showing: date, destination, business purpose, and miles driven. Apps like MileIQ can automate this tracking.',
          example: '"3/15/25 - 123 Main St - show to tenant - 12 miles"',
          important: true
        },
        {
          title: 'Improvement vs. Repair Documentation',
          content: 'Document whether expenses are repairs (deductible now) or improvements (depreciated). Keep invoices with detailed descriptions of work performed to support your classification.',
          example: '"Replaced broken faucet" (repair) vs. "Upgraded all plumbing" (improvement)',
          important: true
        }
      ]
    }
  ]

  const toggleSection = (sectionId) => {
    setExpandedSections(prev =>
      prev.includes(sectionId)
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    )
  }

  const expandAll = () => {
    setExpandedSections(deductionsData.map(section => section.id))
  }

  const collapseAll = () => {
    setExpandedSections([])
  }

  // Filter items based on search
  const filteredData = deductionsData.map(section => ({
    ...section,
    items: section.items.filter(item =>
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.example.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(section => section.items.length > 0)

  const totalItems = deductionsData.reduce((sum, section) => sum + section.items.length, 0)
  const matchedItems = filteredData.reduce((sum, section) => sum + section.items.length, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <Receipt className="w-8 h-8 text-green-600" />
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Landlord Tax Deductions</h2>
          <p className="text-gray-600 mt-1">Common tax deductions for rental property owners (Schedule E)</p>
        </div>
      </div>

      {/* Search and Controls */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search deductions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={expandAll}
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Expand All
            </button>
            <button
              onClick={collapseAll}
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Collapse All
            </button>
          </div>
        </div>
        <div className="mt-2 text-sm text-gray-500">
          {searchTerm ? (
            <span>Showing {matchedItems} of {totalItems} deductions</span>
          ) : (
            <span>{totalItems} deductions across {deductionsData.length} categories</span>
          )}
        </div>
      </div>

      {/* Tax Year Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
        <Calculator className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-blue-800">
            <strong>Tax Year 2024/2025:</strong> This guide reflects current IRS rules. Key 2025 changes include
            the standard mileage rate of 70 cents/mile and bonus depreciation reduced to 40%.
            Always verify with a tax professional for your specific situation.
          </p>
        </div>
      </div>

      {/* Deduction Sections */}
      <div className="space-y-4">
        {filteredData.map(section => {
          const isExpanded = expandedSections.includes(section.id)

          return (
            <div key={section.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              {/* Section Header */}
              <button
                onClick={() => toggleSection(section.id)}
                className="w-full px-6 py-4 bg-green-50 border-b border-green-200 flex items-center justify-between hover:bg-green-100 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  {isExpanded ? (
                    <ChevronDown className="w-5 h-5 text-green-600" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-green-600" />
                  )}
                  <div className="text-left">
                    <span className="font-semibold text-green-800">{section.name}</span>
                    <p className="text-xs text-green-600 mt-0.5">{section.description}</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-green-200 text-green-800 text-xs rounded-full">
                  {section.items.length} items
                </span>
              </button>

              {/* Items List */}
              {isExpanded && (
                <div className="divide-y divide-gray-100">
                  {section.items.map((item, index) => (
                    <div
                      key={index}
                      className={`px-6 py-4 ${item.important ? 'bg-amber-50 border-l-4 border-amber-400' : 'hover:bg-gray-50'}`}
                    >
                      <div className="flex items-start gap-3">
                        {item.important && (
                          <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <dt className="font-semibold text-gray-900 mb-1">
                            {searchTerm ? (
                              <HighlightText text={item.title} highlight={searchTerm} />
                            ) : (
                              item.title
                            )}
                          </dt>
                          <dd className="text-gray-600 text-sm leading-relaxed mb-2">
                            {searchTerm ? (
                              <HighlightText text={item.content} highlight={searchTerm} />
                            ) : (
                              item.content
                            )}
                          </dd>
                          <div className="bg-gray-100 rounded px-3 py-2 text-xs text-gray-700">
                            <strong>Example:</strong>{' '}
                            {searchTerm ? (
                              <HighlightText text={item.example} highlight={searchTerm} />
                            ) : (
                              item.example
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}

        {filteredData.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
            <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No deductions found matching "{searchTerm}"</p>
            <button
              onClick={() => setSearchTerm('')}
              className="mt-2 text-green-600 hover:text-green-700 text-sm font-medium"
            >
              Clear search
            </button>
          </div>
        )}
      </div>

      {/* Resources */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h3 className="font-semibold text-green-900 mb-3">IRS Resources</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <a
            href="https://www.irs.gov/publications/p527"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-green-700 hover:text-green-900"
          >
            <ExternalLink className="w-4 h-4" />
            IRS Publication 527 - Residential Rental Property
          </a>
          <a
            href="https://www.irs.gov/forms-pubs/about-schedule-e-form-1040"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-green-700 hover:text-green-900"
          >
            <ExternalLink className="w-4 h-4" />
            Schedule E (Form 1040) Instructions
          </a>
          <a
            href="https://www.irs.gov/taxtopics/tc414"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-green-700 hover:text-green-900"
          >
            <ExternalLink className="w-4 h-4" />
            IRS Topic 414 - Rental Income and Expenses
          </a>
          <a
            href="https://www.irs.gov/businesses/small-businesses-self-employed/tips-on-rental-real-estate-income-deductions-and-recordkeeping"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-green-700 hover:text-green-900"
          >
            <ExternalLink className="w-4 h-4" />
            IRS Tips on Rental Real Estate
          </a>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <p className="text-sm text-amber-800">
          <strong>Disclaimer:</strong> This guide is for educational purposes only and does not constitute tax advice.
          Tax laws are complex and change frequently. Always consult with a qualified tax professional (CPA or tax attorney)
          for advice specific to your situation. The examples provided are simplified illustrations.
        </p>
      </div>
    </div>
  )
}

// Helper component to highlight search matches
function HighlightText({ text, highlight }) {
  if (!highlight.trim()) return text

  const regex = new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
  const parts = text.split(regex)

  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-yellow-200 px-0.5 rounded">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  )
}
