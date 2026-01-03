import { useState, useCallback } from 'react';

/**
 * Custom hook for managing confirmation dialogs
 * Provides a clean API to show/hide confirm dialogs and handle confirmation
 * 
 * @returns {object} Dialog state and control functions
 */
export const useConfirmDialog = () => {
  const [dialogState, setDialogState] = useState({
    open: false,
    title: '',
    message: '',
    onConfirm: null,
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    severity: 'warning',
  });

  /**
   * Show confirmation dialog
   * @param {object} options - Dialog configuration
   * @param {string} options.title - Dialog title
   * @param {string} options.message - Dialog message
   * @param {function} options.onConfirm - Callback when confirmed
   * @param {string} options.confirmText - Confirm button text
   * @param {string} options.cancelText - Cancel button text
   * @param {string} options.severity - Dialog severity (warning, error, info, success)
   */
  const showConfirm = useCallback((options) => {
    setDialogState({
      open: true,
      title: options.title || 'Confirm Action',
      message: options.message || 'Are you sure you want to proceed?',
      onConfirm: options.onConfirm || (() => {}),
      confirmText: options.confirmText || 'Confirm',
      cancelText: options.cancelText || 'Cancel',
      severity: options.severity || 'warning',
    });
  }, []);

  /**
   * Hide the dialog
   */
  const hideConfirm = useCallback(() => {
    setDialogState(prev => ({ ...prev, open: false }));
  }, []);

  /**
   * Handle confirmation action
   */
  const handleConfirm = useCallback(() => {
    if (dialogState.onConfirm) {
      dialogState.onConfirm();
    }
    hideConfirm();
  }, [dialogState.onConfirm, hideConfirm]);

  return {
    dialogProps: {
      open: dialogState.open,
      title: dialogState.title,
      message: dialogState.message,
      confirmText: dialogState.confirmText,
      cancelText: dialogState.cancelText,
      severity: dialogState.severity,
      onClose: hideConfirm,
      onConfirm: handleConfirm,
    },
    showConfirm,
    hideConfirm,
  };
};

export default useConfirmDialog;

