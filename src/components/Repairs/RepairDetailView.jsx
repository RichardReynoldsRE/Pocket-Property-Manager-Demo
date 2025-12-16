import { useState } from 'react'
import { useApp } from '../../contexts/AppContext'
import Modal from '../common/Modal'
import {
  X, Home, Calendar, DollarSign, AlertTriangle, CheckCircle,
  Clock, Edit, ChevronLeft, ChevronRight, FileText, Trash2
} from 'lucide-react'
import { formatCurrency } from '../../utils/calculations'
import { formatDisplayDate } from '../../utils/helpers'

export default function RepairDetailView({ isOpen, onClose, repairId, onEdit, onDelete }) {
  const { properties, repairs } = useApp()
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)
  const [activePhotoCategory, setActivePhotoCategory] = useState('before')

  if (!repairId) return null

  const repair = repairs.find(r => r.id === repairId)
  if (!repair) return null

  const property = properties.find(p => p.units?.some(u => u.id === repair.unitId))
  const unit = property?.units?.find(u => u.id === repair.unitId)

  // Helper to normalize photos to categorized structure (backwards compatibility)
  const normalizePhotos = (photos) => {
    if (!photos) return { before: [], during: [], after: [] }
    // Already categorized
    if (photos.before || photos.during || photos.after) {
      return {
        before: photos.before || [],
        during: photos.during || [],
        after: photos.after || []
      }
    }
    // Old flat array format - treat as "before" photos
    if (Array.isArray(photos)) {
      return { before: photos, during: [], after: [] }
    }
    return { before: [], during: [], after: [] }
  }

  const categorizedPhotos = normalizePhotos(repair.photos)

  const statusConfig = {
    'Pending': {
      badge: 'bg-yellow-100 text-yellow-800',
      icon: Clock,
      color: 'text-yellow-600',
      label: 'Pending'
    },
    'In Progress': {
      badge: 'bg-blue-100 text-blue-800',
      icon: AlertTriangle,
      color: 'text-blue-600',
      label: 'In Progress'
    },
    'Completed': {
      badge: 'bg-green-100 text-green-800',
      icon: CheckCircle,
      color: 'text-green-600',
      label: 'Completed'
    }
  }

  const config = statusConfig[repair.status] || statusConfig['Pending']
  const StatusIcon = config.icon

  const totalPhotoCount = categorizedPhotos.before.length + categorizedPhotos.during.length + categorizedPhotos.after.length
  const hasPhotos = totalPhotoCount > 0
  const hasDocuments = repair.documents && repair.documents.length > 0

  // Get current category's photos
  const currentCategoryPhotos = categorizedPhotos[activePhotoCategory] || []

  const nextPhoto = () => {
    if (currentCategoryPhotos.length > 0) {
      setCurrentPhotoIndex((prev) => (prev + 1) % currentCategoryPhotos.length)
    }
  }

  const prevPhoto = () => {
    if (currentCategoryPhotos.length > 0) {
      setCurrentPhotoIndex((prev) => (prev - 1 + currentCategoryPhotos.length) % currentCategoryPhotos.length)
    }
  }

  // Reset photo index when category changes
  const handleCategoryChange = (category) => {
    setActivePhotoCategory(category)
    setCurrentPhotoIndex(0)
  }

  // Photo category config
  const categoryConfig = {
    before: { label: 'Before', color: 'red', bgColor: 'bg-red-100', textColor: 'text-red-800', borderColor: 'border-red-500' },
    during: { label: 'During', color: 'yellow', bgColor: 'bg-yellow-100', textColor: 'text-yellow-800', borderColor: 'border-yellow-500' },
    after: { label: 'After', color: 'green', bgColor: 'bg-green-100', textColor: 'text-green-800', borderColor: 'border-green-500' }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Repair Details" size="xl">
      <div className="space-y-6">
        {/* Header with Property/Unit Info */}
        {property && unit && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-bold text-blue-900">{property.address}</div>
                <div className="text-sm text-blue-700 mt-1">Unit: {unit.unit}</div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={onEdit}
                  className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Edit className="w-4 h-4" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => onDelete && onDelete(repair)}
                  className="flex items-center space-x-2 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Issue and Status */}
        <div>
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">{repair.description}</h3>
              <div className="flex items-center space-x-3">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config.badge}`}>
                  <StatusIcon className="w-4 h-4 mr-1" />
                  {config.label}
                </span>
                {repair.priority && (
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    repair.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                    repair.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                    repair.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {repair.priority.charAt(0).toUpperCase() + repair.priority.slice(1)} Priority
                  </span>
                )}
              </div>
            </div>
          </div>

          {repair.notes && (
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-gray-700">{repair.notes}</p>
            </div>
          )}
        </div>

        {/* Key Details */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InfoCard
            icon={Calendar}
            label="Reported Date"
            value={formatDisplayDate(repair.date)}
          />
          {repair.cost > 0 && (
            <InfoCard
              icon={DollarSign}
              label="Cost"
              value={formatCurrency(repair.cost, false)}
            />
          )}
          {repair.vendor && (
            <InfoCard
              icon={Home}
              label="Vendor"
              value={repair.vendor}
            />
          )}
        </div>

        {/* Photos - Categorized */}
        {hasPhotos && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">
              Photos ({totalPhotoCount})
            </h4>

            {/* Category Tabs */}
            <div className="flex space-x-2 mb-4">
              {['before', 'during', 'after'].map((cat) => {
                const catConfig = categoryConfig[cat]
                const count = categorizedPhotos[cat].length
                return (
                  <button
                    key={cat}
                    onClick={() => handleCategoryChange(cat)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                      activePhotoCategory === cat
                        ? `${catConfig.bgColor} ${catConfig.textColor} border-2 ${catConfig.borderColor}`
                        : 'bg-gray-100 text-gray-600 border-2 border-transparent hover:bg-gray-200'
                    }`}
                  >
                    <span>{catConfig.label}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      activePhotoCategory === cat ? 'bg-white/50' : 'bg-gray-200'
                    }`}>
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Photo Display */}
            {currentCategoryPhotos.length > 0 ? (
              <>
                <div className="relative">
                  <img
                    src={currentCategoryPhotos[currentPhotoIndex]?.data}
                    alt={currentCategoryPhotos[currentPhotoIndex]?.name}
                    className="w-full h-96 object-cover rounded-lg border border-gray-300"
                  />

                  {currentCategoryPhotos.length > 1 && (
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
                        {currentPhotoIndex + 1} / {currentCategoryPhotos.length}
                      </div>
                    </>
                  )}

                  {/* Category Badge */}
                  <div className={`absolute top-4 left-4 px-3 py-1 rounded-full text-sm font-medium ${categoryConfig[activePhotoCategory].bgColor} ${categoryConfig[activePhotoCategory].textColor}`}>
                    {categoryConfig[activePhotoCategory].label} Work
                  </div>
                </div>

                {/* Photo Thumbnails */}
                {currentCategoryPhotos.length > 1 && (
                  <div className="grid grid-cols-5 gap-2 mt-3">
                    {currentCategoryPhotos.map((photo, index) => (
                      <button
                        key={photo.id}
                        onClick={() => setCurrentPhotoIndex(index)}
                        className={`aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                          index === currentPhotoIndex
                            ? `${categoryConfig[activePhotoCategory].borderColor} ring-2 ring-opacity-50`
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
              </>
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-gray-500">No {categoryConfig[activePhotoCategory].label.toLowerCase()} photos uploaded</p>
              </div>
            )}
          </div>
        )}

        {/* Documents */}
        {hasDocuments && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">
              Documents ({repair.documents.length})
            </h4>
            <div className="space-y-2">
              {repair.documents.map((doc, idx) => (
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

        {/* Empty State */}
        {!hasPhotos && !hasDocuments && !repair.vendor && !repair.cost && (
          <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
            <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No additional details available</p>
            <p className="text-sm text-gray-500 mt-1">Edit the repair to add photos, documents, or vendor info</p>
          </div>
        )}

        {/* Close Button */}
        <div className="flex justify-end pt-4 border-t border-gray-200">
          <button
            onClick={onClose}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>
      </div>
    </Modal>
  )
}

// Info Card Component
function InfoCard({ icon: Icon, label, value }) {
  return (
    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
      <div className="flex items-center space-x-2 mb-2">
        <Icon className="w-4 h-4 text-gray-400" />
        <div className="text-xs text-gray-600">{label}</div>
      </div>
      <div className="text-lg font-bold text-gray-900">{value}</div>
    </div>
  )
}
