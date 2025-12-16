import { useState } from 'react'
import Modal from '../common/Modal'
import { X, ChevronLeft, ChevronRight, DollarSign, Home, Maximize, Users, ExternalLink } from 'lucide-react'
import { formatCurrency } from '../../utils/calculations'

export default function UnitDetailView({ isOpen, onClose, unit, property, tenant, onViewTenant }) {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)

  if (!unit) return null

  const hasPhotos = unit.photos && unit.photos.length > 0
  const hasFloorPlan = !!unit.floorPlan
  const hasFeatures = (unit.features && unit.features.length > 0) || (unit.customFeatures && unit.customFeatures.length > 0)

  const nextPhoto = () => {
    if (hasPhotos) {
      setCurrentPhotoIndex((prev) => (prev + 1) % unit.photos.length)
    }
  }

  const prevPhoto = () => {
    if (hasPhotos) {
      setCurrentPhotoIndex((prev) => (prev - 1 + unit.photos.length) % unit.photos.length)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Unit Details" size="xl">
      <div className="space-y-6">
        {/* Header Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                {unit.building && `${unit.building} - `}{unit.unit}
              </h3>
              {property && (
                <p className="text-sm text-gray-600 mt-1">{property.address}</p>
              )}
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-900">
                {formatCurrency(unit.rent, false)}<span className="text-sm font-normal">/mo</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tenant Information */}
        {tenant ? (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <Users className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-green-900">Current Tenant</div>
                  <div className="font-bold text-gray-900 mt-1">{tenant.name}</div>
                  {tenant.email && (
                    <div className="text-sm text-gray-600 mt-1">{tenant.email}</div>
                  )}
                  {tenant.phone && (
                    <div className="text-sm text-gray-600">{tenant.phone}</div>
                  )}
                </div>
              </div>
              {onViewTenant && (
                <button
                  onClick={onViewTenant}
                  className="flex items-center space-x-2 px-3 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <span>View Details</span>
                  <ExternalLink className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
            <div className="text-sm text-gray-500">No tenant currently assigned to this unit</div>
          </div>
        )}

        {/* Basic Info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <InfoCard label="Bedrooms" value={unit.beds} />
          <InfoCard label="Bathrooms" value={unit.baths} />
          <InfoCard label="Square Feet" value={unit.sqft || 'N/A'} />
          <InfoCard label="Monthly Rent" value={formatCurrency(unit.rent, false)} />
        </div>

        {/* Photos */}
        {hasPhotos && (
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-3">Photos ({unit.photos.length})</h4>
            <div className="relative">
              <img
                src={unit.photos[currentPhotoIndex].data}
                alt={unit.photos[currentPhotoIndex].name}
                className="w-full h-96 object-cover rounded-lg border border-gray-300"
              />

              {unit.photos.length > 1 && (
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
                    {currentPhotoIndex + 1} / {unit.photos.length}
                  </div>
                </>
              )}
            </div>

            {/* Photo Thumbnails */}
            {unit.photos.length > 1 && (
              <div className="grid grid-cols-5 gap-2 mt-3">
                {unit.photos.map((photo, index) => (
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

        {/* Floor Plan */}
        {hasFloorPlan && (
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-3">Floor Plan</h4>
            <div className="border border-gray-300 rounded-lg overflow-hidden bg-gray-50">
              <img
                src={unit.floorPlan.data}
                alt="Floor Plan"
                className="w-full max-h-96 object-contain"
              />
            </div>
          </div>
        )}

        {/* Features & Amenities */}
        {hasFeatures && (
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-3">Features & Amenities</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {unit.features?.map((feature, index) => (
                <div
                  key={index}
                  className="flex items-center space-x-2 px-3 py-2 bg-blue-50 text-blue-800 rounded-lg text-sm"
                >
                  <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
                  <span>{feature}</span>
                </div>
              ))}
              {unit.customFeatures?.map((feature, index) => (
                <div
                  key={`custom-${index}`}
                  className="flex items-center space-x-2 px-3 py-2 bg-purple-50 text-purple-800 rounded-lg text-sm"
                >
                  <div className="w-1.5 h-1.5 bg-purple-600 rounded-full" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!hasPhotos && !hasFloorPlan && !hasFeatures && (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <Home className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No additional details available for this unit</p>
            <p className="text-sm text-gray-500 mt-1">Edit the unit to add photos, floor plan, and features</p>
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
function InfoCard({ label, value }) {
  return (
    <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
      <div className="text-xs text-gray-600 mb-1">{label}</div>
      <div className="text-lg font-bold text-gray-900">{value}</div>
    </div>
  )
}
