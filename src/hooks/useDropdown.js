import useSWR from 'swr';
import apiService from '../services/apiService';
import useAuthStore from '../store/authStore';
import { API_ENDPOINTS } from '../constants/config';

/**
 * Generic hook to fetch a single dropdown
 * @param {string} dropdownKey - Key from API_ENDPOINTS.DROPDOWNS
 * @param {object} options - SWR options
 */
export const useDropdown = (dropdownKey, options = {}) => {
  const { token } = useAuthStore();
  const endpoint = API_ENDPOINTS.DROPDOWNS?.[dropdownKey];

  const { data, error, isLoading, mutate } = useSWR(
    token && endpoint ? [`dropdown-${dropdownKey}`, token] : null,
    () => apiService.get(endpoint, {}, token),
    { 
      revalidateOnFocus: false,
      dedupingInterval: 60000, // Cache for 1 minute
      ...options 
    }
  );

  return {
    data: data || [],
    isLoading,
    error,
    mutate,
  };
};

export default useDropdown;