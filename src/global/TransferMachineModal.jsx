import React, { useState, useMemo, useCallback } from 'react';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import { ArrowRightLeft } from 'lucide-react';
import { useTransferMachines } from '../hooks/useTransferMachines';

const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 500,
  maxWidth: '95vw',
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 3,
  borderRadius: 2,
  maxHeight: '90vh',
  overflowY: 'auto',
};

const TransferMachineModal = ({ custCode, onSuccess }) => {
  const [open, setOpen] = useState(false);
  const [fromBranchId, setFromBranchId] = useState('');
  const [toBranchId, setToBranchId] = useState('');
  const [selectedMachines, setSelectedMachines] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { branches, isLoading, transferMachines } = useTransferMachines(custCode);

  // Get machines for selected source branch
  const sourceBranch = useMemo(() => 
    branches.find(b => b.branchId === fromBranchId),
    [branches, fromBranchId]
  );

  const availableMachines = sourceBranch?.machines || [];

  // Filter destination branches (exclude source)
  const destinationBranches = useMemo(() => 
    branches.filter(b => b.branchId !== fromBranchId),
    [branches, fromBranchId]
  );

  const handleOpen = useCallback(() => {
    setOpen(true);
    setFromBranchId('');
    setToBranchId('');
    setSelectedMachines([]);
    setError('');
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
    setError('');
  }, []);

  const handleFromBranchChange = useCallback((value) => {
    setFromBranchId(value);
    setSelectedMachines([]); // Reset selections when source changes
    setToBranchId(''); // Reset destination
  }, []);

  const handleMachineToggle = useCallback((machineId) => {
    setSelectedMachines(prev => 
      prev.includes(machineId)
        ? prev.filter(id => id !== machineId)
        : [...prev, machineId]
    );
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedMachines.length === availableMachines.length) {
      setSelectedMachines([]);
    } else {
      setSelectedMachines(availableMachines.map(m => m.machineId));
    }
  }, [selectedMachines, availableMachines]);

  const handleSubmit = useCallback(async () => {
    setError('');
    setIsSubmitting(true);

    try {
      await transferMachines(fromBranchId, toBranchId, selectedMachines);
      if (onSuccess) onSuccess();
      handleClose();
    } catch (err) {
      setError(err.message || 'Transfer failed');
    } finally {
      setIsSubmitting(false);
    }
  }, [fromBranchId, toBranchId, selectedMachines, transferMachines, onSuccess, handleClose]);

  const isValid = fromBranchId && toBranchId && selectedMachines.length > 0;

  return (
    <>
      <Button 
        variant="outlined" 
        onClick={handleOpen}
        startIcon={<ArrowRightLeft size={18} />}
      >
        Transfer Machines
      </Button>

      <Modal open={open} onClose={handleClose}>
        <Box sx={modalStyle}>
          <h3 style={{ marginTop: 0, marginBottom: 24, textAlign: 'center' }}>
            Transfer Machines
          </h3>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              {/* Source Branch */}
              <TextField
                select
                label="From Branch"
                value={fromBranchId}
                onChange={(e) => handleFromBranchChange(e.target.value)}
                fullWidth
                size="small"
                sx={{ mb: 2 }}
              >
                <MenuItem value="">Select source branch...</MenuItem>
                {branches.map((branch) => (
                  <MenuItem 
                    key={branch.branchId} 
                    value={branch.branchId}
                    disabled={branch.machines.length === 0}
                  >
                    {branch.branchName} ({branch.machines.length} machines)
                  </MenuItem>
                ))}
              </TextField>

              {/* Machines to transfer */}
              {fromBranchId && (
                <Box sx={{ mb: 2, p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <strong>Select Machines:</strong>
                    {availableMachines.length > 0 && (
                      <Button size="small" onClick={handleSelectAll}>
                        {selectedMachines.length === availableMachines.length ? 'Deselect All' : 'Select All'}
                      </Button>
                    )}
                  </Box>

                  {availableMachines.length === 0 ? (
                    <Box sx={{ color: 'text.secondary', textAlign: 'center', py: 2 }}>
                      No machines in this branch
                    </Box>
                  ) : (
                    <Box sx={{ maxHeight: 200, overflowY: 'auto' }}>
                      {availableMachines.map((machine) => (
                        <FormControlLabel
                          key={machine.machineId}
                          control={
                            <Checkbox
                              checked={selectedMachines.includes(machine.machineId)}
                              onChange={() => handleMachineToggle(machine.machineId)}
                              size="small"
                            />
                          }
                          label={
                            <span>
                              {machine.machineName} 
                              <span style={{ color: '#666', fontSize: 12, marginLeft: 8 }}>
                                ({machine.typeName} - {machine.machineSerial})
                              </span>
                            </span>
                          }
                          sx={{ display: 'block', mb: 0.5 }}
                        />
                      ))}
                    </Box>
                  )}
                </Box>
              )}

              {/* Destination Branch */}
              <TextField
                select
                label="To Branch"
                value={toBranchId}
                onChange={(e) => setToBranchId(e.target.value)}
                fullWidth
                size="small"
                disabled={!fromBranchId}
                sx={{ mb: 3 }}
              >
                <MenuItem value="">Select destination branch...</MenuItem>
                {destinationBranches.map((branch) => (
                  <MenuItem key={branch.branchId} value={branch.branchId}>
                    {branch.branchName}
                  </MenuItem>
                ))}
              </TextField>

              {/* Actions */}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                <Button variant="outlined" onClick={handleClose} disabled={isSubmitting}>
                  Cancel
                </Button>
                <Button 
                  variant="contained" 
                  onClick={handleSubmit} 
                  disabled={!isValid || isSubmitting}
                >
                  {isSubmitting ? 'Transferring...' : `Transfer ${selectedMachines.length} Machine(s)`}
                </Button>
              </Box>
            </>
          )}
        </Box>
      </Modal>
    </>
  );
};

export default React.memo(TransferMachineModal);