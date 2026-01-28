'use client';

import { useState } from 'react';
import { Claim, ClaimStatus } from '@/types/claim';
import { useClaims } from '@/context/ClaimsContext';

interface ClaimDetailProps {
  claim: Claim;
  onClose: () => void;
}

const statusStyles: Record<ClaimStatus, { bg: string; text: string; border: string }> = {
  pending_review: { bg: '#FEF7E0', text: '#6B5209', border: '#F5E6B8' },
  upheld: { bg: '#E8F5E9', text: '#1B5E20', border: '#C8E6C9' },
  overturned: { bg: '#E3F2FD', text: '#0D47A1', border: '#BBDEFB' },
  escalated: { bg: '#FBE9E7', text: 'var(--coral-dark)', border: 'var(--coral-light)' },
};

const statusLabels: Record<ClaimStatus, string> = {
  pending_review: 'Pending Review',
  upheld: 'Upheld',
  overturned: 'Overturned',
  escalated: 'Escalated',
};

const actionStyles = {
  uphold: { bg: '#1B5E20', hover: '#145214' },
  overturn: { bg: '#0D47A1', hover: '#0A3A85' },
  escalate: { bg: 'var(--coral)', hover: 'var(--coral-dark)' },
};

export default function ClaimDetail({ claim, onClose }: ClaimDetailProps) {
  const { updateClaimStatus } = useClaims();
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewAction, setReviewAction] = useState<'uphold' | 'overturn' | 'escalate'>('uphold');
  const [reviewNotes, setReviewNotes] = useState('');
  const [reviewerName, setReviewerName] = useState('');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewNotes.trim() || !reviewerName.trim()) return;

    const statusMap: Record<string, ClaimStatus> = {
      uphold: 'upheld',
      overturn: 'overturned',
      escalate: 'escalated',
    };

    updateClaimStatus(claim.id, statusMap[reviewAction], reviewNotes, reviewerName);
    setShowReviewForm(false);
    setReviewNotes('');
    setReviewerName('');
  };

  const isPendingReview = claim.reviewStatus === 'pending_review';

  return (
    <div
      className="rounded-xl h-full flex flex-col"
      style={{ backgroundColor: 'white', border: '1px solid var(--border)', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
    >
      <div
        className="p-4 flex justify-between items-center rounded-t-xl"
        style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--charcoal)' }}
      >
        <h2 className="text-lg font-semibold text-white">Claim Details</h2>
        <button
          onClick={onClose}
          className="transition-colors"
          style={{ color: 'var(--warm-gray-light)' }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Header Info */}
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-xl font-semibold" style={{ color: 'var(--charcoal)' }}>{claim.claimNumber}</h3>
            <p className="text-sm" style={{ color: 'var(--warm-gray)' }}>Adjudicated: {claim.adjudicationDate}</p>
          </div>
          <span
            className="px-3 py-1 rounded-full text-sm font-medium"
            style={{
              backgroundColor: statusStyles[claim.reviewStatus].bg,
              color: statusStyles[claim.reviewStatus].text,
              border: `1px solid ${statusStyles[claim.reviewStatus].border}`,
            }}
          >
            {statusLabels[claim.reviewStatus]}
          </span>
        </div>

        {/* Patient & Provider */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--cream)' }}>
            <h4 className="text-xs font-semibold uppercase mb-1" style={{ color: 'var(--warm-gray)' }}>Patient</h4>
            <p className="font-medium" style={{ color: 'var(--charcoal)' }}>{claim.patientName}</p>
            <p className="text-sm" style={{ color: 'var(--warm-gray)' }}>ID: {claim.patientId}</p>
          </div>
          <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--cream)' }}>
            <h4 className="text-xs font-semibold uppercase mb-1" style={{ color: 'var(--warm-gray)' }}>Provider</h4>
            <p className="font-medium" style={{ color: 'var(--charcoal)' }}>{claim.providerName}</p>
            <p className="text-sm" style={{ color: 'var(--warm-gray)' }}>ID: {claim.providerId}</p>
          </div>
        </div>

        {/* Financial Summary */}
        <div>
          <h4 className="text-sm font-semibold mb-2" style={{ color: 'var(--charcoal)' }}>Financial Summary</h4>
          <div className="rounded-lg p-3 space-y-2" style={{ backgroundColor: 'var(--cream)' }}>
            <div className="flex justify-between">
              <span style={{ color: 'var(--warm-gray)' }}>Billed Amount:</span>
              <span className="font-medium" style={{ color: 'var(--charcoal)' }}>{formatCurrency(claim.billedAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--warm-gray)' }}>Allowed Amount:</span>
              <span className="font-medium" style={{ color: 'var(--charcoal)' }}>{formatCurrency(claim.allowedAmount)}</span>
            </div>
            <div className="flex justify-between pt-2" style={{ borderTop: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--warm-gray)' }}>Paid Amount:</span>
              <span className="font-semibold" style={{ color: '#1B5E20' }}>{formatCurrency(claim.paidAmount)}</span>
            </div>
          </div>
        </div>

        {/* Adjudication Decision */}
        <div>
          <h4 className="text-sm font-semibold mb-2" style={{ color: 'var(--charcoal)' }}>Adjudication Decision</h4>
          <div
            className="p-3 rounded-lg"
            style={{
              backgroundColor: claim.adjudicationDecision === 'denied' ? '#FFEBEE' :
                claim.adjudicationDecision === 'partial' ? '#FBE9E7' : '#E8F5E9',
              border: `1px solid ${claim.adjudicationDecision === 'denied' ? '#FFCDD2' :
                claim.adjudicationDecision === 'partial' ? 'var(--coral-light)' : '#C8E6C9'}`,
            }}
          >
            <p
              className="font-medium capitalize"
              style={{
                color: claim.adjudicationDecision === 'denied' ? '#B71C1C' :
                  claim.adjudicationDecision === 'partial' ? 'var(--coral-dark)' : '#1B5E20',
              }}
            >
              {claim.adjudicationDecision}
            </p>
            {claim.denialReason && (
              <p className="text-sm mt-1" style={{ color: 'var(--charcoal-light)' }}>
                <span className="font-medium">Reason:</span> {claim.denialReason}
              </p>
            )}
          </div>
        </div>

        {/* Codes */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h4 className="text-sm font-semibold mb-2" style={{ color: 'var(--charcoal)' }}>Procedure Codes</h4>
            <div className="flex flex-wrap gap-1">
              {claim.procedureCodes.map(code => (
                <span
                  key={code}
                  className="px-2 py-1 rounded text-sm"
                  style={{ backgroundColor: '#E3F2FD', color: '#0D47A1', border: '1px solid #BBDEFB' }}
                >
                  {code}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-2" style={{ color: 'var(--charcoal)' }}>Diagnosis Codes</h4>
            <div className="flex flex-wrap gap-1">
              {claim.diagnosisCodes.map(code => (
                <span
                  key={code}
                  className="px-2 py-1 rounded text-sm"
                  style={{ backgroundColor: '#FBE9E7', color: 'var(--coral-dark)', border: '1px solid var(--coral-light)' }}
                >
                  {code}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Dates */}
        <div>
          <h4 className="text-sm font-semibold mb-2" style={{ color: 'var(--charcoal)' }}>Timeline</h4>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span style={{ color: 'var(--warm-gray)' }}>Service Date:</span>
              <span style={{ color: 'var(--charcoal)' }}>{claim.serviceDate}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--warm-gray)' }}>Submission Date:</span>
              <span style={{ color: 'var(--charcoal)' }}>{claim.submissionDate}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: 'var(--warm-gray)' }}>Adjudication Date:</span>
              <span style={{ color: 'var(--charcoal)' }}>{claim.adjudicationDate}</span>
            </div>
          </div>
        </div>

        {/* Previous Review Notes */}
        {claim.reviewNotes && (
          <div>
            <h4 className="text-sm font-semibold mb-2" style={{ color: 'var(--charcoal)' }}>Review Notes</h4>
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--cream)' }}>
              <p className="text-sm" style={{ color: 'var(--charcoal-light)' }}>{claim.reviewNotes}</p>
              <p className="text-xs mt-2" style={{ color: 'var(--warm-gray)' }}>
                Reviewed by {claim.reviewedBy} on {claim.reviewedAt}
              </p>
            </div>
          </div>
        )}

        {/* Review Form */}
        {isPendingReview && showReviewForm && (
          <form onSubmit={handleSubmitReview} className="pt-4 space-y-4" style={{ borderTop: '1px solid var(--border)' }}>
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--charcoal)' }}>
                Review Decision
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['uphold', 'overturn', 'escalate'] as const).map(action => (
                  <button
                    key={action}
                    type="button"
                    onClick={() => setReviewAction(action)}
                    className="px-3 py-2 rounded-lg text-sm font-medium capitalize transition-all"
                    style={reviewAction === action
                      ? { backgroundColor: actionStyles[action].bg, color: 'white' }
                      : { backgroundColor: 'var(--cream)', color: 'var(--charcoal)', border: '1px solid var(--border)' }
                    }
                  >
                    {action}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1" style={{ color: 'var(--charcoal)' }}>
                Reviewer Name
              </label>
              <input
                type="text"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg transition-all outline-none"
                style={{
                  backgroundColor: 'var(--cream)',
                  border: '1px solid var(--border)',
                  color: 'var(--charcoal)',
                }}
                placeholder="Enter your name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1" style={{ color: 'var(--charcoal)' }}>
                Review Notes
              </label>
              <textarea
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 rounded-lg transition-all outline-none resize-none"
                style={{
                  backgroundColor: 'var(--cream)',
                  border: '1px solid var(--border)',
                  color: 'var(--charcoal)',
                }}
                placeholder="Enter your review notes..."
                required
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 px-4 rounded-lg transition-all font-medium"
                style={{ backgroundColor: 'var(--coral)', color: 'white' }}
              >
                Submit Review
              </button>
              <button
                type="button"
                onClick={() => setShowReviewForm(false)}
                className="px-4 py-2 rounded-lg transition-all"
                style={{ backgroundColor: 'var(--cream)', color: 'var(--charcoal)', border: '1px solid var(--border)' }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Action Button */}
      {isPendingReview && !showReviewForm && (
        <div className="p-4 rounded-b-xl" style={{ borderTop: '1px solid var(--border)', backgroundColor: 'var(--cream)' }}>
          <button
            onClick={() => setShowReviewForm(true)}
            className="w-full py-2.5 px-4 rounded-lg transition-all font-medium"
            style={{ backgroundColor: 'var(--coral)', color: 'white' }}
          >
            Start Review
          </button>
        </div>
      )}
    </div>
  );
}
