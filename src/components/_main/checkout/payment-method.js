'use client';
import React from 'react';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import styles from './checkout.module.css';

export default function PaymentMethod({ checked, onChangeSame }) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <div className={styles.sectionTitle}>
          <span className={styles.number}>3</span>
          <h2>Payment method</h2>
        </div>
      </div>

      <div className={styles.sectionBody}>
        <label className={styles.option}>
          <input type="radio" name="payment-method" checked onChange={() => {}} />
          <span className={styles.paymark}>
            <CreditCardOutlinedIcon sx={{ fontSize: 17 }} />
          </span>
          <span>
            <strong>Credit or debit card</strong>
            <small>Secure payment by Stripe. You enter card details on the next step.</small>
          </span>
        </label>

        <label className={styles.check}>
          <input type="checkbox" checked={!checked} onChange={(e) => onChangeSame(e.target.checked)} />
          Billing address matches delivery
        </label>
      </div>
    </section>
  );
}