import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, CircularProgress, TextField, MenuItem } from '@mui/material';
import { toast } from 'react-toastify';
import { useTicketDetails, useLocalUsers, useConfirmDialog } from '../../hooks';
import useAuthStore from '../../store/authStore';
import ConfirmDialog from '../../global/ConfirmDialog';
import { ModalWrapper, TicketInfoGrid } from './TicketDetailsComponents';
import styles from '../../styles/Ticket.module.css';

const TicketDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const userType = user?.userType;

  const {
    ticket,
    isLoading,
    respondToTicket,
    approveOfflineTicket,
    transferTicket,
    closeTicket,
    isSubmitting,
  } = useTicketDetails(id);

  const isAdmin = userType === 1;
  const { users: localUsers } = useLocalUsers(isAdmin);
  const { dialogProps, showConfirm } = useConfirmDialog();

  // Modal states
  const [respondModalOpen, setRespondModalOpen] = useState(false);
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [transferModalOpen, setTransferModalOpen] = useState(false);

  // Form states
  const [ticketStatus, setTicketStatus] = useState(2); // 1=Offline, 2=Online
  const [actionDetails, setActionDetails] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [transferNotes, setTransferNotes] = useState('');

  // Handle respond to ticket (user action)
  const handleRespondSubmit = async (e) => {
    e.preventDefault();
    if (!actionDetails.trim()) return;

    try {
      await respondToTicket(ticketStatus, actionDetails);
      toast.success('تم إرسال الرد بنجاح');
      setRespondModalOpen(false);
      setActionDetails('');
      setTicketStatus(2);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'حدث خطأ أثناء الإرسال');
    }
  };

  // Handle approve offline ticket (admin action)
  const handleApproveSubmit = async (e) => {
    e.preventDefault();
    if (!ticket?.ticketStatuses?.ststusId) return;

    try {
      await approveOfflineTicket(ticket.ticketStatuses.ststusId);
      toast.success('تم الموافقة بنجاح');
      setApproveModalOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'حدث خطأ أثناء الموافقة');
    }
  };

  // Handle transfer ticket (admin action)
  const handleTransferSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUser || !ticket?.ticketStatuses) return;

    try {
      await transferTicket(
        ticket.ticketStatuses.ststusId,
        selectedUser,
        ticket.ticketStatuses.ticketStatus,
        transferNotes
      );
      toast.success('تم التحويل بنجاح');
      setTransferModalOpen(false);
      setSelectedUser('');
      setTransferNotes('');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'حدث خطأ أثناء التحويل');
    }
  };

  // Handle close ticket (admin action)
  const handleCloseTicket = (e) => {
    e.preventDefault();
    showConfirm({
      title: 'Close Ticket',
      message: 'Are you sure you want to close this ticket? This action cannot be undone.',
      confirmText: 'Close Ticket',
      cancelText: 'Cancel',
      severity: 'warning',
      onConfirm: async () => {
        try {
          await closeTicket();
          toast.success('تم إغلاق التذكرة بنجاح');
          navigate('/Ticket');
        } catch (error) {
          toast.error(error.response?.data?.detail || 'حدث خطأ أثناء الإغلاق');
        }
      },
    });
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </div>
    );
  }

  if (!ticket) {
    return <div className={styles.err}>Ticket not found</div>;
  }

  const isUser = userType === 2;
  const showApproveButton = isAdmin && 
    !ticket.isAdminApproveTicketStatus && 
    ticket.ticketStatuses?.ticketStatusName === 'Offline';

  return (
    <div style={{ padding: '16px' }}>
      {/* Action Buttons */}
      <div style={{ 
        display: 'flex', 
        gap: '10px', 
        margin: '20px 0',
        flexWrap: 'wrap',
        justifyContent: 'flex-start'
      }}>
        {isAdmin && (
          <>
            <Button 
              variant="contained" 
              color="error" 
              onClick={handleCloseTicket}
              sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
            >
              إغلاق التذكرة
            </Button>
            <Button 
              variant="contained" 
              onClick={() => setTransferModalOpen(true)}
              sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
            >
              تحويل إلى موظف آخر
            </Button>
          </>
        )}

        {isUser && (
          <Button 
            variant="contained" 
            onClick={() => setRespondModalOpen(true)}
            sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
          >
            الرد على التذكرة
          </Button>
        )}

        {showApproveButton && (
          <Button 
            variant="contained" 
            color="success" 
            onClick={() => setApproveModalOpen(true)}
            sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
          >
            الموافقة على الأوفلاين
          </Button>
        )}
      </div>

      {/* Ticket Details Grid - Same for all users (Admin/User) */}
      <TicketInfoGrid ticket={ticket} />

      {/* Respond Modal (User) */}
      <ModalWrapper 
        open={respondModalOpen} 
        onClose={() => setRespondModalOpen(false)}
        title="الرد على التذكرة"
      >
        <form onSubmit={handleRespondSubmit}>
          <TextField
            select
            label="Ticket Status"
            value={ticketStatus}
            onChange={(e) => setTicketStatus(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
          >
            <MenuItem value={2}>Online</MenuItem>
            <MenuItem value={1}>Offline</MenuItem>
          </TextField>

          <TextField
            label="Ticket Details"
            multiline
            rows={4}
            value={actionDetails}
            onChange={(e) => setActionDetails(e.target.value)}
            fullWidth
            required
            sx={{ mb: 2 }}
          />

          <Button type="submit" variant="contained" color="success" disabled={isSubmitting}>
            {isSubmitting ? 'جاري الإرسال...' : 'إرسال'}
          </Button>
        </form>
      </ModalWrapper>

      {/* Approve Offline Modal (Admin) */}
      <ModalWrapper 
        open={approveModalOpen} 
        onClose={() => setApproveModalOpen(false)}
        title="الموافقة على الأوفلاين"
      >
        <form onSubmit={handleApproveSubmit}>
          <TextField
            label="Action Details"
            multiline
            rows={4}
            value={ticket.ticketStatuses?.actionDetails || ''}
            fullWidth
            InputProps={{ readOnly: true }}
            sx={{ mb: 2 }}
          />

          <Button type="submit" variant="contained" color="success" disabled={isSubmitting}>
            {isSubmitting ? 'جاري الموافقة...' : 'الموافقة'}
          </Button>
        </form>
      </ModalWrapper>

      {/* Transfer Modal (Admin) */}
      <ModalWrapper 
        open={transferModalOpen} 
        onClose={() => setTransferModalOpen(false)}
        title="تحويل إلى موظف آخر"
      >
        <form onSubmit={handleTransferSubmit}>
          <TextField
            select
            label="Choose User"
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
            fullWidth
            required
            sx={{ mb: 2 }}
          >
            <MenuItem value="">Choose user</MenuItem>
            {(localUsers || []).map((user) => (
              <MenuItem key={user.id} value={user.id}>
                {user.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Transfer Notes"
            multiline
            rows={4}
            value={transferNotes}
            onChange={(e) => setTransferNotes(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
          />

          <Button type="submit" variant="contained" color="success" disabled={isSubmitting}>
            {isSubmitting ? 'جاري التحويل...' : 'تحويل'}
          </Button>
        </form>
      </ModalWrapper>

      {/* Confirmation Dialog */}
      <ConfirmDialog {...dialogProps} />
    </div>
  );
};

export default TicketDetails;

