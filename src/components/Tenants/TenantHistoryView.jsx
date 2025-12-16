import { useState, useEffect } from 'react'
import { useApp } from '../../contexts/AppContext'
import {
  History, Search, User, Calendar, Home, Phone, Mail,
  ChevronDown, ChevronUp, UserPlus, Trash2, MoveRight,
  Image as ImageIcon, FileText, DollarSign, ChevronLeft, ChevronRight
} from 'lucide-react'
import { formatDisplayDate } from '../../utils/helpers'
import { formatCurrency } from '../../utils/calculations'
import EmptyState from '../Shared/EmptyState'
import MoveBackInForm from './MoveBackInForm'
import Pagination from '../Shared/Pagination'

const ITEMS_PER_PAGE = 10

export default function TenantHistoryView() {
  const { tenantHistory, setTenantHistory, properties, payments } = useApp()
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedId, setExpandedId] = useState(null)
  const [moveBackInTenant, setMoveBackInTenant] = useState(null) // Historical tenant to move back in
  const [currentPage, setCurrentPage] = useState(1)

  // Get property and unit info for a historical tenant
  const getPropertyInfo = (unitId) => {
    for (const property of properties) {
      const unit = property.units?.find(u => u.id === unitId)
      if (unit) {
        return { property, unit }
      }
    }
    return { property: null, unit: null }
  }

  // Filter tenants by search term
  const filteredHistory = tenantHistory.filter(tenant => {
    const searchLower = searchTerm.toLowerCase()
    const { property } = getPropertyInfo(tenant.unitId)
    return (
      tenant.name?.toLowerCase().includes(searchLower) ||
      tenant.email?.toLowerCase().includes(searchLower) ||
      tenant.phone?.toLowerCase().includes(searchLower) ||
      property?.address?.toLowerCase().includes(searchLower)
    )
  })

  // Sort by most recent first
  const sortedHistory = [...filteredHistory].sort((a, b) => {
    const dateA = new Date(a.archivedAt || a.endDate || 0)
    const dateB = new Date(b.archivedAt || b.endDate || 0)
    return dateB - dateA
  })

  // Pagination
  const totalPages = Math.ceil(sortedHistory.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const paginatedHistory = sortedHistory.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm])

  const handleDelete = (archivedAt) => {
    if (window.confirm('Are you sure you want to permanently delete this historical tenant record?')) {
      setTenantHistory(prev => prev.filter(t => t.archivedAt !== archivedAt))
    }
  }

  const toggleExpand = (archivedAt) => {
    setExpandedId(expandedId === archivedAt ? null : archivedAt)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Tenant History</h2>
          <p className="text-gray-600 mt-1">View past tenants and their records</p>
        </div>
        <div className="flex items-center space-x-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg">
          <History className="w-5 h-5" />
          <span className="font-semibold">{tenantHistory.length} Records</span>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search by name, email, phone, or property..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
      </div>

      {/* History List */}
      {sortedHistory.length === 0 ? (
        <EmptyState
          icon={History}
          title={searchTerm ? "No matching records" : "No tenant history"}
          description={
            searchTerm
              ? "No historical tenants match your search criteria."
              : "When tenants move out or you add historical records, they will appear here."
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {paginatedHistory.map((tenant) => {
              const { property, unit } = getPropertyInfo(tenant.unitId)
              const isExpanded = expandedId === tenant.archivedAt

              return (
                <div
                  key={tenant.archivedAt}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
                >
                  {/* Header Row */}
                  <div
                    className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => toggleExpand(tenant.archivedAt)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-purple-600" />
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{tenant.name}</div>
                          <div className="text-sm text-gray-600">
                            {property?.address || 'Unknown Property'} - {unit?.unit || 'Unknown Unit'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <div className="text-sm text-gray-600">
                            {tenant.leaseStart && (
                              <span>{formatDisplayDate(tenant.leaseStart)}</span>
                            )}
                            {tenant.leaseStart && tenant.endDate && ' - '}
                            {tenant.endDate && (
                              <span>{formatDisplayDate(tenant.endDate)}</span>
                            )}
                          </div>
                          {tenant.moveOut?.reason && (
                            <div className="text-xs text-purple-600 capitalize">
                              {tenant.moveOut.reason.replace(/-/g, ' ')}
                            </div>
                          )}
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-gray-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <ExpandedTenantDetails
                      tenant={tenant}
                      property={property}
                      unit={unit}
                      payments={payments}
                      onMoveBackIn={() => setMoveBackInTenant(tenant)}
                      onDelete={() => handleDelete(tenant.archivedAt)}
                    />
                  )}
                </div>
              )
            })}
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={sortedHistory.length}
            itemsPerPage={ITEMS_PER_PAGE}
            itemLabel="records"
          />
        </>
      )}

      {/* Move Back In Form */}
      <MoveBackInForm
        isOpen={!!moveBackInTenant}
        onClose={() => setMoveBackInTenant(null)}
        historicalTenant={moveBackInTenant}
      />
    </div>
  )
}

// Expanded details component for historical tenant
function ExpandedTenantDetails({ tenant, property, unit, payments, onMoveBackIn, onDelete }) {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)

  const hasPhotos = tenant.photos && tenant.photos.length > 0
  const hasDocuments = tenant.documents && tenant.documents.length > 0

  // Get payments for this tenant during their tenancy
  const tenantPayments = Object.values(payments || {}).filter(p => {
    if (p.unitId !== tenant.unitId) return false

    // Check if payment date falls within tenant's lease period
    const paymentDate = new Date(p.date)
    const leaseStart = tenant.leaseStart ? new Date(tenant.leaseStart) : null
    const leaseEnd = tenant.endDate ? new Date(tenant.endDate) : null

    if (leaseStart && paymentDate < leaseStart) return false
    if (leaseEnd && paymentDate > leaseEnd) return false

    return true
  }).sort((a, b) => new Date(b.date) - new Date(a.date)) // Most recent first

  const totalPaid = tenantPayments.reduce((sum, p) => sum + (p.amount || 0), 0)

  const nextPhoto = () => {
    if (hasPhotos) {
      setCurrentPhotoIndex((prev) => (prev + 1) % tenant.photos.length)
    }
  }

  const prevPhoto = () => {
    if (hasPhotos) {
      setCurrentPhotoIndex((prev) => (prev - 1 + tenant.photos.length) % tenant.photos.length)
    }
  }

  return (
    <div className="border-t border-gray-200 p-4 bg-gray-50 space-y-4">
      {/* Contact Info */}
      <div className="bg-white rounded-lg p-4 border border-gray-200">
        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
          <User className="w-4 h-4 mr-2 text-gray-500" />
          Contact Information
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {tenant.phone && (
            <div className="flex items-center text-gray-700">
              <Phone className="w-4 h-4 mr-2 text-gray-400" />
              <a href={`tel:${tenant.phone}`} className="hover:text-blue-600">
                {tenant.phone}
              </a>
            </div>
          )}
          {tenant.email && (
            <div className="flex items-center text-gray-700">
              <Mail className="w-4 h-4 mr-2 text-gray-400" />
              <a href={`mailto:${tenant.email}`} className="hover:text-blue-600">
                {tenant.email}
              </a>
            </div>
          )}
          {!tenant.phone && !tenant.email && (
            <div className="text-gray-500 text-sm">No contact information on file</div>
          )}
        </div>
      </div>

      {/* Lease & Financial Details */}
      <div className="bg-white rounded-lg p-4 border border-gray-200">
        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
          <DollarSign className="w-4 h-4 mr-2 text-gray-500" />
          Lease & Financial Details
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-gray-500">Lease Type</div>
            <div className="font-medium text-gray-900">
              {tenant.leaseType === 'fixed' ? 'Fixed-term' : 'Month-to-Month'}
            </div>
          </div>
          <div>
            <div className="text-gray-500">Lease Start</div>
            <div className="font-medium text-gray-900">
              {tenant.leaseStart ? formatDisplayDate(tenant.leaseStart) : 'N/A'}
            </div>
          </div>
          <div>
            <div className="text-gray-500">Lease End</div>
            <div className="font-medium text-gray-900">
              {tenant.endDate ? formatDisplayDate(tenant.endDate) : 'N/A'}
            </div>
          </div>
          <div>
            <div className="text-gray-500">Monthly Rent</div>
            <div className="font-medium text-gray-900">
              {tenant.monthlyRent ? formatCurrency(tenant.monthlyRent, false) : 'N/A'}
            </div>
          </div>
          <div>
            <div className="text-gray-500">Security Deposit</div>
            <div className="font-medium text-gray-900">
              {tenant.securityDeposit ? formatCurrency(tenant.securityDeposit, false) : 'N/A'}
            </div>
          </div>
          <div>
            <div className="text-gray-500">Payment Frequency</div>
            <div className="font-medium text-gray-900 capitalize">
              {tenant.paymentFrequency || 'Monthly'}
            </div>
          </div>
          <div>
            <div className="text-gray-500">Rent Due Day</div>
            <div className="font-medium text-gray-900">
              {tenant.rentDueDay ? `${tenant.rentDueDay}${tenant.rentDueDay === 1 ? 'st' : tenant.rentDueDay === 2 ? 'nd' : tenant.rentDueDay === 3 ? 'rd' : 'th'}` : '1st'}
            </div>
          </div>
        </div>
      </div>

      {/* Move Out Details */}
      {tenant.moveOut && (
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
            <Calendar className="w-4 h-4 mr-2 text-gray-500" />
            Move-Out Details
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-gray-500">Move-Out Date</div>
              <div className="font-medium text-gray-900">
                {tenant.moveOut.moveOutDate ? formatDisplayDate(tenant.moveOut.moveOutDate) : 'N/A'}
              </div>
            </div>
            <div>
              <div className="text-gray-500">Reason</div>
              <div className="font-medium text-gray-900 capitalize">
                {tenant.moveOut.reason?.replace(/-/g, ' ') || 'N/A'}
              </div>
            </div>
            {tenant.moveOut.securityDepositReturned !== undefined && (
              <div>
                <div className="text-gray-500">Deposit Returned</div>
                <div className="font-medium text-green-600">
                  {formatCurrency(tenant.moveOut.securityDepositReturned, false)}
                </div>
              </div>
            )}
            {tenant.moveOut.deductions > 0 && (
              <div>
                <div className="text-gray-500">Deductions</div>
                <div className="font-medium text-red-600">
                  {formatCurrency(tenant.moveOut.deductions, false)}
                </div>
              </div>
            )}
          </div>
          {tenant.moveOut.deductionNotes && (
            <div className="mt-3 text-sm">
              <div className="text-gray-500">Deduction Details</div>
              <div className="text-gray-700 mt-1">{tenant.moveOut.deductionNotes}</div>
            </div>
          )}
          {tenant.moveOut.notes && (
            <div className="mt-3 text-sm">
              <div className="text-gray-500">Notes</div>
              <div className="text-gray-700 mt-1">{tenant.moveOut.notes}</div>
            </div>
          )}
        </div>
      )}

      {/* Photos */}
      {hasPhotos && (
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
            <ImageIcon className="w-4 h-4 mr-2 text-gray-500" />
            Photos ({tenant.photos.length})
          </h4>
          <div className="relative">
            <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
              <img
                src={tenant.photos[currentPhotoIndex].data || tenant.photos[currentPhotoIndex]}
                alt={`Tenant photo ${currentPhotoIndex + 1}`}
                className="w-full h-full object-contain"
              />
            </div>
            {tenant.photos.length > 1 && (
              <>
                <button
                  onClick={prevPhoto}
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-1 bg-white/80 rounded-full shadow hover:bg-white transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-700" />
                </button>
                <button
                  onClick={nextPhoto}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 bg-white/80 rounded-full shadow hover:bg-white transition-colors"
                >
                  <ChevronRight className="w-5 h-5 text-gray-700" />
                </button>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/50 rounded text-white text-xs">
                  {currentPhotoIndex + 1} / {tenant.photos.length}
                </div>
              </>
            )}
          </div>
          {/* Thumbnail strip */}
          {tenant.photos.length > 1 && (
            <div className="flex space-x-2 mt-3 overflow-x-auto pb-2">
              {tenant.photos.map((photo, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentPhotoIndex(idx)}
                  className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                    idx === currentPhotoIndex ? 'border-purple-500' : 'border-transparent'
                  }`}
                >
                  <img
                    src={photo.data || photo}
                    alt={`Thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Documents */}
      {hasDocuments && (
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
            <FileText className="w-4 h-4 mr-2 text-gray-500" />
            Documents ({tenant.documents.length})
          </h4>
          <div className="space-y-2">
            {tenant.documents.map((doc, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="flex items-center space-x-3">
                  <FileText className="w-5 h-5 text-gray-400" />
                  <div>
                    <div className="text-sm font-medium text-gray-900">{doc.name || `Document ${idx + 1}`}</div>
                    {doc.uploadedAt && (
                      <div className="text-xs text-gray-500">
                        Uploaded {formatDisplayDate(doc.uploadedAt)}
                      </div>
                    )}
                  </div>
                </div>
                {doc.data && (
                  <a
                    href={doc.data}
                    download={doc.name || `document-${idx + 1}`}
                    className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded transition-colors"
                  >
                    Download
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Roommates */}
      {tenant.roommates && tenant.roommates.length > 0 && (
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
            <User className="w-4 h-4 mr-2 text-gray-500" />
            Roommates ({tenant.roommates.length})
          </h4>
          <div className="space-y-2">
            {tenant.roommates.map((rm, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-900">{rm.name}</span>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  {rm.email && (
                    <a href={`mailto:${rm.email}`} className="hover:text-blue-600">
                      {rm.email}
                    </a>
                  )}
                  {rm.phone && (
                    <a href={`tel:${rm.phone}`} className="hover:text-blue-600">
                      {rm.phone}
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notes */}
      {tenant.notes && (
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
            <FileText className="w-4 h-4 mr-2 text-gray-500" />
            Notes
          </h4>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{tenant.notes}</p>
        </div>
      )}

      {/* Payment History */}
      <div className="bg-white rounded-lg p-4 border border-gray-200">
        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center justify-between">
          <span className="flex items-center">
            <DollarSign className="w-4 h-4 mr-2 text-gray-500" />
            Payment History ({tenantPayments.length} payments)
          </span>
          <span className="text-green-600 font-medium">
            Total: {formatCurrency(totalPaid)}
          </span>
        </h4>
        {tenantPayments.length === 0 ? (
          <p className="text-sm text-gray-500">No payments recorded during tenancy.</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {tenantPayments.map((payment, idx) => (
              <div
                key={payment.id || idx}
                className="flex items-center justify-between p-2 bg-gray-50 rounded-lg text-sm"
              >
                <div>
                  <span className="font-medium text-gray-900">
                    {formatDisplayDate(payment.date)}
                  </span>
                  <span className="ml-2 text-gray-500 capitalize">
                    {payment.type || 'rent'}
                  </span>
                  {payment.method && (
                    <span className="ml-2 text-gray-400">
                      via {payment.method}
                    </span>
                  )}
                </div>
                <span className="font-medium text-green-600">
                  {formatCurrency(payment.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-between pt-2">
        <button
          onClick={(e) => {
            e.stopPropagation()
            onMoveBackIn()
          }}
          className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
        >
          <MoveRight className="w-4 h-4" />
          <span>Move Back In</span>
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
          className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          <span>Delete Record</span>
        </button>
      </div>
    </div>
  )
}
