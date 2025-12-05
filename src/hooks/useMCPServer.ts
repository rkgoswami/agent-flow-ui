import { useEffect, useCallback } from 'react';
import { apiClient } from '@/lib/api-client';
import type { MCPServer } from '@/types/api';
import {useApiState} from "@/hooks/useApiState";

// MCP Server hooks
export function useMCPServers() {
    const [state, { setData, setLoading, setError }] = useApiState<MCPServer[]>([]);

    const fetchMCPServers = useCallback(async () => {
        setLoading(true);
        try {
            const servers = await apiClient.getMCPServers();
            setData(servers);
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to fetch MCP servers');
        } finally {
            setLoading(false);
        }
    }, [setData, setLoading, setError]);

    const createMCPServer = useCallback(async (server: { name: string; url: string }): Promise<MCPServer | null> => {
        try {
            const newServer = await apiClient.createMCPServer(server);
            setData(state.data ? [...state.data, newServer] : [newServer]);
            return newServer;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to create MCP server');
            return null;
        }
    }, [state.data, setData, setError]);

    const deleteMCPServer = useCallback(async (id: number): Promise<boolean> => {
        try {
            await apiClient.deleteMCPServer(id);
            setData(state.data ? state.data.filter(s => s.id !== id) : []);
            return true;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to delete MCP server');
            return false;
        }
    }, [state.data, setData, setError]);

    useEffect(() => {
        fetchMCPServers();
    }, [fetchMCPServers]);

    return {
        servers: state.data || [],
        loading: state.loading,
        error: state.error,
        createMCPServer,
        deleteMCPServer,
        refetch: fetchMCPServers,
    };
}


