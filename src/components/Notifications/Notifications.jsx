import React, { useMemo, useCallback, useState } from 'react';
import { Trash2, Image as ImageIcon, Eye } from 'lucide-react';
import { 
  BaseTable, 
  Model, 
  ConfirmDialog, 
  ImageUploadModal, 
  ImagePreviewModal 
} from '../../global';
import { useNotifications, useConfirmDialog } from '../../hooks';
import { NOTIFICATION_CONFIG } from '../../constants/formConfigs';

const Notifications = () => {
  const { 
    notifications, 
    notificationTypes,
    isLoading, 
    error, 
    isAuthenticated, 
    manageNotification, 
    deleteNotification,
    addNotificationImage,
    mutate 
  } = useNotifications();

  const { dialogProps, showConfirm } = useConfirmDialog();

  // State for image upload modal
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [selectedNotificationId, setSelectedNotificationId] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // State for image preview modal
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  // Handle form submission (create or update)
  const handleSubmit = useCallback(async (formData, isEdit) => {
    const result = await manageNotification(formData, isEdit);
    
    // If creating a new notification, offer to upload image
    if (!isEdit && result?.id) {
      showConfirm({
        title: 'Add Image',
        message: 'Notification created successfully! Do you want to add an image?',
        confirmText: 'Yes, Add Image',
        cancelText: 'Skip',
        severity: 'info',
        onConfirm: () => {
          setSelectedNotificationId(result.id);
          setImageModalOpen(true);
        },
      });
    }
  }, [manageNotification, showConfirm]);

  // Handle delete with confirmation
  const handleDelete = useCallback((id, title) => {
    showConfirm({
      title: 'Delete Notification',
      message: `Are you sure you want to delete "${title}"? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      severity: 'error',
      onConfirm: async () => {
        await deleteNotification(id);
      },
    });
  }, [deleteNotification, showConfirm]);

  // Handle image upload
  const handleImageUpload = async (imageFile) => {
    if (!selectedNotificationId) {
      return;
    }

    setIsUploading(true);
    try {
      await addNotificationImage(selectedNotificationId, imageFile);
      setImageModalOpen(false);
      setSelectedNotificationId(null);
    } catch (error) {
      // Error handled by hook
    } finally {
      setIsUploading(false);
    }
  };

  // Handle view image
  const handleViewImage = (imageUrl) => {
    setPreviewImage(imageUrl);
    setPreviewModalOpen(true);
  };

  // Get notification type value from label
  const getTypeValueFromLabel = (typeLabel) => {
    const type = notificationTypes.find(t => t.label === typeLabel);
    return type?.value || 1;
  };

  // Transform notification data for editing
  const transformNotificationForEdit = (notification) => {
    return {
      ...notification,
      notificationType: typeof notification.notificationType === 'string' 
        ? getTypeValueFromLabel(notification.notificationType)
        : notification.notificationType
    };
  };

  // Table columns configuration
  const columns = useMemo(() => [
    { 
      accessorKey: 'id', 
      header: "ID", 
      size: 70 
    },
    { 
      accessorKey: 'notificationTitle', 
      header: "Title", 
      size: 200,
      Cell: ({ row }) => (
        <div style={{ 
          maxWidth: '200px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          {row.original.notificationTitle}
        </div>
      ),
    },
    { 
      accessorKey: 'notificationBody', 
      header: "Body", 
      size: 250,
      Cell: ({ row }) => (
        <div style={{ 
          maxWidth: '250px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          {row.original.notificationBody}
        </div>
      ),
    },
    { 
      accessorKey: 'notificationType', 
      header: "Type", 
      size: 100,
      Cell: ({ row }) => (
        <span style={{ 
          padding: '4px 8px',
          borderRadius: '4px',
          backgroundColor: row.original.notificationType === 'Home' ? '#e8f5e9' : 
                          row.original.notificationType === 'Ticket' ? '#e3f2fd' : '#fff3e0',
          color: row.original.notificationType === 'Home' ? '#2e7d32' : 
                 row.original.notificationType === 'Ticket' ? '#1976d2' : '#e65100',
          fontSize: '13px',
          fontWeight: '500'
        }}>
          {row.original.notificationType}
        </span>
      ),
    },
    {
      accessorKey: 'hasImage',
      header: 'Image',
      size: 80,
      Cell: ({ row }) => (
        row.original.notificationLink ? (
          <button
            onClick={() => handleViewImage(row.original.notificationLink)}
            style={{
              padding: '4px 8px',
              background: '#4caf50',
              color: 'white',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
            title="View Image"
          >
            <Eye size={16} />
          </button>
        ) : (
          <span style={{ color: '#999', fontSize: '12px' }}>No image</span>
        )
      ),
    },
    {
      accessorKey: 'actions',
      header: 'Actions',
      columnDefType: "display",
      size: 200,
      Cell: ({ row }) => (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Edit Notification */}
          <Model
            config={NOTIFICATION_CONFIG}
            initialData={transformNotificationForEdit(row.original)}
            onSubmit={handleSubmit}
            isEdit
            modalWidth={600}
          />
          
          {/* Add/Update Image */}
          <button 
            onClick={() => {
              setSelectedNotificationId(row.original.id);
              setImageModalOpen(true);
            }}
            title="Add/Update Image"
            style={{ 
              padding: '4px 8px', 
              background: '#2196f3', 
              color: 'white', 
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <ImageIcon size={16} />
          </button>
          
          {/* Delete Notification */}
          <button 
            onClick={() => handleDelete(row.original.id, row.original.notificationTitle)}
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
  ], [handleSubmit, handleDelete, handleViewImage]);

  if (!isAuthenticated) {
    return <div>No authentication token available</div>;
  }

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
        Notifications Management
      </h2>

      <div style={{ marginBottom: 16 }}>
        <Model 
          config={NOTIFICATION_CONFIG} 
          onSubmit={handleSubmit} 
          modalWidth={600} 
        />
      </div>

      <BaseTable
        title="Notifications"
        tableData={notifications}
        columns={columns}
        isLoading={isLoading}
        enablePagination={true}
        manualPagination={false}
        pageSize={10}
        enableSearch={true}
      />

      {/* Image Upload Modal */}
      <ImageUploadModal
        open={imageModalOpen}
        onClose={() => {
          setImageModalOpen(false);
          setSelectedNotificationId(null);
        }}
        onUpload={handleImageUpload}
        title="Add/Update Notification Image"
        isUploading={isUploading}
      />

      {/* Image Preview Modal */}
      <ImagePreviewModal
        open={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        imageUrl={previewImage}
        title="Notification Image"
      />

      {/* Confirmation Dialog */}
      <ConfirmDialog {...dialogProps} />
    </div>
  );
};

export default Notifications;

