/**
 * Centralized image handling utilities
 * Handles file validation, compression, and consistent photo object creation
 */

import { generateId } from './helpers'

// ============================================
// CONFIGURATION - Adjust these as needed
// ============================================

export const IMAGE_CONFIG = {
  // Maximum file size to accept (in bytes)
  // 25MB should handle most modern phone photos
  maxInputSize: 25 * 1024 * 1024, // 25MB

  // Target maximum dimensions for stored images
  // Images larger than this will be resized proportionally
  maxWidth: 1920,
  maxHeight: 1920,

  // JPEG quality for compression (0.0 to 1.0)
  // 0.8 gives good quality with significant size reduction
  quality: 0.8,

  // Output format
  outputFormat: 'image/jpeg',

  // Approximate target file size after compression (for reference)
  // Actual size depends on image content
  targetOutputSize: 500 * 1024, // ~500KB target
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Format bytes to human-readable string
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * Validate a file before processing
 * Returns { valid: boolean, error?: string }
 */
export const validateImageFile = (file) => {
  // Check if it's an image
  if (!file.type.startsWith('image/')) {
    return { valid: false, error: `${file.name} is not an image file` }
  }

  // Check file size
  if (file.size > IMAGE_CONFIG.maxInputSize) {
    return {
      valid: false,
      error: `${file.name} is too large (${formatFileSize(file.size)}). Maximum size is ${formatFileSize(IMAGE_CONFIG.maxInputSize)}`
    }
  }

  return { valid: true }
}

/**
 * Compress and resize an image file
 * Returns a Promise that resolves to a compressed base64 data URL
 */
export const compressImage = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      const img = new Image()

      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img
        const { maxWidth, maxHeight } = IMAGE_CONFIG

        // Only resize if image is larger than max dimensions
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height)
          width = Math.round(width * ratio)
          height = Math.round(height * ratio)
        }

        // Create canvas for compression
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')

        // Use better image smoothing for quality
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'

        // Draw image to canvas
        ctx.drawImage(img, 0, 0, width, height)

        // Convert to compressed data URL
        const compressedDataUrl = canvas.toDataURL(
          IMAGE_CONFIG.outputFormat,
          IMAGE_CONFIG.quality
        )

        resolve(compressedDataUrl)
      }

      img.onerror = () => {
        reject(new Error(`Failed to load image: ${file.name}`))
      }

      img.src = e.target.result
    }

    reader.onerror = () => {
      reject(new Error(`Failed to read file: ${file.name}`))
    }

    reader.readAsDataURL(file)
  })
}

/**
 * Process a single image file - validate, compress, and create photo object
 * Returns a Promise that resolves to a photo object or null if invalid
 */
export const processImageFile = async (file) => {
  // Validate
  const validation = validateImageFile(file)
  if (!validation.valid) {
    throw new Error(validation.error)
  }

  // Compress
  const compressedData = await compressImage(file)

  // Create photo object
  return {
    id: generateId(),
    name: file.name,
    data: compressedData,
    originalSize: file.size,
    // Note: compressed size is approximate (base64 adds ~33% overhead)
  }
}

/**
 * Process multiple image files
 * Returns { photos: PhotoObject[], errors: string[] }
 */
export const processImageFiles = async (files, maxPhotos = 5, existingCount = 0) => {
  const photos = []
  const errors = []

  // Check if adding these would exceed the limit
  if (existingCount + files.length > maxPhotos) {
    errors.push(`Maximum ${maxPhotos} photos allowed. You can add ${maxPhotos - existingCount} more.`)
    return { photos, errors }
  }

  for (const file of files) {
    try {
      const photo = await processImageFile(file)
      photos.push(photo)
    } catch (error) {
      errors.push(error.message)
    }
  }

  return { photos, errors }
}

/**
 * Quick helper to process files and handle errors with a callback
 * Designed for easy integration with existing upload handlers
 *
 * @param {FileList} files - Files from input element
 * @param {Function} onSuccess - Called with each successfully processed photo
 * @param {Function} onError - Called with error message
 * @param {number} maxPhotos - Maximum allowed photos
 * @param {number} existingCount - Current number of photos
 */
export const handleImageUpload = async (files, onSuccess, onError, maxPhotos = 5, existingCount = 0) => {
  const fileArray = Array.from(files)

  // Check limit first
  if (existingCount + fileArray.length > maxPhotos) {
    onError?.(`Maximum ${maxPhotos} photos allowed. You can add ${maxPhotos - existingCount} more.`)
    return
  }

  for (const file of fileArray) {
    try {
      const photo = await processImageFile(file)
      onSuccess?.(photo)
    } catch (error) {
      onError?.(error.message)
    }
  }
}

// ============================================
// DOCUMENT HANDLING (PDFs, etc. - no compression)
// ============================================

export const DOCUMENT_CONFIG = {
  maxSize: 10 * 1024 * 1024, // 10MB for documents
  allowedTypes: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'image/jpeg',
    'image/png',
  ]
}

/**
 * Process a document file (no compression)
 */
export const processDocumentFile = (file) => {
  return new Promise((resolve, reject) => {
    // Validate size
    if (file.size > DOCUMENT_CONFIG.maxSize) {
      reject(new Error(`${file.name} is too large (${formatFileSize(file.size)}). Maximum size is ${formatFileSize(DOCUMENT_CONFIG.maxSize)}`))
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      resolve({
        id: generateId(),
        name: file.name,
        type: file.type,
        data: reader.result,
        size: file.size
      })
    }

    reader.onerror = () => {
      reject(new Error(`Failed to read file: ${file.name}`))
    }

    reader.readAsDataURL(file)
  })
}
