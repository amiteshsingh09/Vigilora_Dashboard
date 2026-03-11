'use client';
import { NetworkData } from '@/lib/types';
import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3-force';

const RISK_COLOR: Record<string, string> = {
    high: '#FF4D4D',
    medium: '#FFA500',
    low: '#00FFA3',
};

interface Props {
    data?: NetworkData;
}

export default function NetworkGraph({ data }: Props) {
    const [nodes, setNodes] = useState<(NetworkData['nodes'][0] & { x?: number; y?: number })[]>([]);
    const [edges, setEdges] = useState<(NetworkData['edges'][0] & { source?: any; target?: any })[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!data || data.nodes.length === 0) return;

        // We do a brief d3-force layout simulation to set x/y coords
        const width = 320;
        const height = 180;

        // Clone to avoid mutating props
        const simNodes = data.nodes.map(n => ({ ...n }));
        const simEdges = data.edges.map(e => ({ source: e.from, target: e.to }));

        const simulation = d3.forceSimulation(simNodes as d3.SimulationNodeDatum[])
            .force('link', d3.forceLink(simEdges).id((d: any) => d.id).distance(45))
            .force('charge', d3.forceManyBody().strength(-90))
            .force('center', d3.forceCenter(width / 2, height / 2))
            .force('collide', d3.forceCollide().radius(20))
            .stop();

        // Run simulation synchronously for ~60 ticks to settle layout nicely
        for (let i = 0; i < 60; ++i) {
            simulation.tick();
        }

        setNodes(simNodes as any);
        setEdges(simEdges as any);
    }, [data]);

    const hasData = data && data.nodes.length > 0;

    return (
        <div ref={containerRef} className="glass rounded-2xl p-4 flex flex-col animate-fade-in-up" style={{ animationDelay: '0.35s', height: '100%' }}>
            <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold tracking-widest uppercase" style={{ color: '#00FFA3' }}>
                    🔗 Relationship Network
                </span>
                <span className="text-[10px]" style={{ color: '#5a8a8a' }}>
                    {hasData ? `${data.nodes.length} Accounts / ${data.edges.length} Tx` : 'Auto-Mule Detection'}
                </span>
            </div>

            <div className="flex-1 relative min-h-[180px] flex items-center justify-center">
                {!hasData ? (
                    <p className="text-xs text-center px-6" style={{ color: '#5a8a8a', lineHeight: 1.6 }}>
                        No strict Sender/Receiver account columns found. <br />
                        (Expected headers like "Sender Account" or "Originator Account")
                    </p>
                ) : (
                    <svg width="100%" height="100%" viewBox="0 0 320 180" style={{ overflow: 'visible' }}>
                        <defs>
                            {nodes.map(n => (
                                <radialGradient key={`g${n.id}`} id={`nodeGrad${n.id}`} cx="50%" cy="50%" r="50%">
                                    <stop offset="0%" stopColor={RISK_COLOR[n.risk]} stopOpacity="0.4" />
                                    <stop offset="100%" stopColor={RISK_COLOR[n.risk]} stopOpacity="0" />
                                </radialGradient>
                            ))}
                            <filter id="nodeGlow">
                                <feGaussianBlur stdDeviation="2.5" result="blur" />
                                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                            </filter>
                        </defs>

                        {/* Edges */}
                        {edges.map((e, i) => (
                            <line key={i}
                                x1={e.source.x} y1={e.source.y} x2={e.target.x} y2={e.target.y}
                                stroke="rgba(0,255,163,0.3)" strokeWidth="1"
                                strokeDasharray="3 3"
                                style={{ filter: 'drop-shadow(0 0 2px rgba(0,255,163,0.2))' }} />
                        ))}

                        {/* Nodes */}
                        {nodes.map(n => {
                            const color = RISK_COLOR[n.risk];
                            return (
                                <g key={n.id} style={{ cursor: 'pointer', transition: 'transform 0.2s ease' }} className="group">
                                    {/* Outer Glow halo */}
                                    <circle cx={n.x} cy={n.y} r="18" fill={`url(#nodeGrad${n.id})`} className="opacity-70 group-hover:opacity-100" />
                                    {/* Node circle */}
                                    <circle cx={n.x} cy={n.y} r="6" fill={color} filter="url(#nodeGlow)" />
                                    {/* Inner dot */}
                                    <circle cx={n.x} cy={n.y} r="2.5" fill="#071218" />
                                    {/* Label */}
                                    <text x={n.x} y={(n.y ?? 0) + 14} textAnchor="middle" fontSize="6.5"
                                        fill="#8BB8B8" fontWeight="700" className="opacity-0 group-hover:opacity-100 transition-opacity">
                                        {n.label}
                                    </text>
                                </g>
                            );
                        })}
                    </svg>
                )}

                {/* Legend */}
                {hasData && (
                    <div className="absolute bottom-0 right-0 flex gap-3 text-[9px] bg-[#050e14]/80 px-2 py-1 rounded-md border border-[#00FFA3]/10">
                        {[['high', '#FF4D4D'], ['medium', '#FFA500'], ['low', '#00FFA3']].map(([k, c]) => (
                            <span key={k} className="flex items-center gap-1.5 uppercase tracking-wider font-bold" style={{ color: '#5a8a8a' }}>
                                <span className="w-1.5 h-1.5 rounded-full shadow-[0_0_4px_currentColor]" style={{ background: c as string, color: c as string }}></span>
                                {k}
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
