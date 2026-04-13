import { NextRequest, NextResponse } from 'next/server';

const PYTHON_API_BASE = 'http://localhost:5000';

/* ── POST /api/copilot/analysis → proxy to Python backend  */
export async function POST(req: NextRequest) {
    let body: { parentAlertCode: string; messages: { role: string; content: string }[] };
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    if (!body.parentAlertCode) {
        return NextResponse.json({ error: 'parentAlertCode is required' }, { status: 400 });
    }

    let backendRes: Response;
    try {
        backendRes = await fetch(`${PYTHON_API_BASE}/api/copilot/analysis`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                parentAlertCode: body.parentAlertCode,
                messages: body.messages ?? [],
            }),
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
