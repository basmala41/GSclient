import React from 'react';
import { Modal, Box } from '@mui/material';
import { X, Download } from 'lucide-react';

/**
 * Reusable Image Preview Modal Component
 * @param {boolean} open - Modal open state
 * @param {function} onClose - Function to close modal
 * @param {string} imageUrl - Image URL to preview
 * @param {string} title - Optional title for the image
 */
const ImagePreviewModal = ({ 
  open, 
  onClose, 
  imageUrl,
  title = 'Image Preview'
}) => {
  // Handle download
  const handleDownload = () => {
    if (imageUrl) {
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = imageUrl.split('/').pop() || 'image';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          maxWidth: '90vw',
          maxHeight: '90vh',
          bgcolor: 'background.paper',
          boxShadow: 24,
          p: 2,
          borderRadius: 2,
          overflow: 'auto',
        }}
      >
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '12px',
          gap: '16px'
        }}>
          <h3 style={{ margin: 0, fontSize: '18px' }}>{title}</h3>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={handleDownload}
              style={{
                background: '#2196f3',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                padding: '8px',
                display: 'flex',
                alignItems: 'center',
              }}
              title="Download Image"
            >
              <Download size={20} />
            </button>
            <button
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
              }}
              title="Close"
            >
              <X size={24} />
            </button>
          </div>
        </div>
        
        {imageUrl && (
          <img 
            src={imageUrl} 
            alt={title}
            style={{ 
              maxWidth: '100%', 
              maxHeight: '80vh',
              display: 'block',
              margin: '0 auto',
              borderRadius: '8px'
            }} 
          />
        )}
      </Box>
    </Modal>
  );
};

export default ImagePreviewModal;

