export interface Resident {
  id: number;
  name: string;
  age: number;
  health_status: 'Stable' | 'Critical' | 'Need Attention';
  created_at: string;
}

export interface Donation {
  id: number;
  donor_name: string;
  amount: number;
  created_at: string;
}

export interface User {
  id: number;
  username: string;
  role: 'admin' | 'staff';
}

export interface Stats {
  residentCount: number;
  totalDonations: number;
  healthBreakdown: { health_status: string; count: number }[];
  recentDonations: { date: string; total: number }[];
}
