import useSWR from 'swr';
import apiService from '../services/apiService';
import useAuthStore from '../store/authStore';
import { API_ENDPOINTS } from '../constants/config';

export const useLocalUsers = (enabled = true) => {
  const { token } = useAuthStore();

  const { data, error, isLoading } = useSWR(
    token && enabled ? ['local-users', token] : null,
    () => apiService.get(API_ENDPOINTS.TICKETS.GET_LOCAL_USERS, {}, token),
    { revalidateOnFocus: false }
  );

  return {
    users: data || [],
    isLoading,
    error,
  };
};

export default useLocalUsers;