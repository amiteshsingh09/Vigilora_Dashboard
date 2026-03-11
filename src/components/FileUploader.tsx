'use client';
import { useRef, useState, DragEvent } from 'react';
import { FolderUp, Loader2 } from 'lucide-react';

interface Props {
    onFile: (file: File) => void;
    loading: boolean;
}

export default function FileUploader({ onFile, loading }: Props) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [drag, setDrag] = useState(false);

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
                    style={{ background: 'rgba(0,255,163,0.08)', border: '1px solid rgba(0,255,163,0.2)' }}>
                    {loading ? <Loader2 size={32} className="animate-spin text-[#00FFA3]" /> : <FolderUp size={32} className="text-[#00FFA3]" />}
                </div>

                {loading ? (
                    <>
                        <p className="text-lg font-bold" style={{ color: '#00FFA3' }}>Analyzing transactions…</p>
                        <p className="text-sm" style={{ color: '#5a8a8a' }}>Running AML risk scoring engine</p>
                        {/* Animated progress bar */}
                        <div className="w-64 rounded-full overflow-hidden" style={{ height: 4, background: 'rgba(255,255,255,0.06)' }}>
                            <div className="h-full rounded-full animate-pulse" style={{ width: '70%', background: 'linear-gradient(90deg,#00FFA3,#3AA0FF)' }} />
                        </div>
                    </>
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
