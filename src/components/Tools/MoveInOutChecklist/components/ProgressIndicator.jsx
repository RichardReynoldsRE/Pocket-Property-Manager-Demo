import { Check, Circle } from 'lucide-react'

export default function ProgressIndicator({
  steps,
  currentStepIndex,
  onStepClick,
  allowNavigation = false
}) {
  // Group steps for compact display
  const stepGroups = groupSteps(steps)

  return (
    <div className="w-full">
      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-1">
          <span className="text-gray-600">
            Step {currentStepIndex + 1} of {steps.length}
          </span>
          <span className="font-medium text-gray-900">
            {steps[currentStepIndex]?.name}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Step indicators - compact grouped view */}
      <div className="flex items-center justify-between overflow-x-auto pb-2">
        {stepGroups.map((group, groupIndex) => (
          <div key={group.id} className="flex items-center">
            {groupIndex > 0 && (
              <div className="w-4 h-px bg-gray-300 mx-1" />
            )}
            <StepGroupIndicator
              group={group}
              currentStepIndex={currentStepIndex}
              onStepClick={allowNavigation ? onStepClick : undefined}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

function StepGroupIndicator({ group, currentStepIndex, onStepClick }) {
  const isCompleted = group.endIndex < currentStepIndex
  const isCurrent = currentStepIndex >= group.startIndex && currentStepIndex <= group.endIndex
  const isPending = group.startIndex > currentStepIndex

  const getStatusClasses = () => {
    if (isCompleted) return 'bg-green-500 text-white border-green-500'
    if (isCurrent) return 'bg-blue-500 text-white border-blue-500'
    return 'bg-white text-gray-400 border-gray-300'
  }

  const handleClick = () => {
    if (onStepClick && (isCompleted || isCurrent)) {
      onStepClick(group.startIndex)
    }
  }

  return (
    <div
      className={`flex flex-col items-center ${onStepClick && (isCompleted || isCurrent) ? 'cursor-pointer' : ''}`}
      onClick={handleClick}
    >
      <div
        className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${getStatusClasses()}`}
      >
        {isCompleted ? (
          <Check className="w-4 h-4" />
        ) : (
          <span className="text-xs font-medium">
            {group.count > 1 ? group.count : group.startIndex + 1}
          </span>
        )}
      </div>
      <span className={`text-xs mt-1 whitespace-nowrap ${isCurrent ? 'text-blue-600 font-medium' : 'text-gray-500'}`}>
        {group.label}
      </span>
    </div>
  )
}

// Group consecutive room steps together for compact display
function groupSteps(steps) {
  const groups = []
  let currentGroup = null

  steps.forEach((step, index) => {
    // Non-room steps get their own group
    if (step.type !== 'room') {
      if (currentGroup) {
        groups.push(currentGroup)
        currentGroup = null
      }
      groups.push({
        id: step.id,
        label: step.name,
        startIndex: index,
        endIndex: index,
        count: 1,
        type: step.type
      })
    } else {
      // Room steps get grouped
      if (!currentGroup || currentGroup.type !== 'room') {
        if (currentGroup) {
          groups.push(currentGroup)
        }
        currentGroup = {
          id: 'rooms',
          label: 'Rooms',
          startIndex: index,
          endIndex: index,
          count: 1,
          type: 'room'
        }
      } else {
        currentGroup.endIndex = index
        currentGroup.count++
      }
    }
  })

  if (currentGroup) {
    groups.push(currentGroup)
  }

  return groups
}

// Detailed step list for sidebar/mobile view
export function StepList({ steps, currentStepIndex, onStepClick, allowNavigation = false }) {
  return (
    <div className="space-y-1">
      {steps.map((step, index) => {
        const isCompleted = index < currentStepIndex
        const isCurrent = index === currentStepIndex
        const isPending = index > currentStepIndex

        return (
          <button
            key={step.id}
            type="button"
            onClick={() => allowNavigation && (isCompleted || isCurrent) && onStepClick?.(index)}
            disabled={!allowNavigation || isPending}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
              isCurrent
                ? 'bg-blue-50 border border-blue-200'
                : isCompleted
                ? 'hover:bg-gray-50 cursor-pointer'
                : 'opacity-50 cursor-not-allowed'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                isCompleted
                  ? 'bg-green-500 text-white'
                  : isCurrent
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-500'
              }`}
            >
              {isCompleted ? (
                <Check className="w-3 h-3" />
              ) : (
                <span className="text-xs">{index + 1}</span>
              )}
            </div>
            <span
              className={`text-sm ${
                isCurrent ? 'font-medium text-blue-900' : isCompleted ? 'text-gray-700' : 'text-gray-400'
              }`}
            >
              {step.name}
            </span>
          </button>
        )
      })}
    </div>
  )
}

// Mini progress dots for mobile
export function ProgressDots({ total, current }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: total }).map((_, index) => (
        <div
          key={index}
          className={`w-2 h-2 rounded-full transition-all ${
            index < current
              ? 'bg-green-500'
              : index === current
              ? 'bg-blue-500 w-3'
              : 'bg-gray-300'
          }`}
        />
      ))}
    </div>
  )
}
