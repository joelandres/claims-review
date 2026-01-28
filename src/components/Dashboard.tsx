'use client';

import { useState, useMemo } from 'react';
import { Claim, ClaimStatus } from '@/types/claim';
import { useClaims } from '@/context/ClaimsContext';
import ClaimsTable from './ClaimsTable';
import ClaimDetail from './ClaimDetail';

type FilterStatus = ClaimStatus | 'all';

export default function Dashboard() {
  const { claims } = useClaims();
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredClaims = useMemo(() => {
    let result = claims;

    if (statusFilter !== 'all') {
      result = result.filter(claim => claim.reviewStatus === statusFilter);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(claim =>
        claim.claimNumber.toLowerCase().includes(query) ||
        claim.patientName.toLowerCase().includes(query) ||
        claim.providerName.toLowerCase().includes(query)
      );
    }

    return result;
  }, [claims, statusFilter, searchQuery]);

  const stats = useMemo(() => {
    return {
      total: claims.length,
      pending: claims.filter(c => c.reviewStatus === 'pending_review').length,
      upheld: claims.filter(c => c.reviewStatus === 'upheld').length,
      overturned: claims.filter(c => c.reviewStatus === 'overturned').length,
      escalated: claims.filter(c => c.reviewStatus === 'escalated').length,
    };
  }, [claims]);

  // Keep selected claim in sync with claims state
  const currentClaim = selectedClaim
    ? claims.find(c => c.id === selectedClaim.id) || null
    : null;

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--cream)' }}>
      {/* Header */}
      <header style={{ backgroundColor: 'var(--charcoal)' }}>
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-white tracking-tight">Claims Review</h1>
              <p className="text-sm" style={{ color: 'var(--warm-gray-light)' }}>Post-Adjudication Review Dashboard</p>
            </div>
            <div className="text-right">
              <p className="text-sm" style={{ color: 'var(--warm-gray-light)' }}>Today</p>
              <p className="font-medium text-white">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-5 gap-4 mb-8">
          <div className="rounded-xl p-5" style={{ backgroundColor: 'white', border: '1px solid var(--border)' }}>
            <p className="text-sm font-medium" style={{ color: 'var(--warm-gray)' }}>Total Claims</p>
            <p className="text-3xl font-semibold mt-1" style={{ color: 'var(--charcoal)' }}>{stats.total}</p>
          </div>
          <div className="rounded-xl p-5" style={{ backgroundColor: '#FEF7E0', border: '1px solid #F5E6B8' }}>
            <p className="text-sm font-medium" style={{ color: '#92700C' }}>Pending Review</p>
            <p className="text-3xl font-semibold mt-1" style={{ color: '#6B5209' }}>{stats.pending}</p>
          </div>
          <div className="rounded-xl p-5" style={{ backgroundColor: '#E8F5E9', border: '1px solid #C8E6C9' }}>
            <p className="text-sm font-medium" style={{ color: '#2E7D32' }}>Upheld</p>
            <p className="text-3xl font-semibold mt-1" style={{ color: '#1B5E20' }}>{stats.upheld}</p>
          </div>
          <div className="rounded-xl p-5" style={{ backgroundColor: '#E3F2FD', border: '1px solid #BBDEFB' }}>
            <p className="text-sm font-medium" style={{ color: '#1565C0' }}>Overturned</p>
            <p className="text-3xl font-semibold mt-1" style={{ color: '#0D47A1' }}>{stats.overturned}</p>
          </div>
          <div className="rounded-xl p-5" style={{ backgroundColor: '#FBE9E7', border: '1px solid var(--coral-light)' }}>
            <p className="text-sm font-medium" style={{ color: 'var(--coral-dark)' }}>Escalated</p>
            <p className="text-3xl font-semibold mt-1" style={{ color: 'var(--coral-dark)' }}>{stats.escalated}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-xl p-5 mb-6" style={{ backgroundColor: 'white', border: '1px solid var(--border)' }}>
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-64">
              <input
                type="text"
                placeholder="Search by claim #, patient, or provider..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg transition-all outline-none"
                style={{
                  backgroundColor: 'var(--cream)',
                  border: '1px solid var(--border)',
                  color: 'var(--charcoal)',
                }}
                onFocus={(e) => e.target.style.borderColor = 'var(--coral)'}
                onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
            <div className="flex gap-2">
              {[
                { value: 'all', label: 'All' },
                { value: 'pending_review', label: 'Pending' },
                { value: 'upheld', label: 'Upheld' },
                { value: 'overturned', label: 'Overturned' },
                { value: 'escalated', label: 'Escalated' },
              ].map(filter => (
                <button
                  key={filter.value}
                  onClick={() => setStatusFilter(filter.value as FilterStatus)}
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
                  style={statusFilter === filter.value
                    ? { backgroundColor: 'var(--coral)', color: 'white' }
                    : { backgroundColor: 'var(--cream)', color: 'var(--charcoal)', border: '1px solid var(--border)' }
                  }
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex gap-6">
          {/* Claims Table */}
          <div
            className={`rounded-xl overflow-hidden transition-all ${currentClaim ? 'flex-1' : 'w-full'}`}
            style={{ backgroundColor: 'white', border: '1px solid var(--border)' }}
          >
            <ClaimsTable
              claims={filteredClaims}
              onSelectClaim={setSelectedClaim}
              selectedClaimId={currentClaim?.id}
            />
          </div>

          {/* Claim Detail Panel */}
          {currentClaim && (
            <div className="w-96 flex-shrink-0">
              <ClaimDetail
                claim={currentClaim}
                onClose={() => setSelectedClaim(null)}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
