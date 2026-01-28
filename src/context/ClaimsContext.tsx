'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import { Claim, ClaimStatus } from '@/types/claim';
import { mockClaims } from '@/data/claims';

interface ClaimsContextType {
  claims: Claim[];
  updateClaimStatus: (
    claimId: string,
    status: ClaimStatus,
    notes: string,
    reviewedBy: string
  ) => void;
  getClaimById: (id: string) => Claim | undefined;
}

const ClaimsContext = createContext<ClaimsContextType | undefined>(undefined);

export function ClaimsProvider({ children }: { children: ReactNode }) {
  const [claims, setClaims] = useState<Claim[]>(mockClaims);

  const updateClaimStatus = (
    claimId: string,
    status: ClaimStatus,
    notes: string,
    reviewedBy: string
  ) => {
    setClaims(prevClaims =>
      prevClaims.map(claim =>
        claim.id === claimId
          ? {
              ...claim,
              reviewStatus: status,
              reviewNotes: notes,
              reviewedBy,
              reviewedAt: new Date().toISOString().split('T')[0],
            }
          : claim
      )
    );
  };

  const getClaimById = (id: string) => {
    return claims.find(claim => claim.id === id);
  };

  return (
    <ClaimsContext.Provider value={{ claims, updateClaimStatus, getClaimById }}>
      {children}
    </ClaimsContext.Provider>
  );
}

export function useClaims() {
  const context = useContext(ClaimsContext);
  if (context === undefined) {
    throw new Error('useClaims must be used within a ClaimsProvider');
  }
  return context;
}
