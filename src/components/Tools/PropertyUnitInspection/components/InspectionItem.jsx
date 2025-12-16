import { useState, useRef } from 'react'
import { Camera, X, ChevronDown, ChevronUp } from 'lucide-react'
import StatusSelector from './StatusSelector'

/**
 * Individual inspection item with status, notes/action description, and photos
 * @param {Object} item - Item definition (id, name, description)
 * @param {Object} data - Current item data (status, notes/actionNeeded, photos)
 * @param {Function} onChange - Callback when data changes
 * @param {string} type - 'property' or 'unit' (affects status options and field names)
 */
export default function InspectionItem({ item, data = {}, onChange, type = 'property' }) {
  const [expanded, setExpanded] = useState(false)
  const fileInputRef = useRef(null)

  const status = data.status || ''
  const textField = type === 'property' ? 'actionNeeded' : 'notes'
  const textValue = data[textField] || ''
  const photos = data.photos || []

  const handleStatusChange = (newStatus) => {
    onChange({
      ...data,
      status: newStatus
    })
    // Auto-expand if action needed/needs attention selected
    if (newStatus === 'action-needed' || newStatus === 'needs-attention') {
      setExpanded(true)
    }
  }

  const handleTextChange = (e) => {
    onChange({
      ...data,
      [textField]: e.target.value
    })
  }

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return

    files.forEach(file => {
      const reader = new FileReader()
      reader.onload = (event) => {
        const newPhoto = {
          id: `photo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: file.name,
          data: event.target.result,
          uploadedAt: new Date().toISOString()
        }
        onChange({
          ...data,
          photos: [...(data.photos || []), newPhoto]
        })
      }
      reader.readAsDataURL(file)
    })

    // Reset input
    e.target.value = ''
  }

  const handleRemovePhoto = (photoId) => {
    onChange({
      ...data,
      photos: (data.photos || []).filter(p => p.id !== photoId)
    })
  }

  const showDetails = status === 'action-needed' || status === 'needs-attention' || textValue || photos.length > 0

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      {/* Main row */}
      <div className="p-4 bg-white">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="font-medium text-gray-900">{item.name}</div>
            {item.description && (
              <div className="text-sm text-gray-500 mt-0.5">{item.description}</div>
            )}
          </div>
          <div className="flex-shrink-0">
            <StatusSelector
              value={status}
              onChange={handleStatusChange}
              type={type}
            />
          </div>
        </div>

        {/* Expand toggle for details */}
        {(status || showDetails) && (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="mt-3 flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
          >
            {expanded ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Hide details
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                {photos.length > 0 ? `${photos.length} photo${photos.length !== 1 ? 's' : ''}` : 'Add details'}
                {textValue && ' / notes'}
              </>
            )}
          </button>
        )}
      </div>

      {/* Expandable details section */}
      {expanded && (
        <div className="px-4 pb-4 pt-2 bg-gray-50 border-t border-gray-100 space-y-3">
          {/* Notes/Action needed textarea */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {type === 'property' ? 'Action Needed / Description' : 'Notes'}
            </label>
            <textarea
              value={textValue}
              onChange={handleTextChange}
              placeholder={type === 'property'
                ? 'Describe what action is needed...'
                : 'Add any notes about this item...'
              }
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
            />
          </div>

          {/* Photo upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Photos
            </label>

            {/* Photo grid */}
            {photos.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-2">
                {photos.map(photo => (
                  <div key={photo.id} className="relative aspect-square group">
                    <img
                      src={photo.data}
                      alt={photo.name}
                      className="w-full h-full object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(photo.id)}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Upload button */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Camera className="w-4 h-4" />
              Add Photo
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
