import React, { useMemo, useCallback, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Trash2, Plus, Edit } from 'lucide-react';
import BaseTable from '../../global/BaseTable';
import ConfirmDialog from '../../global/ConfirmDialog';
import { useVisitForms, useConfirmDialog } from '../../hooks';
import { Modal, Box, TextField, MenuItem, Button as MuiButton } from '@mui/material';
import { toast } from 'react-toastify';

const VisitFormDetails = () => {
  const { id } = useParams();
  const { visitForms, questionTypes, typesLoading, addVisitFormDetails, manageDetail, deleteDetail, mutate } = useVisitForms();
  const { dialogProps, showConfirm } = useConfirmDialog();
  
  // State for add details modal
  const [modalOpen, setModalOpen] = useState(false);
  const [newDetails, setNewDetails] = useState([{
    name: '',
    englishName: '',
    codeType: 1
  }]);

  // State for edit detail modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingDetail, setEditingDetail] = useState(null);

  // Find current visit form
  const visitForm = useMemo(() => 
    visitForms?.find(form => form.id === parseInt(id)),
    [visitForms, id]
  );

  const details = visitForm?.details || [];

  // Add new detail field to form
  const addDetailField = useCallback(() => {
    setNewDetails(prev => [...prev, { name: '', englishName: '', codeType: 1 }]);
  }, []);

  // Remove detail field from form
  const removeDetailField = useCallback((index) => {
    setNewDetails(prev => prev.filter((_, i) => i !== index));
  }, []);

  // Update detail field value
  const updateDetailField = useCallback((index, field, value) => {
    setNewDetails(prev => prev.map((detail, i) => 
      i === index ? { ...detail, [field]: value } : detail
    ));
  }, []);

  // Handle submit new details
  const handleSubmitDetails = useCallback(async (e) => {
    e.preventDefault();
    
    // Validate all fields are filled
    const isValid = newDetails.every(detail => 
      detail.name.trim() && detail.englishName.trim() && detail.codeType
    );
    
    if (!isValid) {
      toast.error('Please fill all fields');
      return;
    }

    try {
      await addVisitFormDetails(parseInt(id), newDetails);
      setModalOpen(false);
      setNewDetails([{ name: '', englishName: '', codeType: 1 }]);
    } catch (error) {
      // Error handled by hook
    }
  }, [id, newDetails, addVisitFormDetails]);

  // Handle edit detail
  const handleEditDetail = useCallback((detail) => {
    setEditingDetail({
      detailId: detail.detailId,
      name: detail.name,
      englishName: detail.englishName,
      parentId: parseInt(id),
      codeType: detail.codeType,
    });
    setEditModalOpen(true);
  }, [id]);

  // Handle update detail
  const handleUpdateDetail = useCallback(async (e) => {
    e.preventDefault();
    
    if (!editingDetail.name.trim() || !editingDetail.englishName.trim()) {
      toast.error('Please fill all fields');
      return;
    }

    try {
      await manageDetail(editingDetail);
      setEditModalOpen(false);
      setEditingDetail(null);
    } catch (error) {
      // Error handled by hook
    }
  }, [editingDetail, manageDetail]);

  // Handle delete detail with confirmation
  const handleDeleteDetail = useCallback((detailId, detailName) => {
    showConfirm({
      title: 'Delete Detail',
      message: `Are you sure you want to delete "${detailName}"? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      severity: 'error',
      onConfirm: async () => {
        await deleteDetail(detailId);
      },
    });
  }, [deleteDetail, showConfirm]);

  // Table columns configuration
  const columns = useMemo(() => [
    { 
      accessorKey: 'detailId', 
      header: "Detail ID", 
      size: 100 
    },
    { 
      accessorKey: 'name', 
      header: "Name (Arabic)", 
      size: 150 
    },
    { 
      accessorKey: 'englishName', 
      header: "English Name", 
      size: 150 
    },
    { 
      accessorKey: 'codeTypeName', 
      header: "Question Type", 
      size: 150,
      Cell: ({ row }) => (
        <span style={{ 
          padding: '4px 8px',
          borderRadius: '4px',
          backgroundColor: '#e3f2fd',
          color: '#1976d2',
          fontSize: '13px',
          fontWeight: '500'
        }}>
          {row.original.codeTypeName}
        </span>
      ),
    },
    {
      accessorKey: 'actions',
      header: 'Actions',
      columnDefType: "display",
      size: 150,
      Cell: ({ row }) => (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {/* Edit Detail */}
          <button 
            onClick={() => handleEditDetail(row.original)}
            title="Edit Detail"
            style={{ 
              padding: '4px 8px', 
              background: '#1976d2', 
              color: 'white', 
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Edit size={16} />
          </button>

          {/* Delete Detail */}
          <button 
            onClick={() => handleDeleteDetail(row.original.detailId, row.original.englishName || row.original.name)}
            title="Delete Detail"
            style={{ 
              padding: '4px 8px', 
              background: '#d32f2f', 
              color: 'white', 
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ], [handleEditDetail, handleDeleteDetail]);

  if (!visitForm) {
    return (
      <div style={{ padding: '16px' }}>
        <Link to="/visit-forms" style={{ marginBottom: 16, display: 'inline-block' }}>
          ← Back to Visit Forms
        </Link>
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          Visit form not found
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '16px' }}>
      <Link to="/visit-forms" style={{ marginBottom: 16, display: 'inline-block' }}>
        ← Back to Visit Forms
      </Link>

      <h2 style={{ 
        margin: '16px 0', 
        fontSize: 'clamp(18px, 4vw, 24px)' 
      }}>
        Details for: {visitForm.englishName}
      </h2>

      <div style={{ 
        marginBottom: 16, 
        padding: '16px', 
        backgroundColor: '#f5f5f5', 
        borderRadius: '8px',
        display: 'flex',
        gap: '20px',
        flexWrap: 'wrap'
      }}>
        <div>
          <strong>ID:</strong> {visitForm.id}
        </div>
        <div>
          <strong>Name:</strong> {visitForm.name}
        </div>
        <div>
          <strong>Question No:</strong> {visitForm.questionNo}
        </div>
        <div>
          <strong>Details Count:</strong> {details.length}
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <MuiButton 
          variant="contained" 
          color="primary"
          startIcon={<Plus size={18} />}
          onClick={() => setModalOpen(true)}
        >
          Add Details
        </MuiButton>
      </div>

      <BaseTable
        title="Question Details"
        tableData={details}
        columns={columns}
        isLoading={!visitForms}
        enablePagination={true}
        manualPagination={false}
        pageSize={10}
        enableSearch={true}
      />

      {/* Add Details Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: { xs: '90%', sm: '80%', md: 700 },
            maxWidth: '700px',
            maxHeight: '90vh',
            overflow: 'auto',
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: { xs: 2, sm: 3, md: 4 },
            borderRadius: 2,
          }}
        >
          <h3 style={{ marginTop: 0 }}>Add Question Details</h3>
          <form onSubmit={handleSubmitDetails}>
            {newDetails.map((detail, index) => (
              <div 
                key={index} 
                style={{ 
                  marginBottom: '20px', 
                  padding: '16px', 
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                  position: 'relative'
                }}
              >
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  marginBottom: '12px'
                }}>
                  <strong>Detail #{index + 1}</strong>
                  {newDetails.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeDetailField(index)}
                      style={{
                        background: '#d32f2f',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        padding: '4px 8px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center'
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                <TextField
                  label="Name (Arabic)"
                  value={detail.name}
                  onChange={(e) => updateDetailField(index, 'name', e.target.value)}
                  fullWidth
                  required
                  sx={{ mb: 2 }}
                />

                <TextField
                  label="English Name"
                  value={detail.englishName}
                  onChange={(e) => updateDetailField(index, 'englishName', e.target.value)}
                  fullWidth
                  required
                  sx={{ mb: 2 }}
                />

                <TextField
                  select
                  label="Question Type"
                  value={detail.codeType}
                  onChange={(e) => updateDetailField(index, 'codeType', e.target.value)}
                  fullWidth
                  required
                  disabled={typesLoading}
                >
                  {questionTypes.map((type) => (
                    <MenuItem key={type.type} value={type.type}>
                      {type.typeName}
                    </MenuItem>
                  ))}
                </TextField>
              </div>
            ))}

            <MuiButton
              type="button"
              variant="outlined"
              startIcon={<Plus size={18} />}
              onClick={addDetailField}
              sx={{ mb: 2 }}
            >
              Add Another Detail
            </MuiButton>

            <div style={{ display: 'flex', gap: '10px' }}>
              <MuiButton 
                type="submit" 
                variant="contained" 
                color="success"
              >
                Save All Details
              </MuiButton>
              <MuiButton 
                type="button" 
                variant="outlined" 
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </MuiButton>
            </div>
          </form>
        </Box>
      </Modal>

      {/* Edit Detail Modal */}
      <Modal open={editModalOpen} onClose={() => setEditModalOpen(false)}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: { xs: '90%', sm: '80%', md: 600 },
            maxWidth: '600px',
            maxHeight: '90vh',
            overflow: 'auto',
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: { xs: 2, sm: 3, md: 4 },
            borderRadius: 2,
          }}
        >
          <h3 style={{ marginTop: 0 }}>Edit Question Detail</h3>
          {editingDetail && (
            <form onSubmit={handleUpdateDetail}>
              <TextField
                label="Name (Arabic)"
                value={editingDetail.name}
                onChange={(e) => setEditingDetail({ ...editingDetail, name: e.target.value })}
                fullWidth
                required
                sx={{ mb: 2 }}
              />

              <TextField
                label="English Name"
                value={editingDetail.englishName}
                onChange={(e) => setEditingDetail({ ...editingDetail, englishName: e.target.value })}
                fullWidth
                required
                sx={{ mb: 2 }}
              />

              <TextField
                select
                label="Question Type"
                value={editingDetail.codeType}
                onChange={(e) => setEditingDetail({ ...editingDetail, codeType: e.target.value })}
                fullWidth
                required
                disabled={typesLoading}
                sx={{ mb: 2 }}
              >
                {questionTypes.map((type) => (
                  <MenuItem key={type.type} value={type.type}>
                    {type.typeName}
                  </MenuItem>
                ))}
              </TextField>

              <div style={{ display: 'flex', gap: '10px' }}>
                <MuiButton 
                  type="submit" 
                  variant="contained" 
                  color="primary"
                >
                  Update Detail
                </MuiButton>
                <MuiButton 
                  type="button" 
                  variant="outlined" 
                  onClick={() => setEditModalOpen(false)}
                >
                  Cancel
                </MuiButton>
              </div>
            </form>
          )}
        </Box>
      </Modal>

      {/* Confirmation Dialog */}
      <ConfirmDialog {...dialogProps} />
    </div>
  );
};

export default VisitFormDetails;

