import { useCallback } from 'react';
import apiService from '../services/apiService';
import useAuthStore from '../store/authStore';
import { API_ENDPOINTS } from '../constants/config';

export const useMachines = (branchId, onSuccess) => {
  const { token } = useAuthStore();

  // Add/Edit machine
  const manageMachine = useCallback(async (formData, isEdit = false) => {
    // Ensure branchId is a valid number (not null, not NaN)
    const parsedBranchId = parseInt(branchId);
    const validBranchId = isNaN(parsedBranchId) ? 0 : parsedBranchId;
    
    if (!validBranchId) {
      throw new Error('Invalid branch ID');
    }
    
    const data = {
      branchId: validBranchId,
      machineId: isEdit ? (formData.machineId || 0) : null,
      machineName: formData.machineName || '',
      machineType: parseInt(formData.machineType) || 0,
      machineSerial: formData.machineSerial || '',
      machineOperatingSystem: formData.machineOperatingSystem || '',
      machineRam: formData.machineRam || '',
      machineHdd: formData.machineHdd || '',
      machineProcessor: formData.machineProcessor || '',
      machineNote: formData.machineNote || '',
      machineCloudUser: formData.machineCloudUser || '',
      machineCloudPass: formData.machineCloudPass || '',
    };
    
    console.log('Submitting machine:', data); // Debug - verify branchId is present
    
    const result = await apiService.post(API_ENDPOINTS.CLIENTS.MANAGE_MACHINE, data, token);
    if (onSuccess) onSuccess();
    return result;
  }, [branchId, token, onSuccess]);

  // Delete machine
  const deleteMachine = useCallback(async (machineId) => {
    const result = await apiService.post(
      `${API_ENDPOINTS.CLIENTS.DELETE_MACHINE}?machineId=${machineId}`,
      {},
      token
    );
    if (onSuccess) onSuccess();
    return result;
  }, [token, onSuccess]);

  // Toggle machine status (active/inactive)
  const toggleMachineStatus = useCallback(async (machineId) => {
    const result = await apiService.post(
      `${API_ENDPOINTS.CLIENTS.CHANGE_MACHINE_STATUS}?machineId=${machineId}`,
      {},
      token
    );
    if (onSuccess) onSuccess();
    return result;
  }, [token, onSuccess]);

  return { 
    manageMachine, 
    deleteMachine, 
    toggleMachineStatus, 
    isAuthenticated: !!token 
  };
};

export default useMachines;