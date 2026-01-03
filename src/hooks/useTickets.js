import { useState, useCallback, useMemo } from 'react';
import useSWR from 'swr';
import apiService from '../services/apiService';
import useAuthStore from '../store/authStore';
import { API_ENDPOINTS } from '../constants/config';

export const useTickets = (filters = {}) => {
  const { token, user } = useAuthStore();
  const userId = user?.userId;
  const userType = user?.userType;
  const isAdmin = userType === 1;

  // Build query params
  const queryParams = useMemo(() => {
    const params = new URLSearchParams();
    
    // For regular users, always filter by their userId
    if (!isAdmin) {
      params.append('userId', userId);
    } else if (filters.userId) {
      params.append('userId', filters.userId);
    }
    
    // Only add filters if they have a value (not null/undefined)
    if (filters.status !== null && filters.status !== undefined) {
      params.append('status', filters.status);
    }
    if (filters.isTaken !== null && filters.isTaken !== undefined) {
      params.append('isTaken', filters.isTaken);
    }
    if (isAdmin && filters.isAdminApprove !== null && filters.isAdminApprove !== undefined) {
      params.append('isAdminApproveTicketStatus', filters.isAdminApprove);
    }
    
    // Always include pagination
    params.append('pageNo', filters.page || 1);
    params.append('pageSize', filters.pageSize || 20);
    
    return params.toString();
  }, [isAdmin, userId, filters]);

  const { data, error, isLoading, mutate } = useSWR(
    token ? [`tickets-${queryParams}`, token] : null,
    () => apiService.get(`${API_ENDPOINTS.TICKETS.GET_TICKETS}?${queryParams}`, {}, token),
    { revalidateOnFocus: false }
  );

  // Take action on ticket (for regular users)
  const takeTicketAction = useCallback(async (ticketId) => {
    const result = await apiService.post(
      API_ENDPOINTS.TICKETS.TICKET_ACTION,
      { ticketId },
      token
    );
    await mutate();
    return result;
  }, [token, mutate]);

  return {
    tickets: data?.item || [],
    lastPage: data?.lastPageNo || 1,
    isLoading,
    error,
    mutate,
    takeTicketAction,
    isAdmin,
    isAuthenticated: !!token,
  };
};

export default useTickets;