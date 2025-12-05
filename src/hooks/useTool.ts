import { useCallback, useEffect } from 'react';
import { apiClient } from '@/lib/api-client';
import { useApiState } from './useApiState';
import type { Tool, ToolCreate } from '@/types/api';

// Tool hooks
export function useTools() {
    const [state, { setData, setLoading, setError }] = useApiState<Tool[]>([]);

    const fetchTools = useCallback(async () => {
        setLoading(true);
        try {
            const tools = await apiClient.getTools();
            setData(tools);
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to fetch tools');
        } finally {
            setLoading(false);
        }
    }, [setData, setLoading, setError]);

    const createTool = useCallback(async (tool: ToolCreate): Promise<Tool | null> => {
        try {
            const newTool = await apiClient.createTool(tool);
            setData(state.data ? [...state.data, newTool] : [newTool]);
            return newTool;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to create tool');
            return null;
        }
    }, [state.data, setData, setError]);

    const updateTool = useCallback(async (id: number, tool: ToolCreate): Promise<Tool | null> => {
        try {
            const updatedTool = await apiClient.updateTool(id, tool);
            setData(state.data ? state.data.map(t => t.id === id ? updatedTool : t) : [updatedTool]);
            return updatedTool;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to update tool');
            return null;
        }
    }, [state.data, setData, setError]);

    const deleteTool = useCallback(async (id: number): Promise<boolean> => {
        try {
            await apiClient.deleteTool(id);
            setData(state.data ? state.data.filter(t => t.id !== id) : []);
            return true;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to delete tool');
            return false;
        }
    }, [state.data, setData, setError]);

    useEffect(() => {
        fetchTools();
    }, [fetchTools]);

    return {
        tools: state.data || [],
        loading: state.loading,
        error: state.error,
        createTool,
        updateTool,
        deleteTool,
        refetch: fetchTools,
    };
}