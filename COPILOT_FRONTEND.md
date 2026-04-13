# Falcon Copilot: Frontend Architecture

This document outlines how the **Falcon Copilot** AI assistant is implemented on the frontend side of the Vigilora Dashboard. It covers state management, UI rendering, API communication (streaming), and context-aware actions.

## 1. Overview

The Falcon Copilot frontend is a React-based chat interface implemented as a slide-out drawer. It provides two primary modes of operation:
*   **AML Analysis**: Focused on alerts, SAR narratives, AML typologies, and investigation workflows.
*   **General Chat**: A standard conversational interface for general queries, writing assistance, and explanations.

The frontend is highly contextual, meaning it can "attach" to specific entities within the dashboard (like a specific transaction alert, a Dashboard summary, or a SAR candidate) and provide targeted analysis.

## 2. Global State Management (`CopilotContext.tsx`)

The overall state of the Copilot is managed globally using React Context (`CopilotCtx`). This allows any component in the dashboard to open the Copilot and inject context into it.

The context provides the following key properties and methods via the `useCopilot()` hook:
*   **`isOpen`**: Boolean indicating if the Copilot drawer is visible.
*   **`mode`**: The current operating mode (`aml` or `general`).
*   **`context`**: The attached data context (`CopilotContext` type). This object can hold:
    *   `type`: `'alert'` | `'sar_candidate'` | `'investigation'` | `'dashboard_summary'`
    *   Specific payload data like `alertRef`, `riskScore`, `sarCandidate`, `kpis`, or `customerData`.
*   **Methods**: `openCopilot()`, `closeCopilot()`, `setContext()`, `clearContext()`, `setMode()`.

When a user clicks "Analyze with Copilot" on an alert somewhere in the app, it calls `setContext({ type: 'alert', alertRef: ... })`, which automatically opens the drawer and sets the mode to `aml`.

## 3. The UI Component (`Copilot.tsx`)

The main UI is contained within `src/components/Copilot.tsx`.

### Key Features:
*   **Floating Trigger**: A permanent floating button to manually toggle the interface. It displays an unread indicator if the assistant responds while the drawer is closed.
*   **Message Rendering**: Responses are rendered using `react-markdown` and `remark-gfm`, enabling rich text formatting, tables, lists, and highlighting. This is critical for displaying structured SAR (Suspicious Activity Report) drafts or complex tabular analyses.
*   **Reasoning Block**: A specialized `<ReasoningBlock>` component is used to neatly tuck away the AI's "internal thoughts" or chain-of-thought tokens. This keeps the main chat clean while allowing the analyst to inspect the model's logic.
*   **Quick Prompt Chips**: Context-aware suggestion buttons (e.g., "Draft SAR Narrative", "Investigate Alert") that populate and send predefined prompts depending on the active `mode`.

## 4. API Communication & SSE Streaming

Communication with the backend AI service (`/api/copilot`) is handled via a manual Server-Sent Events (SSE) streaming implementation to provide a responsive, ChatGPT-like typing effect.

1.  **Request Initiation**: The component submits the `messages` array, current `mode`, and the injected `context` payload to the Next.js API route via a standard HTTP POST request.
2.  **Abort Controller**: An `AbortController` handles user cancellations (allowing the user to stop generation mid-stream).
3.  **Stream Decoding**: It reads the response body using a `ReadableStreamDefaultReader` and decodes the byte stream into text using `TextDecoder`.
4.  **Chunk Parsing**: The raw text stream maps to discrete JSON chunks (lines starting with `data: `). Each chunk strictly adheres to the `CopilotChunk` type:
    *   `type: 'reasoning'`: Appends to the hidden chain-of-thought block.
    *   `type: 'content'`: Appends to the visible markdown content block.
    *   `type: 'done'`: Ends the stream and resets the `isStreaming` state.
    *   `type: 'error'`: Displays an inline error message and halts.

## 5. Contextual Actions (Execute Action)

The frontend goes beyond just chatting; it can trigger actual workflow actions against the backend based on the loaded context.

Within `Copilot.tsx`, the `executeAction` function handles two main flows defined by inline action buttons that appear when specific contexts are active:

*   **Escalate Frame (`escalate`)**: If the context is an `alert`, clicking the Escalate button fires a POST request to `/api/alerts/{ref}/status` with a status of `ESCALATED`.
*   **Commit SAR Draft (`save_sar_draft`)**: If the context is a `sar_candidate`, this action grabs the text of the *most recent assistant message* that resembles a SAR and fires a POST request to `/api/sar/draft`. This seamlessly bridges the AI's generated output into the platform's persistent storage logic.

These actions generate localized feedback messages directly inside the Copilot chat history (e.g., `✅ Successfully escalated alert...`).
