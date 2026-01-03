import { useState, useCallback } from 'react';
import useSWR from 'swr';
import useAuthStore from '../store/authStore';
import apiService from '../services/apiService';
import { API_ENDPOINTS } from '../constants/config';

export const useTicketDetails = (ticketId) => {
  const { token } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch ticket details
  const {
    data: ticket,
    error,
    mutate,
    isLoading
  } = useSWR(
    token && ticketId ? [`${API_ENDPOINTS.TICKETS.GET_TICKET_BY_ID}?ticketId=${ticketId}`, token] : null,
    ([url, tkn]) => apiService.get(url, {}, tkn),
    {
      revalidateOnFocus: false,
    }
  );

  // Respond to ticket (user action)
  const respondToTicket = useCallback(async (ticketStatus, actionDetails) => {
    if (!token || !ticketId) throw new Error('Missing required data');
    
    setIsSubmitting(true);
    try {
      const result = await apiService.post(
        API_ENDPOINTS.TICKETS.TICKET_ACTION,
        {
          ticketId: parseInt(ticketId),
          ticketStatus: parseInt(ticketStatus),
          actionDetails,
        },
        token
      );
      
      await mutate();
      return result;
    } catch (error) {
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  }, [token, ticketId, mutate]);

  // Approve offline ticket (admin action)
  const approveOfflineTicket = useCallback(async (actionId) => {
    if (!token) throw new Error('No authentication token');
    
    setIsSubmitting(true);
    try {
      const result = await apiService.post(
        `${API_ENDPOINTS.TICKETS.APPROVE_TICKET}?actionId=${actionId}`,
        {},
        token
      );
      
      await mutate();
      return result;
    } catch (error) {
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  }, [token, mutate]);

  // Transfer ticket to another user (admin action)
  const transferTicket = useCallback(async (statusId, engId, ticketStatus, transferNotes) => {
    if (!token) throw new Error('No authentication token');
    
    setIsSubmitting(true);
    try {
      const result = await apiService.post(
        API_ENDPOINTS.TICKETS.TRANSFER_TICKET,
        {
          statusId,
          engId: parseInt(engId),
          ticketStatus,
          transferNotes,
        },
        token
      );
      
      await mutate();
      return result;
    } catch (error) {
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  }, [token, mutate]);

  // Close ticket (admin action)
  const closeTicket = useCallback(async () => {
    if (!token || !ticketId) throw new Error('Missing required data');
    
    setIsSubmitting(true);
    try {
      const result = await apiService.delete(
        `${API_ENDPOINTS.TICKETS.CLOSE_TICKET}?ticketId=${ticketId}`,
        token
      );
      
      return result;
    } catch (error) {
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  }, [token, ticketId]);

  return {
    ticket,
    isLoading,
    error,
    mutate,
    respondToTicket,
    approveOfflineTicket,
    transferTicket,
    closeTicket,
    isSubmitting,
    isAuthenticated: !!token,
  };
};

