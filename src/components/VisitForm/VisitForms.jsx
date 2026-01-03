import React, { useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ListTree } from 'lucide-react';
import BaseTable from '../../global/BaseTable';
import Model from '../../global/Model';
import ConfirmDialog from '../../global/ConfirmDialog';
import { useVisitForms, useConfirmDialog } from '../../hooks';
import { VISIT_FORM_CONFIG } from '../../constants/formConfigs';
import Button from '@mui/material/Button';

const VisitForms = () => {
  const { 
    visitForms, 
    isLoading, 
    error, 
    isAuthenticated, 
    manageVisitForm, 
    deleteVisitForm, 
    mutate 
  } = useVisitForms();

  const { dialogProps, showConfirm } = useConfirmDialog();

  // Handle form submission (create or update)
  const handleSubmit = useCallback(async (formData, isEdit) => {
    await manageVisitForm(formData, isEdit);
  }, [manageVisitForm]);

  // Handle delete with confirmation dialog
  const handleDelete = useCallback((id, name) => {
    showConfirm({
      title: 'Delete Visit Form',
      message: `Are you sure you want to delete "${name}"? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      severity: 'error',
      onConfirm: async () => {
        await deleteVisitForm(id);
      },
    });
  }, [deleteVisitForm, showConfirm]);

  // Table columns configuration
  const columns = useMemo(() => [
    { 
      accessorKey: 'id', 
      header: "ID", 
      size: 80 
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
      accessorKey: 'questionNo', 
      header: "Question No", 
      size: 100 
    },
    {
      accessorKey: 'detailCount',
      header: "Details Count",
      size: 120,
      Cell: ({ row }) => (
        <span style={{ 
          fontWeight: 500,
          color: row.original.details?.length > 0 ? '#2e7d32' : '#666'
        }}>
          {row.original.details?.length || 0} details
        </span>
      ),
    },
    {
      accessorKey: 'actions',
      header: 'Actions',
      columnDefType: "display",
      size: 200,
      Cell: ({ row }) => (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Edit Visit Form */}
          <Model
            config={VISIT_FORM_CONFIG}
            initialData={row.original}
            onSubmit={handleSubmit}
            isEdit
            modalWidth={600}
          />
          
          {/* View/Manage Details */}
          <Link to={`/visit-forms/${row.original.id}/details`}>
            <Button 
              size="small" 
              variant="contained" 
              color="info"
              startIcon={<ListTree size={14} />}
            >
              Details
            </Button>
          </Link>
          
          {/* Delete Visit Form */}
          <button 
            onClick={() => handleDelete(row.original.id, row.original.englishName || row.original.name)}
            title="Delete"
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
  ], [handleSubmit, handleDelete]);

  // Handle authentication check
  if (!isAuthenticated) {
    return <div>No authentication token available</div>;
  }

  // Handle error
  if (error) {
    return (
      <div>
        <div>❌ Error: {error.message}</div>
        <button onClick={() => mutate()}>Retry</button>
      </div>
    );
  }

  return (
    <div style={{ padding: '16px' }}>
      <h2 style={{ 
        margin: '16px 0', 
        fontSize: 'clamp(18px, 4vw, 24px)' 
      }}>
        Visit Forms Management
      </h2>

      <div style={{ marginBottom: 16 }}>
        <Model 
          config={VISIT_FORM_CONFIG} 
          onSubmit={handleSubmit} 
          modalWidth={600} 
        />
      </div>

      <BaseTable
        title="Visit Forms"
        tableData={visitForms}
        columns={columns}
        isLoading={isLoading}
        enablePagination={true}
        manualPagination={false}
        pageSize={10}
        enableSearch={true}
      />

      {/* Confirmation Dialog */}
      <ConfirmDialog {...dialogProps} />
    </div>
  );
};

export default VisitForms;

