/**
 * EmptyState Component
 *
 * Reusable component for displaying empty state messages with icons and CTAs
 */

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryText
}) {
  return (
    <div className="text-center py-16 px-6 bg-white rounded-lg border border-gray-200">
      {/* Icon */}
      {Icon && (
        <div className="flex justify-center mb-6">
          <div className="p-6 bg-gray-50 rounded-full">
            <Icon className="w-16 h-16 text-gray-400" />
          </div>
        </div>
      )}

      {/* Title */}
      <h3 className="text-2xl font-bold text-gray-900 mb-3">
        {title}
      </h3>

      {/* Description */}
      <p className="text-gray-600 mb-6 max-w-md mx-auto leading-relaxed">
        {description}
      </p>

      {/* Action Button */}
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm hover:shadow-md"
        >
          {actionLabel}
        </button>
      )}

      {/* Secondary Text */}
      {secondaryText && (
        <p className="text-sm text-gray-500 mt-6">
          {secondaryText}
        </p>
      )}
    </div>
  )
}
