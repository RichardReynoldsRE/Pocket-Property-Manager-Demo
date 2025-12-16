import { useState, useMemo } from 'react'
import { useApp } from '../../contexts/AppContext'
import Modal from '../common/Modal'
import {
  X, Phone, Mail, Home, Calendar, DollarSign, Users,
  FileText, CheckCircle, XCircle, Edit, AlertTriangle,
  ChevronLeft, ChevronRight, Image as ImageIcon, LogOut,
  Plus, Trash2, Shield, ChevronDown, ChevronUp, ClipboardCheck, Printer
} from 'lucide-react'
import { formatDisplayDate } from '../../utils/helpers'
import { formatCurrency } from '../../utils/calculations'
import MoveOutForm from './MoveOutForm'
import DepositDeductionForm from './DepositDeductionForm'
import { printInspection } from '../Tools/MoveInOutChecklist/utils/printGenerator'
import useDynamicRooms from '../Tools/MoveInOutChecklist/hooks/useDynamicRooms'

export default function TenantDetailView({ isOpen, onClose, unitId, onEdit }) {
  const { properties, tenants, payments, updateTenant } = useApp()
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)
  const [showMoveOutForm, setShowMoveOutForm] = useState(false)
  const [showDeductionForm, setShowDeductionForm] = useState(false)
  const [editingDeduction, setEditingDeduction] = useState(null)
  const [depositSectionOpen, setDepositSectionOpen] = useState(true)
  const [inspectionSectionOpen, setInspectionSectionOpen] = useState(true)

  if (!unitId) return null

  const tenant = tenants[unitId]
  if (!tenant) return null

  const property = properties.find(p => p.units?.some(u => u.id === unitId))
  const unit = property?.units?.find(u => u.id === unitId)

  // Get dynamic sections for printing inspections
  const sections = useDynamicRooms(unit || { beds: 1, baths: 1 })

  // Get inspections for this tenant
  const tenantInspections = tenant.inspections || []
  const sortedInspections = [...tenantInspections].sort((a, b) =>
    new Date(b.createdAt) - new Date(a.createdAt)
  )

  // Get payments for this tenant
  const tenantPayments = Object.values(payments).filter(p => p.unitId === unitId)
  const sortedPayments = [...tenantPayments].sort((a, b) =>
    new Date(b.date) - new Date(a.date)
  )

  // Calculate payment stats
  const totalPaid = tenantPayments.reduce((sum, p) => sum + p.amount, 0)
  const lastPayment = sortedPayments[0]

  // Check if lease is expiring soon
  let leaseExpiringSoon = false
  let daysUntilExpiry = 0
  if (tenant.leaseType === 'fixed' && tenant.leaseEnd) {
    const endDate = new Date(tenant.leaseEnd)
    const today = new Date()
    daysUntilExpiry = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24))
    leaseExpiringSoon = daysUntilExpiry > 0 && daysUntilExpiry <= 60
  }

  // Security deposit calculations
  const depositDeductions = tenant.depositDeductions || []
  const totalDeductions = depositDeductions.reduce((sum, d) => sum + (d.amount || 0), 0)
  const depositAmount = tenant.securityDeposit || 0
  const refundAmount = Math.max(0, depositAmount - totalDeductions)

  // Deduction handlers
  const handleAddDeduction = (deduction) => {
    const newDeductions = [...depositDeductions, deduction]
    updateTenant(unitId, { depositDeductions: newDeductions })
  }

  const handleEditDeduction = (deduction) => {
    const newDeductions = depositDeductions.map(d =>
      d.id === deduction.id ? deduction : d
    )
    updateTenant(unitId, { depositDeductions: newDeductions })
    setEditingDeduction(null)
  }

  const handleDeleteDeduction = (deductionId) => {
    if (!confirm('Are you sure you want to delete this deduction?')) return
    const newDeductions = depositDeductions.filter(d => d.id !== deductionId)
    updateTenant(unitId, { depositDeductions: newDeductions })
  }

  const getCategoryLabel = (categoryId) => {
    const categories = {
      'damage': 'Damage Repair',
      'cleaning': 'Cleaning',
      'unpaid-rent': 'Unpaid Rent',
      'utilities': 'Unpaid Utilities',
      'other': 'Other'
    }
    return categories[categoryId] || categoryId
  }

  // Photo navigation
  const hasPhotos = tenant.photos && tenant.photos.length > 0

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
    <Modal isOpen={isOpen} onClose={onClose} title="Tenant Details" size="xl">
      <div className="space-y-6">
        {/* Header with Property/Unit Info */}
        {property && unit && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-lg font-bold text-blue-900">{property.address}</div>
                <div className="text-sm text-blue-700 mt-1">
                  Unit: {unit.unit} • {unit.beds} bed, {unit.baths} bath • {formatCurrency(unit.rent, false)}/mo
                </div>
              </div>
              {leaseExpiringSoon && (
                <span className="px-3 py-1 bg-orange-500 text-white text-xs font-semibold rounded-full flex items-center space-x-1">
                  <AlertTriangle className="w-3 h-3" />
                  <span>Expires in {daysUntilExpiry} days</span>
                </span>
              )}
            </div>
          </div>
        )}

        {/* Scheduled Move-Out Alert */}
        {tenant.scheduledMoveOut && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <LogOut className="w-5 h-5 text-orange-600 mt-0.5" />
              <div>
                <div className="font-medium text-orange-800">
                  Scheduled Move-Out: {formatDisplayDate(tenant.scheduledMoveOut.moveOutDate)}
                </div>
                {tenant.scheduledMoveOut.reason && (
                  <div className="text-sm text-orange-700 mt-1">
                    Reason: {tenant.scheduledMoveOut.reason.replace(/-/g, ' ')}
                  </div>
                )}
                <div className="text-sm text-orange-600 mt-1">
                  Tenant will be archived automatically on move-out date.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tenant Name and Basic Info */}
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">{tenant.name}</h3>
            {tenant.roommates && tenant.roommates.length > 0 && (
              <p className="text-sm text-gray-600 mt-1">
                +{tenant.roommates.length} roommate{tenant.roommates.length > 1 ? 's' : ''}
              </p>
            )}
          </div>
          <button
            onClick={onEdit}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Edit className="w-4 h-4" />
            <span>Edit</span>
          </button>
        </div>

        {/* Contact Information */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h4>
          <div className="space-y-3">
            {tenant.phone && (
              <div className="flex items-center text-gray-700">
                <Phone className="w-5 h-5 mr-3 text-gray-400" />
                <a href={`tel:${tenant.phone}`} className="hover:text-blue-600">
                  {tenant.phone}
                </a>
              </div>
            )}
            {tenant.email && (
              <div className="flex items-center text-gray-700">
                <Mail className="w-5 h-5 mr-3 text-gray-400" />
                <a href={`mailto:${tenant.email}`} className="hover:text-blue-600">
                  {tenant.email}
                </a>
              </div>
            )}
            {!tenant.phone && !tenant.email && (
              <p className="text-sm text-gray-500 italic">No contact information provided</p>
            )}
          </div>
        </div>

        {/* Photos */}
        {hasPhotos && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">
              Photos ({tenant.photos.length})
            </h4>
            <div className="relative">
              <img
                src={tenant.photos[currentPhotoIndex].data}
                alt={tenant.photos[currentPhotoIndex].name}
                className="w-full h-96 object-cover rounded-lg border border-gray-300"
              />

              {tenant.photos.length > 1 && (
                <>
                  <button
                    onClick={prevPhoto}
                    className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-white/90 hover:bg-white rounded-full shadow-lg transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5 text-gray-800" />
                  </button>
                  <button
                    onClick={nextPhoto}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white/90 hover:bg-white rounded-full shadow-lg transition-colors"
                  >
                    <ChevronRight className="w-5 h-5 text-gray-800" />
                  </button>

                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/60 text-white text-sm rounded-full">
                    {currentPhotoIndex + 1} / {tenant.photos.length}
                  </div>
                </>
              )}
            </div>

            {/* Photo Thumbnails */}
            {tenant.photos.length > 1 && (
              <div className="grid grid-cols-5 gap-2 mt-3">
                {tenant.photos.map((photo, index) => (
                  <button
                    key={photo.id}
                    onClick={() => setCurrentPhotoIndex(index)}
                    className={`aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                      index === currentPhotoIndex
                        ? 'border-blue-500 ring-2 ring-blue-200'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <img
                      src={photo.data}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Lease Information */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Lease Information</h4>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-700">Lease Status</span>
              {tenant.hasLease ? (
                <span className="flex items-center text-green-600">
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Has Lease
                </span>
              ) : (
                <span className="flex items-center text-red-600">
                  <XCircle className="w-5 h-5 mr-2" />
                  No Lease
                </span>
              )}
            </div>

            {tenant.hasLease && (
              <>
                <InfoRow
                  label="Lease Type"
                  value={tenant.leaseType === 'fixed' ? 'Fixed-term' : 'Month-to-Month'}
                />
                {tenant.leaseStart && (
                  <InfoRow
                    label="Start Date"
                    value={formatDisplayDate(tenant.leaseStart)}
                  />
                )}
                {tenant.leaseType === 'fixed' && tenant.leaseEnd && (
                  <InfoRow
                    label="End Date"
                    value={formatDisplayDate(tenant.leaseEnd)}
                    valueClass={leaseExpiringSoon ? 'text-orange-600 font-semibold' : ''}
                  />
                )}
              </>
            )}
          </div>
        </div>

        {/* Security Deposit Section */}
        {depositAmount > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <button
              onClick={() => setDepositSectionOpen(!depositSectionOpen)}
              className="w-full px-6 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-blue-600" />
                <h4 className="text-lg font-semibold text-gray-900">Security Deposit</h4>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-600">
                  {formatCurrency(depositAmount)}
                </span>
                {depositSectionOpen ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </div>
            </button>

            {depositSectionOpen && (
              <div className="p-6 space-y-4">
                {/* Deposit Summary */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="text-xs text-blue-600 font-medium">Original Deposit</div>
                    <div className="text-lg font-bold text-blue-900">{formatCurrency(depositAmount)}</div>
                  </div>
                  <div className="p-3 bg-red-50 rounded-lg">
                    <div className="text-xs text-red-600 font-medium">Deductions</div>
                    <div className="text-lg font-bold text-red-900">-{formatCurrency(totalDeductions)}</div>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="text-xs text-green-600 font-medium">Refund Due</div>
                    <div className="text-lg font-bold text-green-900">{formatCurrency(refundAmount)}</div>
                  </div>
                </div>

                {/* Deductions List */}
                {depositDeductions.length > 0 ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h5 className="text-sm font-semibold text-gray-700">Deductions ({depositDeductions.length})</h5>
                    </div>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {depositDeductions.map(deduction => (
                        <div
                          key={deduction.id}
                          className="flex items-start justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs px-2 py-0.5 bg-gray-200 text-gray-700 rounded-full">
                                {getCategoryLabel(deduction.category)}
                              </span>
                              <span className="font-semibold text-gray-900">
                                {formatCurrency(deduction.amount)}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{deduction.description}</p>
                            {deduction.photos && deduction.photos.length > 0 && (
                              <div className="flex gap-1 mt-2">
                                {deduction.photos.map(photo => (
                                  <img
                                    key={photo.id}
                                    src={photo.data}
                                    alt="Evidence"
                                    className="w-10 h-10 object-cover rounded border border-gray-300"
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-1 ml-3">
                            <button
                              onClick={() => {
                                setEditingDeduction(deduction)
                                setShowDeductionForm(true)
                              }}
                              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                              title="Edit"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteDeduction(deduction.id)}
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    <Shield className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm">No deductions recorded</p>
                  </div>
                )}

                {/* Add Deduction Button */}
                <button
                  onClick={() => {
                    setEditingDeduction(null)
                    setShowDeductionForm(true)
                  }}
                  className="w-full py-2 px-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Deduction
                </button>

                {/* Maine Law Notice */}
                <div className="bg-amber-50 rounded-lg p-3 border border-amber-200">
                  <p className="text-xs text-amber-800">
                    <strong>Maine Law:</strong> Security deposit must be returned within 30 days of move-out
                    with an itemized statement of any deductions. Deductions must be for actual damages
                    beyond normal wear and tear, unpaid rent, or other permitted charges.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Inspection History */}
        {tenantInspections.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <button
              onClick={() => setInspectionSectionOpen(!inspectionSectionOpen)}
              className="w-full px-6 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center gap-3">
                <ClipboardCheck className="w-5 h-5 text-blue-600" />
                <h4 className="text-lg font-semibold text-gray-900">Inspection History</h4>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-600">
                  {tenantInspections.length} inspection{tenantInspections.length !== 1 ? 's' : ''}
                </span>
                {inspectionSectionOpen ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </div>
            </button>

            {inspectionSectionOpen && (
              <div className="p-6 space-y-3">
                {sortedInspections.map(inspection => {
                  const moveInInspection = inspection.type === 'move-out'
                    ? tenantInspections.find(i => i.id === inspection.moveInInspectionId)
                    : null

                  return (
                    <div
                      key={inspection.id}
                      className="flex items-start justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${
                          inspection.type === 'move-in' ? 'bg-green-100' : 'bg-blue-100'
                        }`}>
                          <ClipboardCheck className={`w-4 h-4 ${
                            inspection.type === 'move-in' ? 'text-green-600' : 'text-blue-600'
                          }`} />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">
                            {inspection.type === 'move-in' ? 'Move-In' : 'Move-Out'} Inspection
                          </div>
                          <div className="text-sm text-gray-600">
                            {formatDisplayDate(inspection.inspectionDate)}
                          </div>
                          {inspection.conductedBy && (
                            <div className="text-xs text-gray-500 mt-1">
                              Conducted by: {inspection.conductedBy}
                            </div>
                          )}
                          {inspection.comparisonSummary?.degradedItems > 0 && (
                            <div className="mt-1 text-xs text-red-600 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              {inspection.comparisonSummary.degradedItems} items degraded
                              {inspection.comparisonSummary.totalSuggestedAmount > 0 && (
                                <span>• ${inspection.comparisonSummary.totalSuggestedAmount} suggested deductions</span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => printInspection({
                          inspectionData: inspection,
                          sections,
                          tenant,
                          property,
                          unit,
                          moveInInspection,
                          comparisonSummary: inspection.comparisonSummary
                        })}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Printer className="w-4 h-4" />
                        Print
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* Roommates */}
        {tenant.roommates && tenant.roommates.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">
              Roommates ({tenant.roommates.length})
            </h4>
            <div className="space-y-3">
              {tenant.roommates.map((roommate, idx) => (
                <div key={idx} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                  <Users className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{roommate.name}</div>
                    <div className="space-y-1 mt-1">
                      {roommate.email && (
                        <div className="text-sm text-gray-600">
                          <a href={`mailto:${roommate.email}`} className="hover:text-blue-600">
                            {roommate.email}
                          </a>
                        </div>
                      )}
                      {roommate.phone && (
                        <div className="text-sm text-gray-600">
                          <a href={`tel:${roommate.phone}`} className="hover:text-blue-600">
                            {roommate.phone}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Payment History */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Payment History</h4>

          {tenantPayments.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="p-3 bg-green-50 rounded-lg">
                  <div className="text-sm text-gray-600">Total Paid</div>
                  <div className="text-xl font-bold text-green-600">
                    {formatCurrency(totalPaid)}
                  </div>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="text-sm text-gray-600">Last Payment</div>
                  <div className="text-xl font-bold text-blue-600">
                    {lastPayment ? formatCurrency(lastPayment.amount) : 'N/A'}
                  </div>
                  {lastPayment && (
                    <div className="text-xs text-gray-500 mt-1">
                      {formatDisplayDate(lastPayment.date)}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {sortedPayments.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    <div>
                      <div className="font-medium text-gray-900">
                        {formatCurrency(payment.amount)}
                      </div>
                      <div className="text-sm text-gray-600">
                        {formatDisplayDate(payment.date)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-600">{payment.method || 'N/A'}</div>
                      {payment.notes && (
                        <div className="text-xs text-gray-500">{payment.notes}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <DollarSign className="w-12 h-12 mx-auto mb-2 text-gray-400" />
              <p>No payment history</p>
            </div>
          )}
        </div>

        {/* Documents */}
        {tenant.documents && tenant.documents.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">
              Documents ({tenant.documents.length})
            </h4>
            <div className="space-y-2">
              {tenant.documents.map((doc, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-gray-400" />
                    <div>
                      <div className="font-medium text-gray-900">{doc.name}</div>
                      <div className="text-xs text-gray-500">{doc.type || 'Document'}</div>
                    </div>
                  </div>
                  <a
                    href={doc.data}
                    download={doc.name}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Download
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        {tenant.notes && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Notes</h4>
            <p className="text-gray-700 whitespace-pre-wrap">{tenant.notes}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between pt-4 border-t border-gray-200">
          <button
            onClick={() => setShowMoveOutForm(true)}
            className="flex items-center space-x-2 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Move Out</span>
          </button>
          <button
            onClick={onClose}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>
      </div>

      {/* Move Out Form */}
      <MoveOutForm
        isOpen={showMoveOutForm}
        onClose={() => {
          setShowMoveOutForm(false)
          onClose() // Also close the detail view after move-out
        }}
        unitId={unitId}
        tenant={tenant}
        unit={unit}
        property={property}
      />

      {/* Deposit Deduction Form */}
      <DepositDeductionForm
        isOpen={showDeductionForm}
        onClose={() => {
          setShowDeductionForm(false)
          setEditingDeduction(null)
        }}
        onSave={editingDeduction ? handleEditDeduction : handleAddDeduction}
        existingDeduction={editingDeduction}
        maxAmount={refundAmount + (editingDeduction?.amount || 0)}
      />
    </Modal>
  )
}

// Info Row Component
function InfoRow({ label, value, valueClass = 'text-gray-900' }) {
  return (
    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
      <span className="text-sm text-gray-600">{label}</span>
      <span className={`text-sm font-semibold ${valueClass}`}>{value}</span>
    </div>
  )
}
