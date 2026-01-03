import React from 'react';
import moment from 'moment';
import styles from '../../styles/Complaints.module.css';

export const ComplaintCard = ({ complaint, onClick }) => {
  const { id, name, createdDate, isClosed, docTitle, docDescription } = complaint;

  return (
    <div
      className={isClosed ? styles.card__close : styles.card}
      onClick={() => onClick(complaint)}
      key={id}
    >
      <div className={styles.top}>
        <p className={styles.top__name}>
          <span className={isClosed ? styles.red : styles.green}></span>
          <span>{name}</span>
        </p>
        <div>
          <p className={styles.date}>
            {moment(createdDate).format('lll')}
          </p>
        </div>
      </div>
      
      <div className={styles.center}>
        <p>docTitle : {docTitle}</p>
        <div>
          <span>docDescription : </span>
          <span className={styles.center__desc}>{docDescription}</span>
        </div>
      </div>
    </div>
  );
};

