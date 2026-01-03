import React, { useMemo, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { X } from 'lucide-react';
import BaseTable from '../../global/BaseTable';
import Model from '../../global/Model';
import ConfirmDialog from '../../global/ConfirmDialog';
import { useBranches, useConfirmDialog } from '../../hooks';
import { BRANCH_FORM_CONFIG } from '../../constants/formConfigs';
import Button from "@mui/material/Button";
import TransferMachineModal from '../../global/TransferMachineModal';

const Branches = () => {
  const { custCode } = useParams();
  const { data: branches, error, isLoading, isAuthenticated, manageBranch, closeBranch, mutate } = useBranches(custCode);
  const { dialogProps, showConfirm } = useConfirmDialog();

  const handleSubmit = useCallback(async (formData, isEdit) => {
    await manageBranch(formData, isEdit);
  }, [manageBranch]);

  const handleCloseBranch = useCallback((branchId, branchName) => {
    showConfirm({
      title: 'Close Branch',
      message: `Are you sure you want to close branch "${branchName}"? This action cannot be undone.`,
      confirmText: 'Close Branch',
      cancelText: 'Cancel',
      severity: 'error',
      onConfirm: async () => {
        await closeBranch(branchId);
      },
    });
  }, [closeBranch, showConfirm]);

  const columns = useMemo(() => [
    { accessorKey: 'branchCode', header: "Code", size: 80 },
    { accessorKey: 'branchName', header: "Branch Name", size: 150 },
    { accessorKey: 'branchAddress', header: "Address", size: 150 },
    { accessorKey: 'branchTele', header: "Telephone", size: 120 },
    { accessorKey: 'branchMobile', header: "Mobile", size: 120 },
    { accessorKey: 'branchMangerName', header: "Manager", size: 120 },
    {
      accessorKey: 'closeFlage',
      header: "Status",
      size: 80,
      Cell: ({ row }) => (
        <span style={{ 
          color: row.original.closeFlage ? '#d32f2f' : '#2e7d32',
          fontWeight: 500 
        }}>
          {row.original.closeFlage ? 'Closed' : 'Active'}
        </span>
      ),
    },
    {
      accessorKey: 'actions',
      header: 'Actions',
      columnDefType: "display",
      size: 220,
      Cell: ({ row }) => (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {/* Edit Branch */}
          <Model
            config={BRANCH_FORM_CONFIG}
            initialData={row.original}
            onSubmit={handleSubmit}
            isEdit
            modalWidth={800}
          />
          
          {/* View Machines */}
          <Link to={`/Clients/${custCode}/branches/${row.original.id}/machines`}>
            <Button size="small" variant="contained">Machines</Button>
          </Link>
          
          {/* Close Branch */}
          {!row.original.closeFlage && (
            <Button size="small" variant="contained" color="error" onClick={() => handleCloseBranch(row.original.id, row.original.branchName)}>
              <X size={14} /> Close
            </Button>
          )}
        </div>
      ),
    },
  ], [handleSubmit, custCode, handleCloseBranch]);

  if (!isAuthenticated) return <div>No authentication token available</div>;
  if (error) return (
    <div>
      <div>❌ Error: {error.message}</div>
      <button onClick={() => mutate()}>Retry</button>
    </div>
  );

  return (
    <div style={{ padding: '16px' }}>
      <Link to="/Clients" style={{ marginBottom: 16, display: 'inline-block' }}>
        ← Back to Clients
      </Link>

      <h2 style={{ margin: '16px 0', fontSize: 'clamp(18px, 4vw, 24px)' }}>Branches for Client: {custCode}</h2>

      <div style={{ marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Model config={BRANCH_FORM_CONFIG} onSubmit={handleSubmit} modalWidth={800} />
        <TransferMachineModal custCode={custCode} onSuccess={mutate} />
      </div>

      <BaseTable
        title="Branches"
        tableData={branches || []}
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

export default Branches;