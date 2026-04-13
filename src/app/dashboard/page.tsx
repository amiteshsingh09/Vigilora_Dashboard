'use client';
import { useCallback, useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { analyzeFile, fetchStoredAnalysis } from '@/lib/api';
import { AnalyzeResult } from '@/lib/types';
import { User, Wallet, Globe, Folder, AlertTriangle } from 'lucide-react';
import { useCopilot } from '@/context/CopilotContext';
import FileUploader from '@/components/FileUploader';
import TabNav from '@/components/TabNav';
import RiskGauge from '@/components/RiskGauge';
import MetricCard from '@/components/MetricCard';
import TrendChart from '@/components/TrendChart';
import AlertsPanel from '@/components/AlertsPanel';
import CustomerDetailsTab from '@/components/tabs/CustomerDetailsTab';
import OverviewTab from '@/components/tabs/OverviewTab';
import TrendTab from '@/components/tabs/TrendTab';
import RiskAlertsTab from '@/components/tabs/RiskAlertsTab';
import MerchantTab from '@/components/tabs/MerchantTab';
import GeographyTab from '@/components/tabs/GeographyTab';
import ExplorerTab from '@/components/tabs/ExplorerTab';
import SARGenerator from '@/components/tabs/SARGenerator';
import AnalystSidebar from '@/components/dashboard/AnalystSidebar';

function DashboardContent() {
    const searchParams = useSearchParams();
    const autoLoad = searchParams.get('auto');
    const { setContext, setParentAlertCode } = useCopilot();

    const [result, setResult] = useState<AnalyzeResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fileName, setFileName] = useState('');
    const [tab, setTab] = useState('overview');
    const [showAttachments, setShowAttachments] = useState(false);

    // Auto load from GET API if triggered from the home page
    useEffect(() => {
        if (autoLoad === '1' && !result && !loading) {
            handleStoredAnalysis();
        }
    }, [autoLoad]);

    const handleStoredAnalysis = async () => {
        setLoading(true); setError(null); setFileName('Stored API Data'); setTab('overview');
        try {
            const analysis = await fetchStoredAnalysis();
            setResult(analysis);
            if (analysis.parentAlertCode) setParentAlertCode(analysis.parentAlertCode);
            // Auto-inject dashboard context so Copilot has live data immediately
            setContext({
                type: 'dashboard_summary',
                kpis: analysis.kpis,
                transactions: analysis.highAlerts?.map(a => ({
                    ref: a.ref, score: a.score, level: a.level,
                    flags: a.flags, amount: a.amount,
                })) as any,
            });
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Analysis failed to load from API');
        } finally {
            setLoading(false);
        }
    };

    const handleFile = useCallback(async (file: File) => {
        setLoading(true); setError(null); setFileName(file.name); setTab('overview');
        try {
            const analysis = await analyzeFile(file);
            setResult(analysis);
            if (analysis.parentAlertCode) setParentAlertCode(analysis.parentAlertCode);
            // Auto-inject dashboard context so Copilot has live data immediately
            setContext({
                type: 'dashboard_summary',
                kpis: analysis.kpis,
                transactions: analysis.highAlerts?.map(a => ({
                    ref: a.ref, score: a.score, level: a.level,
                    flags: a.flags, amount: a.amount,
                })) as any,
            });
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Analysis failed');
        } finally {
            setLoading(false);
        }
    }, [setContext]);

    /* ── No data ── */
    if (!result && !loading) {
        return (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                {error && (
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        margin: '16px 20px 0',
                        padding: '10px 16px',
                        borderRadius: 10,
                        background: 'rgba(255,77,77,0.1)',
                        border: '1px solid rgba(255,77,77,0.25)',
                        color: '#FF4D4D',
                        fontSize: '0.78rem',
                    }}>
                        <AlertTriangle size={16} /> {error}
                    </div>
                )}
                <FileUploader onFile={handleFile} loading={false} />
            </div>
        );
    }

    if (loading) return <FileUploader onFile={handleFile} loading />;

    const { kpis, trend, alerts, cacheKey, trendDaily, trendWeekly, trendMonthly, defaultView, network } = result!;

    const kpiCards = [
        { label: 'Customer Risk', value: kpis.customerRiskPct, color: '#00FFA3', icon: <User size={24} /> },
        { label: 'Transaction Risk', value: kpis.transactionRiskPct, color: '#FFA500', icon: <Wallet size={24} /> },
        { label: 'Geographic Risk', value: kpis.geographicRiskPct, color: '#FF4D4D', icon: <Globe size={24} /> },
    ];

    const tabCounts: Record<string, number> = {
        customer: result!.customers?.length ?? [...new Set(result!.transactions?.map(t => Object.values(t)[0]))].length,
        alerts: kpis.high + kpis.medium,
        sar: kpis.sarCandidates,
        geography: result!.fatfTransactions?.length ?? 0,
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

            {/* ── File info bar ── */}
            <div style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '0 20px', height: 36, flexShrink: 0,
            background: 'var(--bg-deep)',
            borderBottom: '1px solid var(--border)',
                fontSize: '0.68rem',
                overflowX: 'auto',
            }}>
                <span style={{ color: '#00FFA3', display: 'flex' }}><Folder size={14} /></span>
                <span style={{ color: 'var(--text)', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fileName}</span>
                <span style={{ color: 'rgba(255,255,255,0.15)' }}>|</span>
                <span style={{ color: '#5a8a8a' }}>{kpis.total.toLocaleString()} transactions</span>
                <span style={{ color: 'rgba(255,255,255,0.15)' }}>|</span>
                <span style={{ color: '#FF4D4D', fontWeight: 700 }}>{kpis.high} HIGH</span>
                <span style={{ color: '#FFA500', fontWeight: 700 }}>{kpis.medium} MED</span>
                <span style={{ color: '#00FFA3', fontWeight: 700 }}>{kpis.low} LOW</span>
                <span style={{ color: '#5a8a8a' }}>·</span>
                <span style={{ color: 'var(--muted)' }}>Avg score: <strong style={{ color: 'var(--text)' }}>{kpis.avgScore}</strong></span>

                {/* <button
                    onClick={() => { setResult(null); setFileName(''); }}
                    style={{
                        marginLeft: 'auto', padding: '3px 10px', borderRadius: 6,
                        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
                        color: '#5a8a8a', cursor: 'pointer', fontSize: '0.65rem', flexShrink: 0,
                    }}
                >
                    ↑ New file
                </button> */}
            </div>

            {/* ── Tab bar ── */}
            <TabNav active={tab} onChange={setTab} counts={tabCounts} onOpenAttachments={() => setShowAttachments(true)} />

            {/* ── Content area ── */}
            <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: 20 }}>
                {tab === 'customer' && <CustomerDetailsTab data={result!} />}

                {tab === 'overview' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) minmax(0,1.5fr)', gap: 14 }}>
                            <RiskGauge score={Math.round(kpis.avgScore)} />
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                {kpiCards.map((k, i) => <MetricCard key={k.label} {...k} delay={0.08 + i * 0.06} />)}
                            </div>
                            <div style={{ height: '100%', minHeight: 0 }}>
                                <AlertsPanel alerts={alerts} />
                            </div>
                        </div>
                        <OverviewTab data={result!} />
                    </div>
                )}

                {tab === 'trend' && <TrendTab data={result!} />}
                {tab === 'alerts' && <RiskAlertsTab data={result!} />}
                {tab === 'merchant' && <MerchantTab data={result!} />}
                {tab === 'geography' && <GeographyTab data={result!} />}
                {tab === 'explorer' && <ExplorerTab data={result!} cacheKey={cacheKey} />}
                {tab === 'sar' && <SARGenerator data={result!} cacheKey={cacheKey} />}
            </div>

            <AnalystSidebar
                isOpen={showAttachments}
                onClose={() => setShowAttachments(false)}
                alertRef={result?.highAlerts?.[0]?.ref || 'ALT-00143'}
            />
        </div>
    );
}

export default function DashboardPage() {
    return (
        <Suspense fallback={<div style={{ padding: 40, color: '#00FFA3' }}>Loading Dashboard...</div>}>
            <DashboardContent />
        </Suspense>
    );
}
