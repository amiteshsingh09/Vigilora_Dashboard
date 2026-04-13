'use client';
import React, { createContext, useContext, useState, useCallback } from 'react';
import { CopilotContext as CopilotCtxData, CopilotMode } from '@/lib/types';

interface CopilotContextValue {
    isOpen: boolean;
    openCopilot: () => void;
    closeCopilot: () => void;
    toggleCopilot: () => void;
    context: CopilotCtxData | null;
    setContext: (ctx: CopilotCtxData | null) => void;
    clearContext: () => void;
    mode: CopilotMode;
    setMode: (mode: CopilotMode) => void;
    parentAlertCode: string | null;
    setParentAlertCode: (code: string | null) => void;
}

const CopilotCtx = createContext<CopilotContextValue>({
    isOpen: false,
    openCopilot: () => {},
    closeCopilot: () => {},
    toggleCopilot: () => {},
    context: null,
    setContext: () => {},
    clearContext: () => {},
    mode: 'aml',
    setMode: () => {},
    parentAlertCode: null,
    setParentAlertCode: () => {},
});

export function CopilotProvider({ children }: { children: React.ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [context, setContextState] = useState<CopilotCtxData | null>(null);
    const [mode, setMode] = useState<CopilotMode>('aml');
    const [parentAlertCode, setParentAlertCode] = useState<string | null>(null);

    const openCopilot = useCallback(() => setIsOpen(true), []);
    const closeCopilot = useCallback(() => setIsOpen(false), []);
    const toggleCopilot = useCallback(() => setIsOpen(v => !v), []);

    const setContext = useCallback((ctx: CopilotCtxData | null) => {
        setContextState(ctx);
        if (ctx) {
            setIsOpen(true);
            setMode('aml');
        }
    }, []);

    const clearContext = useCallback(() => setContextState(null), []);

    return (
        <CopilotCtx.Provider value={{
            isOpen, openCopilot, closeCopilot, toggleCopilot,
            context, setContext, clearContext,
            mode, setMode,
            parentAlertCode, setParentAlertCode,
        }}>
            {children}
        </CopilotCtx.Provider>
    );
}

export function useCopilot() {
    return useContext(CopilotCtx);
}
