export type ClaimStatus = 'pending_review' | 'upheld' | 'overturned' | 'escalated';
export type AdjudicationDecision = 'approved' | 'denied' | 'partial';

export interface Claim {
  id: string;
  claimNumber: string;
  patientName: string;
  patientId: string;
  providerId: string;
  providerName: string;
  serviceDate: string;
  submissionDate: string;
  adjudicationDate: string;
  adjudicationDecision: AdjudicationDecision;
  billedAmount: number;
  allowedAmount: number;
  paidAmount: number;
  denialReason?: string;
  procedureCodes: string[];
  diagnosisCodes: string[];
  reviewStatus: ClaimStatus;
  reviewNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  priority: 'low' | 'medium' | 'high';
}

export interface ReviewAction {
  claimId: string;
  action: 'uphold' | 'overturn' | 'escalate';
  notes: string;
  reviewedBy: string;
}
