import React from 'react';
import { Modal, Box } from '@mui/material';
import moment from 'moment';
import styles from '../../styles/Ticket.module.css';

// Utility function to convert backend URLs
export const convertBackendUrl = (url) => {
  if (!url) return url;
  if (url.startsWith('http://213.212.245.79:5051/')) {
    return url.replace('http://213.212.245.79:5051/', 'https://api.geniussystem.net/');
  }
  return url;
};

// Reusable Modal Wrapper
export const ModalWrapper = ({ open, onClose, children, title }) => (
  <Modal open={open} onClose={onClose}>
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
      {title && <h3 className="mb-3">{title}</h3>}
      {children}
    </Box>
  </Modal>
);

// Media Section Component
export const MediaSection = ({ ticket }) => (
  <div className={styles.two}>
    {/* Images */}
    <h2>Images:</h2>
    <div className={styles.ticketPictures}>
      {(ticket?.ticketPictures || []).length > 0 ? (
        ticket.ticketPictures.map((pic) => (
          <div key={pic.id}>
            <img alt="Ticket" src={convertBackendUrl(pic.fileLink)} />
          </div>
        ))
      ) : (
        <p style={{ color: '#999', fontSize: '14px' }}>No images available</p>
      )}
    </div>

    <hr />

    {/* Videos */}
    <h2>Videos:</h2>
    {(ticket?.ticketVideos || []).length > 0 ? (
      ticket.ticketVideos.map((video) => (
        <div key={video.id} style={{ marginBottom: '15px' }}>
          <video width="100%" height="240" controls>
            <source src={convertBackendUrl(video.fileLink)} type="video/mp4" />
            <source src={convertBackendUrl(video.fileLink)} type="video/ogg" />
            Your browser does not support the video tag.
          </video>
        </div>
      ))
    ) : (
      <p style={{ color: '#999', fontSize: '14px' }}>No videos available</p>
    )}

    <hr />

    {/* Audio */}
    <h2>Audio:</h2>
    <div className={styles.ticketAudio}>
      {(ticket?.ticketVoices || []).length > 0 ? (
        ticket.ticketVoices.map((audio) => (
          <audio controls key={audio.id}>
            <source src={convertBackendUrl(audio.fileLink)} type="audio/mpeg" />
            Your browser does not support the audio element.
          </audio>
        ))
      ) : (
        <p style={{ color: '#999', fontSize: '14px' }}>No audio available</p>
      )}
    </div>
  </div>
);

// Status Badge Component
export const StatusBadge = ({ label, value, color = '#666' }) => (
  <p style={{ 
    margin: '8px 0',
    fontSize: '15px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  }}>
    <strong>{label}:</strong>
    <span style={{ 
      color: color,
      fontWeight: '500',
      padding: '2px 8px',
      borderRadius: '4px',
      backgroundColor: `${color}15`
    }}>
      {value}
    </span>
  </p>
);

// Ticket Info Grid Component
export const TicketInfoGrid = ({ ticket }) => (
  <div className={styles.wrapper}>
    {/* Title */}
    <div className={styles.one}>
      <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: '600', color: '#333' }}>
        Ticket Title
      </h3>
      <p style={{ margin: 0, fontSize: '15px', lineHeight: '1.6' }}>
        {ticket?.ticketTitle || '-'}
      </p>
    </div>

    {/* Media Section */}
    <MediaSection ticket={ticket} />

    {/* Description */}
    <div className={styles.three}>
      <h3>Description:</h3>
      <p>{ticket?.ticketDescription || 'No description provided'}</p>
    </div>

    {/* Date */}
    <div className={styles.four}>
      <StatusBadge 
        label="Ticket Date" 
        value={ticket?.ticketDate ? moment(ticket.ticketDate).format('LLL') : '-'} 
        color="#1976d2"
      />
    </div>

    {/* Status Information */}
    <div className={`${styles.five} five`}>
      <div>
        <StatusBadge 
          label="Status" 
          value={ticket?.closedText || 'Open'} 
          color={ticket?.isClosed ? '#d32f2f' : '#2e7d32'}
        />
        <StatusBadge 
          label="Confirmed" 
          value={ticket?.confirmeText || 'Pending'} 
          color={ticket?.isConfirmed ? '#2e7d32' : '#ff9800'}
        />
        {ticket?.ticketStatuses?.ticketStatusName && (
          <StatusBadge 
            label="Current Status" 
            value={ticket.ticketStatuses.ticketStatusName} 
            color="#1976d2"
          />
        )}
      </div>
    </div>

    {/* User and Customer Info */}
    <div className={styles.six}>
      <div className={styles.right}>
        <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#666' }}>User Information</h4>
        <StatusBadge label="User" value={ticket?.userTicket || '-'} color="#1976d2" />
        <StatusBadge label="Mobile" value={ticket?.userMobile || '-'} color="#1976d2" />
      </div>
      <div>
        <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#666' }}>Customer Information</h4>
        <StatusBadge label="Code" value={ticket?.custCode || '-'} color="#9c27b0" />
        <StatusBadge label="Name" value={ticket?.custName || '-'} color="#9c27b0" />
      </div>
    </div>
  </div>
);

