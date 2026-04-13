import { NextRequest, NextResponse } from 'next/server';

const PYTHON_API_BASE = 'http://localhost:5000';

/* ── POST /api/copilot/chat → proxy to Python backend ─── */
export async function POST(req: NextRequest) {
    let body: { messages: { role: string; content: string }[] };
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    let backendRes: Response;
    try {
        backendRes = await fetch(`${PYTHON_API_BASE}/api/copilot/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: body.messages ?? [] }),
        });
    } catch (err) {
        return NextResponse.json({ error: `Backend unreachable: ${err}` }, { status: 502 });
    }

    if (!backendRes.ok) {
        const errText = await backendRes.text().catch(() => 'unknown error');
        return NextResponse.json(
            { error: `Backend error ${backendRes.status}: ${errText}` },
            { status: backendRes.status }
        );
    }

    return new Response(backendRes.body, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
        },
    });
}
