import { useMemo, useCallback } from 'react';
import { useApi } from './useApi';
import apiService from '../services/apiService';
import useAuthStore from '../store/authStore';
import { API_ENDPOINTS } from '../constants/config';

export const useBranches = (custCode) => {
  const { token } = useAuthStore();
  
  const endpoints = useMemo(() => ({
    get: custCode ? `${API_ENDPOINTS.CLIENTS.GET_CUSTOMER_BY_ID}?custCode=${custCode}` : null,
    manage: API_ENDPOINTS.CLIENTS.MANAGE_BRANCH,
  }), [custCode]);

  const api = useApi(`branches-${custCode}`, endpoints);

  // Add/Edit branch
  const manageBranch = useCallback(async (formData, isEdit = false) => {
    const data = {
      custCode,
      branchCode: formData.branchCode || 0,
      branchName: formData.branchName || '',
      branchAddress: formData.branchAddress || '',
      branchLocation: formData.branchLocation || '',
      branchTele: formData.branchTele || '',
      branchMobile: formData.branchMobile || '',
      branchMangerName: formData.branchMangerName || '',
      branchManagerMobile: formData.branchManagerMobile || '',
    };
    
    if (isEdit && formData.id) {
      data.id = formData.id;
    }
    
    return api.manage(data);
  }, [api, custCode]);

  // Close branch
  const closeBranch = useCallback(async (branchId) => {
    const result = await apiService.delete(
      `${API_ENDPOINTS.CLIENTS.CLOSE_BRANCH}?branchId=${branchId}`, 
      token
    );
    await api.mutate();
    return result;
  }, [token, api]);

  return { ...api, manageBranch, closeBranch };
};

export default useBranches;