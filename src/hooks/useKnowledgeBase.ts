import { useCallback, useEffect } from "react";
import {useApiState} from "@/hooks/useApiState";
import { KnowledgeBase, KnowledgeBaseCreate } from "@/types/api";
import { apiClient } from '@/lib/api-client';


// Knowledge Base hooks
export function useKnowledgeBases() {
    const [state, { setData, setLoading, setError }] = useApiState<KnowledgeBase[]>([]);

    const fetchKnowledgeBases = useCallback(async () => {
        setLoading(true);
        try {
            const kbs = await apiClient.getKnowledgeBases();
            setData(kbs);
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to fetch knowledge bases');
        } finally {
            setLoading(false);
        }
    }, [setData, setLoading, setError]);

    const createKnowledgeBase = useCallback(async (kb: KnowledgeBaseCreate): Promise<KnowledgeBase | null> => {
        try {
            const newKB = await apiClient.createKnowledgeBase(kb);
            setData(state.data ? [...state.data, newKB] : [newKB]);
            return newKB;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to create knowledge base');
            return null;
        }
    }, [state.data, setData, setError]);

    const updateKnowledgeBase = useCallback(async (id: number, kb: Partial<KnowledgeBaseCreate>): Promise<KnowledgeBase | null> => {
        try {
            const updatedKB = await apiClient.updateKnowledgeBase(id, kb);
            setData(state.data ? state.data.map(k => k.id === id ? updatedKB : k) : [updatedKB]);
            return updatedKB;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to update knowledge base');
            return null;
        }
    }, [state.data, setData, setError]);

    const deleteKnowledgeBase = useCallback(async (id: number): Promise<boolean> => {
        try {
            await apiClient.deleteKnowledgeBase(id);
            setData(state.data ? state.data.filter(k => k.id !== id) : []);
            return true;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to delete knowledge base');
            return false;
        }
    }, [state.data, setData, setError]);

    useEffect(() => {
        fetchKnowledgeBases();
    }, [fetchKnowledgeBases]);

    return {
        knowledgeBases: state.data || [],
        loading: state.loading,
        error: state.error,
        createKnowledgeBase,
        updateKnowledgeBase,
        deleteKnowledgeBase,
        refetch: fetchKnowledgeBases,
    };
}

export function useKnowledgeBase(id: number | string) {
    const [state, { setData, setLoading, setError }] = useApiState<KnowledgeBase | null>(null);

    const fetchKnowledgeBase = useCallback(async () => {
        setLoading(true);
        try {
            const kb = await apiClient.getKnowledgeBase(typeof id === 'string' ? parseInt(id) : id);
            setData(kb);
            return kb;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to fetch knowledge base');
            return null;
        } finally {
            setLoading(false);
        }
    }, [id, setData, setLoading, setError]);

    useEffect(() => {
        fetchKnowledgeBase();
    }, [fetchKnowledgeBase]);

    return {
        knowledgeBase: state.data,
        loading: state.loading,
        error: state.error,
        refetch: fetchKnowledgeBase,
    };
}

export function useKnowledgeBaseDocuments(kbId: number | string) {
    // Use any[] to avoid Document type conflict
    const [state, { setData, setLoading, setError }] = useApiState<any[]>([]);
    const numericId = typeof kbId === 'string' ? parseInt(kbId) : kbId;

    const fetchDocuments = useCallback(async () => {
        setLoading(true);
        try {
            const documents = await apiClient.getKnowledgeBaseDocuments(numericId);
            setData(documents);
            return documents;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to fetch documents');
            return [];
        } finally {
            setLoading(false);
        }
    }, [numericId, setData, setLoading, setError]);

    const deleteDocument = useCallback(async (docId: number | string) => {
        try {
            const numericDocId = typeof docId === 'string' ? parseInt(docId) : docId;
            // Delete document using the API client directly
            await apiClient.deleteKnowledgeBaseDocument(numericId, numericDocId);

            // Update the state by removing the deleted document
            if (state.data) {
                setData(state.data.filter(doc => doc.id !== numericDocId));
            }
            return true;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to delete document');
            return false;
        }
    }, [numericId, state.data, setData, setError]);

    const uploadDocuments = useCallback(async (files: FileList) => {
        setLoading(true);
        try {
            const newDocs = await apiClient.uploadKnowledgeBaseDocuments(numericId, files);
            if (state.data) {
                setData([...state.data, ...newDocs]);
            } else {
                setData(newDocs);
            }
            return newDocs;
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to upload documents');
            return [];
        } finally {
            setLoading(false);
        }
    }, [numericId, state.data, setData, setLoading, setError]);

    useEffect(() => {
        fetchDocuments();
    }, [fetchDocuments]);

    return {
        documents: state.data,
        loading: state.loading,
        error: state.error,
        fetchDocuments,
        deleteDocument,
        uploadDocuments,
    };
}