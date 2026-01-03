import { useCallback } from 'react';
import useSWR from 'swr';
import apiService from '../services/apiService';
import useAuthStore from '../store/authStore';
import { API_ENDPOINTS } from '../constants/config';
import { toast } from 'react-toastify';

/**
 * Custom hook for managing Notifications
 * Handles CRUD operations and image uploads
 */
export const useNotifications = () => {
  const { token } = useAuthStore();

  // Fetch all notifications
  const { data, error, isLoading, mutate } = useSWR(
    token ? ['notifications', token] : null,
    () => apiService.get(API_ENDPOINTS.NOTIFICATIONS.GET_NOTIFICATIONS, {}, token),
    { revalidateOnFocus: false }
  );

  // Create new notification
  const createNotification = useCallback(async (formData) => {
    try {
      const response = await apiService.post(
        API_ENDPOINTS.NOTIFICATIONS.CREATE_NOTIFICATION,
        {
          notificationTitle: formData.notificationTitle,
          notificationBody: formData.notificationBody,
          notificationType: formData.notificationType,
        },
        token
      );
      await mutate();
      toast.success('Notification created successfully');
      return response; // Returns the created notification with ID
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create notification');
      throw error;
    }
  }, [token, mutate]);

  // Update notification
  const updateNotification = useCallback(async (id, formData) => {
    try {
      await apiService.post(
        API_ENDPOINTS.NOTIFICATIONS.UPDATE_NOTIFICATION,
        {
          id,
          notificationTitle: formData.notificationTitle,
          notificationBody: formData.notificationBody,
          notificationType: formData.notificationType,
        },
        token
      );
      await mutate();
      toast.success('Notification updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update notification');
      throw error;
    }
  }, [token, mutate]);

  // Delete notification
  const deleteNotification = useCallback(async (id) => {
    try {
      await apiService.delete(
        `${API_ENDPOINTS.NOTIFICATIONS.DELETE_NOTIFICATION}?id=${id}`,
        token
      );
      await mutate();
      toast.success('Notification deleted successfully');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to delete notification');
      throw error;
    }
  }, [token, mutate]);

  // Add image to notification
  const addNotificationImage = useCallback(async (id, imageFile) => {
    try {
      const formData = new FormData();
      formData.append('id', id);
      formData.append('Image', imageFile);

      await apiService.uploadImage(
        API_ENDPOINTS.NOTIFICATIONS.ADD_IMAGE,
        formData,
        token
      );
      await mutate();
      toast.success('Image added successfully');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to add image');
      throw error;
    }
  }, [token, mutate]);

  // Manage notification (create or update based on isEdit flag)
  const manageNotification = useCallback(async (formData, isEdit) => {
    if (isEdit) {
      await updateNotification(formData.id, formData);
    } else {
      return await createNotification(formData);
    }
  }, [createNotification, updateNotification]);

  // Notification type mapping
  const notificationTypes = [
    { value: 1, label: 'Home' },
    { value: 2, label: 'Ticket' },
    { value: 3, label: 'Complaint' },
  ];

  return {
    notifications: data || [],
    notificationTypes,
    isLoading,
    error,
    isAuthenticated: !!token,
    createNotification,
    updateNotification,
    deleteNotification,
    addNotificationImage,
    manageNotification,
    mutate,
  };
};

export default useNotifications;

