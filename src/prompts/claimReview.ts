import { Claim } from '@/schemas/claim';

export const SYSTEM_PROMPT = `You are a healthcare claims review specialist assistant. Your role is to help reviewers analyze post-adjudication claims and make informed decisions about whether to uphold, overturn, or escalate claims.

When reviewing claims, consider:
- Medical necessity based on diagnosis and procedure codes
- Plan coverage and benefit limitations
- Prior authorization requirements
- Provider network status
- Coding accuracy and bundling rules
- Timely filing requirements

Provide objective, evidence-based recommendations while noting any areas requiring additional documentation or clinical review.`;

export function buildClaimAnalysisPrompt(claim: Claim): string {
  return `Analyze the following claim for post-adjudication review:

## Claim Information
- Claim Number: ${claim.claimNumber}
- Service Date: ${claim.serviceDate}
- Adjudication Date: ${claim.adjudicationDate}
- Decision: ${claim.adjudicationDecision.toUpperCase()}
${claim.denialReason ? `- Denial Reason: ${claim.denialReason}` : ''}

## Patient & Provider
- Patient: ${claim.patientName} (${claim.patientId})
- Provider: ${claim.providerName} (${claim.providerId})

## Financial Details
- Billed Amount: $${claim.billedAmount.toLocaleString()}
- Allowed Amount: $${claim.allowedAmount.toLocaleString()}
- Paid Amount: $${claim.paidAmount.toLocaleString()}

## Coding
- Procedure Codes: ${claim.procedureCodes.join(', ')}
- Diagnosis Codes: ${claim.diagnosisCodes.join(', ')}

## Current Status
- Review Status: ${claim.reviewStatus.replace('_', ' ')}
- Priority: ${claim.priority.toUpperCase()}

Please provide:
1. A summary of key issues with this claim
2. Relevant policy considerations
3. Recommended action (uphold, overturn, or escalate)
4. Rationale for your recommendation
5. Any additional documentation that may be needed`;
}

export function buildDenialReasonAnalysisPrompt(denialReason: string, procedureCodes: string[], diagnosisCodes: string[]): string {
  return `Analyze the following denial reason and determine if it may be appropriate for appeal:

## Denial Reason
${denialReason}

## Procedure Codes
${procedureCodes.join(', ')}

## Diagnosis Codes
${diagnosisCodes.join(', ')}

Please provide:
1. Common reasons this denial may be overturned
2. Documentation typically required to support an appeal
3. Relevant medical necessity criteria
4. Likelihood of successful appeal (low/medium/high)`;
}

export function buildBatchReviewSummaryPrompt(claims: Claim[]): string {
  const statusCounts = claims.reduce((acc, claim) => {
    acc[claim.reviewStatus] = (acc[claim.reviewStatus] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const decisionCounts = claims.reduce((acc, claim) => {
    acc[claim.adjudicationDecision] = (acc[claim.adjudicationDecision] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalBilled = claims.reduce((sum, c) => sum + c.billedAmount, 0);
  const totalPaid = claims.reduce((sum, c) => sum + c.paidAmount, 0);

  return `Provide a summary analysis of the following batch of ${claims.length} claims:

## Review Status Distribution
${Object.entries(statusCounts).map(([status, count]) => `- ${status.replace('_', ' ')}: ${count}`).join('\n')}

## Adjudication Decision Distribution
${Object.entries(decisionCounts).map(([decision, count]) => `- ${decision}: ${count}`).join('\n')}

## Financial Summary
- Total Billed: $${totalBilled.toLocaleString()}
- Total Paid: $${totalPaid.toLocaleString()}
- Difference: $${(totalBilled - totalPaid).toLocaleString()}

## High Priority Claims
${claims.filter(c => c.priority === 'high').length} claims marked as high priority

Please provide:
1. Key trends or patterns in this batch
2. Claims that should be prioritized for review
3. Potential areas of concern
4. Recommendations for process improvement`;
}

export const REVIEW_DECISION_PROMPTS = {
  uphold: `The reviewer has decided to UPHOLD the original adjudication decision.
Please generate a professional review note explaining why the original decision was correct and should be maintained.`,

  overturn: `The reviewer has decided to OVERTURN the original adjudication decision.
Please generate a professional review note explaining the rationale for reversing the decision and what corrective action should be taken.`,

  escalate: `The reviewer has decided to ESCALATE this claim for additional review.
Please generate a professional review note explaining why this claim requires escalation and what specific expertise or authority is needed for resolution.`,
};
