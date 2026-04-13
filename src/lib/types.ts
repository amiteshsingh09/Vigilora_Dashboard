// All types returned by POST /api/analyze (v2 extended)

export interface KPIs {
    total: number;
    high: number;
    medium: number;
    low: number;
    avgScore: number;
    sarCandidates: number;
    customerRiskPct: number;
    transactionRiskPct: number;
    geographicRiskPct: number;
    fatfPct: number;
}

export interface TrendPoint { day: string; score: number; }
export interface TrendPeriod {
    label: string;
    score: number;
    count?: number;
    highCount?: number;
    mediumCount?: number;
    lowCount?: number;
    avgAmount?: number;
}
export interface Transaction { [key: string]: string | number | null; }
export interface Alert { id: string; icon: string; title: string; severity: 'info' | 'warning' | 'danger'; timestamp: string; }
export interface CountryPoint { country: string; count: number; isFatf: boolean; }
export interface HistogramPoint { range: string; count: number; }
export interface RiskSummaryRow { level: 'HIGH' | 'MEDIUM' | 'LOW'; count: number; avg: number; max: number; min: number; }
export interface AlertCard { ref: string; amount: string; score: number; level: string; flags: string; breakdown: string; zScore: number; flagCount: number; }
export interface AnomalyRow { ref: string; zScore: number; score: number; flags: string; }
export interface MerchantRow { mcc: string; description: string; count: number; isHighRisk: boolean; avgScore: number; }
export interface FatfTransaction { country: string; countryName: string; amount: string; score: number; level: string; ref: string; }

export interface NetworkNode { id: string; label: string; risk: 'high' | 'medium' | 'low'; }
export interface NetworkEdge { from: string; to: string; }
export interface NetworkData { nodes: NetworkNode[]; edges: NetworkEdge[]; }


export interface SARCandidate {
    index: number;
    rowIndex: number;
    ref: string;
    score: number;
    zScore: number;
    flagCount: number;
    flagsShort: string;
    breakdown: string;
    allFields: Record<string, unknown>;
}

export interface CustomerRecord {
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
    addresses: any[];
    accounts: any[];
    work: any;
    cases: any[];
    alertHistory: any[];
}

export interface AnalyzeResult {
    parentAlertCode?: string;
    cacheKey: string;
    kpis: KPIs;
    trend: TrendPoint[];       // backward-compat daily
    trendDaily: TrendPeriod[];
    trendWeekly: TrendPeriod[];
    trendMonthly: TrendPeriod[];
    defaultView: 'daily' | 'weekly' | 'monthly';
    transactions: Transaction[];
    alerts: Alert[];
    countryData: CountryPoint[];
    columns: string[];
    histogram: HistogramPoint[];
    riskSummary: RiskSummaryRow[];
    highAlerts: AlertCard[];
    mediumAlerts: AlertCard[];
    anomalies: AnomalyRow[];
    merchantData: MerchantRow[];
    fatfTransactions: FatfTransaction[];
    sarCandidates: SARCandidate[];
    crossBorderCount: number;
    network?: NetworkData;
    customers?: CustomerRecord[];
}

/* ══════════════════════════════════════════════════════
   FALCON COPILOT TYPES
══════════════════════════════════════════════════════ */

export type CopilotMode = 'aml' | 'general';

export interface CopilotMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    reasoning?: string;
    timestamp: number;
    isStreaming?: boolean;
}

export interface CopilotContext {
    type: 'alert' | 'sar_candidate' | 'investigation' | 'dashboard_summary';
    alertRef?: string;
    riskScore?: number;
    riskLevel?: 'HIGH' | 'MEDIUM' | 'LOW';
    flags?: string;
    breakdown?: string;
    zScore?: number;
    sarCandidate?: SARCandidate;
    kpis?: KPIs;
    transactions?: Transaction[];
    customerData?: CustomerRecord;
}

export interface CopilotChunk {
    type: 'reasoning' | 'content' | 'done' | 'error';
    content?: string;
    message?: string;
}
