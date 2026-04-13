# Backend Integration Handover: Falcon Copilot

This document outlines the current state of the Falcon Copilot integration within the Vigilora Dashboard, detailing what has been completed on the frontend/Next.js side and what is required from the backend team (Python API) to reach full feature parity, especially concerning the contextual capabilities of the copilot.

---

## 1. What is Completed (Frontend & Next.js Middle-Tier)

We have successfully built a full-stack Next.js feature for the Falcon Copilot. The current architecture places a Next.js API route as a proxy between the frontend UI and the NVIDIA NIM endpoint.

### ✅ Frontend UI (`src/components/Copilot.tsx`)
*   **Persistent Floating Action Button:** A bottom-right trigger button with a custom pulse animation and unread message indicator.
*   **Slide-Out Drawer:** A 420px wide glassmorphism drawer that slides in from the right edge of the screen.
*   **Mode Toggling:** Users can switch between "AML Analysis" (targeted) and "General Chat" (open-ended).
*   **Streaming Message UI:** Real-time rendering of tokens as they arrive via Server-Sent Events (SSE), complete with a blinking cursor effect.
*   **Reasoning Display:** A collapsible `<think>` block that captures the `reasoning_content` from the `openai/gpt-oss-120b` model, allowing analysts to see the model's logic.
*   **Quick Prompts:** A scrollable list of predefined AML-centric prompts (e.g., "Draft SAR Narrative", "Explain Risk Score").
*   **Context Banner:** Distinct UI to indicate when contextual data (like an alert or SAR candidate) is loaded into the copilot's memory.

### ✅ Next.js API Proxy (`src/app/api/copilot/route.ts`)
*   **Secure API Key Management:** The NVIDIA NIM API key (`COPILOT_API_KEY`) is stored securely in `.env.local` and is never exposed to the client browser.
*   **System Prompt Injection:** Automatically prepends a strict "Falcon Copilot AML Expert" persona to the message history based on the selected mode.
*   **Context Serialization:** If frontend context is provided, it formats it into a highly structured text block pushed as a system message before the user's query.
*   **SSE Streaming:** Establishes a streaming connection to `https://integrate.api.nvidia.com/v1/chat/completions` and pipes chunks directly to the client UI.

### ✅ Global Context Management (`src/context/CopilotContext.tsx`)
*   A React Context provider that allows any component in the dashboard to open the drawer and inject specific data.
*   **Integrated Triggers:** "Ask Copilot" buttons added across the app:
    *   `SARGenerator.tsx`: Injects the selected `sarCandidate` object.
    *   `ExplorerTab.tsx`: Injects the specific transaction row data (Alert Ref, Risk Score, Level, Flags).
    *   `AnalystSidebar.tsx`: Injects the active `alertRef` being investigated.

---

## 2. What is Required from the Backend (Python API)

Currently, the copilot works perfectly *if* the data is already present on the frontend (e.g., data loaded initially via `/api/analyze/stored`).

However, to make the copilot truly powerful, it needs the ability to fetch deeper data on-demand that might not be in the initial payload.

**Here is what the backend team needs to provide/support:**

### Requirement 1: Dedicated RAG / Context Endpoints

The frontend will often only have an `alertRef` or a `customerId`. When the user asks the Copilot about them, the Next.js middle-tier needs to fetch the deep context before sending the prompt to NVIDIA.

**Needed Endpoints:**

1.  **`GET /api/alerts/{alertRef}/details`**
    *   **Purpose:** Fetch the full history, linked transactions, and raw features that led to an alert's generation.
    *   **Response:** JSON containing the alert timeline, specific anomaly scores per feature, and matched typologies.

2.  **`GET /api/customers/{customerId}/profile`**
    *   **Purpose:** Retrieve a customer's KYC data, linked accounts (network graph edges), past SARs, and overall risk tier.
    *   **Response:** JSON containing KYC summary, risk profile, and recent transactional velocity.

### Requirement 2: Copilot Action Execution (Optional but Highly Recommended)

Instead of just *suggesting* actions, the copilot should be able to *perform* them via function calling/tool use.

**Needed Endpoints for Copilot Tools:**

1.  **`POST /api/alerts/{alertRef}/status`**
    *   **Purpose:** Allow the copilot to update an alert's status (e.g., "Mark as False Positive" or "Escalate").
    *   **Payload:** `{"status": "ESCALATED", "reason": "...", "analyst": "Copilot"}`

2.  **`POST /api/sar/draft`**
    *   **Purpose:** Save a copilot-generated SAR narrative directly to the backend database as a draft for the MLRO.
    *   **Payload:** `{"alertRef": "...", "narrativeText": "...", "draftedBy": "Copilot"}`

### Requirement 3: Prompt Engineering Tuning (Python Side - If using a LangChain/LlamaIndex backend later)

While the Next.js proxy handles the raw NVIDIA NIM call right now, if the backend team plans to move this capability to a Python-based LangChain/LlamaIndex service in the future (for easier RAG vector database integration):

*   The frontend is currently sending: `POST /api/copilot` (Next.js).
*   **Future state:** This will be swapped to `POST /api/ai/chat` (Python API).
*   The Python backend will need to support the identical streaming SSE format:
    *   `data: {"type": "reasoning", "content": "..."}`
    *   `data: {"type": "content", "content": "..."}`
    *   `data: {"type": "done"}`

---

## 3. Immediate Next Steps for Integration

1.  **Backend Team:** Review the required context endpoints (Requirement 1). If the data is difficult to aggregate quickly, inform the frontend team so we can adjust the prompt context constraints.
2.  **Frontend Team:** Currently waiting on the data structures from the backend for the drill-down endpoints before implementing the fetching logic inside `src/app/api/copilot/route.ts`.
3.  **Authentication:** Currently, the Copilot route assumes internal authentication. The backend team must confirm how JWTs/Session tokens should be passed from the Next.js API route to the Python backend when making supplementary context requests.
