'use client';
import { useState, useMemo } from 'react';
import { AnalyzeResult } from '@/lib/types';
import {
  User, Mail, Phone, MapPin, Briefcase, Shield,
  CreditCard, Hash, AlertTriangle, CheckCircle,
  Clock, ChevronDown, ChevronRight, Building2,
  Calendar, FileText, XCircle, Globe,
} from 'lucide-react';

/* ─────────────────────────────────────────────── helpers */
const riskColor = (score: number) =>
  score >= 80 ? '#FF4D4D' : score >= 50 ? '#FFA500' : '#00FFA3';
const riskBg = (score: number) =>
  score >= 80 ? 'rgba(255,77,77,0.10)' : score >= 50 ? 'rgba(255,165,0,0.10)' : 'rgba(0,255,163,0.08)';
const riskLabel = (score: number) =>
  score >= 80 ? 'HIGH' : score >= 50 ? 'MEDIUM' : 'LOW';

/* ─────────────────────────────────────────────── unmasking helper */
function unmask(val: unknown): string {
  const s = String(val || '');
  // Specifically strip common masking patterns
  return s.replace(/^XXX-XX-/gi, '').replace(/^\*+/g, '').trim();
}

/* ─────────────────────────────────────────────── mock customer profiles */
interface Address { label: string; line1: string; line2: string; city: string; state: string; zip: string; country: string; }
interface Account { number: string; type: string; currency: string; status: 'Active' | 'Closed' | 'Frozen'; opened: string; }
interface CaseRecord { id: string; type: string; status: 'Open' | 'Closed'; opened: string; closed?: string; description: string; }
interface AlertRecord { ref: string; date: string; decision: 'Escalated' | 'Closed – No Action' | 'SAR Filed' | 'Under Review'; closedDate?: string; score: number; flags: string; }
interface WorkProfile { employer: string; industry: string; occupation: string; since: string; annualIncome: string; }

interface CustomerRecord {
  id: string;
  name: string;
  dob: string;
  joiningDate: string;
  ssn: string;
  customerNumber: string;
  phone: string;
  email: string;
  riskScore: number;
  hasFatf?: boolean;
  addresses: Address[];
  accounts: Account[];
  work: WorkProfile;
  cases: CaseRecord[];
  alertHistory: AlertRecord[];
}

/* ── Demo profiles (example data matching the user's spec) ── */
const MOCK_CUSTOMERS: CustomerRecord[] = [
  {
    id: 'cust-001',
    name: 'Vikalp Gupta',
    dob: '06/12/2000',
    joiningDate: '08/11/2015',
    ssn: 'EID-123456789',
    customerNumber: '82047139502',
    phone: '8103881040',
    email: 'thevikalpgupta@gmail.com',
    riskScore: 88,
    hasFatf: true,
    addresses: [
      { label: 'Current',   line1: 'Flat 4B, Sunshine Apartments', line2: 'Sector 21, Noida',   city: 'Noida',   state: 'Uttar Pradesh', zip: '201301', country: 'India' },
      { label: 'Mailing',  line1: 'P.O. Box 4412',                 line2: 'Civil Lines',        city: 'Kanpur',  state: 'Uttar Pradesh', zip: '208001', country: 'India' },
      { label: 'Permanent',line1: '12, Gandhi Nagar Colony',        line2: 'Near DM Court',     city: 'Allahabad', state: 'Uttar Pradesh', zip: '211001', country: 'India' },
    ],
    accounts: [
      { number: '9021-3341-8843', type: 'Savings',        currency: 'INR', status: 'Active', opened: '08/11/2015' },
      { number: '3318-4499-2011', type: 'Current',        currency: 'INR', status: 'Active', opened: '14/03/2018' },
      { number: '7782-1100-4566', type: 'Fixed Deposit',  currency: 'INR', status: 'Closed', opened: '01/06/2020' },
      { number: '5590-2233-8199', type: 'NRO',            currency: 'USD', status: 'Frozen', opened: '22/09/2022' },
    ],
    work: {
      employer:     'Nexgen Tech Solutions Pvt. Ltd.',
      industry:     'Information Technology',
      occupation:   'Software Engineer',
      since:        '2022',
      annualIncome: '₹18,00,000',
    },
    cases: [
      { id: 'CASE-2024-0041', type: 'AML Investigation', status: 'Open',   opened: '14 Jan 2024', description: 'Suspicious cross-border transactions with FATF-listed jurisdictions.' },
      { id: 'CASE-2022-0118', type: 'KYC Review',        status: 'Closed', opened: '02 Mar 2022', closed: '29 Apr 2022', description: 'Periodic KYC renewal. No adverse findings.' },
    ],
    alertHistory: [
      { ref: 'ALT-00143', date: '19 Mar 2026', decision: 'Under Review',      score: 88, flags: 'FATF Exposure, Large Cash Withdrawals' },
      { ref: 'ALT-00098', date: '06 Jan 2026', decision: 'Escalated',         score: 81, flags: 'Round-trip Structuring',          closedDate: '10 Jan 2026' },
      { ref: 'ALT-00067', date: '14 Sep 2025', decision: 'SAR Filed',         score: 79, flags: 'PEP Connection, Cross-border',     closedDate: '22 Sep 2025' },
      { ref: 'ALT-00031', date: '03 Apr 2025', decision: 'Closed – No Action',score: 52, flags: 'High velocity transactions',      closedDate: '08 Apr 2025' },
    ],
  },
  {
    id: 'cust-002',
    name: 'Rajesh Kumar',
    dob: '15/08/1978',
    joiningDate: '22/05/2010',
    ssn: 'EID-987654321',
    customerNumber: '50193847261',
    phone: '9812345678',
    email: 'rajesh.kumar@business.in',
    riskScore: 91,
    hasFatf: false,
    addresses: [
      { label: 'Current',    line1: 'Plot 7, Industrial Area Phase 2', line2: '',             city: 'Ludhiana', state: 'Punjab',  zip: '141003', country: 'India' },
      { label: 'Mailing',   line1: 'Plot 7, Industrial Area Phase 2', line2: '',             city: 'Ludhiana', state: 'Punjab',  zip: '141003', country: 'India' },
      { label: 'Permanent', line1: '44A, Model Town Extension',        line2: 'Near Bus Stand', city: 'Ludhiana', state: 'Punjab', zip: '141002', country: 'India' },
    ],
    accounts: [
      { number: '9021-8843-2100', type: 'Current',   currency: 'INR', status: 'Active', opened: '22/05/2010' },
      { number: '1145-3322-9988', type: 'OD Account',currency: 'INR', status: 'Active', opened: '11/11/2019' },
    ],
    work: {
      employer:     'Kumar Textiles & Exports',
      industry:     'Textile Manufacturing',
      occupation:   'Proprietor',
      since:        '2003',
      annualIncome: '₹52,00,000',
    },
    cases: [
      { id: 'CASE-2026-0009', type: 'Fraud Investigation', status: 'Open', opened: '18 Mar 2026', description: 'Layering suspected through multiple shell entity transfers.' },
    ],
    alertHistory: [
      { ref: 'ALT-00138', date: '18 Mar 2026', decision: 'Under Review', score: 91, flags: 'Structuring, PEP Connection' },
      { ref: 'ALT-00101', date: '21 Nov 2025', decision: 'SAR Filed',    score: 84, flags: 'Round-trip, FATF',            closedDate: '28 Nov 2025' },
    ],
  },
];

/* ─────────────────────────────────────────────── sub-components */

function SectionLabel({ icon, label, color = '#00FFA3' }: { icon: React.ReactNode; label: string; color?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 12 }}>
      <span style={{ color, display: 'flex' }}>{icon}</span>
      <span style={{ fontSize: '0.63rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color }}>{label}</span>
    </div>
  );
}

function InfoRow({ label, value, mono = false, highlight }: { label: string; value: string; mono?: boolean; highlight?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid rgba(0,255,163,0.05)' }}>
      <span style={{ fontSize: '0.68rem', color: 'var(--muted)' }}>{label}</span>
      <span style={{ fontSize: '0.73rem', fontWeight: 600, color: highlight ?? '#CFE9E9', fontFamily: mono ? 'monospace' : 'inherit', letterSpacing: mono ? '0.04em' : 'normal', textAlign: 'right', wordBreak: 'break-word', maxWidth: '60%' }}>{value}</span>
    </div>
  );
}

function buildCustomersFromData(data: AnalyzeResult): CustomerRecord[] {
  // 1. If the API provides the native customers array, use it directly (but unmask it!)
  if (data.customers && data.customers.length > 0) {
    return data.customers.map(c => ({
      ...c,
      ssn: unmask(c.ssn),
      accounts: c.accounts.map(a => ({ ...a, number: unmask(a.number) }))
    }));
  }

  // 2. Fallback: Aggregate manually from transactions if the backend hasn't updated yet.
  if (!data.transactions || data.transactions.length === 0) return MOCK_CUSTOMERS;
  
  const recordMap = new Map<string, CustomerRecord>();

  data.transactions.forEach((tx: any) => {
    // Dynamically safely extract the first value as reference ID
    const ref = String(Object.values(tx)[0] || Math.random().toString(36).substring(7));
    const score = Number(tx['Risk Score'] || 0);
    const date = String(tx['Transaction Date'] || tx['Date'] || new Date().toISOString());
    const country = String(tx['SENDER ADDRESS COUNTRY'] || 'Unknown');
    const flagsString = String(tx['Risk Flags'] || 'No flags');
    const hasFatf = flagsString.includes('FATF');

    const alertHistoryItem: AlertRecord = {
      ref,
      date: new Date(date).toLocaleDateString(),
      decision: score >= 80 ? 'Under Review' : score >= 50 ? 'Escalated' : 'Closed – No Action',
      score,
      flags: flagsString.split('|').map(s=>s.trim()).slice(0, 2).join(' | '),
    };

    if (recordMap.has(ref)) {
      const existing = recordMap.get(ref)!;
      existing.alertHistory.push(alertHistoryItem);
      existing.riskScore = Math.max(existing.riskScore, score);
      existing.hasFatf = existing.hasFatf || hasFatf;
      if (score >= 80 && existing.cases.length === 0) {
          existing.cases.push({ id: `CASE-${new Date().getFullYear()}-${ref.substring(ref.length - 4)}`, type: 'AML Investigation', status: 'Open', opened: new Date().toLocaleDateString(), description: 'Triggered by high risk rule engine scoring.' });
      }
    } else {
      const sarMatch = data.sarCandidates?.find((s: any) => s.ref === ref);
      const allFields = sarMatch?.allFields || {};

      const fName = String(allFields['SENDER FIRST NAME'] || '');
      const lName = String(allFields['SENDER LAST NAME'] || '');
      const fullName = (fName + ' ' + lName).trim() || `Customer ${ref.substring(0, 6)}`;
      
      const addrLine1 = String(allFields['SENDER ADDRESS LINE'] || '123 Verified Street');
      const city = String(allFields['SENDER ADDRESS CITY'] || 'Metro City');
      const state = String(allFields['SENDER ADDRESS STATE'] || String(tx['SENDER ADDRESS STATE'] || 'ST'));
      const zip = String(allFields['SENDER ADDRESS POSTAL'] || '00000');
      const parsedCountry = String(allFields['SENDER ADDRESS COUNTRY'] || country);
      
      recordMap.set(ref, {
        id: `cust-${ref}`,
        name: fullName,
        dob: '01/01/1980',
        joiningDate: '01/01/2020',
        ssn: unmask(allFields['SENDER EID'] || allFields['EID'] || allFields['SSN'] || ref.toUpperCase()),
        customerNumber: ref.substring(0, 10),
        phone: '1-800-555-' + ref.substring(ref.length - 4),
        email: `${fullName.toLowerCase().replace(/[^a-z]/g, '')}@example.com`,
        riskScore: score,
        hasFatf,
        addresses: [
          { label: 'Current', line1: addrLine1, line2: '', city, state, zip, country: parsedCountry }
        ],
        accounts: [
          { number: unmask(allFields['Account Number'] || allFields['Sender Account'] || ref.toUpperCase()), type: 'Checking', currency: 'USD', status: 'Active', opened: '01/01/2020' }
        ],
        work: {
          employer: String(allFields['Merchant Name'] || tx['Merchant Name'] || 'Unknown Entity'),
          industry: String(allFields['Merchant Category Code'] || tx['Merchant Category Code'] || 'Unknown'),
          occupation: 'Private Client',
          since: '2020',
          annualIncome: 'Confidential',
        },
        cases: score >= 80 ? [
          { id: `CASE-${new Date().getFullYear()}-${ref.substring(ref.length - 4)}`, type: 'AML Investigation', status: 'Open', opened: new Date().toLocaleDateString(), description: 'Triggered by high risk rule engine scoring.' }
        ] : [],
        alertHistory: [alertHistoryItem]
      });
    }
  });

  return Array.from(recordMap.values()).sort((a,b) => b.riskScore - a.riskScore);
}

function AddressCard({ addr }: { addr: Address }) {
  const colors: Record<string, string> = { Current: '#00FFA3', Mailing: '#3AA0FF', Permanent: '#a78bfa' };
  const c = colors[addr.label] ?? '#00FFA3';
  const fullAddress = `${addr.line1}${addr.line2 ? ' ' + addr.line2 : ''}, ${addr.city}, ${addr.state} ${addr.zip}, ${addr.country}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;

  return (
    <div style={{ borderRadius: 10, padding: '12px 14px', background: 'rgba(5,14,20,0.55)', border: `1px solid ${c}20`, flex: 1, minWidth: 200 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <MapPin size={12} color={c} />
          <span style={{ fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: c }}>{addr.label}</span>
        </div>
        <a 
          href={mapsUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          style={{ 
            fontSize: '0.6rem', color: '#3AA0FF', textDecoration: 'none', 
            fontWeight: 700, background: 'rgba(58,160,255,0.08)', 
            padding: '2px 6px', borderRadius: 4, border: '1px solid rgba(58,160,255,0.1)' 
          }}
        >
          View on Maps
        </a>
      </div>
      <p style={{ fontSize: '0.72rem', color: '#CFE9E9', fontWeight: 500, lineHeight: 1.5 }}>{addr.line1}</p>
      {addr.line2 && <p style={{ fontSize: '0.7rem', color: 'var(--muted)', lineHeight: 1.5 }}>{addr.line2}</p>}
      <p style={{ fontSize: '0.7rem', color: 'var(--muted)', lineHeight: 1.5 }}>{addr.city}, {addr.state} – {addr.zip}</p>
      <p style={{ fontSize: '0.68rem', color: '#5a8a8a', marginTop: 2 }}>{addr.country}</p>
    </div>
  );
}

function KYCCard({ onViewAadhaar }: { onViewAadhaar: () => void }) {
  return (
    <div style={{ borderRadius: 10, padding: '16px 20px', background: 'rgba(0,255,163,0.03)', border: '1px solid rgba(0,255,163,0.15)', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
        <Shield size={16} color="#00FFA3" />
        <span style={{ fontSize: '0.7rem', fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#00FFA3' }}>KYC VERIFICATION STATUS</span>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20, flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: 8 }}>
          <span style={{ fontSize: '0.7rem', color: '#5a8a8a' }}>Verification Status</span>
          <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#00FFA3' }}>VERIFIED</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: 8 }}>
          <span style={{ fontSize: '0.7rem', color: '#5a8a8a' }}>Auth Method</span>
          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#fff' }}>BIOMETRIC (KYC)</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: 8 }}>
          <span style={{ fontSize: '0.7rem', color: '#5a8a8a' }}>Verification Date</span>
          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#fff' }}>12 JAN 2026</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.7rem', color: '#5a8a8a' }}>Authority</span>
          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#fff' }}>UIDAI</span>
        </div>
      </div>

      <button 
        onClick={onViewAadhaar}
        style={{
          width: '100%', padding: '10px', borderRadius: 10, background: 'rgba(0,255,163,0.1)',
          border: '1px solid rgba(0,255,163,0.25)', color: '#00FFA3', fontSize: '0.75rem',
          fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          transition: 'all 0.2s'
        }}
        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,255,163,0.18)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,255,163,0.1)')}
      >
        <FileText size={15} /> Open Aadhaar Card Document
      </button>
    </div>
  );
}

function AadhaarModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  if (!isOpen) return null;
  return (
    <div 
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}
      onClick={onClose}
    >
      <div 
        style={{ position: 'relative', maxWidth: '90%', maxHeight: '90%', background: '#1a1a1a', borderRadius: 16, overflow: 'hidden', border: '5px solid #333', boxShadow: '0 0 40px rgba(0,0,0,0.5)' }}
        onClick={e => e.stopPropagation()}
      >
        <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(0,0,0,0.5)', border: 'none', color: '#fff', padding: 8, borderRadius: '50%', cursor: 'pointer', display: 'flex' }}><XCircle size={24} /></button>
        <img src="/aadhaar_dummy.jpg" alt="Aadhaar Card" style={{ width: '100%', height: 'auto', display: 'block' }} />
        <div style={{ padding: '12px 20px', background: '#000', color: '#00FFA3', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.05em', textAlign: 'center' }}>OFFICIAL IDENTITY DOCUMENT - CONFIDENTIAL</div>
      </div>
    </div>
  );
}

function AccountRow({ acc }: { acc: Account }) {
  const statusC = acc.status === 'Active' ? '#00FFA3' : acc.status === 'Frozen' ? '#FFA500' : '#5a8a8a';
  const statusB = acc.status === 'Active' ? 'rgba(0,255,163,0.08)' : acc.status === 'Frozen' ? 'rgba(255,165,0,0.08)' : 'rgba(90,138,138,0.08)';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 12px', borderRadius: 9, background: 'rgba(5,14,20,0.5)', border: '1px solid rgba(0,255,163,0.06)' }}>
      <CreditCard size={14} color="#3AA0FF" />
      <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', fontWeight: 700, color: '#CFE9E9', flex: 1 }}>{acc.number}</span>
      <span style={{ fontSize: '0.65rem', color: 'var(--muted)' }}>{acc.type}</span>
      <span style={{ fontSize: '0.62rem', color: 'var(--muted)' }}>{acc.currency}</span>
      <span style={{ fontSize: '0.6rem', fontWeight: 700, padding: '2px 9px', borderRadius: 20, background: statusB, color: statusC, border: `1px solid ${statusC}30` }}>{acc.status}</span>
      <span style={{ fontSize: '0.62rem', color: '#5a8a8a' }}>Since {acc.opened}</span>
    </div>
  );
}

function CaseRow({ c: cs }: { c: CaseRecord }) {
  const isOpen = cs.status === 'Open';
  return (
    <div style={{ padding: '10px 14px', borderRadius: 10, background: isOpen ? 'rgba(255,165,0,0.05)' : 'rgba(5,14,20,0.5)', border: `1px solid ${isOpen ? 'rgba(255,165,0,0.15)' : 'rgba(0,255,163,0.06)'}` }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontFamily: 'monospace', fontSize: '0.72rem', fontWeight: 700, color: isOpen ? '#FFA500' : '#00FFA3' }}>{cs.id}</span>
          <span style={{ fontSize: '0.6rem', color: 'var(--muted)', background: 'rgba(255,255,255,0.04)', padding: '1px 7px', borderRadius: 5, border: '1px solid rgba(255,255,255,0.06)' }}>{cs.type}</span>
        </div>
        <span style={{ fontSize: '0.6rem', fontWeight: 700, padding: '2px 9px', borderRadius: 20, background: isOpen ? 'rgba(255,165,0,0.12)' : 'rgba(0,255,163,0.08)', color: isOpen ? '#FFA500' : '#00FFA3', display: 'flex', alignItems: 'center', gap: 4 }}>
          {isOpen ? <Clock size={9} /> : <CheckCircle size={9} />} {cs.status}
        </span>
      </div>
      <p style={{ fontSize: '0.68rem', color: 'var(--muted)', marginBottom: 4 }}>{cs.description}</p>
      <div style={{ fontSize: '0.62rem', color: '#5a8a8a', display: 'flex', gap: 10 }}>
        <span>Opened: {cs.opened}</span>
        {cs.closed && <span>Closed: {cs.closed}</span>}
      </div>
    </div>
  );
}

function AlertHistoryRow({ a, idx }: { a: AlertRecord; idx: number }) {
  const decisionColor =
    a.decision === 'SAR Filed' ? '#FF4D4D' :
    a.decision === 'Escalated' ? '#FFA500' :
    a.decision === 'Under Review' ? '#3AA0FF' : '#5a8a8a';
  const decisionBg =
    a.decision === 'SAR Filed' ? 'rgba(255,77,77,0.1)' :
    a.decision === 'Escalated' ? 'rgba(255,165,0,0.1)' :
    a.decision === 'Under Review' ? 'rgba(58,160,255,0.1)' : 'rgba(90,138,138,0.1)';

  return (
    <tr style={{ borderBottom: idx % 2 === 0 ? '1px solid rgba(0,255,163,0.04)' : 'none', background: idx % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent' }}>
      <td style={{ padding: '8px 12px', fontFamily: 'monospace', fontWeight: 700, color: '#00FFA3', fontSize: '0.72rem' }}>{a.ref}</td>
      <td style={{ padding: '8px 12px', color: 'var(--muted)', fontSize: '0.68rem' }}>{a.date}</td>
      <td style={{ padding: '8px 12px', fontSize: '0.68rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <div style={{ width: 36, height: 3, borderRadius: 99, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${a.score}%`, background: riskColor(a.score) }} />
          </div>
          <span style={{ fontWeight: 800, color: riskColor(a.score) }}>{a.score}</span>
        </div>
      </td>
      <td style={{ padding: '8px 12px' }}>
        <span style={{ fontSize: '0.6rem', fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: decisionBg, color: decisionColor, border: `1px solid ${decisionColor}30`, whiteSpace: 'nowrap' }}>
          {a.decision}
        </span>
      </td>
      <td style={{ padding: '8px 12px', color: '#5a8a8a', fontSize: '0.66rem' }}>{a.closedDate ?? '—'}</td>
      <td style={{ padding: '8px 12px', color: 'var(--muted)', fontSize: '0.65rem', maxWidth: 200 }}>{a.flags}</td>
    </tr>
  );
}

/* ─────────────────────────────────────────────── main customer profile card */
function CustomerProfileCard({ customer, defaultOpen = false }: { customer: CustomerRecord; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const [showAadhaar, setShowAadhaar] = useState(false);
  const rc = riskColor(customer.riskScore);
  const rb = riskBg(customer.riskScore);
  const rl = riskLabel(customer.riskScore);

  return (
    <div className="glass animate-fade-in-up" style={{ borderRadius: 16, overflow: 'hidden', border: `1px solid ${open ? rc + '28' : 'rgba(0,255,163,0.09)'}`, transition: 'border-color 0.2s', marginBottom: 14 }}>

      {/* ── Collapsed header ── */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, textAlign: 'left' }}
      >
        {/* Avatar */}
        <div style={{ width: 50, height: 50, borderRadius: 14, background: `linear-gradient(135deg,${rc}35,${rc}15)`, border: `2px solid ${rc}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 900, color: rc, flexShrink: 0, letterSpacing: '-0.02em' }}>
          {customer.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
        </div>

        {/* Core identity */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#CFE9E9' }}>{customer.name}</span>
            <span style={{ fontFamily: 'monospace', fontSize: '0.62rem', color: 'var(--muted)', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 5, padding: '1px 7px' }}>#{customer.customerNumber}</span>
            {customer.hasFatf && (
              <span style={{ fontSize: '0.6rem', color: '#FF4D4D', background: 'rgba(255,77,77,0.1)', border: '1px solid rgba(255,77,77,0.2)', borderRadius: 5, padding: '1px 7px', display: 'flex', alignItems: 'center', gap: 3 }}><Globe size={9} /> FATF EXPOSURE</span>
            )}
            {customer.cases.some(c => c.status === 'Open') && (
              <span style={{ fontSize: '0.6rem', color: '#FFA500', background: 'rgba(255,165,0,0.1)', border: '1px solid rgba(255,165,0,0.2)', borderRadius: 5, padding: '1px 7px', display: 'flex', alignItems: 'center', gap: 3 }}><Clock size={9} /> OPEN CASE</span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 14, fontSize: '0.67rem', color: 'var(--muted)', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Mail size={11} /> {customer.email}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Phone size={11} /> {customer.phone}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Calendar size={11} /> DOB: {customer.dob}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Building2 size={11} /> {customer.work.occupation}</span>
          </div>
        </div>

        {/* Risk */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5, flexShrink: 0 }}>
          <span style={{ fontSize: '0.6rem', fontWeight: 700, padding: '3px 12px', borderRadius: 20, background: rb, color: rc, border: `1px solid ${rc}40` }}>{rl} RISK</span>
          <span style={{ fontSize: '1.2rem', fontWeight: 900, color: rc }}>{customer.riskScore}</span>
        </div>
        <span style={{ color: 'var(--muted)', flexShrink: 0, transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'none' }}>
          <ChevronDown size={18} />
        </span>
      </button>

      {/* Risk bar */}
      <div style={{ height: 2, background: 'rgba(255,255,255,0.04)', marginLeft: 86 }}>
        <div style={{ height: '100%', width: `${customer.riskScore}%`, background: `linear-gradient(90deg,${rc}80,${rc})`, transition: 'width 0.6s ease' }} />
      </div>

      {/* ── Expanded body ── */}
      {open && (
        <div className="animate-fade-in" style={{ padding: '20px', borderTop: '1px solid rgba(0,255,163,0.07)', display: 'flex', flexDirection: 'column', gap: 24 }}>

          {/* Row 1: Identity | Contact | Work */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>

            {/* Identity */}
            <div style={{ background: 'rgba(5,14,20,0.5)', borderRadius: 12, padding: '14px 16px', border: '1px solid rgba(0,255,163,0.07)' }}>
              <SectionLabel icon={<User size={13} />} label="Identity" />
              <InfoRow label="Full Name"        value={customer.name} />
              <InfoRow label="Date of Birth"    value={customer.dob} />
              <InfoRow label="Date of Joining"  value={customer.joiningDate} />
              <InfoRow label="EID"              value={customer.ssn} mono highlight="#a78bfa" />
              <InfoRow label="Customer No."     value={customer.customerNumber} mono highlight="#3AA0FF" />
            </div>

            {/* Contact */}
            <div style={{ background: 'rgba(5,14,20,0.5)', borderRadius: 12, padding: '14px 16px', border: '1px solid rgba(0,255,163,0.07)' }}>
              <SectionLabel icon={<Phone size={13} />} label="Contact" />
              <InfoRow label="Phone"  value={customer.phone} />
              <InfoRow label="Email"  value={customer.email} />
            </div>

            {/* Work */}
            <div style={{ background: 'rgba(5,14,20,0.5)', borderRadius: 12, padding: '14px 16px', border: '1px solid rgba(0,255,163,0.07)' }}>
              <SectionLabel icon={<Briefcase size={13} />} label="Work Profile" color="#FFA500" />
              <InfoRow label="Employer"       value={customer.work.employer} />
              <InfoRow label="Industry"       value={customer.work.industry} />
              <InfoRow label="Occupation"     value={customer.work.occupation} />
              <InfoRow label="Employed Since" value={customer.work.since} />
              <InfoRow label="Annual Income"  value={customer.work.annualIncome} highlight="#00FFA3" />
            </div>
          </div>

          {/* Row 2: KYC & Addresses (50/50 Grid) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <SectionLabel icon={<Shield size={13} />} label="KYC Verification" color="#00FFA3" />
              <KYCCard onViewAadhaar={() => setShowAadhaar(true)} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <SectionLabel icon={<MapPin size={13} />} label="Addresses" color="#a78bfa" />
              <div style={{ display: 'flex', gap: 12, flexDirection: 'column', flex: 1 }}>
                {customer.addresses.map(a => <AddressCard key={a.label} addr={a} />)}
              </div>
            </div>
          </div>

          {/* Row 3: Accounts */}
          <div>
            <SectionLabel icon={<CreditCard size={13} />} label="Linked Accounts" color="#3AA0FF" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {customer.accounts.map(acc => <AccountRow key={acc.number} acc={acc} />)}
            </div>
          </div>

          {/* Row 4: Cases */}
          <div>
            <SectionLabel icon={<Shield size={13} />} label="Cases" color="#FFA500" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {customer.cases.length === 0
                ? <p style={{ color: 'var(--muted)', fontSize: '0.72rem' }}>No cases on record.</p>
                : customer.cases.map(cs => <CaseRow key={cs.id} c={cs} />)}
            </div>
          </div>

          {/* Row 5: Alert history */}
          <div>
            <SectionLabel icon={<AlertTriangle size={13} />} label="Previous Alert Decisions" color="#FF4D4D" />
            <div style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid rgba(0,255,163,0.08)', background: 'rgba(5,14,20,0.5)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(0,255,163,0.08)', background: 'rgba(0,255,163,0.03)' }}>
                    {['Alert Ref', 'Date', 'Risk Score', 'Decision', 'Closure Date', 'Flags'].map(h => (
                      <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#00FFA3', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {customer.alertHistory.map((a, i) => <AlertHistoryRow key={a.ref} a={a} idx={i} />)}
                </tbody>
              </table>
            </div>
          </div>

/* Aadhaar Viewer Modal */
          <AadhaarModal isOpen={showAadhaar} onClose={() => setShowAadhaar(false)} />
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MAIN TAB
═══════════════════════════════════════════════════════════ */
interface Props { data: AnalyzeResult; }

export default function CustomerDetailsTab({ data: _data }: Props) {
  const customers = useMemo(() => buildCustomersFromData(_data), [_data]);

  const openCount   = customers.reduce((n, c) => n + c.cases.filter(cs => cs.status === 'Open').length, 0);
  const highCount   = customers.filter(c => c.riskScore >= 80).length;
  const fatfCount   = customers.filter(c => c.hasFatf).length;
  const alertCount  = customers.reduce((n, c) => n + c.alertHistory.length, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Summary strip */}
      <div style={{ display: 'flex', gap: 12 }}>
        {[
          { icon: <User size={15} />,          label: 'Customers',      value: customers.length, color: '#00FFA3' },
          { icon: <Shield size={15} />,         label: 'High Risk',      value: highCount,             color: '#FF4D4D' },
          { icon: <Clock size={15} />,          label: 'Open Cases',     value: openCount,             color: '#FFA500' },
          { icon: <Globe size={15} />,          label: 'FATF Exposure',  value: fatfCount,             color: '#3AA0FF' },
          { icon: <AlertTriangle size={15} />,  label: 'Total Alerts',   value: alertCount,            color: '#a78bfa' },
        ].map(s => (
          <div key={s.label} className="glass" style={{ flex: 1, borderRadius: 11, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10, borderTop: `2px solid ${s.color}` }}>
            <span style={{ color: s.color, display: 'flex' }}>{s.icon}</span>
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: '0.62rem', color: 'var(--muted)' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Customer profile cards */}
      {customers.map((c, i) => (
        <CustomerProfileCard key={c.id} customer={c} defaultOpen={i === 0} />
      ))}
    </div>
  );
}
