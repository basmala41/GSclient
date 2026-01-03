import React, { useMemo, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Trash2, Power } from 'lucide-react';
import BaseTable from '../../global/BaseTable';
import Model from '../../global/Model';
import ConfirmDialog from '../../global/ConfirmDialog';
import { useBranches, useMachines, useConfirmDialog } from '../../hooks';
import { MACHINE_FORM_CONFIG } from '../../constants/formConfigs';

const Machines = () => {
  const { custCode, branchId } = useParams();
  const { data: branches, mutate } = useBranches(custCode);
  const { manageMachine, deleteMachine, toggleMachineStatus, isAuthenticated } = useMachines(parseInt(branchId), mutate);
  const { dialogProps, showConfirm } = useConfirmDialog();

  const branch = useMemo(() => 
    branches?.find(b => b.id === parseInt(branchId)),
    [branches, branchId]
  );

  const machines = branch?.machineDetails || [];

  const handleSubmit = useCallback(async (formData, isEdit) => {
    console.log(formData)
    await manageMachine(formData, isEdit);
  }, [manageMachine]);

  const handleDeleteMachine = useCallback((machineId, machineName) => {
    showConfirm({
      title: 'Delete Machine',
      message: `Are you sure you want to delete machine "${machineName}"? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      severity: 'error',
      onConfirm: async () => {
        await deleteMachine(machineId);
      },
    });
  }, [deleteMachine, showConfirm]);

  const columns = useMemo(() => [
    { accessorKey: 'machineName', header: "Machine Name", size: 150 },
    { accessorKey: 'machineSerial', header: "Serial", size: 120 },
    { accessorKey: 'machineOperatingSystem', header: "OS", size: 100 },
    { accessorKey: 'machineRam', header: "RAM", size: 80 },
    { accessorKey: 'machineHdd', header: "HDD", size: 80 },
    { accessorKey: 'machineProcessor', header: "Processor", size: 120 },
    {
      accessorKey: 'isActive',
      header: "Status",
      size: 80,
      Cell: ({ row }) => (
        <span style={{ 
          color: row.original.isActive ? '#2e7d32' : '#d32f2f',
          fontWeight: 500 
        }}>
          {row.original.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      accessorKey: 'isDeleted',
      header: "Deleted",
      size: 80,
      Cell: ({ row }) => (
        <span style={{ 
          color: row.original.isDeleted ? '#d32f2f' : '#2e7d32',
          fontWeight: 500 
        }}>
          {row.original.isDeleted ? 'Yes' : 'No'}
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
          {/* Edit Machine */}
          <Model
            config={MACHINE_FORM_CONFIG}
            initialData={row.original}
            onSubmit={handleSubmit}
            isEdit
            modalWidth={600}
          />
          
          {/* Toggle Status */}
          <button 
            onClick={() => toggleMachineStatus(row.original.machineId)}
            title={row.original.isActive ? 'Deactivate' : 'Activate'}
            style={{ 
              padding: '4px 8px', 
              background: row.original.isActive ? '#ff9800' : '#4caf50',
              color: 'white', 
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Power size={16} />
          </button>
          
          {/* Delete Machine */}
          {
            !row.original.isDeleted && (
              <button 
                onClick={() => handleDeleteMachine(row.original.machineId, row.original.machineName)}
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
          )}
        </div>
      ),
    },
  ], [handleSubmit, toggleMachineStatus, handleDeleteMachine]);

  if (!isAuthenticated) return <div>No authentication token available</div>;

  return (
    <div style={{ padding: '16px' }}>
      <Link to={`/Clients/${custCode}/branches`} style={{ marginBottom: 16, display: 'inline-block' }}>
        ← Back to Branches
      </Link>

      <h2 style={{ margin: '5px 0', fontSize: 'clamp(18px, 4vw, 24px)' }}>
        Machines for Branch: {branch?.branchName || branchId}
      </h2>

      <div style={{ marginBottom: 16, textAlign: 'right' }}>
        <Model config={MACHINE_FORM_CONFIG} onSubmit={handleSubmit} modalWidth={600} />
      </div>

      <BaseTable
        title="Machines"
        tableData={machines}
        columns={columns}
        isLoading={!branches}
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

export default Machines;