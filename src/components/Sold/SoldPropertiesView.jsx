import { useState } from 'react'
import { useApp } from '../../contexts/AppContext'
import {
  Building, Calendar, DollarSign, TrendingUp, TrendingDown,
  ChevronDown, ChevronUp, MapPin, Home, Users, History,
  FileText, Clock, User, Briefcase, Undo2
} from 'lucide-react'
import { formatCurrency, formatPercentage } from '../../utils/calculations'
import { formatDisplayDate } from '../../utils/helpers'

export default function SoldPropertiesView() {
  const { soldProperties, restoreProperty } = useApp()
  const [expandedProperty, setExpandedProperty] = useState(null)
  const [sortBy, setSortBy] = useState('soldAt') // soldAt, salePrice, profit, roi
  const [sortOrder, setSortOrder] = useState('desc')
  const [propertyToRestore, setPropertyToRestore] = useState(null)

  // Handle restore confirmation
  const handleRestoreProperty = () => {
    if (propertyToRestore) {
      restoreProperty(propertyToRestore.id)
      setPropertyToRestore(null)
      setExpandedProperty(null)
    }
  }

  // Sort sold properties
  const sortedProperties = [...soldProperties].sort((a, b) => {
    let aVal, bVal
    switch (sortBy) {
      case 'salePrice':
        aVal = a.sale?.salePrice || 0
        bVal = b.sale?.salePrice || 0
        break
      case 'profit':
        aVal = a.sale?.netProfit || 0
        bVal = b.sale?.netProfit || 0
        break
      case 'roi':
        aVal = a.sale?.roi || 0
        bVal = b.sale?.roi || 0
        break
      default:
        aVal = new Date(a.soldAt).getTime()
        bVal = new Date(b.soldAt).getTime()
    }
    return sortOrder === 'desc' ? bVal - aVal : aVal - bVal
  })

  // Calculate aggregate stats
  const totalSales = soldProperties.reduce((sum, sp) => sum + (sp.sale?.salePrice || 0), 0)
  const totalProfit = soldProperties.reduce((sum, sp) => sum + (sp.sale?.netProfit || 0), 0)
  const avgRoi = soldProperties.length > 0
    ? soldProperties.reduce((sum, sp) => sum + (sp.sale?.roi || 0), 0) / soldProperties.length
    : 0

  const toggleExpand = (id) => {
    setExpandedProperty(expandedProperty === id ? null : id)
  }

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortOrder('desc')
    }
  }

  if (soldProperties.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Sold Properties</h2>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <History className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Sold Properties Yet</h3>
          <p className="text-gray-600 max-w-md mx-auto">
            When you sell a property, it will appear here with full financial records and sale details.
            Go to a property's detail page and click "Sell Property" to log a sale.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Sold Properties</h2>
        <div className="text-sm text-gray-600">
          {soldProperties.length} {soldProperties.length === 1 ? 'property' : 'properties'} sold
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          icon={Building}
          label="Properties Sold"
          value={soldProperties.length}
          subtext="Total transactions"
        />
        <StatCard
          icon={DollarSign}
          label="Total Sales"
          value={formatCurrency(totalSales, false)}
          subtext="Gross sale proceeds"
        />
        <StatCard
          icon={totalProfit >= 0 ? TrendingUp : TrendingDown}
          label="Total Profit"
          value={formatCurrency(totalProfit, false)}
          subtext="Net profit/loss"
          valueClass={totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}
        />
        <StatCard
          icon={TrendingUp}
          label="Average ROI"
          value={formatPercentage(avgRoi, 1)}
          subtext="Return on investment"
          valueClass={avgRoi >= 0 ? 'text-green-600' : 'text-red-600'}
        />
      </div>

      {/* Sort Controls */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-600">Sort by:</span>
          <SortButton
            label="Sale Date"
            active={sortBy === 'soldAt'}
            order={sortBy === 'soldAt' ? sortOrder : null}
            onClick={() => handleSort('soldAt')}
          />
          <SortButton
            label="Sale Price"
            active={sortBy === 'salePrice'}
            order={sortBy === 'salePrice' ? sortOrder : null}
            onClick={() => handleSort('salePrice')}
          />
          <SortButton
            label="Profit"
            active={sortBy === 'profit'}
            order={sortBy === 'profit' ? sortOrder : null}
            onClick={() => handleSort('profit')}
          />
          <SortButton
            label="ROI"
            active={sortBy === 'roi'}
            order={sortBy === 'roi' ? sortOrder : null}
            onClick={() => handleSort('roi')}
          />
        </div>
      </div>

      {/* Sold Properties List */}
      <div className="space-y-4">
        {sortedProperties.map(soldProperty => {
          const { property, sale } = soldProperty
          const isExpanded = expandedProperty === soldProperty.id

          return (
            <div
              key={soldProperty.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
            >
              {/* Header - Always Visible */}
              <button
                onClick={() => toggleExpand(soldProperty.id)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-green-50 rounded-lg">
                    <Building className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-gray-900">{property.address}</div>
                    <div className="text-sm text-gray-600 flex items-center space-x-2">
                      <MapPin className="w-3 h-3" />
                      <span>{property.city}, {property.state}</span>
                      <span className="text-gray-300">|</span>
                      <span>{property.type}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-8">
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Sale Price</div>
                    <div className="font-semibold text-gray-900">{formatCurrency(sale.salePrice, false)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Net Profit</div>
                    <div className={`font-semibold ${sale.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(sale.netProfit, false)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">ROI</div>
                    <div className={`font-semibold ${sale.roi >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatPercentage(sale.roi, 1)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Sold</div>
                    <div className="font-medium text-gray-900">
                      {formatDisplayDate(sale.saleDate)}
                    </div>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </button>

              {/* Expanded Details */}
              {isExpanded && (
                <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Financial Summary */}
                    <div className="bg-white rounded-lg border border-gray-200 p-4">
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <DollarSign className="w-4 h-4 mr-2 text-green-600" />
                        Financial Summary
                      </h4>
                      <div className="space-y-2 text-sm">
                        <InfoRow label="Purchase Price" value={formatCurrency(property.purchasePrice)} />
                        <InfoRow label="Improvements" value={formatCurrency(sale.improvements)} />
                        <InfoRow label="Total Invested" value={formatCurrency(sale.totalInvested)} highlight />
                        <div className="border-t border-gray-200 my-2 pt-2" />
                        <InfoRow label="Sale Price" value={formatCurrency(sale.salePrice)} />
                        <InfoRow label="Closing Costs" value={`-${formatCurrency(sale.closingCosts)}`} />
                        <InfoRow label="Net Proceeds" value={formatCurrency(sale.netProceeds)} highlight />
                        <div className="border-t border-gray-200 my-2 pt-2" />
                        <InfoRow
                          label="Gross Profit"
                          value={formatCurrency(sale.grossProfit)}
                          valueClass={sale.grossProfit >= 0 ? 'text-green-600' : 'text-red-600'}
                        />
                        <InfoRow
                          label="Net Profit"
                          value={formatCurrency(sale.netProfit)}
                          valueClass={sale.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}
                          highlight
                        />
                      </div>
                    </div>

                    {/* Returns & Timeline */}
                    <div className="bg-white rounded-lg border border-gray-200 p-4">
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <TrendingUp className="w-4 h-4 mr-2 text-blue-600" />
                        Returns & Timeline
                      </h4>
                      <div className="space-y-2 text-sm">
                        <InfoRow
                          label="ROI"
                          value={formatPercentage(sale.roi, 2)}
                          valueClass={sale.roi >= 0 ? 'text-green-600' : 'text-red-600'}
                        />
                        <InfoRow
                          label="Annualized ROI"
                          value={formatPercentage(sale.annualizedRoi, 2)}
                          valueClass={sale.annualizedRoi >= 0 ? 'text-green-600' : 'text-red-600'}
                        />
                        <div className="border-t border-gray-200 my-2 pt-2" />
                        <InfoRow
                          label="Purchase Date"
                          value={property.purchaseDate
                            ? formatDisplayDate(property.purchaseDate)
                            : 'Not recorded'}
                        />
                        <InfoRow label="Sale Date" value={formatDisplayDate(sale.saleDate)} />
                        <InfoRow
                          label="Holding Period"
                          value={sale.holdingPeriodYears
                            ? `${sale.holdingPeriodYears} years (${sale.holdingPeriodDays} days)`
                            : 'N/A'}
                        />
                      </div>
                    </div>

                    {/* Sale Details */}
                    <div className="bg-white rounded-lg border border-gray-200 p-4">
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <FileText className="w-4 h-4 mr-2 text-purple-600" />
                        Sale Details
                      </h4>
                      <div className="space-y-2 text-sm">
                        {sale.buyerName && (
                          <InfoRow
                            label="Buyer"
                            value={sale.buyerName}
                            icon={<User className="w-3 h-3 text-gray-400" />}
                          />
                        )}
                        {sale.agentName && (
                          <InfoRow
                            label="Agent"
                            value={sale.agentName}
                            icon={<Briefcase className="w-3 h-3 text-gray-400" />}
                          />
                        )}
                        {sale.agentPhone && (
                          <InfoRow label="Agent Phone" value={sale.agentPhone} />
                        )}
                        {sale.agentEmail && (
                          <InfoRow label="Agent Email" value={sale.agentEmail} />
                        )}
                        {sale.notes && (
                          <div className="pt-2 border-t border-gray-200">
                            <div className="text-gray-600 mb-1">Notes:</div>
                            <div className="text-gray-900 bg-gray-50 p-2 rounded">
                              {sale.notes}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Property Details at Time of Sale */}
                  <div className="mt-4 bg-white rounded-lg border border-gray-200 p-4">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <Home className="w-4 h-4 mr-2 text-gray-600" />
                      Property Details at Time of Sale
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Units:</span>
                        <span className="ml-2 font-medium">{property.units?.length || 0}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Type:</span>
                        <span className="ml-2 font-medium">{property.type}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Tenants:</span>
                        <span className="ml-2 font-medium">{Object.keys(soldProperty.tenants || {}).length}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Payment Records:</span>
                        <span className="ml-2 font-medium">{soldProperty.payments?.length || 0}</span>
                      </div>
                    </div>
                  </div>

                  {/* Record Info & Actions */}
                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-xs text-gray-500 flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      Record created: {new Date(soldProperty.soldAt).toLocaleString()}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setPropertyToRestore(soldProperty)
                      }}
                      className="flex items-center space-x-2 px-4 py-2 border border-orange-300 text-orange-600 rounded-lg hover:bg-orange-50 transition-colors"
                    >
                      <Undo2 className="w-4 h-4" />
                      <span>Restore Property</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Restore Confirmation Modal */}
      {propertyToRestore && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-3 bg-orange-100 rounded-full">
                <Undo2 className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Restore Property</h3>
            </div>
            <p className="text-gray-600 mb-2">
              Are you sure you want to restore this property to active status?
            </p>
            <p className="text-sm font-medium text-gray-900 mb-4">
              "{propertyToRestore.property.address}"
            </p>
            <p className="text-sm text-gray-500 mb-6">
              The property will be moved back to your active properties list. Sale records will be removed, but tenants and payment history will be restored.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setPropertyToRestore(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleRestoreProperty}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
              >
                Restore Property
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Stat Card Component
function StatCard({ icon: Icon, label, value, subtext, valueClass = 'text-gray-900' }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div className="flex items-center space-x-3 mb-2">
        <div className="p-2 bg-green-50 rounded-lg">
          <Icon className="w-5 h-5 text-green-600" />
        </div>
        <div className="text-sm text-gray-600">{label}</div>
      </div>
      <div className={`text-2xl font-bold mb-1 ${valueClass}`}>{value}</div>
      <div className="text-xs text-gray-600">{subtext}</div>
    </div>
  )
}

// Info Row Component
function InfoRow({ label, value, valueClass = 'text-gray-900', highlight = false, icon = null }) {
  return (
    <div className={`flex justify-between items-center ${highlight ? 'font-medium' : ''}`}>
      <span className="text-gray-600 flex items-center">
        {icon && <span className="mr-1">{icon}</span>}
        {label}
      </span>
      <span className={valueClass}>{value}</span>
    </div>
  )
}

// Sort Button Component
function SortButton({ label, active, order, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 text-sm rounded-lg transition-colors flex items-center space-x-1 ${
        active
          ? 'bg-green-100 text-green-700 font-medium'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
      }`}
    >
      <span>{label}</span>
      {active && order && (
        order === 'desc' ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />
      )}
    </button>
  )
}
