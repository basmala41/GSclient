import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from '@mui/material';
import { AlertTriangle, Info, CheckCircle, XCircle } from 'lucide-react';

/**
 * Reusable Confirmation Dialog Component
 * Replaces window.confirm with a beautiful Material-UI dialog
 * 
 * @param {boolean} open - Controls dialog visibility
 * @param {function} onClose - Called when dialog is closed
 * @param {function} onConfirm - Called when user confirms
 * @param {string} title - Dialog title
 * @param {string} message - Dialog message/description
 * @param {string} confirmText - Text for confirm button (default: "Confirm")
 * @param {string} cancelText - Text for cancel button (default: "Cancel")
 * @param {string} severity - Type of dialog: 'warning', 'error', 'info', 'success' (default: 'warning')
 */
const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  severity = 'warning', // 'warning', 'error', 'info', 'success'
}) => {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  // Icon and color based on severity
  const getIconAndColor = () => {
    switch (severity) {
      case 'error':
        return { Icon: XCircle, color: '#d32f2f' };
      case 'success':
        return { Icon: CheckCircle, color: '#2e7d32' };
      case 'info':
        return { Icon: Info, color: '#0288d1' };
      case 'warning':
      default:
        return { Icon: AlertTriangle, color: '#ed6c02' };
    }
  };

  const { Icon, color } = getIconAndColor();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-description"
      PaperProps={{
        sx: {
          borderRadius: 2,
          minWidth: { xs: '90%', sm: 400 },
          maxWidth: 500,
        },
      }}
    >
      <DialogTitle
        id="confirm-dialog-title"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          pb: 1,
        }}
      >
        <Icon size={24} color={color} />
        {title}
      </DialogTitle>
      <DialogContent>
        <DialogContentText
          id="confirm-dialog-description"
          sx={{
            color: 'text.primary',
            fontSize: '15px',
            lineHeight: 1.6,
          }}
        >
          {message}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, pt: 1 }}>
        <Button
          onClick={onClose}
          variant="outlined"
          color="inherit"
          sx={{ minWidth: 90 }}
        >
          {cancelText}
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          color={severity === 'error' ? 'error' : severity === 'success' ? 'success' : 'primary'}
          autoFocus
          sx={{ minWidth: 90 }}
        >
          {confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;

