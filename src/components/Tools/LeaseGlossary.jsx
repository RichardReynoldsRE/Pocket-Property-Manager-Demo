import { useState } from 'react'
import { Search, BookOpen, ChevronDown, ChevronRight } from 'lucide-react'

export default function LeaseGlossary() {
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedCategories, setExpandedCategories] = useState(['lease-basics'])

  const glossaryData = [
    {
      id: 'lease-basics',
      name: 'Lease Basics',
      terms: [
        {
          term: 'Lease Agreement',
          definition: 'A legally binding contract between a landlord and tenant that outlines the terms and conditions of renting a property, including rent amount, duration, and rules.'
        },
        {
          term: 'Lessor',
          definition: 'The property owner or landlord who grants the lease to a tenant. The lessor retains ownership of the property while allowing the lessee to use it.'
        },
        {
          term: 'Lessee',
          definition: 'The tenant or renter who is granted the right to use the property under the terms of the lease agreement.'
        },
        {
          term: 'Fixed-Term Lease',
          definition: 'A lease with a specific start and end date, typically 6 months or 1 year. Neither party can change terms or terminate early without penalty unless specified.'
        },
        {
          term: 'Month-to-Month Lease',
          definition: 'A rental agreement that automatically renews each month until either party provides proper notice to terminate, usually 30 days.'
        },
        {
          term: 'Periodic Tenancy',
          definition: 'A tenancy that continues for successive periods (week-to-week, month-to-month) until terminated by proper notice from either party.'
        },
        {
          term: 'Tenancy at Will',
          definition: 'An arrangement where either the landlord or tenant can terminate the tenancy at any time with proper notice, without a formal lease.'
        },
        {
          term: 'Sublease',
          definition: 'An arrangement where the original tenant rents all or part of the property to another person (subtenant) while remaining responsible under the original lease.'
        },
        {
          term: 'Assignment',
          definition: 'Transfer of a tenant\'s entire interest in a lease to a new tenant, who then becomes directly responsible to the landlord.'
        }
      ]
    },
    {
      id: 'financial-terms',
      name: 'Financial Terms',
      terms: [
        {
          term: 'Base Rent',
          definition: 'The minimum monthly rent amount specified in the lease, before any additional charges like utilities or CAM fees.'
        },
        {
          term: 'Security Deposit',
          definition: 'Money paid upfront by the tenant to protect the landlord against damages, unpaid rent, or lease violations. Typically refundable at lease end.'
        },
        {
          term: 'Last Month\'s Rent',
          definition: 'An advance payment of the final month\'s rent, collected at move-in to ensure the tenant fulfills the lease term.'
        },
        {
          term: 'Pro-Rated Rent',
          definition: 'A partial rent payment calculated for a portion of the month, typically when a tenant moves in or out mid-month.'
        },
        {
          term: 'Late Fee',
          definition: 'A penalty charged when rent is not paid by the due date or within the grace period specified in the lease.'
        },
        {
          term: 'Grace Period',
          definition: 'A set number of days after the rent due date during which the tenant can pay without incurring a late fee.'
        },
        {
          term: 'NSF Fee',
          definition: 'Non-Sufficient Funds fee charged when a rent check bounces or electronic payment fails due to insufficient funds.'
        },
        {
          term: 'CAM Fees',
          definition: 'Common Area Maintenance fees charged to tenants (typically in commercial leases) to cover shared space upkeep like landscaping, parking lots, and common utilities.'
        },
        {
          term: 'Escalation Clause',
          definition: 'A lease provision that allows for automatic rent increases at specified intervals or tied to an index like CPI (Consumer Price Index).'
        },
        {
          term: 'Rent Control',
          definition: 'Government regulations that limit how much landlords can charge for rent and/or how much they can increase rent annually.'
        }
      ]
    },
    {
      id: 'property-condition',
      name: 'Property Condition',
      terms: [
        {
          term: 'Move-In Inspection',
          definition: 'A documented walkthrough of the property before the tenant moves in, recording existing conditions and any pre-existing damage.'
        },
        {
          term: 'Move-Out Inspection',
          definition: 'A walkthrough conducted when a tenant vacates, comparing the property\'s condition to the move-in inspection to assess any damage beyond normal wear and tear.'
        },
        {
          term: 'Normal Wear and Tear',
          definition: 'The expected deterioration of a property from ordinary, everyday use. Landlords cannot deduct from security deposits for normal wear and tear.'
        },
        {
          term: 'Habitability',
          definition: 'The legal requirement that rental properties meet basic living standards including working plumbing, heating, electricity, and structural safety.'
        },
        {
          term: 'Quiet Enjoyment',
          definition: 'A tenant\'s right to use the rental property without unreasonable interference from the landlord or other tenants.'
        },
        {
          term: 'As-Is Condition',
          definition: 'A clause stating the tenant accepts the property in its current condition, though landlords must still meet habitability requirements.'
        }
      ]
    },
    {
      id: 'lease-provisions',
      name: 'Common Lease Provisions',
      terms: [
        {
          term: 'Pet Clause',
          definition: 'Lease terms regarding pets, including whether they\'re allowed, breed/size restrictions, pet deposits, and monthly pet rent.'
        },
        {
          term: 'Occupancy Limit',
          definition: 'The maximum number of people allowed to live in the rental unit, often based on local housing codes and bedroom count.'
        },
        {
          term: 'Guest Policy',
          definition: 'Rules about how long guests can stay before being considered unauthorized occupants, typically 7-14 consecutive days.'
        },
        {
          term: 'Renewal Clause',
          definition: 'Terms specifying how and when the lease can be renewed, including notice requirements and any rent adjustments.'
        },
        {
          term: 'Early Termination Clause',
          definition: 'Provisions allowing a tenant to end the lease before its expiration, typically requiring advance notice and/or a penalty fee.'
        },
        {
          term: 'Right of Entry',
          definition: 'The landlord\'s right to enter the rental unit for inspections, repairs, or showings, typically requiring 24-48 hours advance notice.'
        },
        {
          term: 'Hold Harmless Clause',
          definition: 'A provision where one party agrees not to hold the other liable for certain damages or injuries, within legal limits.'
        },
        {
          term: 'Severability Clause',
          definition: 'A provision stating that if one part of the lease is found unenforceable, the rest of the agreement remains valid.'
        },
        {
          term: 'Joint and Several Liability',
          definition: 'A clause making each tenant (roommate) fully responsible for the entire rent and lease obligations, not just their share.'
        }
      ]
    },
    {
      id: 'legal-actions',
      name: 'Legal Actions & Notices',
      terms: [
        {
          term: 'Eviction',
          definition: 'The legal process by which a landlord removes a tenant from a rental property, typically for non-payment of rent or lease violations.'
        },
        {
          term: 'Pay or Quit Notice',
          definition: 'A legal notice giving the tenant a specified number of days to pay overdue rent or vacate the property.'
        },
        {
          term: 'Cure or Quit Notice',
          definition: 'A notice requiring the tenant to fix (cure) a lease violation within a specified time or vacate the property.'
        },
        {
          term: 'Unconditional Quit Notice',
          definition: 'A notice requiring the tenant to vacate without the option to pay or cure, typically for serious or repeated violations.'
        },
        {
          term: 'Notice to Vacate',
          definition: 'Written notice from either party indicating intent to end the tenancy, required timeframe varies by lease type and jurisdiction.'
        },
        {
          term: 'Abandonment',
          definition: 'When a tenant leaves the property without notice and stops paying rent, potentially allowing the landlord to retake possession.'
        },
        {
          term: 'Constructive Eviction',
          definition: 'When a landlord\'s actions (or inactions) make the property uninhabitable, legally allowing the tenant to break the lease.'
        },
        {
          term: 'Retaliatory Eviction',
          definition: 'An illegal eviction in response to a tenant exercising legal rights, such as reporting code violations or joining a tenant union.'
        },
        {
          term: 'Unlawful Detainer',
          definition: 'The legal action (lawsuit) filed by a landlord to evict a tenant who remains on the property after their right to occupy has ended.'
        }
      ]
    },
    {
      id: 'utilities-services',
      name: 'Utilities & Services',
      terms: [
        {
          term: 'Utilities Included',
          definition: 'When the landlord pays for certain utilities (water, gas, electric, trash) as part of the rent.'
        },
        {
          term: 'RUBS',
          definition: 'Ratio Utility Billing System - a method of dividing utility costs among tenants based on factors like unit size or occupancy.'
        },
        {
          term: 'Sub-Metering',
          definition: 'Individual utility meters for each unit allowing tenants to pay for their actual usage directly to the utility company.'
        },
        {
          term: 'Amenities',
          definition: 'Features or services provided with the rental, such as parking, laundry facilities, gym, pool, or concierge services.'
        }
      ]
    },
    {
      id: 'insurance-liability',
      name: 'Insurance & Liability',
      terms: [
        {
          term: 'Renters Insurance',
          definition: 'Insurance purchased by tenants to cover personal belongings, liability, and additional living expenses if the unit becomes uninhabitable.'
        },
        {
          term: 'Landlord Insurance',
          definition: 'Insurance covering the property structure, landlord\'s liability, and loss of rental income due to covered events.'
        },
        {
          term: 'Liability Coverage',
          definition: 'Insurance protection against claims of injury or property damage occurring on the rental property.'
        },
        {
          term: 'Additional Insured',
          definition: 'Adding the landlord to a tenant\'s renters insurance policy, providing the landlord notification if the policy is cancelled.'
        }
      ]
    }
  ]

  const toggleCategory = (categoryId) => {
    setExpandedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    )
  }

  const expandAll = () => {
    setExpandedCategories(glossaryData.map(cat => cat.id))
  }

  const collapseAll = () => {
    setExpandedCategories([])
  }

  // Filter terms based on search
  const filteredData = glossaryData.map(category => ({
    ...category,
    terms: category.terms.filter(item =>
      item.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.definition.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(category => category.terms.length > 0)

  const totalTerms = glossaryData.reduce((sum, cat) => sum + cat.terms.length, 0)
  const matchedTerms = filteredData.reduce((sum, cat) => sum + cat.terms.length, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <BookOpen className="w-8 h-8 text-green-600" />
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Lease Terms Glossary</h2>
          <p className="text-gray-600 mt-1">Definitions of common lease and rental terminology</p>
        </div>
      </div>

      {/* Search and Controls */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search terms or definitions..."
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
            <span>Showing {matchedTerms} of {totalTerms} terms</span>
          ) : (
            <span>{totalTerms} terms across {glossaryData.length} categories</span>
          )}
        </div>
      </div>

      {/* Glossary Categories */}
      <div className="space-y-4">
        {filteredData.map(category => {
          const isExpanded = expandedCategories.includes(category.id)

          return (
            <div key={category.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              {/* Category Header */}
              <button
                onClick={() => toggleCategory(category.id)}
                className="w-full px-6 py-4 bg-green-50 border-b border-green-200 flex items-center justify-between hover:bg-green-100 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  {isExpanded ? (
                    <ChevronDown className="w-5 h-5 text-green-600" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-green-600" />
                  )}
                  <span className="font-semibold text-green-800">{category.name}</span>
                  <span className="px-2 py-0.5 bg-green-200 text-green-800 text-xs rounded-full">
                    {category.terms.length} terms
                  </span>
                </div>
              </button>

              {/* Terms List */}
              {isExpanded && (
                <div className="divide-y divide-gray-100">
                  {category.terms.map((item, index) => (
                    <div key={index} className="px-6 py-4 hover:bg-gray-50">
                      <dt className="font-semibold text-gray-900 mb-1">
                        {searchTerm ? (
                          <HighlightText text={item.term} highlight={searchTerm} />
                        ) : (
                          item.term
                        )}
                      </dt>
                      <dd className="text-gray-600 text-sm leading-relaxed">
                        {searchTerm ? (
                          <HighlightText text={item.definition} highlight={searchTerm} />
                        ) : (
                          item.definition
                        )}
                      </dd>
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
            <p className="text-gray-500">No terms found matching "{searchTerm}"</p>
            <button
              onClick={() => setSearchTerm('')}
              className="mt-2 text-green-600 hover:text-green-700 text-sm font-medium"
            >
              Clear search
            </button>
          </div>
        )}
      </div>

      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <p className="text-sm text-amber-800">
          <strong>Disclaimer:</strong> This glossary is for educational purposes only and does not constitute legal advice.
          Lease terms and landlord-tenant laws vary by jurisdiction. Always consult with a qualified attorney
          or local housing authority for specific legal guidance.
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
