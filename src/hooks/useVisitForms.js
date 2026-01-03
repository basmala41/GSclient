import { useCallback } from 'react';
import useSWR from 'swr';
import apiService from '../services/apiService';
import useAuthStore from '../store/authStore';
import { API_ENDPOINTS } from '../constants/config';
import { toast } from 'react-toastify';

/**
 * Custom hook for managing Visit Forms
 * Handles CRUD operations and question types
 */
export const useVisitForms = () => {
  const { token } = useAuthStore();

  // Fetch all visit forms
  const { data, error, isLoading, mutate } = useSWR(
    token ? ['visit-forms', token] : null,
    () => apiService.get(API_ENDPOINTS.VISIT_FORM.GET_VISIT_FORMS, {}, token),
    { revalidateOnFocus: false }
  );

  // Fetch question types
  const { data: questionTypes, isLoading: typesLoading } = useSWR(
    token ? ['question-types', token] : null,
    () => apiService.get(API_ENDPOINTS.VISIT_FORM.GET_QUESTION_TYPES, {}, token),
    { 
      revalidateOnFocus: false,
      revalidateOnReconnect: false 
    }
  );

  // Create new visit form
  const createVisitForm = useCallback(async (formData) => {
    try {
      const response = await apiService.post(
        API_ENDPOINTS.VISIT_FORM.CREATE_VISIT_FORM,
        formData,
        token
      );
      await mutate();
      toast.success('Visit form created successfully');
      return response;
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create visit form');
      throw error;
    }
  }, [token, mutate]);

  // Update visit form
  const updateVisitForm = useCallback(async (id, formData) => {
    try {
      await apiService.post(
        API_ENDPOINTS.VISIT_FORM.UPDATE_VISIT_FORM,
        { ...formData, id },
        token
      );
      await mutate();
      toast.success('Visit form updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update visit form');
      throw error;
    }
  }, [token, mutate]);

  // Delete visit form
  const deleteVisitForm = useCallback(async (id) => {
    try {
      await apiService.delete(
        `${API_ENDPOINTS.VISIT_FORM.DELETE_VISIT_FORM}?id=${id}`,
        token
      );
      await mutate();
      toast.success('Visit form deleted successfully');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to delete visit form');
      throw error;
    }
  }, [token, mutate]);

  // Add details to a visit form
  const addVisitFormDetails = useCallback(async (parentId, details) => {
    try {
      await apiService.post(
        API_ENDPOINTS.VISIT_FORM.ADD_DETAILS,
        { parentId, details },
        token
      );
      await mutate();
      toast.success('Details added successfully');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to add details');
      throw error;
    }
  }, [token, mutate]);

  // Manage single detail (create or update)
  const manageDetail = useCallback(async (detailData) => {
    try {
      await apiService.post(
        API_ENDPOINTS.VISIT_FORM.MANAGE_DETAIL,
        detailData,
        token
      );
      await mutate();
      toast.success(detailData.detailId === 0 ? 'Detail created successfully' : 'Detail updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to manage detail');
      throw error;
    }
  }, [token, mutate]);

  // Delete detail
  const deleteDetail = useCallback(async (detailId) => {
    try {
      await apiService.delete(
        `${API_ENDPOINTS.VISIT_FORM.DELETE_DETAIL}?detailId=${detailId}`,
        token
      );
      await mutate();
      toast.success('Detail deleted successfully');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to delete detail');
      throw error;
    }
  }, [token, mutate]);

  // Manage visit form (create or update based on isEdit flag)
  const manageVisitForm = useCallback(async (formData, isEdit) => {
    if (isEdit) {
      await updateVisitForm(formData.id, formData);
    } else {
      return await createVisitForm(formData);
    }
  }, [createVisitForm, updateVisitForm]);

  return {
    visitForms: data || [],
    questionTypes: questionTypes || [],
    isLoading,
    typesLoading,
    error,
    isAuthenticated: !!token,
    createVisitForm,
    updateVisitForm,
    deleteVisitForm,
    addVisitFormDetails,
    manageDetail,
    deleteDetail,
    manageVisitForm,
    mutate,
  };
};

export default useVisitForms;

