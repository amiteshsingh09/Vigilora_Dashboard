# 🦅 Falcon Copilot — Full Integration Plan
### Vigilora AML Dashboard × NVIDIA NIM (`openai/gpt-oss-120b`)

> **Goal**: Integrate a right-side sliding AI chat drawer into the Vigilora dashboard.
> The copilot operates in two modes:
> - **🎯 AML Mode** — contextual analysis of alerts, SAR drafting, narrative generation, and investigation support — driven by real data from the dashboard.
> - **💬 General Mode** — standard GPT-style open-ended chat for anything the analyst needs.

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [NVIDIA NIM API Config](#2-nvidia-nim-api-config)
3. [Backend — Next.js API Route](#3-backend--nextjs-api-route)
4. [System Prompts & Modes](#4-system-prompts--modes)
5. [Frontend — Copilot Drawer UI](#5-frontend--copilot-drawer-ui)
6. [Context Injection Strategy](#6-context-injection-strategy)
7. [Files To Create / Modify](#7-files-to-create--modify)
8. [Quick Prompt Library](#8-quick-prompt-library)
9. [Data Flow Diagram](#9-data-flow-diagram)
10. [Implementation Checklist](#10-implementation-checklist)

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      BROWSER (Next.js Client)                   │
│                                                                 │
│  ┌─────────────┐     ┌──────────────────────────────────────┐  │
│  │  Dashboard  │────▶│         Copilot.tsx (Drawer)         │  │
│  │  Home Page  │     │  - Chat history                      │  │
│  │  SAR Page   │     │  - Mode selector (AML / General)     │  │
│  └─────────────┘     │  - Quick prompt chips                │  │
│         │            │  - Streaming message display         │  │
│         │ injects    │  - Input bar                         │  │
│         │ context    └───────────────┬──────────────────────┘  │
│         └──────────────────────────▶│                          │
└────────────────────────────────────┼─────────────────────────-─┘
                                     │ POST /api/copilot
                                     │ { messages, mode, context }
                                     ▼
┌────────────────────────────────────────────────────────────────┐
│              Next.js SERVER  (src/app/api/copilot/route.ts)    │
│                                                                │
│  1. Read env: COPILOT_API_KEY, COPILOT_BASE_URL, COPILOT_MODEL │
│  2. Build system prompt based on `mode`                        │
│  3. Inject `context` (alert data / SAR candidate) into prompt  │
│  4. Call NVIDIA NIM → stream: true                             │
│  5. Pipe SSE chunks back to client via ReadableStream          │
└────────────────────────────────────┬───────────────────────────┘
                                     │ HTTPS + SSE
                                     ▼
                   ┌─────────────────────────────────┐
                   │   NVIDIA NIM API                │
                   │   model: openai/gpt-oss-120b    │
                   │   base:  integrate.api.nvidia   │
                   │   stream: true                  │
                   └─────────────────────────────────┘
```

---

## 2. NVIDIA NIM API Config

| Key | Value |
|-----|-------|
| `COPILOT_API_KEY` | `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` |
| `COPILOT_BASE_URL` | `https://integrate.api.nvidia.com/v1` |
| `COPILOT_MODEL` | `openai/gpt-oss-120b` |
| `temperature` | `1` |
| `top_p` | `1` |
| `max_tokens` | `4096` |
| `stream` | `true` |

### `.env.local`
```env
COPILOT_API_KEY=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
COPILOT_BASE_URL=https://integrate.api.nvidia.com/v1
COPILOT_MODEL=openai/gpt-oss-120b
```

> ⚠️ **Security**: No `NEXT_PUBLIC_` prefix → key stays server-side only, never reaches the browser.

---

## 3. Backend — Next.js API Route

**File:** `src/app/api/copilot/route.ts`

### Request Shape (from browser)
```typescript
interface CopilotRequest {
  messages: { role: 'user' | 'assistant'; content: string }[];
  mode: 'aml' | 'general';
  context?: CopilotContext;  // optional — injected from active dashboard tab
}

interface CopilotContext {
  type: 'alert' | 'sar_candidate' | 'investigation' | 'dashboard_summary';
  alertRef?: string;
  riskScore?: number;
  flags?: string;
  breakdown?: string;
  sarCandidate?: object;     // full SARCandidate object from types.ts
  kpis?: object;             // KPIs object for dashboard summary
  transactions?: object[];   // subset of transactions for deep analysis
  customerData?: object;     // CustomerRecord for customer-specific queries
}
```

### Route Logic (Pseudocode)
```
POST /api/copilot
  1.  Parse body: { messages, mode, context }
  2.  Pick system prompt by mode:
      - "aml"     → AML Analyst Expert system prompt (see §4)
      - "general" → Friendly AI assistant system prompt
  3.  If context provided → serialize it as structured text and prepend
      as a system/user context message before the conversation history
  4.  Build final messages array:
      [ systemPrompt, ...contextMessages, ...messages ]
  5.  Fetch NVIDIA NIM streaming endpoint
  6.  Pipe response body through TransformStream:
      - Parse SSE chunks
      - Handle `reasoning_content` (thinking blocks) 
      - Handle regular `content` deltas
      - Write to Response stream
  7.  Return streaming Response with Content-Type: text/event-stream
```

### Streaming SSE Chunk Format (sent to client)
```
data: {"type":"reasoning","content":"...thinking..."}
data: {"type":"content","content":"...response token..."}
data: {"type":"done"}
```

---

## 4. System Prompts & Modes

### 🎯 AML Mode System Prompt
```
You are Falcon Copilot, an expert Anti-Money Laundering (AML) analyst AI assistant
embedded in the Vigilora AML Risk Intelligence Dashboard.

You assist compliance analysts and MLROs (Money Laundering Reporting Officers) with:
- Reviewing and investigating suspicious transaction alerts
- Drafting Suspicious Activity Report (SAR) narratives (FinCEN Form 111 / MLRO format)
- Explaining risk scores, Z-scores, and anomaly breakdowns
- Identifying AML typologies: structuring/smurfing, layering, integration, trade-based ML
- FATF country risk guidance and cross-border transaction red flags
- Guidance on BSA/AML regulations, FATF Recommendations, and FinCEN requirements
- Summarising investigation findings for case escalation

When context data is provided (alert details, SAR candidates, transaction data),
use it to give precise, grounded responses — not generic advice.

Always format SAR narratives in formal compliance language suitable for regulatory submission.
Be concise for quick queries, detailed when drafting documents.
```

### 💬 General Mode System Prompt
```
You are Falcon Copilot, an intelligent AI assistant embedded in the Vigilora dashboard.
You can help with anything the analyst needs — answering questions, summarising information,
writing, analysis, coding, or general knowledge. You have awareness that you are working
in an AML compliance dashboard context, so AML-related topics are especially welcome.
Be helpful, concise, and professional.
```

---

## 5. Frontend — Copilot Drawer UI

**File:** `src/components/Copilot.tsx`

### Component Structure

```
<Copilot>
  ├── <CopilotButton>         // Fixed floating trigger (bottom-right)
  └── <CopilotDrawer>         // Right-side sliding panel (width: 420px)
      ├── <DrawerHeader>      // Title, mode badge, close button, clear button
      ├── <ModeSelector>      // Toggle: [🎯 AML Mode] [💬 General Mode]
      ├── <ContextBanner>     // Shows active context (e.g. "📎 Alert ALT-00143")
      ├── <QuickPrompts>      // Horizontally scrollable chip bar
      ├── <MessageList>       // Scrollable chat history
      │   ├── <UserMessage>
      │   └── <AssistantMessage>  // With streaming, copy button, think block
      └── <InputBar>          // Textarea + send button
```

### Trigger Button
```
Position: fixed, bottom: 24px, right: 24px
Size: 52×52px, border-radius: 50%
Background: linear-gradient(135deg, #00FFA3, #00c97f)
Icon: Sparkles (lucide) — or Brain
Animation: pulse-ring (existing class from globals.css)
Badge: small red dot when panel has content (unread indicator)
z-index: 9990
```

### Drawer Panel
```
Position: fixed, top: 0, right: 0
Width: 420px, Height: 100vh
Background: var(--bg-deep)
Border-left: 1px solid var(--border)
Box-shadow: -10px 0 40px rgba(0,0,0,0.5)
Transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)
  Open:  translateX(0)
  Close: translateX(100%)
z-index: 9999

Backdrop (when open):
  position: fixed, inset: 0
  background: rgba(0,0,0,0.3)
  backdrop-filter: blur(2px)
  z-index: 9998
  onClick → close drawer
```

### Header (always visible)
```
┌─────────────────────────────────────────────────────┐
│  🤖  Falcon Copilot          [🗑 Clear]  [✕ Close]  │
│      NVIDIA NIM · gpt-oss-120b  · ● Live            │
└─────────────────────────────────────────────────────┘
```

### Mode Selector (pill toggle)
```
┌─────────────────────────────────┐
│  [🎯 AML Analysis]  [💬 General]│
└─────────────────────────────────┘

AML Mode active:   accent #00FFA3
General Mode active: accent #3AA0FF
```

### Context Banner (shows when context is injected from page)
```
┌───────────────────────────────────────────────────┐
│  📎 Context: Alert ALT-00143 · Score 87 · HIGH    │
│  [✕ Clear context]                                │
└───────────────────────────────────────────────────┘
Background: rgba(0,255,163,0.06)
Border: 1px solid rgba(0,255,163,0.2)
```

### Quick Prompt Chips (AML Mode)
```
Horizontally scrollable row, hide scrollbar:

[📄 Draft SAR Narrative]
[🔍 Investigate This Alert]
[⚠️ Explain Risk Score]
[🌍 FATF Country Risk]
[🐟 Smurfing Patterns]
[📋 Summarise Cases]
[❓ What Is Structuring?]
[📊 Run Full Summary]
```

### Quick Prompt Chips (General Mode)
```
[💡 Explain This]
[✍️ Help Me Write]
[🔢 Do The Math]
[📖 Summarise Text]
[💻 Write Code]
[🧠 Think Step by Step]
```

### Message Bubbles

**User Message:**
```
                          ┌──────────────────────────┐
Amitesh Singh (YOU)       │ Draft a SAR for this     │
Just now               ── │ transaction              │
                          └──────────────────────────┘
Right-aligned, background: rgba(0,255,163,0.08)
Border: 1px solid rgba(0,255,163,0.15)
```

**Assistant Message:**
```
┌────────────────────────────────────────────────────┐
│ 🤖  Falcon Copilot                    [📋 Copy]   │
├────────────────────────────────────────────────────┤
│ [▶ View Reasoning (127 tokens)]  ← collapsible     │
├────────────────────────────────────────────────────┤
│                                                    │
│  SUSPICIOUS ACTIVITY REPORT NARRATIVE              │
│  ─────────────────────────────────────             │
│  Subject: John Doe (ALT-00143)                     │
│  ...streaming text appears here token by token...  │
│                                                    │
└────────────────────────────────────────────────────┘
Left-aligned, background: var(--card)
Border: 1px solid var(--border)
```

**Thinking / Reasoning Block:**
```
Collapsible section (collapsed by default):
Header: [▶ Model Reasoning · N tokens]
Content: italic grey monospace text (reasoning_content from NVIDIA)
Background: rgba(167,139,250,0.05)
Border-left: 2px solid #a78bfa
```

**Typing Indicator (while streaming):**
```
🤖  Falcon Copilot
[● ● ●]  ← animated dots (pulse animation)
```

### Input Bar
```
┌──────────────────────────────────────────────────────┐
│  ✦  Ask Falcon Copilot anything...          [  ▶  ] │
└──────────────────────────────────────────────────────┘
Textarea: auto-resize, max 4 rows
Send button: disabled while streaming
Keyboard: Ctrl+Enter or Enter to send (Shift+Enter = newline)
```

---

## 6. Context Injection Strategy

The Copilot reads context from the **currently active dashboard page/tab**.
Context is passed as a React prop or via a global `CopilotContext` React context.

### Where Context Comes From

| Dashboard Page / Tab | Context Injected | What Copilot Receives |
|---|---|---|
| **Overview Tab** | Dashboard KPIs | `{ type: "dashboard_summary", kpis: { total, high, medium, sarCandidates, ... } }` |
| **Alert clicked** (any high/medium card) | Alert detail | `{ type: "alert", alertRef, riskScore, flags, breakdown }` |
| **SAR Generator Tab** (candidate selected) | Full SAR candidate | `{ type: "sar_candidate", sarCandidate: { ref, score, zScore, flagsShort, breakdown, allFields } }` |
| **Customer Details Tab** | Customer record | `{ type: "investigation", customerData: { name, riskScore, accounts, cases, ... } }` |
| **Explorer Tab** (row selected) | Transaction row | `{ type: "alert", alertRef, riskScore, flags }` |
| No context / Home / General | None | General mode chat only |

### Context Prompt Formatting
When context is present, prepend a structured block before the conversation:

```
=== CURRENT INVESTIGATION CONTEXT ===
Type: SAR Candidate
Reference: ALT-00287
Risk Score: 94/100
Z-Score: 3.2σ (highly anomalous)
Risk Flags: FATF Country, High Velocity, Round Amount, Unusual Hour
Score Breakdown: customer_risk=35, transaction_risk=42, geographic_risk=17
Raw Data: { ...allFields }
======================================

Please use this context in your response.
```

### How to Wire Context from Pages

**Option A — React Context (recommended):**
```tsx
// src/context/CopilotContext.tsx  [NEW]
const CopilotCtx = createContext<{ context: CopilotContext | null; setContext: ... }>(...)

// In layout.tsx → wrap children with <CopilotProvider>
// In any tab → useCopilotContext().setContext({ type: 'sar_candidate', ... })
// In Copilot.tsx → useCopilotContext().context to read it
```

**Option B — Prop drilling via layout (simpler):**
Pass `copilotContext` down from the dashboard page to `<Copilot />` as a prop.

---

## 7. Files To Create / Modify

### 🆕 New Files

| File | Purpose |
|------|---------|
| `src/app/api/copilot/route.ts` | Server-side API route — NVIDIA NIM proxy + streaming |
| `src/components/Copilot.tsx` | Full chat drawer UI component |
| `src/context/CopilotContext.tsx` | React context for context injection across pages |
| `.env.local` | API key + config (gitignored) |

### ✏️ Modified Files

| File | Change |
|------|--------|
| `src/app/layout.tsx` | Mount `<CopilotProvider>` + `<Copilot />` globally |
| `src/app/globals.css` | Add copilot-specific animations + dark/light mode overrides |
| `src/components/tabs/SARGenerator.tsx` | Add "Ask Copilot" button that injects SAR candidate into context |
| `src/components/tabs/ExplorerTab.tsx` | Add "Ask Copilot" button on row click that injects alert context |
| `src/components/dashboard/AnalystSidebar.tsx` | Add "Ask Copilot" button in the feed footer |
| `src/lib/types.ts` | Add `CopilotMessage`, `CopilotContext`, `CopilotMode` types |

---

## 8. Quick Prompt Library

Full set of AML-specific prompts with their context requirements:

### Auto-populated (uses injected context)

| Chip Label | Prompt Sent | Requires Context |
|---|---|---|
| 📄 Draft SAR Narrative | `"Draft a complete SAR narrative for the selected candidate. Use formal FinCEN/MLRO language."` | `sar_candidate` |
| 🔍 Investigate This Alert | `"Analyse this alert in detail. What are the red flags? What further investigation steps should I take?"` | `alert` |
| ⚠️ Explain Risk Score | `"Explain the risk score breakdown for this transaction. Why was each component scored this way?"` | `alert` or `sar_candidate` |
| 📊 Dashboard Summary | `"Summarise the current AML dashboard metrics. Highlight the most urgent items and patterns."` | `dashboard_summary` |
| 👤 Customer Risk Profile | `"Give me a full risk assessment of this customer based on their transaction history and profile."` | `investigation` |

### Generic (no context required)

| Chip Label | Prompt Sent |
|---|---|
| 🌍 FATF Country Risk | `"Which countries are currently FATF grey/black listed, and what does that mean for transaction monitoring?"` |
| 🐟 Smurfing Patterns | `"What are the key indicators of smurfing (structuring) in transaction data? How do I detect it?"` |
| ❓ What Is Layering? | `"Explain the layering stage of money laundering with real-world examples."` |
| 📋 SAR Filing Guide | `"Walk me through the process of filing a SAR with FinCEN. What information is mandatory?"` |
| 🔴 Escalation Criteria | `"What criteria should I use to decide whether to escalate an alert to Tier 2 or file a SAR?"` |

---

## 9. Data Flow Diagram

```
User clicks "Ask Copilot" on SAR tab
              │
              ▼
SARGenerator.tsx: setCopilotContext({ type: 'sar_candidate', ... })
              │
              ▼
CopilotContext (React) updates
              │
              ▼
Copilot.tsx drawer opens (or already open)
Context banner shows: "📎 Context: ALT-00287 · Score 94 · HIGH"
              │
User clicks "📄 Draft SAR Narrative" chip
              │
              ▼
Messages state: [ { role:'user', content: 'Draft SAR for...' } ]
              │
              ▼
POST /api/copilot {
  messages: [...],
  mode: 'aml',
  context: { type:'sar_candidate', ref:'ALT-00287', score:94, ... }
}
              │
              ▼
route.ts builds:
  systemPrompt (AML Expert)
  + contextBlock (structured alert data)
  + conversation history
              │
              ▼
NVIDIA NIM API (openai/gpt-oss-120b, stream:true)
              │
              ▼ SSE chunks
route.ts pipes: { type:'reasoning', content: '...' }
               { type:'content', content: 'SUSPICIOUS ACTIVITY...' }
               { type:'done' }
              │
              ▼
Copilot.tsx renders tokens in real-time
Thinking block shows (collapsed)
SAR narrative streams into message bubble
              │
User clicks [📋 Copy]
SAR text copied to clipboard ✓
```

---

## 10. Implementation Checklist

### Phase 1 — Backend
- [ ] Create `.env.local` with NVIDIA NIM credentials
- [ ] Create `src/app/api/copilot/route.ts`
  - [ ] Parse request body `{ messages, mode, context }`
  - [ ] Build system prompt per mode
  - [ ] Format context block from `context` object
  - [ ] Call NVIDIA NIM with stream: true
  - [ ] Handle `reasoning_content` chunks
  - [ ] Handle regular `content` chunks
  - [ ] Return SSE stream to client
  - [ ] Error handling (API down, rate limit, etc.)

### Phase 2 — Context System
- [ ] Add types to `src/lib/types.ts`: `CopilotMessage`, `CopilotContext`, `CopilotMode`
- [ ] Create `src/context/CopilotContext.tsx`
  - [ ] `CopilotProvider` component
  - [ ] `useCopilotContext()` hook
  - [ ] `setContext()` / `clearContext()` functions

### Phase 3 — UI Component
- [ ] Create `src/components/Copilot.tsx`
  - [ ] Floating trigger button (fixed, bottom-right, pulse-ring)
  - [ ] Drawer panel with slide-in animation
  - [ ] Backdrop overlay on open
  - [ ] Mode selector (AML / General toggle)
  - [ ] Context banner (shows/hides based on context)
  - [ ] Quick prompt chip row (scrollable, mode-aware)
  - [ ] Message list (user + assistant bubbles)
  - [ ] Reasoning/thinking collapsible block
  - [ ] Streaming token render (append to last assistant message)
  - [ ] Typing indicator animation
  - [ ] Input textarea (auto-resize, Ctrl+Enter sends)
  - [ ] Copy button per message
  - [ ] Clear conversation button
  - [ ] Light mode compatible (uses CSS vars)

### Phase 4 — Integration
- [ ] Modify `src/app/layout.tsx` — add `<CopilotProvider>` + `<Copilot />`
- [ ] Add CSS to `src/app/globals.css`
  - [ ] `@keyframes copilot-slide-in`
  - [ ] `.copilot-typing` dots animation
  - [ ] Light mode copilot overrides
- [ ] Modify `src/components/tabs/SARGenerator.tsx`
  - [ ] "🤖 Ask Copilot" button next to "Draft SAR"
  - [ ] `onClick` → `setCopilotContext({ type:'sar_candidate', ... })`
- [ ] Modify `src/components/tabs/ExplorerTab.tsx`
  - [ ] "Ask Copilot" action in row click / alert card
  - [ ] `onClick` → `setCopilotContext({ type:'alert', ... })`
- [ ] Modify `src/components/dashboard/AnalystSidebar.tsx`
  - [ ] "🤖 Ask Copilot" shortcut button in footer

### Phase 5 — Testing & Polish
- [ ] Test streaming in Chrome DevTools Network tab (SSE)
- [ ] Test AML mode with SAR candidate context
- [ ] Test General mode (no context)
- [ ] Test light mode rendering
- [ ] Verify API key NOT in browser DevTools → Network tab
- [ ] Test drawer animation on mobile viewport
- [ ] Test `reasoning_content` collapsible block

---

## API Response Type Reference

```typescript
// src/lib/types.ts additions

export type CopilotMode = 'aml' | 'general';

export interface CopilotMessage {
  role: 'user' | 'assistant';
  content: string;
  reasoning?: string;         // reasoning_content from NVIDIA NIM
  timestamp?: number;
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

// SSE chunk from /api/copilot
export interface CopilotChunk {
  type: 'reasoning' | 'content' | 'done' | 'error';
  content?: string;
  message?: string;
}
```

---

*Document created: April 2026 · Vigilora v2 · NVIDIA NIM Integration*
