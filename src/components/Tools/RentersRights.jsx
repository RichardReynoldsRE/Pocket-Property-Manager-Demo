import { useState } from 'react'
import { Search, Scale, ChevronDown, ChevronRight, ExternalLink, AlertCircle, MapPin } from 'lucide-react'

export default function RentersRights() {
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedSections, setExpandedSections] = useState(['security-deposits'])

  // Maine-specific landlord-tenant laws
  const rightsData = [
    {
      id: 'security-deposits',
      name: 'Security Deposits',
      citation: 'Title 14, §6031-6038',
      items: [
        {
          title: 'Maximum Deposit Amount',
          content: 'Security deposits are limited to a maximum of 2 months rent. Landlords cannot require a deposit exceeding this amount for residential properties.',
          important: true
        },
        {
          title: 'Separate Bank Account Required',
          content: 'Landlords must hold security deposits in a special bank account separate from their business funds. Tenants can request the bank account information via formal written request.',
          important: true
        },
        {
          title: 'Deposit Return Timeline',
          content: 'Landlords must return the security deposit within 30 days after the tenant vacates (or within 21 days if the tenancy was at-will).',
          important: true
        },
        {
          title: 'Itemized Statement Required',
          content: 'If any portion of the deposit is withheld, the landlord must provide a written itemized statement listing the damages and costs.',
          important: true
        },
        {
          title: 'Allowable Deductions',
          content: 'Landlords may only retain deposits for damages exceeding "normal wear and tear" - not typical deterioration from ordinary use over the tenancy period. Tenants should document the unit with photos at move-in.',
          important: false
        },
        {
          title: 'Penalty for Non-Compliance',
          content: 'If the landlord fails to return the deposit or provide an itemized statement within the required timeframe, they may be liable for double the deposit amount.',
          important: true
        }
      ]
    },
    {
      id: 'rent-rules',
      name: 'Rent Payment Rules',
      citation: 'Title 14, §6001-6002',
      items: [
        {
          title: 'Rent Due Date',
          content: 'Rent is due on the date specified in the lease agreement. If no date is specified, rent is due at the beginning of each rental period. Tenants should clarify the payment schedule, method, and due date upfront.',
          important: false
        },
        {
          title: 'Late Fee Limits',
          content: 'Late fees are capped at a maximum of 4% of the monthly rent. Late fees can only be charged if specified in writing in the lease, and only when rent is 15 or more days overdue.',
          important: true
        },
        {
          title: 'Payment Receipts',
          content: 'Landlords must provide receipts for cash payments. Always request a receipt when paying rent in cash.',
          important: true
        },
        {
          title: 'Rent Increase Notice - Standard',
          content: 'Landlords must provide at least 45 days written notice before any rent increase. For fixed-term leases, rent cannot be increased during the lease term unless the lease specifically allows it.',
          important: true
        },
        {
          title: 'Rent Increase Notice - Large Increases',
          content: 'If rent is increased by 10% or more, landlords must provide at least 75 days written notice. If multiple increases within 12 months total 10% or more, 75 days notice is also required.',
          important: true
        },
        {
          title: 'No Statewide Cap',
          content: 'Maine has no statewide limit on how much landlords can raise rent. However, rent cannot be increased if the unit is uninhabitable (no heat, unsafe wiring, no hot water, etc.).',
          important: true
        },
        {
          title: 'Retaliation Protection',
          content: 'Landlords cannot raise rent within 6 months of a tenant reporting housing code violations or asserting legal rights. This is considered illegal retaliation.',
          important: true
        },
        {
          title: 'Local Rent Control - Portland',
          content: 'Portland limits rent increases on existing tenants to 100% of CPI (Consumer Price Index), with a maximum of 10%. Rent cannot be raised within 12 months of a previous increase.',
          important: false
        },
        {
          title: 'Local Rent Control - South Portland',
          content: 'South Portland caps annual increases at the lower of 5% or 100% of CPI. For buildings with 16+ units under common ownership, the max is 10% per year.',
          important: false
        },
        {
          title: 'Accepted Payment Methods',
          content: 'Landlords must accept at least one form of payment other than cash, unless the dwelling has 5 or fewer units.',
          important: false
        }
      ]
    },
    {
      id: 'entry-privacy',
      name: 'Entry & Privacy Rights',
      citation: 'Title 14, §6025',
      items: [
        {
          title: 'Notice Required for Entry',
          content: 'Landlords must give at least 24 hours advance notice before entering a rental unit, except in emergencies.',
          important: true
        },
        {
          title: 'Permissible Reasons for Entry',
          content: 'Landlords may enter to: inspect the premises, make repairs, show the unit to prospective tenants/buyers, or when the tenant has abandoned the unit.',
          important: false
        },
        {
          title: 'Emergency Entry',
          content: 'In case of emergency (fire, flooding, gas leak), landlords may enter without notice to protect life or property.',
          important: false
        },
        {
          title: 'Reasonable Hours',
          content: 'Entry should occur during reasonable hours unless the tenant consents otherwise or there is an emergency.',
          important: false
        },
        {
          title: 'Tenant Refusal',
          content: 'Tenants cannot unreasonably refuse entry for legitimate purposes. However, landlords cannot abuse the right of entry or use it to harass tenants.',
          important: true
        }
      ]
    },
    {
      id: 'habitability',
      name: 'Habitability Standards',
      citation: 'Title 14, §6021',
      items: [
        {
          title: 'Implied Warranty of Habitability',
          content: 'Maine law implies a warranty that rental units are fit for human habitation. Landlords must maintain the property in a habitable condition.',
          important: true
        },
        {
          title: 'Required Conditions',
          content: 'Units must have: working appliances, locks on windows and doors, functioning smoke and carbon monoxide detectors, adequate heating, electrical systems in good repair, and weatherproof structure.',
          important: true
        },
        {
          title: 'Bedbug Requirements',
          content: 'It is against Maine law for a landlord to rent a unit with bedbugs. Landlords must disclose when the building was last treated for bedbugs and declared bedbug-free.',
          important: true
        },
        {
          title: 'Lead Paint Disclosure',
          content: 'For housing built before 1978, landlords must provide the EPA lead paint disclosure pamphlet and disclose known lead paint hazards.',
          important: true
        },
        {
          title: 'Energy Efficiency Disclosure',
          content: 'Tenants have the right to know energy costs before renting. Landlords must provide an Energy Efficiency Disclosure Statement. Tenants can request 12-month billing history from the energy supplier.',
          important: true
        },
        {
          title: 'Utility Billing Restrictions',
          content: 'It is illegal for landlords to charge tenants for other units\' utilities or common area costs. Tenants should identify thermostat control and circuit breaker locations.',
          important: true
        },
        {
          title: 'Repair Requests',
          content: 'Tenants should submit repair requests in writing. Know who handles repairs and how to contact them. Landlords must make repairs within a reasonable time.',
          important: false
        },
        {
          title: 'Tenant Remedies',
          content: 'If landlord fails to maintain habitability, tenants may: withhold rent (after proper notice), repair and deduct costs, or terminate the lease.',
          important: true
        }
      ]
    },
    {
      id: 'eviction',
      name: 'Eviction Process',
      citation: 'Title 14, §6001-6014',
      items: [
        {
          title: 'Written Notice Required',
          content: 'Landlords must provide written notice before filing for eviction. The notice period depends on the reason for eviction.',
          important: true
        },
        {
          title: '7-Day Notice (Non-Payment)',
          content: 'For non-payment of rent, landlords must give 7 days written notice. The tenant can stop the eviction by paying all rent owed within this period.',
          important: true
        },
        {
          title: '7-Day Notice (Lease Violation)',
          content: 'For material lease violations, landlords must give 7 days notice. Some violations may be curable within this period.',
          important: false
        },
        {
          title: '30-Day Notice (No Cause)',
          content: 'For month-to-month tenancies with no specific cause, landlords must give 30 days written notice to terminate.',
          important: true
        },
        {
          title: 'Forcible Entry & Detainer',
          content: 'If the tenant does not vacate after proper notice, the landlord must file a Forcible Entry and Detainer (FED) action in court. Self-help evictions are illegal.',
          important: true
        },
        {
          title: 'Court Process',
          content: 'The court will schedule a hearing (usually within 7-14 days). If the landlord prevails, the court issues a Writ of Possession. The tenant typically has 7 days to vacate.',
          important: false
        },
        {
          title: 'Illegal Eviction Actions',
          content: 'Landlords cannot: change locks, shut off utilities, remove doors/windows, or remove tenant belongings to force a tenant out. These are illegal "self-help" evictions.',
          important: true
        },
        {
          title: 'Retaliatory Eviction Protection',
          content: 'Landlords cannot evict tenants in retaliation for reporting code violations, joining tenant organizations, or exercising other legal rights.',
          important: true
        }
      ]
    },
    {
      id: 'discrimination',
      name: 'Fair Housing & Discrimination',
      citation: 'Maine Human Rights Act, Title 5 §4581-4583',
      items: [
        {
          title: 'Protected Classes',
          content: 'Maine prohibits housing discrimination based on: race, color, sex, sexual orientation, gender identity, physical or mental disability, religion, ancestry, national origin, familial status, and source of income.',
          important: true
        },
        {
          title: 'Source of Income Protection',
          content: 'Maine landlords cannot refuse to rent to someone solely because they use housing vouchers (Section 8) or other rental assistance.',
          important: true
        },
        {
          title: 'Service & Assistance Animals',
          content: 'Landlords cannot restrict service animals or emotional support animals based on breed or type. The focus must be on the specific animal\'s behavior history, not breed stereotypes. Pet deposits do not apply to service animals, though landlords may charge for actual damages caused.',
          important: true
        },
        {
          title: 'Reasonable Accommodations',
          content: 'Landlords must make reasonable accommodations for tenants with disabilities, including modifications to policies, practices, or physical premises when necessary.',
          important: true
        },
        {
          title: 'Familial Status',
          content: 'Landlords cannot refuse to rent to families with children or impose different terms. Exception: designated senior housing (55+ or 62+).',
          important: false
        },
        {
          title: 'Filing a Complaint',
          content: 'Discrimination complaints can be filed with the Maine Human Rights Commission within 300 days of the discriminatory act.',
          important: false
        }
      ]
    },
    {
      id: 'lease-termination',
      name: 'Lease Termination',
      citation: 'Title 14, §6002-6010',
      items: [
        {
          title: 'Fixed-Term Lease Ending',
          content: 'Fixed-term leases end on the specified date. Neither party needs to give notice unless the lease requires it. The lease may auto-renew if specified.',
          important: false
        },
        {
          title: 'Month-to-Month Termination',
          content: 'Either party can terminate a month-to-month tenancy with 30 days written notice before the next rent due date.',
          important: true
        },
        {
          title: 'Week-to-Week Termination',
          content: 'Week-to-week tenancies require 7 days written notice to terminate.',
          important: false
        },
        {
          title: 'Early Termination by Tenant',
          content: 'Tenants who break a lease early may be liable for rent until a new tenant is found. Maine landlords have a duty to mitigate damages by making reasonable efforts to re-rent.',
          important: true
        },
        {
          title: 'Domestic Violence Exception',
          content: 'Victims of domestic violence, sexual assault, or stalking may terminate a lease early with proper documentation and 30 days notice.',
          important: true
        },
        {
          title: 'Military Personnel (SCRA)',
          content: 'Active duty military members may terminate a lease early under the Servicemembers Civil Relief Act with proper notice and military orders.',
          important: false
        },
        {
          title: 'Abandonment',
          content: 'If a tenant abandons the property, the landlord may retake possession after giving proper notice and waiting the required time period.',
          important: false
        }
      ]
    },
    {
      id: 'utilities',
      name: 'Utilities & Services',
      citation: 'Title 14, §6024',
      items: [
        {
          title: 'Utility Shutoffs Prohibited',
          content: 'Landlords cannot shut off utilities (electric, gas, water, heat) to force a tenant to vacate. This is an illegal self-help eviction.',
          important: true
        },
        {
          title: 'Heat Requirements',
          content: 'If heat is included in rent, landlords must provide adequate heat. Maine law requires minimum temperature standards during heating season.',
          important: true
        },
        {
          title: 'Utility Billing',
          content: 'If tenants pay utilities directly, the lease should clearly specify which utilities are tenant responsibilities.',
          important: false
        },
        {
          title: 'Shared Meters',
          content: 'If utilities are shared among units, the landlord should either include utilities in rent or use a fair allocation method disclosed in writing.',
          important: false
        }
      ]
    },
    {
      id: 'application-movein',
      name: 'Application & Move-In',
      citation: 'Title 14, §6030',
      items: [
        {
          title: 'Application Fee Limits',
          content: 'Application fees are limited to actual costs for background checks, credit checks, or tenant screening. Landlords must provide copies of any reports obtained.',
          important: true
        },
        {
          title: 'Pre-Rental Disclosures',
          content: 'Before signing a lease or paying any deposits, tenants have the right to know: smoking policies, parking rules, pet policies, and any other rules that will apply.',
          important: true
        },
        {
          title: 'Written Lease Rights',
          content: 'Tenants have rights under Maine law even without a written lease. However, a written lease provides clearer protections. Review any lease carefully before signing and ask questions about unclear terms.',
          important: false
        },
        {
          title: 'Move-In Inspection',
          content: 'Document the unit\'s condition with photos and written notes before moving in. This protects against unfair security deposit deductions at move-out.',
          important: true
        },
        {
          title: 'Damage Responsibility',
          content: 'Tenants are only responsible for damage they caused. Landlords are responsible for damage from nature, other people, or normal wear and tear.',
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
    setExpandedSections(rightsData.map(section => section.id))
  }

  const collapseAll = () => {
    setExpandedSections([])
  }

  // Filter items based on search
  const filteredData = rightsData.map(section => ({
    ...section,
    items: section.items.filter(item =>
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.content.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(section => section.items.length > 0)

  const totalItems = rightsData.reduce((sum, section) => sum + section.items.length, 0)
  const matchedItems = filteredData.reduce((sum, section) => sum + section.items.length, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <Scale className="w-8 h-8 text-blue-600" />
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Renters Rights Guide</h2>
          <div className="flex items-center space-x-2 mt-1">
            <MapPin className="w-4 h-4 text-blue-600" />
            <span className="text-blue-600 font-medium">Maine</span>
            <span className="text-gray-400">|</span>
            <span className="text-gray-600">Landlord-Tenant Laws & Regulations</span>
          </div>
        </div>
      </div>

      {/* Search and Controls */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search laws and regulations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
            <span>Showing {matchedItems} of {totalItems} items</span>
          ) : (
            <span>{totalItems} items across {rightsData.length} categories</span>
          )}
        </div>
      </div>

      {/* Rights Sections */}
      <div className="space-y-4">
        {filteredData.map(section => {
          const isExpanded = expandedSections.includes(section.id)

          return (
            <div key={section.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              {/* Section Header */}
              <button
                onClick={() => toggleSection(section.id)}
                className="w-full px-6 py-4 bg-blue-50 border-b border-blue-200 flex items-center justify-between hover:bg-blue-100 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  {isExpanded ? (
                    <ChevronDown className="w-5 h-5 text-blue-600" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-blue-600" />
                  )}
                  <div className="text-left">
                    <span className="font-semibold text-blue-800">{section.name}</span>
                    <span className="ml-2 text-xs text-blue-600">({section.citation})</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-blue-200 text-blue-800 text-xs rounded-full">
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
                          <dd className="text-gray-600 text-sm leading-relaxed">
                            {searchTerm ? (
                              <HighlightText text={item.content} highlight={searchTerm} />
                            ) : (
                              item.content
                            )}
                          </dd>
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
            <p className="text-gray-500">No items found matching "{searchTerm}"</p>
            <button
              onClick={() => setSearchTerm('')}
              className="mt-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Clear search
            </button>
          </div>
        )}
      </div>

      {/* Resources */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-3">Additional Resources</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <a
            href="https://www.maine.gov/ag/consumer/housing.shtml"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-blue-700 hover:text-blue-900"
          >
            <ExternalLink className="w-4 h-4" />
            Maine Attorney General - Housing
          </a>
          <a
            href="https://legislature.maine.gov/statutes/14/title14ch0sec0.html"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-blue-700 hover:text-blue-900"
          >
            <ExternalLink className="w-4 h-4" />
            Maine Statutes Title 14
          </a>
          <a
            href="https://www.maine.gov/mhrc/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-blue-700 hover:text-blue-900"
          >
            <ExternalLink className="w-4 h-4" />
            Maine Human Rights Commission
          </a>
          <a
            href="https://ptla.org/maine-tenant-rights"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-blue-700 hover:text-blue-900"
          >
            <ExternalLink className="w-4 h-4" />
            Pine Tree Legal - Tenant Rights
          </a>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <p className="text-sm text-amber-800">
          <strong>Disclaimer:</strong> This guide is for informational purposes only and does not constitute legal advice.
          Laws may change and local ordinances may provide additional protections. Always consult with a qualified
          attorney or your local housing authority for specific legal guidance. Information current as of 2025.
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
