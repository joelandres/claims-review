'use client';

import { useState, useMemo, useEffect } from 'react';
import { Claim, ClaimStatus } from '@/types/claim';

type SortField = 'claimNumber' | 'patientName' | 'providerName' | 'adjudicationDecision' | 'billedAmount' | 'paidAmount' | 'priority' | 'reviewStatus';
type SortDirection = 'asc' | 'desc';
type ViewMode = 'table' | 'cards';

interface ClaimsTableProps {
  claims: Claim[];
  onSelectClaim: (claim: Claim) => void;
  selectedClaimId?: string;
  pageSize?: number;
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

const decisionStyles = {
  approved: { color: '#1B5E20' },
  denied: { color: '#B71C1C' },
  partial: { color: 'var(--coral-dark)' },
};

const priorityStyles = {
  low: { bg: 'var(--cream-dark)', text: 'var(--warm-gray)', border: 'var(--border)' },
  medium: { bg: '#FEF7E0', text: '#6B5209', border: '#F5E6B8' },
  high: { bg: '#FFEBEE', text: '#B71C1C', border: '#FFCDD2' },
};

const priorityOrder = { high: 0, medium: 1, low: 2 };
const statusOrder = { pending_review: 0, escalated: 1, overturned: 2, upheld: 3 };

export default function ClaimsTable({ claims, onSelectClaim, selectedClaimId, pageSize = 10 }: ClaimsTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [viewMode, setViewMode] = useState<ViewMode>('table');

  const sortedClaims = useMemo(() => {
    if (!sortField) return claims;

    return [...claims].sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case 'claimNumber':
        case 'patientName':
        case 'providerName':
        case 'adjudicationDecision':
          comparison = a[sortField].localeCompare(b[sortField]);
          break;
        case 'billedAmount':
        case 'paidAmount':
          comparison = a[sortField] - b[sortField];
          break;
        case 'priority':
          comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
          break;
        case 'reviewStatus':
          comparison = statusOrder[a.reviewStatus] - statusOrder[b.reviewStatus];
          break;
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [claims, sortField, sortDirection]);

  const totalPages = Math.ceil(sortedClaims.length / pageSize);

  const paginatedClaims = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedClaims.slice(start, start + pageSize);
  }, [sortedClaims, currentPage, pageSize]);

  useEffect(() => {
    if (currentPage > Math.ceil(claims.length / pageSize)) {
      setCurrentPage(1);
    }
  }, [claims.length, currentPage, pageSize]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return (
        <svg className="w-4 h-4" style={{ color: 'var(--warm-gray-light)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      );
    }
    return sortDirection === 'asc' ? (
      <svg className="w-4 h-4" style={{ color: 'var(--coral)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
    ) : (
      <svg className="w-4 h-4" style={{ color: 'var(--coral)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  const TableIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
  );

  const CardIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  );

  return (
    <div>
      {/* View Toggle */}
      <div className="px-4 py-3 flex justify-end" style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--cream)' }}>
        <div className="flex items-center gap-1 p-1 rounded-lg" style={{ backgroundColor: 'white', border: '1px solid var(--border)' }}>
          <button
            onClick={() => setViewMode('table')}
            className="p-1.5 rounded transition-all"
            style={viewMode === 'table'
              ? { backgroundColor: 'var(--coral)', color: 'white' }
              : { color: 'var(--warm-gray)' }
            }
            title="Table view"
          >
            <TableIcon />
          </button>
          <button
            onClick={() => setViewMode('cards')}
            className="p-1.5 rounded transition-all"
            style={viewMode === 'cards'
              ? { backgroundColor: 'var(--coral)', color: 'white' }
              : { color: 'var(--warm-gray)' }
            }
            title="Card view"
          >
            <CardIcon />
          </button>
        </div>
      </div>

      {/* Table View */}
      {viewMode === 'table' && (
        <div className="overflow-x-auto">
          <table className="min-w-full" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
            <thead style={{ backgroundColor: 'var(--cream)' }}>
              <tr>
                <th
                  onClick={() => handleSort('claimNumber')}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer select-none transition-colors"
                  style={{ color: 'var(--warm-gray)', borderBottom: '1px solid var(--border)' }}
                >
                  <div className="flex items-center gap-1">
                    Claim #
                    <SortIcon field="claimNumber" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('patientName')}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer select-none transition-colors"
                  style={{ color: 'var(--warm-gray)', borderBottom: '1px solid var(--border)' }}
                >
                  <div className="flex items-center gap-1">
                    Patient
                    <SortIcon field="patientName" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('providerName')}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer select-none transition-colors"
                  style={{ color: 'var(--warm-gray)', borderBottom: '1px solid var(--border)' }}
                >
                  <div className="flex items-center gap-1">
                    Provider
                    <SortIcon field="providerName" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('adjudicationDecision')}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer select-none transition-colors"
                  style={{ color: 'var(--warm-gray)', borderBottom: '1px solid var(--border)' }}
                >
                  <div className="flex items-center gap-1">
                    Decision
                    <SortIcon field="adjudicationDecision" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('billedAmount')}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer select-none transition-colors"
                  style={{ color: 'var(--warm-gray)', borderBottom: '1px solid var(--border)' }}
                >
                  <div className="flex items-center gap-1">
                    Billed
                    <SortIcon field="billedAmount" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('paidAmount')}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer select-none transition-colors"
                  style={{ color: 'var(--warm-gray)', borderBottom: '1px solid var(--border)' }}
                >
                  <div className="flex items-center gap-1">
                    Paid
                    <SortIcon field="paidAmount" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('priority')}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer select-none transition-colors"
                  style={{ color: 'var(--warm-gray)', borderBottom: '1px solid var(--border)' }}
                >
                  <div className="flex items-center gap-1">
                    Priority
                    <SortIcon field="priority" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('reviewStatus')}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer select-none transition-colors"
                  style={{ color: 'var(--warm-gray)', borderBottom: '1px solid var(--border)' }}
                >
                  <div className="flex items-center gap-1">
                    Review Status
                    <SortIcon field="reviewStatus" />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody style={{ backgroundColor: 'white' }}>
              {paginatedClaims.map((claim, index) => (
                <tr
                  key={claim.id}
                  onClick={() => onSelectClaim(claim)}
                  className="cursor-pointer transition-colors"
                  style={{
                    backgroundColor: selectedClaimId === claim.id ? '#FBE9E7' : 'white',
                    borderBottom: index < paginatedClaims.length - 1 ? '1px solid var(--border)' : 'none',
                  }}
                  onMouseEnter={(e) => {
                    if (selectedClaimId !== claim.id) {
                      e.currentTarget.style.backgroundColor = 'var(--cream)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedClaimId !== claim.id) {
                      e.currentTarget.style.backgroundColor = 'white';
                    }
                  }}
                >
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium" style={{ color: 'var(--charcoal)' }}>
                    {claim.claimNumber}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm" style={{ color: 'var(--charcoal-light)' }}>
                    {claim.patientName}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm" style={{ color: 'var(--charcoal-light)' }}>
                    {claim.providerName}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm">
                    <span className="font-medium capitalize" style={decisionStyles[claim.adjudicationDecision]}>
                      {claim.adjudicationDecision}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm" style={{ color: 'var(--charcoal-light)' }}>
                    {formatCurrency(claim.billedAmount)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm" style={{ color: 'var(--charcoal-light)' }}>
                    {formatCurrency(claim.paidAmount)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm">
                    <span
                      className="px-2 py-1 rounded-full text-xs font-medium capitalize"
                      style={{
                        backgroundColor: priorityStyles[claim.priority].bg,
                        color: priorityStyles[claim.priority].text,
                        border: `1px solid ${priorityStyles[claim.priority].border}`,
                      }}
                    >
                      {claim.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm">
                    <span
                      className="px-2 py-1 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: statusStyles[claim.reviewStatus].bg,
                        color: statusStyles[claim.reviewStatus].text,
                        border: `1px solid ${statusStyles[claim.reviewStatus].border}`,
                      }}
                    >
                      {statusLabels[claim.reviewStatus]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {claims.length === 0 && (
            <div className="text-center py-8" style={{ color: 'var(--warm-gray)' }}>
              No claims found matching the selected filter.
            </div>
          )}
        </div>
      )}

      {/* Card View */}
      {viewMode === 'cards' && (
        <div className="p-4" style={{ backgroundColor: 'var(--cream)' }}>
          {claims.length === 0 ? (
            <div className="text-center py-8" style={{ color: 'var(--warm-gray)' }}>
              No claims found matching the selected filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {paginatedClaims.map(claim => (
                <div
                  key={claim.id}
                  onClick={() => onSelectClaim(claim)}
                  className="rounded-xl p-4 cursor-pointer transition-all"
                  style={{
                    backgroundColor: 'white',
                    border: selectedClaimId === claim.id ? '2px solid var(--coral)' : '1px solid var(--border)',
                    boxShadow: selectedClaimId === claim.id ? '0 4px 12px rgba(217, 119, 87, 0.15)' : 'none',
                  }}
                  onMouseEnter={(e) => {
                    if (selectedClaimId !== claim.id) {
                      e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedClaimId !== claim.id) {
                      e.currentTarget.style.boxShadow = 'none';
                    }
                  }}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold" style={{ color: 'var(--charcoal)' }}>{claim.claimNumber}</h3>
                      <p className="text-sm" style={{ color: 'var(--warm-gray)' }}>{claim.serviceDate}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span
                        className="px-2 py-1 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: statusStyles[claim.reviewStatus].bg,
                          color: statusStyles[claim.reviewStatus].text,
                          border: `1px solid ${statusStyles[claim.reviewStatus].border}`,
                        }}
                      >
                        {statusLabels[claim.reviewStatus]}
                      </span>
                      <span
                        className="px-2 py-1 rounded-full text-xs font-medium capitalize"
                        style={{
                          backgroundColor: priorityStyles[claim.priority].bg,
                          color: priorityStyles[claim.priority].text,
                          border: `1px solid ${priorityStyles[claim.priority].border}`,
                        }}
                      >
                        {claim.priority}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 mb-3">
                    <div className="flex justify-between text-sm">
                      <span style={{ color: 'var(--warm-gray)' }}>Patient:</span>
                      <span className="font-medium" style={{ color: 'var(--charcoal)' }}>{claim.patientName}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span style={{ color: 'var(--warm-gray)' }}>Provider:</span>
                      <span className="font-medium" style={{ color: 'var(--charcoal)' }}>{claim.providerName}</span>
                    </div>
                  </div>

                  <div className="pt-3 flex justify-between items-center" style={{ borderTop: '1px solid var(--border)' }}>
                    <div>
                      <span className="font-medium capitalize" style={decisionStyles[claim.adjudicationDecision]}>
                        {claim.adjudicationDecision}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-xs" style={{ color: 'var(--warm-gray)' }}>Billed: {formatCurrency(claim.billedAmount)}</p>
                      <p className="text-sm font-semibold" style={{ color: '#1B5E20' }}>Paid: {formatCurrency(claim.paidAmount)}</p>
                    </div>
                  </div>

                  {claim.denialReason && (
                    <div className="mt-3 pt-3" style={{ borderTop: '1px solid var(--border)' }}>
                      <p className="text-xs" style={{ color: 'var(--warm-gray)' }}>
                        <span className="font-medium">Reason:</span> {claim.denialReason}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Pagination Controls */}
      {claims.length > 0 && (
        <div
          className="px-4 py-3 flex items-center justify-between"
          style={{ borderTop: '1px solid var(--border)', backgroundColor: 'var(--cream)' }}
        >
          <div className="text-sm" style={{ color: 'var(--warm-gray)' }}>
            Showing <span className="font-medium" style={{ color: 'var(--charcoal)' }}>{(currentPage - 1) * pageSize + 1}</span> to{' '}
            <span className="font-medium" style={{ color: 'var(--charcoal)' }}>{Math.min(currentPage * pageSize, claims.length)}</span> of{' '}
            <span className="font-medium" style={{ color: 'var(--charcoal)' }}>{claims.length}</span> claims
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => goToPage(1)}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-sm font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: 'white', color: 'var(--charcoal)', border: '1px solid var(--border)' }}
            >
              First
            </button>
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-sm font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: 'white', color: 'var(--charcoal)', border: '1px solid var(--border)' }}
            >
              Prev
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(page => {
                  if (totalPages <= 5) return true;
                  if (page === 1 || page === totalPages) return true;
                  if (Math.abs(page - currentPage) <= 1) return true;
                  return false;
                })
                .map((page, index, arr) => (
                  <span key={page} className="flex items-center">
                    {index > 0 && arr[index - 1] !== page - 1 && (
                      <span className="px-1 font-medium" style={{ color: 'var(--warm-gray-light)' }}>...</span>
                    )}
                    <button
                      onClick={() => goToPage(page)}
                      className="px-3 py-1.5 text-sm font-medium rounded-lg transition-all"
                      style={currentPage === page
                        ? { backgroundColor: 'var(--coral)', color: 'white' }
                        : { backgroundColor: 'white', color: 'var(--charcoal)', border: '1px solid var(--border)' }
                      }
                    >
                      {page}
                    </button>
                  </span>
                ))}
            </div>
            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 text-sm font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: 'white', color: 'var(--charcoal)', border: '1px solid var(--border)' }}
            >
              Next
            </button>
            <button
              onClick={() => goToPage(totalPages)}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 text-sm font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: 'white', color: 'var(--charcoal)', border: '1px solid var(--border)' }}
            >
              Last
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
