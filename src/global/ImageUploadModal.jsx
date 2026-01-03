import React, { useState } from 'react';
import { Modal, Box, Button, TextField } from '@mui/material';
import { Upload, X } from 'lucide-react';
import { toast } from 'react-toastify';

/**
 * Reusable Image Upload Modal Component
 * @param {boolean} open - Modal open state
 * @param {function} onClose - Function to close modal
 * @param {function} onUpload - Function to handle upload (receives file)
 * @param {string} title - Modal title
 * @param {boolean} isUploading - Upload loading state
 */
const ImageUploadModal = ({ 
  open, 
  onClose, 
  onUpload, 
  title = 'Upload Image',
  isUploading = false 
}) => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
      
      setSelectedImage(file);
    }
  };

  // Handle upload
  const handleUpload = async () => {
    if (!selectedImage) {
      toast.error('Please select an image');
      return;
    }

    await onUpload(selectedImage);
    handleClose();
  };

  // Handle close and reset
  const handleClose = () => {
    setSelectedImage(null);
    setPreviewUrl(null);
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose}>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: '90%', sm: '80%', md: 500 },
          maxWidth: '500px',
          bgcolor: 'background.paper',
          boxShadow: 24,
          p: { xs: 2, sm: 3, md: 4 },
          borderRadius: 2,
        }}
      >
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '16px'
        }}>
          <h3 style={{ margin: 0 }}>{title}</h3>
          <button
            onClick={handleClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <X size={24} />
          </button>
        </div>
        
        <TextField
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          fullWidth
          sx={{ mb: 2 }}
          InputLabelProps={{ shrink: true }}
          label="Select Image"
        />

        {selectedImage && (
          <div style={{ marginBottom: 16 }}>
            <p style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>
              Selected: {selectedImage.name} ({(selectedImage.size / 1024).toFixed(2)} KB)
            </p>
            
            {previewUrl && (
              <div style={{ 
                border: '1px solid #ddd', 
                borderRadius: '8px', 
                padding: '8px',
                textAlign: 'center',
                maxHeight: '300px',
                overflow: 'auto'
              }}>
                <img 
                  src={previewUrl} 
                  alt="Preview" 
                  style={{ 
                    maxWidth: '100%', 
                    maxHeight: '250px',
                    borderRadius: '4px'
                  }} 
                />
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px' }}>
          <Button 
            onClick={handleUpload}
            variant="contained"
            color="primary"
            disabled={!selectedImage || isUploading}
            startIcon={<Upload size={18} />}
            fullWidth
          >
            {isUploading ? 'Uploading...' : 'Upload Image'}
          </Button>
          <Button 
            onClick={handleClose}
            variant="outlined"
            disabled={isUploading}
          >
            Cancel
          </Button>
        </div>
      </Box>
    </Modal>
  );
};

export default ImageUploadModal;

