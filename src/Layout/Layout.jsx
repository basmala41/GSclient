import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { Routes, Route } from 'react-router-dom';
import Header from './Header';
import styles from '../styles/sidebar.module.css';
  import Clients from '../components/Clients/Clients';
  import Branches from '../components/Clients/Branches';
  import Machines from '../components/Clients/Machines';
  import Tickets from '../components/Tickets/Tickets';
  import TicketDetails from '../components/Tickets/TicketDetails';
  import Complaints from '../components/Complaints/Complaints';
  import VisitForms from '../components/VisitForm/VisitForms';
  import VisitFormDetails from '../components/VisitForm/VisitFormDetails';
  import Notifications from '../components/Notifications/Notifications';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className={styles.container}>
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
      
      {/* Overlay for mobile */}
      <div 
        className={`${styles.overlay} ${sidebarOpen ? styles.active : ''}`}
        onClick={closeSidebar}
      />
      
      <div className={styles.mainContent}>
        <Header onMenuClick={toggleSidebar} />
        <Routes>
              <Route path="/" element={<div>Home</div>} />



<Route path="/Clients" element={<Clients />} />
<Route path="/Clients/:custCode/branches" element={<Branches />} />
<Route path="/Clients/:custCode/branches/:branchId/machines" element={<Machines />} />   
<Route path="/Ticket" element={<Tickets />} />
<Route path="/tickets-details/:id" element={<TicketDetails />} />
<Route path="/Complaints" element={<Complaints />} />
<Route path="/visit-forms" element={<VisitForms />} />
<Route path="/visit-forms/:id/details" element={<VisitFormDetails />} />
<Route path="/notifications" element={<Notifications />} />
     </Routes>
      </div>
    </div>
  );
};

export default Layout;