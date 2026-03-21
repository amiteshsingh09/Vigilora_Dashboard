// ─── Mock data for the Analyst Workboard home page ──────────────────────────
// Replace with real API calls when a task-management backend is available.

export interface AlertTask {
  id: string;
  ref: string;
  customer: string;
  accountId: string;
  riskScore: number;
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'In Progress' | 'Under Review' | 'Escalated' | 'Closed';
  assignedTo: string;
  dateAssigned: string; // ISO
  source: string;
  flags: string;
  ageHours: number; // hours since created
}

export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  activeTasks: number;
  avgScore: number;
  closed: number;
  color: string;
}

export interface DayPerf {
  day: string; // e.g. "Mon 10"
  closed: number;
  opened: number;
}

export interface MonthPerf {
  month: string; // e.g. "Oct"
  closed: number;
  opened: number;
}

export interface PerformanceStats {
  totalReviewed: number;
  totalEscalated: number;
  sarsFiled: number;
  accuracyPct: number;
  avgResolutionMin: number;       // this month (minutes)
  avgResolutionMinPrev: number;   // last month
  daily: DayPerf[];
  monthly: MonthPerf[];
}

// ── Current logged-in user
export const currentUser = {
  id: 'u-001',
  name: 'Amitesh Singh',
  initials: 'AS',
  role: 'AML Analyst',
  team: 'MLRO India',
};

// ── My assigned alerts
export const myAlerts: AlertTask[] = [
  { id: 'a-101', ref: 'ALT-00143', customer: 'Rajesh Kumar', accountId: 'ACC-9021', riskScore: 91, riskLevel: 'HIGH',   status: 'In Progress',  assignedTo: 'u-001', dateAssigned: '2026-03-19T07:30:00Z', source: 'IBM Dataset', flags: 'Structuring, FATF', ageHours: 12 },
  { id: 'a-102', ref: 'ALT-00138', customer: 'Meera Shah',   accountId: 'ACC-4412', riskScore: 78, riskLevel: 'HIGH',   status: 'Under Review', assignedTo: 'u-001', dateAssigned: '2026-03-18T14:00:00Z', source: 'TX Monitor',   flags: 'Round-trip, PEP', ageHours: 29 },
  { id: 'a-103', ref: 'ALT-00131', customer: 'Arjun Bose',   accountId: 'ACC-3308', riskScore: 63, riskLevel: 'MEDIUM', status: 'In Progress',  assignedTo: 'u-001', dateAssigned: '2026-03-18T10:00:00Z', source: 'IBM Dataset', flags: 'Layering', ageHours: 33 },
  { id: 'a-104', ref: 'ALT-00125', customer: 'Priya Menon',  accountId: 'ACC-7741', riskScore: 72, riskLevel: 'HIGH',   status: 'Escalated',   assignedTo: 'u-001', dateAssigned: '2026-03-17T09:00:00Z', source: 'Compliance', flags: 'Cross-border, Structuring', ageHours: 59 },
  { id: 'a-105', ref: 'ALT-00119', customer: 'Vikram Nair',  accountId: 'ACC-2291', riskScore: 55, riskLevel: 'MEDIUM', status: 'Under Review', assignedTo: 'u-001', dateAssigned: '2026-03-16T16:00:00Z', source: 'IBM Dataset', flags: 'Velocity', ageHours: 76 },
];

// ── Team members
export const teamMembers: TeamMember[] = [
  { id: 'u-002', name: 'Priya Sharma',   initials: 'PS', role: 'Senior Analyst', activeTasks: 6, avgScore: 74, closed: 43, color: '#3AA0FF' },
  { id: 'u-003', name: 'Rohit Verma',    initials: 'RV', role: 'AML Analyst',    activeTasks: 4, avgScore: 68, closed: 31, color: '#FFA500' },
  { id: 'u-004', name: 'Sneha Patil',    initials: 'SP', role: 'AML Analyst',    activeTasks: 3, avgScore: 59, closed: 22, color: '#a78bfa' },
  { id: 'u-005', name: 'Aditya Joshi',   initials: 'AJ', role: 'MLRO Officer',   activeTasks: 8, avgScore: 82, closed: 61, color: '#f472b6' },
];

// ── Unassigned queue
export const unassignedAlerts: AlertTask[] = [
  { id: 'a-201', ref: 'ALT-00157', customer: 'Kavita Rao',    accountId: 'ACC-5519', riskScore: 88, riskLevel: 'HIGH',   status: 'In Progress', assignedTo: '', dateAssigned: '2026-03-19T19:00:00Z', source: 'TX Monitor',   flags: 'FATF, Large Cash', ageHours: 1  },
  { id: 'a-202', ref: 'ALT-00156', customer: 'Saurav Ghosh',  accountId: 'ACC-8832', riskScore: 75, riskLevel: 'HIGH',   status: 'In Progress', assignedTo: '', dateAssigned: '2026-03-19T17:30:00Z', source: 'IBM Dataset', flags: 'Round-trip',       ageHours: 3  },
  { id: 'a-203', ref: 'ALT-00154', customer: 'Nandita Iyer',  accountId: 'ACC-1127', riskScore: 61, riskLevel: 'MEDIUM', status: 'In Progress', assignedTo: '', dateAssigned: '2026-03-19T11:00:00Z', source: 'Compliance', flags: 'Structuring',      ageHours: 9  },
  { id: 'a-204', ref: 'ALT-00150', customer: 'Tarun Malhotra',accountId: 'ACC-4430', riskScore: 69, riskLevel: 'MEDIUM', status: 'In Progress', assignedTo: '', dateAssigned: '2026-03-18T22:00:00Z', source: 'TX Monitor',   flags: 'Velocity, PEP',   ageHours: 22 },
  { id: 'a-205', ref: 'ALT-00147', customer: 'Divya Pillai',  accountId: 'ACC-9908', riskScore: 57, riskLevel: 'MEDIUM', status: 'In Progress', assignedTo: '', dateAssigned: '2026-03-18T15:00:00Z', source: 'IBM Dataset', flags: 'Layering',         ageHours: 29 },
];

// ── Analyst performance
export const performanceStats: PerformanceStats = {
  totalReviewed: 47,
  totalEscalated: 9,
  sarsFiled: 4,
  accuracyPct: 91,
  avgResolutionMin: 134,   // ~2h 14m
  avgResolutionMinPrev: 161,
  daily: [
    { day: 'Mar 6',  closed: 2, opened: 3 },
    { day: 'Mar 7',  closed: 4, opened: 2 },
    { day: 'Mar 8',  closed: 3, opened: 4 },
    { day: 'Mar 9',  closed: 1, opened: 1 },
    { day: 'Mar 10', closed: 5, opened: 3 },
    { day: 'Mar 11', closed: 3, opened: 2 },
    { day: 'Mar 12', closed: 4, opened: 5 },
    { day: 'Mar 13', closed: 2, opened: 3 },
    { day: 'Mar 14', closed: 6, opened: 4 },
    { day: 'Mar 15', closed: 3, opened: 2 },
    { day: 'Mar 16', closed: 5, opened: 4 },
    { day: 'Mar 17', closed: 4, opened: 3 },
    { day: 'Mar 18', closed: 3, opened: 5 },
    { day: 'Mar 19', closed: 2, opened: 4 },
  ],
  monthly: [
    { month: 'Oct',  closed: 28, opened: 31 },
    { month: 'Nov',  closed: 33, opened: 29 },
    { month: 'Dec',  closed: 25, opened: 28 },
    { month: 'Jan',  closed: 38, opened: 35 },
    { month: 'Feb',  closed: 41, opened: 39 },
    { month: 'Mar',  closed: 47, opened: 52 },
  ],
};
