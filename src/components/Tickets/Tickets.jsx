import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { toast } from 'react-toastify';
import { useTickets, useLocalUsers } from '../../hooks';
import useAuthStore from '../../store/authStore';
import TicketFilters from './TicketFilters';
import { AdminTicketCard } from './TicketCard';
import styles from '../../styles/Ticket.module.css';

const Tickets = () => {
  const navigate = useNavigate();
  
  // Get user info first to determine default filters
  const { user } = useAuthStore();
  const isAdminUser = user?.userType === 1;

  const [filters, setFilters] = useState({
    // Admin: no default filters (just pagination)
    // User: default filters applied
    status: isAdminUser ? null : 2,
    isTaken: isAdminUser ? null : true,
    isAdminApprove: isAdminUser ? null : true,
    page: 1,
    pageSize: 20,
  });
  const [actionLoading, setActionLoading] = useState(null);

  const { 
    tickets, 
    lastPage, 
    isLoading, 
    isAdmin, 
    takeTicketAction,
    isAuthenticated 
  } = useTickets(filters);

  const { users } = useLocalUsers();

  // Handle pagination
  const handlePageChange = useCallback((event, value) => {
    setFilters(prev => ({ ...prev, page: value }));
    navigate(`/Ticket?page=${value}`);
  }, [navigate]);

  // Handle ticket click - different behavior for admin vs user
  const handleTicketClick = useCallback(async (ticketId) => {
    if (isAdmin) {
      // Admin: Navigate to ticket details directly
      navigate(`/tickets-details/${ticketId}`);
    } else {
      // User: Take action first, then navigate
      setActionLoading(ticketId);
      try {
        await takeTicketAction(ticketId);
        navigate(`/tickets-details/${ticketId}`);
      } catch (error) {
        toast.error(error.message || 'Failed to open ticket');
      } finally {
        setActionLoading(null);
      }
    }
  }, [isAdmin, takeTicketAction, navigate]);

  if (!isAuthenticated) {
    return <div>No authentication token available</div>;
  }

  return (
    <div style={{ padding: '16px' }}>
      <h2 style={{ 
        marginBottom: 20,
        fontSize: 'clamp(18px, 4vw, 24px)'
      }}>
        {isAdmin ? 'All Tickets' : 'My Tickets'}
      </h2>

      {/* Filters */}
      <TicketFilters
        filters={filters}
        onFilterChange={setFilters}
        isAdmin={isAdmin}
        users={users}
      />

      {/* Loading */}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : tickets.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
          No tickets found
        </Box>
      ) : (
        <>
          {/* Ticket Cards - Same style for both Admin and User */}
          <div className={styles.ticketAdmin}>
            {tickets.map((ticket) => (
              <AdminTicketCard
                key={ticket.id}
                ticket={ticket}
                onViewDetails={handleTicketClick}
                isLoading={actionLoading === ticket.id}
              />
            ))}
          </div>

          {/* Pagination */}
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
            <Stack spacing={2}>
              <Pagination
                count={lastPage}
                page={filters.page}
                onChange={handlePageChange}
                variant="outlined"
                shape="rounded"
                color="primary"
              />
            </Stack>
          </Box>
        </>
      )}
    </div>
  );
};

export default Tickets;