import type {Workflow, WorkflowCreate} from "@/types/api";
import {useCallback, useEffect} from "react";
import {apiClient} from "@/lib/api-client";
import {useApiState} from "@/hooks/useApiState";


export function useWorkflows() {
    const [state, { setData, setLoading, setError }] = useApiState<Workflow[]>([]);

    const fetchWorkflows = useCallback(async () => {
        setLoading(true);
        try {
            const workflows = await apiClient.getWorkflows();
            setData(workflows);
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to fetch workflows');
        } finally {
            setLoading(false);
        }
    }, [setData, setLoading, setError]);

    const createWorkflow = useCallback(async (workflow: WorkflowCreate): Promise<Workflow | null> => {
        try {
            const newWorkflow = await apiClient.createWorkflow(workflow);
            setData(state.data ? [...state.data, newWorkflow] : [newWorkflow]);
            return newWorkflow;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to create workflow');
            return null;
        }
    }, [state.data, setData, setError]);

    const updateWorkflow = useCallback(async (id: number, workflow: WorkflowCreate): Promise<Workflow | null> => {
        try {
            const updatedWorkflow = await apiClient.updateWorkflow(id, workflow);
            setData(state.data ? state.data.map(w => w.id === id ? updatedWorkflow : w) : [updatedWorkflow]);
            return updatedWorkflow;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to update workflow');
            return null;
        }
    }, [state.data, setData, setError]);

    const deleteWorkflow = useCallback(async (id: number): Promise<boolean> => {
        try {
            await apiClient.deleteWorkflow(id);
            setData(state.data ? state.data.filter(w => w.id !== id) : []);
            return true;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to delete workflow');
            return false;
        }
    }, [state.data, setData, setError]);

    useEffect(() => {
        fetchWorkflows().then();
    }, []);

    return {
        workflows: state.data || [],
        loading: state.loading,
        error: state.error,
        createWorkflow,
        updateWorkflow,
        deleteWorkflow,
        refetch: fetchWorkflows,
    };
}