import useSWR from 'swr';
import { useCallback, useMemo } from 'react';
import apiService from '../services/apiService';
import useAuthStore from '../store/authStore';

export const useApi = (key, endpoints, options = {}) => {
  const { token } = useAuthStore();

  // Stabilize endpoints
  const getEndpoint = endpoints?.get;
  const manageEndpoint = endpoints?.manage; // Single endpoint for add/edit

  const fetcher = useCallback(async () => {
    if (!getEndpoint) return null;
    return apiService.get(getEndpoint, {}, token);
  }, [getEndpoint, token]);

  const { data, error, isLoading, mutate } = useSWR(
    token && getEndpoint ? `${key}` : null,
    fetcher,
    { revalidateOnFocus: false, ...options }
  );

  // Manage = Add or Edit (determined by id presence)
  const manage = useCallback(async (formData) => {
    if (!manageEndpoint) throw new Error('Manage endpoint not configured');
    const result = await apiService.post(manageEndpoint, formData, token);
    await mutate();
    return result;
  }, [manageEndpoint, token, mutate]);

  return {
    data,
    error,
    isLoading,
    isAuthenticated: !!token,
    mutate,
    manage,
  };
};

export default useApi;