'use client';

import { useEffect, useState, useCallback } from 'react';
import { fetchPaymentsRaw, Payment } from '@/lib/api';

interface PaymentsSummary {
  count: number;
  gross_amount: number;
  credit_card_tips: number;
}

function formatDateForInput(date: Date): string {
  return date.toISOString().split('T')[0];
}

function formatDateForAPI(date: string, time: string): string {
  return `${date} ${time}`;
}

function getYesterday(): Date {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d;
}

function getMondayOfThisWeek(): Date {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is Sunday
  d.setDate(diff);
  return d;
}

function get7DaysAgo(): Date {
  const d = new Date();
  d.setDate(d.getDate() - 7);
  return d;
}

type FilterPreset = 'yesterday' | 'thisWeek' | 'last7Days' | 'custom';

export default function DashboardPage() {
  const [summary, setSummary] = useState<PaymentsSummary | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cashTips, setCashTips] = useState<string>('');

  // Date filter state
  const [filterPreset, setFilterPreset] = useState<FilterPreset>('yesterday');
  const [startDate, setStartDate] = useState(formatDateForInput(getYesterday()));
  const [endDate, setEndDate] = useState(formatDateForInput(new Date()));

  // Calculate date range based on preset
  const getDateRange = useCallback(() => {
    const today = new Date();

    switch (filterPreset) {
      case 'yesterday':
        const yesterday = getYesterday();
        return {
          start: formatDateForAPI(formatDateForInput(yesterday), '09:00:00'),
          end: formatDateForAPI(formatDateForInput(yesterday), '23:00:00'),
        };
      case 'thisWeek':
        const monday = getMondayOfThisWeek();
        return {
          start: formatDateForAPI(formatDateForInput(monday), '09:00:00'),
          end: formatDateForAPI(formatDateForInput(today), '23:00:00'),
        };
      case 'last7Days':
        const sevenDaysAgo = get7DaysAgo();
        return {
          start: formatDateForAPI(formatDateForInput(sevenDaysAgo), '09:00:00'),
          end: formatDateForAPI(formatDateForInput(today), '23:00:00'),
        };
      case 'custom':
        return {
          start: formatDateForAPI(startDate, '09:00:00'),
          end: formatDateForAPI(endDate, '23:00:00'),
        };
    }
  }, [filterPreset, startDate, endDate]);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const { start, end } = getDateRange();

      // Fetch raw payments and calculate summary
      const rawPayments = await fetchPaymentsRaw(start, end);
      setPayments(rawPayments);

      // Calculate summary from raw data
      const calculatedSummary: PaymentsSummary = {
        count: rawPayments.length,
        gross_amount: rawPayments.reduce((sum, p) => sum + p.amount, 0),
        credit_card_tips: rawPayments.reduce((sum, p) => sum + p.tip, 0),
      };

      console.log('Date range:', start, 'to', end);
      console.log('Payments fetched:', rawPayments.length);
      console.log('Summary:', calculatedSummary);

      setSummary(calculatedSummary);
    } catch (err) {
      setError('Failed to load summary');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [getDateRange]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(cents / 100);
  };

  const cashTipsInCents = Math.round((parseFloat(cashTips) || 0) * 100);
  const totalTips = (summary?.credit_card_tips || 0) + cashTipsInCents;

  const getDisplayDate = () => {
    const { start, end } = getDateRange();
    const startDateStr = start.split(' ')[0];
    const endDateStr = end.split(' ')[0];

    if (startDateStr === endDateStr) {
      return new Date(startDateStr + 'T12:00:00').toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    }
    return `${new Date(startDateStr + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${new Date(endDateStr + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm sm:text-base text-gray-600">{getDisplayDate()}</p>
        </div>
      </div>

      {/* Date Filter */}
      <div className="mt-6 rounded-lg bg-white p-4 shadow">
        <div className="flex flex-col gap-4">
          {/* Quick filter buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilterPreset('yesterday')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                filterPreset === 'yesterday'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Yesterday
            </button>
            <button
              onClick={() => setFilterPreset('thisWeek')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                filterPreset === 'thisWeek'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              This Week
            </button>
            <button
              onClick={() => setFilterPreset('last7Days')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                filterPreset === 'last7Days'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Last 7 Days
            </button>
            <button
              onClick={() => setFilterPreset('custom')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                filterPreset === 'custom'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Select Range
            </button>
          </div>

          {/* Custom date range inputs */}
          {filterPreset === 'custom' && (
            <div className="flex flex-wrap gap-4 items-end">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>
            </div>
          )}

          {/* Cash tips input */}
          <div className="flex items-end gap-4 pt-2 border-t border-gray-100">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cash Tips</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={cashTips}
                  onChange={(e) => setCashTips(e.target.value)}
                  className="rounded-md border border-gray-300 pl-7 pr-3 py-2 text-sm w-28 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title="Gross Sales"
          value={summary ? formatCurrency(summary.gross_amount) : '$0.00'}
          loading={loading}
        />
        <SummaryCard
          title="Net Sales"
          value={summary ? formatCurrency(summary.gross_amount) : '$0.00'}
          loading={loading}
        />
        <SummaryCard
          title="Credit Card Tips"
          value={summary ? formatCurrency(summary.credit_card_tips) : '$0.00'}
          loading={loading}
        />
        <SummaryCard
          title="Total Tips"
          value={formatCurrency(totalTips)}
          subtitle={cashTipsInCents > 0 ? `(incl. $${cashTips} cash)` : undefined}
          loading={loading}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          title="Total Orders"
          value={summary ? summary.count.toLocaleString() : '0'}
          loading={loading}
        />
      </div>

      {error && (
        <div className="mt-6 rounded-lg bg-red-50 p-4 text-red-600 text-sm">
          {error} - Make sure your backend is running on port 8000
        </div>
      )}

      {loading && (
        <div className="fixed top-4 right-4 flex items-center gap-2 bg-white rounded-lg shadow-lg px-4 py-2 z-50">
          <svg className="animate-spin h-4 w-4 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-sm text-gray-600">Loading...</span>
        </div>
      )}

      {/* Placeholder for charts */}
      <div className="mt-6 sm:mt-8 grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        <div className="rounded-lg bg-white p-4 sm:p-6 shadow">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900">Sales Overview</h2>
          <div className="mt-4 h-48 sm:h-64 flex items-center justify-center bg-gray-100 rounded">
            <p className="text-gray-500 text-sm">Chart coming soon</p>
          </div>
        </div>
        <div className="rounded-lg bg-white p-4 sm:p-6 shadow">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900">Top Items</h2>
          <div className="mt-4 h-48 sm:h-64 flex items-center justify-center bg-gray-100 rounded">
            <p className="text-gray-500 text-sm">Chart coming soon</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, subtitle, loading }: { title: string; value: string; subtitle?: string; loading?: boolean }) {
  return (
    <div className="rounded-lg bg-white p-4 sm:p-6 shadow">
      <p className="text-xs sm:text-sm font-medium text-gray-500">{title}</p>
      {loading ? (
        <div className="mt-2 h-8 sm:h-9 lg:h-10 w-24 sm:w-32 bg-gray-200 rounded animate-pulse" />
      ) : (
        <p className="mt-2 text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
          {value}
        </p>
      )}
      {subtitle && !loading && <p className="mt-1 text-xs text-gray-400">{subtitle}</p>}
    </div>
  );
}
