import { useRef } from 'react'
import { Camera, X, Image, Plus } from 'lucide-react'

export default function ItemPhotoUploader({
  photos = [],
  maxPhotos = 3,
  onAdd,
  onRemove,
  disabled = false,
  compact = false
}) {
  const fileInputRef = useRef(null)

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be smaller than 5MB')
      return
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    // Read and convert to base64
    const reader = new FileReader()
    reader.onload = (event) => {
      const photo = {
        id: `photo-${Date.now()}`,
        name: file.name,
        data: event.target.result,
        uploadedAt: new Date().toISOString()
      }
      onAdd(photo)
    }
    reader.readAsDataURL(file)

    // Reset input
    e.target.value = ''
  }

  const handleClick = () => {
    if (photos.length < maxPhotos && !disabled) {
      fileInputRef.current?.click()
    }
  }

  const canAddMore = photos.length < maxPhotos && !disabled

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        {/* Thumbnails */}
        {photos.map((photo, idx) => (
          <div key={photo.id} className="relative group">
            <img
              src={photo.data}
              alt={`Photo ${idx + 1}`}
              className="w-10 h-10 object-cover rounded border border-gray-200"
            />
            {!disabled && (
              <button
                type="button"
                onClick={() => onRemove(idx)}
                className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                ×
              </button>
            )}
          </div>
        ))}

        {/* Add button */}
        {canAddMore && (
          <button
            type="button"
            onClick={handleClick}
            className="w-10 h-10 border-2 border-dashed border-gray-300 rounded flex items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Photo grid */}
      <div className="grid grid-cols-3 gap-3">
        {photos.map((photo, idx) => (
          <div key={photo.id} className="relative group aspect-square">
            <img
              src={photo.data}
              alt={`Photo ${idx + 1}`}
              className="w-full h-full object-cover rounded-lg border border-gray-200"
            />
            {!disabled && (
              <button
                type="button"
                onClick={() => onRemove(idx)}
                className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <div className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-black/50 rounded text-white text-xs">
              {idx + 1}/{maxPhotos}
            </div>
          </div>
        ))}

        {/* Empty slots */}
        {Array.from({ length: maxPhotos - photos.length }).map((_, idx) => (
          <button
            key={`empty-${idx}`}
            type="button"
            onClick={handleClick}
            disabled={!canAddMore}
            className={`aspect-square border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-1 transition-colors ${
              canAddMore
                ? 'border-gray-300 hover:border-blue-400 hover:bg-blue-50 cursor-pointer'
                : 'border-gray-200 bg-gray-50 cursor-not-allowed'
            }`}
          >
            {canAddMore ? (
              <>
                <Camera className="w-6 h-6 text-gray-400" />
                <span className="text-xs text-gray-500">Add Photo</span>
              </>
            ) : (
              <Image className="w-6 h-6 text-gray-300" />
            )}
          </button>
        ))}
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Help text */}
      <p className="text-xs text-gray-500 text-center">
        {photos.length}/{maxPhotos} photos • Max 5MB per image
      </p>
    </div>
  )
}

// Photo gallery viewer for review
export function PhotoGallery({ photos, title }) {
  if (!photos || photos.length === 0) return null

  return (
    <div className="space-y-2">
      {title && (
        <div className="text-xs font-medium text-gray-700">{title}</div>
      )}
      <div className="flex gap-2 flex-wrap">
        {photos.map((photo, idx) => (
          <img
            key={photo.id}
            src={photo.data}
            alt={`Photo ${idx + 1}`}
            className="w-16 h-16 object-cover rounded border border-gray-200"
          />
        ))}
      </div>
    </div>
  )
}
