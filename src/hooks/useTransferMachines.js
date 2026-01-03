import { useCallback } from 'react';
import useSWR from 'swr';
import apiService from '../services/apiService';
import useAuthStore from '../store/authStore';
import { API_ENDPOINTS } from '../constants/config';

export const useTransferMachines = (custCode) => {
  const { token } = useAuthStore();

  // Fetch all branches with their machines for this customer
  const { data, error, isLoading, mutate } = useSWR(
    token && custCode 
      ? [`customer-machines-${custCode}`, token] 
      : null,
    () => apiService.get(
      `${API_ENDPOINTS.CLIENTS.GET_CUSTOMER_MACHINES}?custCode=${custCode}`,
      {},
      token
    ),
    { revalidateOnFocus: false }
  );

  // Transfer machines from one branch to another
  const transferMachines = useCallback(async (branchFromId, branchToId, machineIds) => {
    if (!machineIds?.length) {
      throw new Error('Please select at least one machine');
    }
    if (branchFromId === branchToId) {
      throw new Error('Source and destination branches must be different');
    }

    const result = await apiService.post(
      API_ENDPOINTS.CLIENTS.TRANSFER_MACHINES,
      {
        custCode,
        branchFromId,
        branchToId,
        machineIds,
      },
      token
    );
    
    await mutate();
    return result;
  }, [custCode, token, mutate]);

  return {
    branches: data || [],
    isLoading,
    error,
    mutate,
    transferMachines,
    isAuthenticated: !!token,
  };
};

export default useTransferMachines;