import React, { useState } from 'react';
import moment from 'moment';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import styles from '../../styles/Ticket.module.css';
import '../../styles/AdminTicketCard.css'; // Global CSS for admin card with IDs
import styleuser from '../../styles/UserTicket.module.css';
// Time since component
const TimeSince = ({ date }) => {
  const currentDate = new Date();
  const pastDate = new Date(date);
  const timeDiff = currentDate - pastDate;
  
  const seconds = Math.floor(timeDiff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  return (
    <div dir="ltr" className={styleuser.timeSince}>
      <span>
        Time Since: {days} day{days !== 1 ? 's' : ''}, {hours % 24} hour{hours % 24 !== 1 ? 's' : ''}, and {minutes % 60} minute{minutes % 60 !== 1 ? 's' : ''} ago
      </span>
    </div>
  );
};

// Date display component
const DateDisplay = ({ date }) => {
  const dateObj = new Date(date);
  const day = dateObj.getDate();
  const monthName = dateObj.toLocaleString('default', { month: 'long' });
  
  return (
    <>
      <h2 className={styleuser.num}>{day}</h2>
      <p className={styleuser.day}>{monthName}</p>
    </>
  );
};

// Admin Card - Expandable 3D flip card (using IDs like original)
export const AdminTicketCard = ({ ticket, onViewDetails, isLoading = false }) => {
    const [active, setActive] = useState(false);
  
    return (
      <div
        id="cardContainer"
        style={{
          height: active ? 300 : 100,
          transition: "0.9s",
        }}
        onClick={() => setActive(!active)}
        className={ticket.isClosedText || ''}
      >
        <div id="firstDisplay">
          <p className={active ? styles.desc : styles.descnone}>
            Ticket Description: {ticket.ticketDescription}
          </p>
        </div>
        <div
          id="first"
          style={{
            transform: active
              ? "rotate3d(1, 0, 0, -180deg)"
              : "rotate3d(1, 0, 0, 0deg)",
            transitionDelay: active ? "0s" : "0.3s",
          }}
          className={ticket.isClosedText || ''}
        >
          <div id="firstTop" className={ticket.isClosedText || ''}>
            <div id="timecontainer">
              <p>Ticket Title: {ticket.ticketTitle}</p>
            </div>
          </div>
          <div id="firstBehind">
            <div id="firstBehindDisplay">
              <div id="firstBehindRow">
                <div id="detailLabel">
                  Confirmed?
                  <div id="detail">{ticket.isConfirmed ? "Yes" : "No"}</div>
                </div>
              </div>
              <div id="firstBehindRow">
                <div id="detailLabel">
                  Ticket Status
                  <div id="detail">{ticket.ticketStatusText}</div>
                </div>
              </div>
              <div id="firstBehindRow">
                <div id="detailLabel">
                  Taken By
                  <div id="detail">{ticket.takenBy || "-"}</div>
                </div>
                <div id="detailLabel">
                  Ticket Date
                  <div id="detail">{moment(ticket.ticketDate).format("lll")}</div>
                </div>
              </div>
            </div>
            <div
              id="second"
              style={{
                transform: active
                  ? "rotate3d(1, 0, 0, -180deg)"
                  : "rotate3d(1, 0, 0, 0deg)",
                transitionDelay: active ? "0.2s" : "0.2s",
              }}
            >
              <div id="secondTop" />
              <div id="secondBehind">
                <div id="secondBehindDisplay">
                  <div id="priceLabel">
                    Customer Name
                    <div id="price">{ticket.custName}</div>
                  </div>
                  <div id="priceLabel">
                    Customer Code
                    <div id="price">{ticket.custCode}</div>
                  </div>
                  <div id="priceLabel">
                    User Ticket
                    <div id="price">{ticket.userTicket}</div>
                  </div>
                </div>
                <div
                  id="third"
                  style={{
                    transform: active
                      ? "rotate3d(1, 0, 0, -180deg)"
                      : "rotate3d(1, 0, 0, 0deg)",
                    transitionDelay: active ? "0.4s" : "0s",
                  }}
                >
                  <div id="thirdTop" />
                  <div id="secondBehindBottom">
                    <button
                      id="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewDetails(ticket.id);
                      }}
                      disabled={isLoading}
                      style={{
                        opacity: isLoading ? 0.6 : 1,
                        cursor: isLoading ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {isLoading ? 'Opening...' : 'View Details'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

// User Card - Simple ticket style (no title until clicked)
export const UserTicketCard = ({ ticket, onOpenTicket, isLoading }) => {
  console.log(ticket);
  return (
    <div className={ticket.isTaken ? styleuser.itemtak : styleuser.item} key={ticket.id}>
      <div className={styleuser.item__right}>
        <DateDisplay date={ticket.ticketDate} />
        <span className={styleuser.up__border}></span>
        <span className={styleuser.down__border}></span>
      </div>
      
      <div className={styleuser.item__left}>
    
        
        <div className={styleuser.sce}>
          <div className={styleuser.icon}>
            <AccessTimeIcon />
          </div>
          <p className={styleuser.dateText}>
            {moment(ticket.ticketDate).format('LLLL')}
          </p>
        </div>
        
        <TimeSince date={ticket.ticketDate} />
        
        <div className={styleuser.fix}></div>
        
      
        
        <div className={styleuser.fix}></div>
        
        <button 
          className={styleuser.tickets}
          onClick={() => onOpenTicket(ticket.id)}
          disabled={isLoading}
        >
          {isLoading ? 'Opening...' : 'Open Tickets'}
        </button>
      </div>
    </div>
  );
};