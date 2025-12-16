import { useState } from 'react'
import { ChevronDown, ChevronUp, Camera, MessageSquare, AlertCircle } from 'lucide-react'
import ConditionSelector, { ConditionBadge } from './ConditionSelector'
import ComparisonBadge from './ComparisonBadge'

export default function ChecklistItem({
  item,
  value,
  onChange,
  moveInValue = null,
  showComparison = false,
  disabled = false
}) {
  const [isExpanded, setIsExpanded] = useState(false)

  const handleConditionChange = (condition) => {
    onChange({
      ...value,
      condition
    })
  }

  const handleNotesChange = (notes) => {
    onChange({
      ...value,
      notes
    })
  }

  const handlePhotoAdd = (photo) => {
    const photos = value.photos || []
    if (photos.length >= 3) return
    onChange({
      ...value,
      photos: [...photos, photo]
    })
  }

  const handlePhotoRemove = (photoIndex) => {
    const photos = value.photos || []
    onChange({
      ...value,
      photos: photos.filter((_, idx) => idx !== photoIndex)
    })
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be smaller than 5MB')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      handlePhotoAdd({
        id: `photo-${Date.now()}`,
        name: file.name,
        data: event.target.result,
        uploadedAt: new Date().toISOString()
      })
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const hasNotes = value.notes && value.notes.trim().length > 0
  const hasPhotos = value.photos && value.photos.length > 0
  const photoCount = value.photos?.length || 0

  return (
    <div className={`border rounded-lg ${value.condition ? 'border-gray-200' : 'border-gray-100 bg-gray-50'} transition-all`}>
      {/* Main row */}
      <div className="p-3">
        <div className="flex items-center justify-between gap-4">
          {/* Item name and comparison */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-900">{item.name}</span>
              {showComparison && moveInValue?.condition && (
                <ComparisonBadge
                  moveInCondition={moveInValue.condition}
                  moveOutCondition={value.condition}
                />
              )}
            </div>
            {showComparison && moveInValue?.condition && (
              <div className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                Move-in: <ConditionBadge condition={moveInValue.condition} size="sm" />
                {moveInValue.notes && (
                  <span className="italic truncate max-w-[200px]">"{moveInValue.notes}"</span>
                )}
              </div>
            )}
          </div>

          {/* Condition selector */}
          <div className="flex items-center gap-2">
            <ConditionSelector
              value={value.condition}
              onChange={handleConditionChange}
              disabled={disabled}
              compact
            />
          </div>

          {/* Expand button */}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {(hasNotes || hasPhotos) && (
              <span className="flex items-center gap-1 text-xs text-gray-500">
                {hasNotes && <MessageSquare className="w-3 h-3" />}
                {hasPhotos && (
                  <span className="flex items-center">
                    <Camera className="w-3 h-3" />
                    <span className="ml-0.5">{photoCount}</span>
                  </span>
                )}
              </span>
            )}
            {isExpanded ? (
              <ChevronUp className="w-5 h-5" />
            ) : (
              <ChevronDown className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded content */}
      {isExpanded && (
        <div className="px-3 pb-3 border-t border-gray-100 bg-white rounded-b-lg">
          <div className="pt-3 space-y-3">
            {/* Notes */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Notes / Comments
              </label>
              <textarea
                value={value.notes || ''}
                onChange={(e) => handleNotesChange(e.target.value)}
                disabled={disabled}
                placeholder="Add notes about condition, damage, or special observations..."
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none disabled:bg-gray-50"
                rows={2}
              />
            </div>

            {/* Photos */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-gray-700">
                  Photos (max 3)
                </label>
                {photoCount < 3 && !disabled && (
                  <label className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 cursor-pointer">
                    <Camera className="w-3 h-3" />
                    Add Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {hasPhotos ? (
                <div className="flex gap-2 flex-wrap">
                  {value.photos.map((photo, idx) => (
                    <div key={photo.id} className="relative group">
                      <img
                        src={photo.data}
                        alt={`${item.name} photo ${idx + 1}`}
                        className="w-20 h-20 object-cover rounded border border-gray-200"
                      />
                      {!disabled && (
                        <button
                          type="button"
                          onClick={() => handlePhotoRemove(idx)}
                          className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic">No photos added</p>
              )}
            </div>

            {/* Move-in reference (for move-out inspections) */}
            {showComparison && moveInValue && (moveInValue.notes || moveInValue.photos?.length > 0) && (
              <div className="bg-blue-50 rounded-lg p-2 border border-blue-100">
                <div className="text-xs font-medium text-blue-800 mb-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Move-In Reference
                </div>
                {moveInValue.notes && (
                  <p className="text-xs text-blue-700 italic mb-2">"{moveInValue.notes}"</p>
                )}
                {moveInValue.photos?.length > 0 && (
                  <div className="flex gap-1">
                    {moveInValue.photos.map((photo, idx) => (
                      <img
                        key={photo.id}
                        src={photo.data}
                        alt={`Move-in photo ${idx + 1}`}
                        className="w-12 h-12 object-cover rounded border border-blue-200"
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// Compact version for review step
export function ChecklistItemSummary({ item, value, moveInValue = null, showComparison = false }) {
  const hasNotes = value?.notes && value.notes.trim().length > 0
  const hasPhotos = value?.photos && value.photos.length > 0

  return (
    <div className="flex items-center justify-between py-1.5 border-b border-gray-100 last:border-0">
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <span className="text-sm text-gray-700">{item.name}</span>
        {hasNotes && <MessageSquare className="w-3 h-3 text-gray-400" />}
        {hasPhotos && (
          <span className="flex items-center text-gray-400">
            <Camera className="w-3 h-3" />
            <span className="text-xs ml-0.5">{value.photos.length}</span>
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        {showComparison && moveInValue?.condition && (
          <>
            <ConditionBadge condition={moveInValue.condition} size="sm" />
            <span className="text-gray-400">→</span>
          </>
        )}
        <ConditionBadge condition={value?.condition} size="sm" />
        {showComparison && moveInValue?.condition && value?.condition && (
          <ComparisonBadge
            moveInCondition={moveInValue.condition}
            moveOutCondition={value.condition}
            compact
          />
        )}
      </div>
    </div>
  )
}
