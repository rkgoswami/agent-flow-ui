import {useSessionStorage} from "@/hooks/useSessionStorage";
import {useCallback, useEffect, useMemo, useState} from "react";
import {apiClient} from "@/lib/api-client";
import {useApiState} from "@/hooks/useApiState";

// Session-based chat hook
export function useAgentChat(agentId: number) {
    const [state, { setData, setLoading, setError, reset }] = useApiState<any>();
    const {
        isLoaded,
        getActiveSession,
        createNewSession,
        setActiveSession,
        updateSession,
        deleteSession,
        getAgentSessions,
        renameSession
    } = useSessionStorage();

    const [currentSessionId, setCurrentSessionId] = useState<string>('');

    // Initialize session when hook loads or agentId changes
    useEffect(() => {
        if (isLoaded && agentId && !isNaN(agentId)) {
            const activeSession = getActiveSession(agentId);
            setCurrentSessionId(activeSession);
        }
    }, [isLoaded, agentId, getActiveSession]);

    const chatWithAgent = useCallback(async (input: string): Promise<any | null> => {
        if (!currentSessionId || !agentId || isNaN(agentId)) return null;

        setLoading(true);
        try {
            const result = await apiClient.chatWithAgent(agentId, {
                input,
                user_session_id: currentSessionId
            });
            setData(result);

            // Update session metadata
            const currentSessions = getAgentSessions(agentId);
            const currentSession = currentSessions.find((s: any) => s.sessionId === currentSessionId);
            updateSession(agentId, currentSessionId, {
                messageCount: (currentSession?.messageCount || 0) + 1
            });

            return result;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to chat with agent');
            return null;
        } finally {
            setLoading(false);
        }
    }, [agentId, currentSessionId, setData, setLoading, setError, updateSession, getAgentSessions]);

    const getChatHistory = useCallback(async (): Promise<any[] | null> => {
        if (!currentSessionId || !agentId || isNaN(agentId)) return null;

        try {
            const result = await apiClient.getChatHistory(agentId, currentSessionId);
            return result.history;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to get chat history');
            return null;
        }
    }, [agentId, currentSessionId, setError]);

    const clearChatHistory = useCallback(async (): Promise<boolean> => {
        if (!currentSessionId || !agentId || isNaN(agentId)) return false;

        try {
            await apiClient.clearChatHistory(agentId, currentSessionId);

            // Update session metadata
            updateSession(agentId, currentSessionId, {
                messageCount: 0
            });

            return true;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to clear chat history');
            return false;
        }
    }, [agentId, currentSessionId, setError, updateSession]);

    // Create a new chat session
    const createSession = useCallback((sessionName?: string): string => {
        if (!agentId || isNaN(agentId)) return '';

        const newSessionId = createNewSession(agentId, sessionName);
        setCurrentSessionId(newSessionId);
        return newSessionId;
    }, [agentId, createNewSession]);

    // Switch to a different session
    const switchSession = useCallback((sessionId: string) => {
        if (!agentId || isNaN(agentId)) return;

        setActiveSession(agentId, sessionId);
        setCurrentSessionId(sessionId);
    }, [agentId, setActiveSession]);

    // Delete current or specified session
    const removeSession = useCallback((sessionId?: string) => {
        if (!agentId || isNaN(agentId)) return;

        const targetSessionId = sessionId || currentSessionId;
        if (!targetSessionId) return;

        deleteSession(agentId, targetSessionId);

        // If we deleted the current session, update current session ID
        if (targetSessionId === currentSessionId) {
            const remainingSessions = getAgentSessions(agentId);
            if (remainingSessions.length > 0) {
                const newActiveSession = remainingSessions.find((s: any) => s.isActive);
                if (newActiveSession) {
                    setCurrentSessionId(newActiveSession.sessionId);
                }
            }
        }
    }, [agentId, currentSessionId, deleteSession, getAgentSessions]);

    // Rename current or specified session
    const renameCurrentSession = useCallback((newName: string, sessionId?: string) => {
        if (!agentId || isNaN(agentId)) return;

        const targetSessionId = sessionId || currentSessionId;
        if (!targetSessionId) return;

        renameSession(agentId, targetSessionId, newName);
    }, [agentId, currentSessionId, renameSession]);

    // Get sessions safely
    const sessions = useMemo(() => {
        if (!agentId || isNaN(agentId)) return [];
        return getAgentSessions(agentId);
    }, [agentId, getAgentSessions]);

    return {
        result: state.data,
        loading: state.loading,
        error: state.error,
        currentSessionId,
        isSessionLoaded: isLoaded,
        chatWithAgent,
        getChatHistory,
        clearChatHistory,
        createSession,
        switchSession,
        removeSession,
        renameCurrentSession,
        sessions,
        reset,
    };
}