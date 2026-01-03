import { useMemo } from 'react';
import { useApi } from './useApi';
import { API_ENDPOINTS } from '../constants/config';

export const useClients = () => {
  const endpoints = useMemo(() => ({
    get: API_ENDPOINTS.CLIENTS.GET_CLIENTS,
  }), []);

  return useApi('clients', endpoints);
};

export default useClients;