'use client';
import { useRef, useState, useEffect, DragEvent } from 'react';
import { FolderUp, Loader2, Cpu, ScanLine, Network, ShieldAlert } from 'lucide-react';

interface Props {
    onFile: (file: File) => void;
    loading: boolean;
}

export default function FileUploader({ onFile, loading }: Props) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [drag, setDrag] = useState(false);
    const [loadingStep, setLoadingStep] = useState(0);

    const STAGES = [
        { text: 'Ingesting Transaction Data...', icon: <FolderUp size={24} /> },
        { text: 'Running Isolation Forest Anomaly Detection...', icon: <ScanLine size={24} /> },
        { text: 'Calculating SHAP Risk Explanations...', icon: <Cpu size={24} /> },
        { text: 'Mapping Network Graphs...', icon: <Network size={24} /> },
        { text: 'Generating SAR Alerts & Finalizing Dashboard...', icon: <ShieldAlert size={24} /> }
    ];

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (loading) {
            setLoadingStep(0);
            interval = setInterval(() => {
                setLoadingStep(prev => prev < STAGES.length - 1 ? prev + 1 : prev);
            }, 1200);
        }
        return () => clearInterval(interval);
    }, [loading]);

    function handleFile(f: File | undefined) {
        if (f && (f.name.endsWith('.xlsx') || f.name.endsWith('.xls'))) onFile(f);
    }

    function onDrop(e: DragEvent) {
        e.preventDefault(); setDrag(false);
        handleFile(e.dataTransfer.files[0]);
    }

    return (
        <div className="flex items-center justify-center h-full p-8">
            <div
                onClick={() => !loading && inputRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={onDrop}
                className="w-full max-w-xl rounded-2xl flex flex-col items-center gap-5 py-16 px-10 text-center cursor-pointer transition-all duration-300"
                style={{
                    background: drag ? 'rgba(0,255,163,0.06)' : 'rgba(255,255,255,0.02)',
                    border: `2px dashed ${drag ? '#00FFA3' : 'rgba(0,255,163,0.2)'}`,
                    boxShadow: drag ? '0 0 40px rgba(0,255,163,0.12)' : 'none',
                }}>
                {/* Icon */}
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl"
                    style={{ 
                        background: loading ? 'rgba(0,255,163,0.1)' : 'rgba(0,255,163,0.08)', 
                        border: '1px solid rgba(0,255,163,0.2)',
                        boxShadow: loading ? '0 0 30px rgba(0,255,163,0.2)' : 'none',
                        transition: 'all 0.5s ease'
                    }}>
                    {loading ? (
                        <div className="animate-spin" style={{ color: '#00FFA3', animationDuration: '3s' }}>
                            <Loader2 size={36} />
                        </div>
                    ) : (
                        <FolderUp size={32} className="text-[#00FFA3]" />
                    )}
                </div>

                {loading ? (
                    <div className="flex flex-col items-center gap-4 animate-fade-in-up">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#00FFA3' }}>
                            <span className="animate-pulse">{STAGES[loadingStep].icon}</span>
                            <p className="text-lg font-bold" style={{ letterSpacing: '0.02em' }}>{STAGES[loadingStep].text}</p>
                        </div>
                        <p className="text-sm font-medium" style={{ color: '#5a8a8a', fontFamily: 'monospace', letterSpacing: '0.05em' }}>
                            VIGILORA AML ENGINE {String(loadingStep + 1).padStart(2, '0')}/05
                        </p>
                        
                        {/* Animated progress bar */}
                        <div className="w-72 overflow-hidden mt-2 relative" style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: '10px' }}>
                            <div className="h-full rounded-full transition-all ease-out" 
                                style={{ 
                                    width: `${((loadingStep + 1) / STAGES.length) * 100}%`, 
                                    background: 'linear-gradient(90deg, #00FFA3, #00ffcc)',
                                    transitionDuration: '1.2s',
                                    boxShadow: '0 0 10px rgba(0,255,163,0.5)'
                                }} 
                            />
                            {/* Scanning beam effect */}
                            <div style={{
                                position: 'absolute', top: 0, left: 0, bottom: 0, width: '40px',
                                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)',
                                animation: 'scanBeam 1.5s infinite linear'
                            }}/>
                        </div>

                        <style dangerouslySetInnerHTML={{__html: `
                            @keyframes scanBeam {
                                0% { transform: translateX(-40px); }
                                100% { transform: translateX(300px); }
                            }
                        `}} />
                    </div>
                ) : (
                    <>
                        <div>
                            <p className="text-lg font-bold mb-1" style={{ color: '#E6EDF3' }}>
                                Drop your Excel file here
                            </p>
                            <p className="text-sm" style={{ color: '#5a8a8a' }}>
                                or click to browse — supports .xlsx / .xls
                            </p>
                        </div>

                        <div className="px-5 py-2 rounded-xl text-sm font-bold"
                            style={{ background: 'rgba(0,255,163,0.12)', border: '1px solid rgba(0,255,163,0.3)', color: '#00FFA3' }}>
                            ↑ &nbsp;Upload Transaction File
                        </div>

                        <p className="text-xs" style={{ color: '#5a8a8a', lineHeight: 1.8 }}>
                            Auto-detects: Transaction Amount · MCC · Sender/Receiver Country<br />
                            Card Numbers · Settlement Data · 60+ payment gateway columns
                        </p>
                    </>
                )}

                <input ref={inputRef} type="file" accept=".xlsx,.xls" className="hidden"
                    onChange={e => handleFile(e.target.files?.[0])} />
            </div>
        </div>
    );
}
