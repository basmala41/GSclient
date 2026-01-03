import { useState, useCallback } from 'react';
import useSWR from 'swr';
import useAuthStore from '../store/authStore';
import apiService from '../services/apiService';
import { API_ENDPOINTS } from '../constants/config';

export const useComplaints = (page = 1, pageSize = 10) => {
  const { token } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch complaints with pagination
  const {
    data: complaintsData,
    error,
    mutate,
    isLoading
  } = useSWR(
    token ? [`${API_ENDPOINTS.COMPLAINTS.GET_COMPLAINTS}?pageNo=${page}&pageSize=${pageSize}`, token] : null,
    ([url, tkn]) => apiService.get(url, {}, tkn),
    {
      revalidateOnFocus: false,
      refreshInterval: 0,
    }
  );

  // Respond to complaint
  const respondToComplaint = useCallback(async (complaintsId, response) => {
    if (!token) throw new Error('No authentication token');
    
    setIsSubmitting(true);
    try {
      const result = await apiService.post(
        API_ENDPOINTS.COMPLAINTS.RESPOND_COMPLAINT,
        {
          complaintsId,
          response,
        },
        token
      );
      
      // Revalidate the data after successful response
      await mutate();
      
      return result;
    } catch (error) {
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  }, [token, mutate]);

  return {
    complaints: complaintsData?.item || [],
    lastPageNo: complaintsData?.lastPageNo || 1,
    isLoading,
    error,
    mutate,
    respondToComplaint,
    isSubmitting,
    isAuthenticated: !!token,
  };
};

