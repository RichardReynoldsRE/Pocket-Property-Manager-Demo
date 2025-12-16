import { useState } from 'react'
import { PenTool, CheckCircle, User, Shield, AlertCircle } from 'lucide-react'
import { formatDisplayDate } from '../../../../utils/helpers'
import SignaturePad from '../components/SignaturePad'

export default function SignatureStep({
  signatures,
  selectedTenant,
  landlordName,
  onSignatureChange
}) {
  const [showSignaturePad, setShowSignaturePad] = useState(null) // 'tenant' or 'landlord'
  const today = new Date().toISOString().split('T')[0]

  const tenantFullName = selectedTenant?.name || 'Tenant'
  const landlordFullName = landlordName || 'Landlord/Property Manager'

  const parties = [
    {
      id: 'tenant',
      title: 'Tenant Signature',
      fullName: tenantFullName,
      icon: User,
      description: 'Tenant acknowledges they have reviewed this inspection report and agree with the documented conditions.',
      required: false
    },
    {
      id: 'landlord',
      title: 'Landlord/Agent Signature',
      fullName: landlordFullName,
      icon: Shield,
      description: 'Landlord/Agent certifies this inspection was conducted thoroughly and accurately.',
      required: true
    }
  ]

  const handleSignatureCapture = (partyId, signatureData) => {
    onSignatureChange(partyId, true, signatureData)
    setShowSignaturePad(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
          <PenTool className="w-8 h-8 text-blue-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Signatures</h2>
        <p className="mt-2 text-gray-600 max-w-md mx-auto">
          Both parties should sign to acknowledge the inspection results
        </p>
      </div>

      {/* Signature cards */}
      <div className="space-y-4">
        {parties.map(party => {
          const Icon = party.icon
          const signatureData = signatures?.[party.id]
          const isSigned = signatureData?.signed === true

          return (
            <div
              key={party.id}
              className={`border-2 rounded-lg p-5 transition-all ${
                isSigned
                  ? 'border-green-300 bg-green-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-lg ${
                    isSigned ? 'bg-green-100' : 'bg-gray-100'
                  }`}>
                    <Icon className={`w-6 h-6 ${
                      isSigned ? 'text-green-600' : 'text-gray-500'
                    }`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                      {party.title}
                      {party.required && (
                        <span className="text-xs font-normal text-red-500">* Required</span>
                      )}
                    </h3>
                    <p className="text-sm text-gray-700 mt-1 font-medium">{party.fullName}</p>
                    <p className="text-xs text-gray-500 mt-2 max-w-md">
                      {party.description}
                    </p>
                  </div>
                </div>

                {isSigned && (
                  <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                )}
              </div>

              {/* Signature action */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                {isSigned ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {/* Display actual signature image */}
                      <div className="h-16 border border-green-300 rounded bg-white p-1">
                        {signatureData.signatureImage ? (
                          <img
                            src={signatureData.signatureImage}
                            alt={`${party.fullName}'s signature`}
                            className="h-full w-auto"
                          />
                        ) : (
                          <div className="h-full w-24 flex items-center justify-center">
                            <span className="text-green-700 font-signature text-lg italic">
                              {party.fullName}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="text-sm">
                        <div className="font-medium text-gray-900">{party.fullName}</div>
                        <div className="text-gray-600">
                          Signed on {formatDisplayDate(signatureData.date || today)}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSignatureChange(party.id, false)}
                      className="text-sm text-red-600 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSignaturePad(party.id)}
                    className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <PenTool className="w-4 h-4" />
                    Tap to sign as {party.fullName}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Legal notice */}
      <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
        <div className="flex gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-800">
            <strong className="font-medium">Important:</strong> By signing this inspection report,
            each party acknowledges that they have reviewed the documented conditions and agree with
            the findings. This document may be used to determine responsibility for damages at move-out.
          </div>
        </div>
      </div>

      {/* Completion status */}
      {!signatures?.landlord?.signed && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <div className="text-sm text-red-800">
              <strong className="font-medium">Landlord/Agent signature required</strong> to save this inspection.
              Please sign above to proceed.
            </div>
          </div>
        </div>
      )}

      {/* Signature Pad Modal */}
      {showSignaturePad && (
        <SignaturePad
          signerName={showSignaturePad === 'tenant' ? tenantFullName : landlordFullName}
          onSave={(signatureImage) => handleSignatureCapture(showSignaturePad, signatureImage)}
          onCancel={() => setShowSignaturePad(null)}
        />
      )}
    </div>
  )
}
