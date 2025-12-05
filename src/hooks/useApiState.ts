import {useCallback, useState} from "react";

// Generic hook for API state management
interface ApiState<T> {
    data: T | null;
    loading: boolean;
    error: string | null;
}

/**
 * Custom hook to manage API state including data, loading status, and error handling.
 *
 * @template T - The type of the data being managed.
 * @param initialData - Initial data to set in the state (default is null).
 * @returns An array containing the current state and functions to update the state.
 */
export function useApiState<T>(initialData: T | null = null): [
    ApiState<T>,
    {
        setData: (data: T | null) => void;
        setLoading: (loading: boolean) => void;
        setError: (error: string | null) => void;
        reset: () => void;
    }
] {
    const [state, setState] = useState<ApiState<T>>({
        data: initialData,
        loading: false,
        error: null,
    });

    const setData = useCallback((data: T | null) => {
        setState(prev => ({ ...prev, data, error: null }));
    }, []);

    const setLoading = useCallback((loading: boolean) => {
        setState(prev => ({ ...prev, loading }));
    }, []);

    const setError = useCallback((error: string | null) => {
        setState(prev => ({ ...prev, error, loading: false }));
    }, []);

    const reset = useCallback(() => {
        setState({ data: initialData, loading: false, error: null });
    }, [initialData]);

    return [state, { setData, setLoading, setError, reset }];
}