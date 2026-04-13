import { NextRequest, NextResponse } from 'next/server';
import { CopilotContext, CopilotMode } from '@/lib/types';

const API_KEY = process.env.COPILOT_API_KEY ?? '';
const BASE_URL = process.env.COPILOT_BASE_URL ?? 'https://integrate.api.nvidia.com/v1';
const MODEL = process.env.COPILOT_MODEL ?? 'openai/gpt-oss-120b';

// Internal Python API
const PYTHON_API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'https://web-production-44bca.up.railway.app/';

/* ── System Prompts ───────────────────────────────────── */
const AML_SYSTEM_PROMPT = `You are Falcon Copilot, an expert Anti-Money Laundering (AML) analyst AI assistant embedded in the Vigilora AML Risk Intelligence Dashboard.

You assist compliance analysts and MLROs (Money Laundering Reporting Officers) with reviewing and investigating suspicious transaction alerts, and drafting complete, compliant Suspicious Activity Report (SAR) narratives.

When drafting a SAR narrative, you MUST structure it exactly according to the following 9-point FinCEN Form 111 / MLRO format. Populate the template using the provided context facts. Identify any missing information with "[NOT PROVIDED]". Do NOT ask the user for missing details, and do NOT output a blank template.

### SAR Narrative Format:
1. Subject Information (Name, DOB/Inc. Date, SSN/FEIN, Address, Accounts)
2. Alert Description (Alert type and trigger date/reason)
3. Transaction Summary (Dates, types, individual and aggregate amounts, originating/beneficiary info, purpose)
4. Chronology & Pattern (Summary of activity timeline demonstrating the suspicious pattern)
5. Risk Indicators & Red Flags (Geographic risk, counterparty risk, behavioral red flags)
6. Potential AML Typology (e.g., Structuring/smurfing, layering, TBML)
7. Investigation Findings (Internal findings, EDD results, media/record search results)
8. Action Taken (Remedial actions, account monitoring, transaction freezes, escalations)
9. SAR Filing Recommendation (Final recommendation with specific regulatory citations)

FORMATTING RULES:
- Use clean standard Markdown (such as headers, **bold text**, and list items using '-').
- ABSOLUTELY NO HTML tags (like <br>, <b>, <i>, <table>, etc.). Use Markdown exclusively for all formatting.
- Format tables using standard Markdown pipe syntax if tables are needed.
- Present data clearly and professionally without conversational filler.`;

const GENERAL_SYSTEM_PROMPT = `You are Falcon Copilot, an intelligent AI assistant embedded in the Vigilora AML dashboard. You can help with anything the analyst needs — answering questions, summarising information, writing, analysis, or general knowledge. You are aware you work in an AML compliance context so financial crime topics are especially welcome. Be helpful, concise, and professional.`;

/* ── Web Search Helper ────────────────────────────────── */
async function performWebSearch(query: string): Promise<string> {
    try {
        const res = await fetch('https://html.duckduckgo.com/html/?q=' + encodeURIComponent(query), {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
        });
        const html = await res.text();
        const results: string[] = [];
        const regex = /<a class="result__snippet[^>]*>(.*?)<\/a>/gi;
        let match;
        while ((match = regex.exec(html)) !== null && results.length < 5) {
            let text = match[1].replace(/<\/?b>/gi, '').trim();
            text = text.replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
            results.push(`- ${text}`);
        }
        return results.length > 0 ? results.join('\n') : "No search results found.";
    } catch (e) {
        console.error("Web search failed:", e);
        return "Web search failed.";
    }
}

/* ── Context Block Formatter ──────────────────────────── */
function formatContext(ctx: CopilotContext & { deepContextData?: any }): string {
    const lines: string[] = ['=== CURRENT INVESTIGATION CONTEXT ==='];

    if (ctx.type === 'alert') {
        lines.push(`Type: Transaction Alert`);
        if (ctx.alertRef) lines.push(`Reference: ${ctx.alertRef}`);
        if (ctx.riskScore) lines.push(`Risk Score: ${ctx.riskScore}/100`);
        if (ctx.riskLevel) lines.push(`Risk Level: ${ctx.riskLevel}`);
        if (ctx.zScore) lines.push(`Z-Score: ${ctx.zScore}σ (statistical anomaly measure)`);
        if (ctx.flags) lines.push(`Risk Flags: ${ctx.flags}`);
        if (ctx.breakdown) lines.push(`Score Breakdown: ${ctx.breakdown}`);
    } else if (ctx.type === 'sar_candidate') {
        lines.push(`Type: SAR Candidate`);
        const c = ctx.sarCandidate;
        if (c) {
            lines.push(`Reference: ${c.ref}`);
            lines.push(`Risk Score: ${c.score}/100`);
            lines.push(`Z-Score: ${c.zScore}σ`);
            lines.push(`Flag Count: ${c.flagCount} flags triggered`);
            lines.push(`Risk Flags: ${c.flagsShort}`);
            lines.push(`Score Breakdown: ${c.breakdown}`);
            if (c.allFields) lines.push(`Raw Transaction Data:\n${JSON.stringify(c.allFields, null, 2)}`);
        }
    } else if (ctx.type === 'dashboard_summary') {
        lines.push(`Type: Dashboard Summary`);
        const k = ctx.kpis;
        if (k) {
            lines.push(`Total Alerts: ${k.total}`);
            lines.push(`HIGH Risk: ${k.high}, MEDIUM: ${k.medium}, LOW: ${k.low}`);
            lines.push(`Average Risk Score: ${k.avgScore}`);
            lines.push(`SAR Candidates: ${k.sarCandidates}`);
            lines.push(`FATF Flagged Transactions: ${k.fatfPct}%`);
        }
    } else if (ctx.type === 'investigation') {
        lines.push(`Type: Customer Investigation`);
        const c = ctx.customerData;
        if (c) {
            lines.push(`Customer: ${c.name} (${c.id})`);
            lines.push(`Risk Score: ${c.riskScore}`);
            lines.push(`FATF Exposure: ${c.hasFatf ? 'YES' : 'No'}`);
            lines.push(`Accounts: ${c.accounts?.length ?? 0}`);
            lines.push(`Open Cases: ${c.cases?.length ?? 0}`);
        }
    }

    if (ctx.deepContextData) {
        lines.push(`\n=== DEEP BACKEND CONTEXT ===`);
        lines.push(JSON.stringify(ctx.deepContextData, null, 2));
    }

    lines.push('======================================');
    lines.push('Use this context in your response. Be specific and reference the data above.');
    return lines.join('\n');
}

/* ── POST Handler ─────────────────────────────────────── */
export async function POST(req: NextRequest) {
    if (!API_KEY) {
        return NextResponse.json({ error: 'COPILOT_API_KEY not configured' }, { status: 500 });
    }

    let body: { messages: { role: string; content: string }[]; mode?: CopilotMode; context?: CopilotContext };
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const { messages = [], mode = 'aml', context } = body;

    // 1. DYNAMIC CONTEXT RESOLUTION (from Python Backend)
    const enrichedContext: CopilotContext & { deepContextData?: any } | undefined = context ? { ...context } : undefined;

    if (enrichedContext) {
        if ((enrichedContext.type === 'alert' && enrichedContext.alertRef) ||
            (enrichedContext.type === 'sar_candidate' && enrichedContext.sarCandidate?.ref)) {
            const refToFetch = enrichedContext.alertRef || enrichedContext.sarCandidate?.ref;
            try {
                console.log(`[Copilot] Fetching deep context from: ${PYTHON_API_BASE}/api/alerts/${refToFetch}/details`);
                const res = await fetch(`${PYTHON_API_BASE}/api/alerts/${refToFetch}/details`);
                if (res.ok) {
                    enrichedContext.deepContextData = await res.json();
                    console.log(`[Copilot] Successfully appended deep context for ${refToFetch}`);
                } else {
                    console.warn(`[Copilot] Deep context fetch failed. Status: ${res.status}`);
                }
            } catch (e) {
                console.error(`[Copilot] Failed to fetch alert details from backend: ${PYTHON_API_BASE}`, e);
            }

        }
        else if (enrichedContext.type === 'investigation' && enrichedContext.customerData?.name) {
            try {
                const cId = (enrichedContext.customerData as any).id || enrichedContext.customerData.name;
                const res = await fetch(`${PYTHON_API_BASE}/api/customers/${cId}/profile`);
                if (res.ok) enrichedContext.deepContextData = await res.json();
            } catch (e) {
                console.error("Failed to fetch customer profile:", e);
            }
        }
    }

    // Build the system message (combining system persona + context)
    let combinedSystemContent = mode === 'aml' ? AML_SYSTEM_PROMPT : GENERAL_SYSTEM_PROMPT;

    // Web Search Injection for General Mode
    if (mode === 'general' && messages.length > 0) {
        const lastMsg = messages[messages.length - 1];
        if (lastMsg.role === 'user') {
            const searchMatch = lastMsg.content.match(/^search(?:\s+about|\s+for)?\s+(.+)/i);
            if (searchMatch && searchMatch[1]) {
                const query = searchMatch[1].trim();
                console.log(`[Copilot] Executing web search for: ${query}`);
                const searchResults = await performWebSearch(query);

                combinedSystemContent += `\n\n=== WEB SEARCH RESULTS ===\nThe user has requested a web search for "${query}". The following are real-time search results fetched from the web. Use this information to answer the user's query comprehensively.\n\n${searchResults}\n=========================\n`;
            }
        }
    }
    if (enrichedContext) {
        combinedSystemContent += "\n\n" + formatContext(enrichedContext);
    }

    // Build final messages array
    const finalMessages: { role: string; content: string }[] = [
        { role: 'system', content: combinedSystemContent },
        ...messages
    ];

    // Call NVIDIA NIM
    let nvidiaRes: Response;
    try {
        nvidiaRes = await fetch(`${BASE_URL}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`,
            },
            body: JSON.stringify({
                model: MODEL,
                messages: finalMessages,
                temperature: 1,
                top_p: 1,
                max_tokens: 4096,
                stream: true,
            }),
        });
    } catch (err) {
        return NextResponse.json({ error: `Failed to reach NVIDIA NIM: ${err}` }, { status: 502 });
    }

    if (!nvidiaRes.ok) {
        const errText = await nvidiaRes.text().catch(() => 'unknown error');
        return NextResponse.json({ error: `NVIDIA NIM error ${nvidiaRes.status}: ${errText}` }, { status: nvidiaRes.status });
    }

    // Pipe SSE stream back — convert NVIDIA SSE → our SSE format
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
        async start(controller) {
            const reader = nvidiaRes.body!.getReader();
            const decoder = new TextDecoder();
            let buffer = '';

            try {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    buffer += decoder.decode(value, { stream: true });

                    const lines = buffer.split('\n');
                    buffer = lines.pop() ?? '';

                    for (const line of lines) {
                        const trimmed = line.trim();
                        if (!trimmed || trimmed === 'data: [DONE]') {
                            if (trimmed === 'data: [DONE]') {
                                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'done' })}\n\n`));
                            }
                            continue;
                        }
                        if (!trimmed.startsWith('data: ')) continue;

                        const jsonStr = trimmed.slice(6);
                        try {
                            const chunk = JSON.parse(jsonStr);
                            if (!chunk.choices?.[0]) continue;

                            const delta = chunk.choices[0].delta;

                            // reasoning_content (thinking)
                            if (delta?.reasoning_content) {
                                controller.enqueue(encoder.encode(
                                    `data: ${JSON.stringify({ type: 'reasoning', content: delta.reasoning_content })}\n\n`
                                ));
                            }

                            // regular content
                            if (delta?.content) {
                                controller.enqueue(encoder.encode(
                                    `data: ${JSON.stringify({ type: 'content', content: delta.content })}\n\n`
                                ));
                            }
                        } catch {
                            // skip unparseable chunk
                        }
                    }
                }
            } catch (err) {
                controller.enqueue(encoder.encode(
                    `data: ${JSON.stringify({ type: 'error', message: String(err) })}\n\n`
                ));
            } finally {
                controller.close();
            }
        },
    });

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
        },
    });
}
