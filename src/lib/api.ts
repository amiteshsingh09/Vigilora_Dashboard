import { AnalyzeResult } from './types';

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'https://web-production-44bca.up.railway.app/';

/**
 * Upload an Excel file to the Python AML engine.
 * Returns the full analysis result.
 */
export async function analyzeFile(file: File): Promise<AnalyzeResult> {
    const form = new FormData();
    form.append('file', file);

    const res = await fetch(`${API_BASE}/api/analyze`, {
        method: 'POST',
        body: form,
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(err.detail ?? `HTTP ${res.status}`);
    }

    return res.json() as Promise<AnalyzeResult>;
}

/**
 * Fetch the stored analysis result from the backend (no file upload required).
 */
export async function fetchStoredAnalysis(): Promise<AnalyzeResult> {
    const res = await fetch(`${API_BASE}/api/analyze/stored`, {
        method: 'GET',
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(err.detail ?? `HTTP ${res.status}`);
    }

    return res.json() as Promise<AnalyzeResult>;
}
