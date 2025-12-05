import { useCallback, useEffect } from 'react';
import { apiClient } from '@/lib/api-client';
import { useApiState } from './useApiState';
import type { Agent, AgentCreate, AgentRunRequest, AgentRunResponse } from '@/types/api';

// Hook for managing multiple agents
export function useAgents() {
    const [state, { setData, setLoading, setError }] = useApiState<Agent[]>([]);

    const fetchAgents = useCallback(async () => {
        setLoading(true);
        try {
            const agents = await apiClient.getAgents();
            setData(agents);
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to fetch agents');
        } finally {
            setLoading(false);
        }
    }, [setData, setLoading, setError]);

    const createAgent = useCallback(async (agent: AgentCreate): Promise<Agent | null> => {
        try {
            const newAgent = await apiClient.createAgent(agent);
            setData(state.data ? [...state.data, newAgent] : [newAgent]);
            return newAgent;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to create agent');
            return null;
        }
    }, [state.data, setData, setError]);

    const updateAgent = useCallback(async (id: number, agent: AgentCreate): Promise<Agent | null> => {
        try {
            const updatedAgent = await apiClient.updateAgent(id, agent);
            setData(state.data ? state.data.map(a => a.id === id ? updatedAgent : a) : [updatedAgent]);
            return updatedAgent;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to update agent');
            return null;
        }
    }, [state.data, setData, setError]);

    const deleteAgent = useCallback(async (id: number): Promise<boolean> => {
        try {
            await apiClient.deleteAgent(id);
            setData(state.data ? state.data.filter(a => a.id !== id) : []);
            return true;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to delete agent');
            return false;
        }
    }, [state.data, setData, setError]);

    useEffect(() => {
        fetchAgents().then();
    }, [fetchAgents]);

    return {
        agents: state.data || [],
        loading: state.loading,
        error: state.error,
        createAgent,
        updateAgent,
        deleteAgent,
        refetch: fetchAgents,
    };
}

// Hook for running an agent
export function useAgentRun() {
    const [state, { setData, setLoading, setError, reset }] = useApiState<AgentRunResponse>();

    const runAgent = useCallback(async (id: number, input: AgentRunRequest): Promise<AgentRunResponse | null> => {
        setLoading(true);
        try {
            const result = await apiClient.runAgent(id, input);
            setData(result);
            return result;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to run agent');
            return null;
        } finally {
            setLoading(false);
        }
    }, [setData, setLoading, setError]);

    return {
        result: state.data,
        loading: state.loading,
        error: state.error,
        runAgent,
        reset,
    };
}