import { z } from 'zod';

export const ClaimStatusSchema = z.enum(['pending_review', 'upheld', 'overturned', 'escalated']);

export const AdjudicationDecisionSchema = z.enum(['approved', 'denied', 'partial']);

export const PrioritySchema = z.enum(['low', 'medium', 'high']);

export const ClaimSchema = z.object({
  id: z.string(),
  claimNumber: z.string().regex(/^CLM-\d{4}-\d{6}$/, 'Invalid claim number format'),
  patientName: z.string().min(1, 'Patient name is required'),
  patientId: z.string().regex(/^PAT-\d+$/, 'Invalid patient ID format'),
  providerId: z.string().regex(/^PRV-\d+$/, 'Invalid provider ID format'),
  providerName: z.string().min(1, 'Provider name is required'),
  serviceDate: z.string().date('Invalid service date'),
  submissionDate: z.string().date('Invalid submission date'),
  adjudicationDate: z.string().date('Invalid adjudication date'),
  adjudicationDecision: AdjudicationDecisionSchema,
  billedAmount: z.number().nonnegative('Billed amount must be non-negative'),
  allowedAmount: z.number().nonnegative('Allowed amount must be non-negative'),
  paidAmount: z.number().nonnegative('Paid amount must be non-negative'),
  denialReason: z.string().optional(),
  procedureCodes: z.array(z.string()).min(1, 'At least one procedure code is required'),
  diagnosisCodes: z.array(z.string()).min(1, 'At least one diagnosis code is required'),
  reviewStatus: ClaimStatusSchema,
  reviewNotes: z.string().optional(),
  reviewedBy: z.string().optional(),
  reviewedAt: z.string().date().optional(),
  priority: PrioritySchema,
});

export const ReviewActionSchema = z.object({
  claimId: z.string(),
  action: z.enum(['uphold', 'overturn', 'escalate']),
  notes: z.string().min(10, 'Review notes must be at least 10 characters'),
  reviewedBy: z.string().min(1, 'Reviewer name is required'),
});

export const ClaimSearchSchema = z.object({
  query: z.string().optional(),
  status: ClaimStatusSchema.optional(),
  priority: PrioritySchema.optional(),
  decision: AdjudicationDecisionSchema.optional(),
  dateFrom: z.string().date().optional(),
  dateTo: z.string().date().optional(),
});

export type ClaimStatus = z.infer<typeof ClaimStatusSchema>;
export type AdjudicationDecision = z.infer<typeof AdjudicationDecisionSchema>;
export type Priority = z.infer<typeof PrioritySchema>;
export type Claim = z.infer<typeof ClaimSchema>;
export type ReviewAction = z.infer<typeof ReviewActionSchema>;
export type ClaimSearch = z.infer<typeof ClaimSearchSchema>;
