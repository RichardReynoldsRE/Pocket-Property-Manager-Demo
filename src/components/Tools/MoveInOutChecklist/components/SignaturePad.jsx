import { useRef, useEffect, useState } from 'react'
import { Eraser, Check, X } from 'lucide-react'

export default function SignaturePad({
  onSave,
  onCancel,
  signerName
}) {
  const canvasRef = useRef(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [hasDrawn, setHasDrawn] = useState(false)
  const [ctx, setCtx] = useState(null)

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Set canvas size
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * 2 // 2x for retina
    canvas.height = rect.height * 2

    const context = canvas.getContext('2d')
    context.scale(2, 2) // Scale for retina
    context.strokeStyle = '#1e40af' // Blue ink
    context.lineWidth = 2
    context.lineCap = 'round'
    context.lineJoin = 'round'

    // Fill white background
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, rect.width, rect.height)

    setCtx(context)
  }, [])

  const getCoordinates = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()

    if (e.touches) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      }
    }

    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    }
  }

  const startDrawing = (e) => {
    e.preventDefault()
    if (!ctx) return

    const { x, y } = getCoordinates(e)
    ctx.beginPath()
    ctx.moveTo(x, y)
    setIsDrawing(true)
  }

  const draw = (e) => {
    e.preventDefault()
    if (!isDrawing || !ctx) return

    const { x, y } = getCoordinates(e)
    ctx.lineTo(x, y)
    ctx.stroke()
    setHasDrawn(true)
  }

  const stopDrawing = (e) => {
    e.preventDefault()
    if (!ctx) return
    ctx.closePath()
    setIsDrawing(false)
  }

  const clearSignature = () => {
    if (!ctx || !canvasRef.current) return

    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, rect.width, rect.height)
    setHasDrawn(false)
  }

  const saveSignature = () => {
    if (!canvasRef.current || !hasDrawn) return

    const dataUrl = canvasRef.current.toDataURL('image/png')
    onSave(dataUrl)
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">Sign as {signerName}</h3>
          <p className="text-sm text-gray-600 mt-1">
            Use your finger or mouse to sign below
          </p>
        </div>

        {/* Canvas area */}
        <div className="p-4">
          <div className="border-2 border-gray-300 rounded-lg bg-white relative overflow-hidden">
            <canvas
              ref={canvasRef}
              className="w-full h-40 touch-none cursor-crosshair"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />

            {/* Signature line */}
            <div className="absolute bottom-4 left-4 right-4 border-b border-gray-400" />
            <div className="absolute bottom-1 left-4 text-xs text-gray-400">
              Sign here
            </div>
          </div>

          {/* Clear button */}
          <button
            type="button"
            onClick={clearSignature}
            className="mt-2 flex items-center gap-1 text-sm text-gray-600 hover:text-gray-800"
          >
            <Eraser className="w-4 h-4" />
            Clear
          </button>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900"
          >
            <X className="w-4 h-4" />
            Cancel
          </button>
          <button
            type="button"
            onClick={saveSignature}
            disabled={!hasDrawn}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Check className="w-4 h-4" />
            Apply Signature
          </button>
        </div>
      </div>
    </div>
  )
}
