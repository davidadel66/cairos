const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface Payment {
  id: string;
  created_at: string;
  amount: number;
  tip: number;
  source_type: string;
  order_id: string;
  customer_id: string;
  total_money: number;
  location_id: string;
}

export async function fetchPaymentsSummary(startTime?: string, endTime?: string) {
  const params = new URLSearchParams();
  if (startTime) params.append('start_time', startTime);
  if (endTime) params.append('end_time', endTime);

  const url = `${API_BASE_URL}/payments/summary${params.toString() ? `?${params}` : ''}`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error('Failed to fetch payments summary');
  }

  return res.json();
}

export async function fetchPaymentsRaw(startTime?: string, endTime?: string): Promise<Payment[]> {
  const params = new URLSearchParams();
  if (startTime) params.append('start_time', startTime);
  if (endTime) params.append('end_time', endTime);

  const url = `${API_BASE_URL}/payments${params.toString() ? `?${params}` : ''}`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error('Failed to fetch payments');
  }

  return res.json();
}

export async function fetchPayments(startTime?: string, endTime?: string) {
  const params = new URLSearchParams();
  if (startTime) params.append('start_time', startTime);
  if (endTime) params.append('end_time', endTime);

  const url = `${API_BASE_URL}/payments${params.toString() ? `?${params}` : ''}`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error('Failed to fetch payments');
  }

  return res.json();
}

export async function fetchInvoices(startTime?: string, endTime?: string, minAmount?: number) {
  const params = new URLSearchParams();
  if (startTime) params.append('start_time', startTime);
  if (endTime) params.append('end_time', endTime);
  if (minAmount) params.append('min_amount', minAmount.toString());

  const url = `${API_BASE_URL}/invoices${params.toString() ? `?${params}` : ''}`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error('Failed to fetch invoices');
  }

  return res.json();
}

export interface TeamMember {
  id: string;
  first_name: string;
  last_name: string;
  status: 'ACTIVE' | 'INACTIVE';
  wage: number | null;
  email: string;
  phone_number: string;
}

export async function fetchTeamMembers(): Promise<TeamMember[]> {
  const res = await fetch(`${API_BASE_URL}/team`);

  if (!res.ok) {
    throw new Error('Failed to fetch team members');
  }

  return res.json();
}

export async function updateTeamMember(
  memberId: string,
  updates: Partial<Omit<TeamMember, 'id' | 'status'>>
): Promise<TeamMember> {
  const res = await fetch(`${API_BASE_URL}/team/${memberId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updates),
  });

  if (!res.ok) {
    throw new Error('Failed to update team member');
  }

  return res.json();
}
