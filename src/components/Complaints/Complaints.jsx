import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pagination, Stack, CircularProgress, Modal, Box, TextField, Button } from '@mui/material';
import { toast } from 'react-toastify';
import { useComplaints } from '../../hooks';
import { ComplaintCard } from './ComplaintCard';
import styles from '../../styles/Complaints.module.css';

const Complaints = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [response, setResponse] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    complaints,
    lastPageNo,
    isLoading,
    respondToComplaint,
    mutate,
  } = useComplaints(page, 10);

  const handlePageChange = (event, value) => {
    setPage(value);
    navigate(`/complaints?page=${value}`);
  };

  const handleCardClick = (complaint) => {
    setSelectedComplaint(complaint);
    setResponse('');
    
    // Only open modal if complaint is not closed
    if (!complaint.isClosed) {
      setModalOpen(true);
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedComplaint(null);
    setResponse('');
  };

  const handleSubmitResponse = async (e) => {
    e.preventDefault();
    if (!response.trim() || !selectedComplaint) return;
    
    setIsSubmitting(true);
    try {
      await respondToComplaint(selectedComplaint.id, response);
      toast.success('تم إضافة الرد بنجاح');
      handleCloseModal();
      mutate();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'حدث خطأ أثناء إضافة الرد');
      console.error('Error responding to complaint:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </div>
    );
  }

  return (
    <div className={styles.homeContainer}>
        <div className={styles.complain__cards}>
          {complaints.map((complaint) => (
            <ComplaintCard
              key={complaint.id}
              complaint={complaint}
              onClick={handleCardClick}
            />
          ))}
        </div>

        {lastPageNo > 1 && (
          <div className="d-flex justify-content-center m-auto align-items-center mt-4 pagii">
            <Stack spacing={2}>
              <Pagination
                count={lastPageNo}
                page={page}
                onChange={handlePageChange}
                variant="outlined"
                shape="rounded"
                color="primary"
              />
            </Stack>
          </div>
        )}

        {selectedComplaint && (
          <Modal
            open={modalOpen}
            onClose={handleCloseModal}
            aria-labelledby="complaint-response-modal"
          >
            <Box
              sx={{
                position: 'absolute',
                top: '45%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: { xs: '90%', sm: '85%', md: 800 },
                maxWidth: '800px',
                maxHeight: '90vh',
                overflow: 'auto',
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: { xs: 2, sm: 3, md: 4 },
                borderRadius: 2,
              }}
            >
              <div className={styles.modal__res}>
                <h2>الرد علي الشكوي</h2>
                <form onSubmit={handleSubmitResponse}>
                  <TextField
                    label="الرد علي الشكوي"
                    multiline
                    rows={3}
                    fullWidth
                    value={response}
                    onChange={(e) => setResponse(e.target.value)}
                    disabled={isSubmitting}
                    required
                    className={styles.resp}
                    sx={{ mb: 2 }}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={isSubmitting || !response.trim()}
                  >
                    {isSubmitting ? 'جاري الإضافة...' : 'اضافة'}
                  </Button>
                </form>
              </div>
            </Box>
          </Modal>
        )}
    </div>
  );
};

export default Complaints;

