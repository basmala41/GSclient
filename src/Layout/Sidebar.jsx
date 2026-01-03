import React from "react";
import {
  HardDrive,
  Palette,
  Bandage,
  Split,
  CircleQuestionMark,
  ListOrdered,
  Users,
  Ticket,
  BellRing,
  BadgePlus,
  ClipboardList
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import styles from "../styles/sidebar.module.css";
import { toast, ToastContainer } from "react-toastify"; // Make sure you have this import


const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();


  const sections = [
    {
      title: "Basic Data",
      items: [
        { icon: Users, label: "Clients", path: "/Clients" },
        { icon: Ticket, label: "Ticket", path: "/Ticket" },
        { icon: CircleQuestionMark, label: "Complaints", path: "/Complaints" },
        { icon: ClipboardList, label: "Visit Forms", path: "/visit-forms" },
        { icon: BellRing, label: "Notifications", path: "/notifications" },
        { icon: CircleQuestionMark, label: "Help", path: "/help" },
        
      ],
    },
    
    
  ];

  const handleLinkClick = () => {
    // Close sidebar on mobile when a link is clicked
    if (onClose && window.innerWidth <= 768) {
      onClose();
    }
  };

  return (
    <div className={`${styles.sidebar} ${isOpen ? styles.open : ''}`}>
      <nav className={styles.sidebarNav}>
        {sections.map((section, sectionIndex) => (
          <div key={sectionIndex} className={styles.section}>
            <p className={styles.sectionTitle}>{section.title}</p>
            {section.items.map((item, itemIndex) => {
              const Icon = item.icon;
              const isActive = item.path && location.pathname == item.path;

              // If item has an action instead of path, render as button
              if (item.action) {
                return (
                  <button
                    key={itemIndex}
                    onClick={() => {
                      item.action();
                      handleLinkClick();
                    }}
                    className={`${styles.navItem} ${styles.navButton}`}
                  >
                    <Icon size={20} />
                    {item.label}
                  </button>
                );
              }

              // Regular navigation item
              return (
                <Link
                  key={itemIndex}
                  to={item.path}
                  onClick={handleLinkClick}
                  className={`${styles.navItem} ${
                    isActive ? styles.navItemActive : ""
                  }`}
                >
                  <Icon size={20} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <ToastContainer/>
    </div>
  );
};

export default Sidebar;