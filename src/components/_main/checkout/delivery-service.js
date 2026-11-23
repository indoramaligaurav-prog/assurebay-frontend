'use client';
import React, { useState } from 'react';
import { CircularProgress } from '@mui/material';
import styles from './checkout.module.css';
import { getItemKey, isAddressReady } from './use-shipping-rates';

// if your rate objects name the carrier differently, change this one line
const carrierOf = (rate) => rate?.carrier || 'FedEx';

export default function DeliveryService({ cart, dest, rates }) {
  const { allRates, selectedService, shippingLoading, formattedShipping, handleServiceChange } = rates;
  const [activeCarrier, setActiveCarrier] = useState(null);

  const keys = cart.map((item, i) => getItemKey(item, i));
  const ready = isAddressReady(dest);
  const loadingRates = ready && (keys.some((k) => shippingLoading[k]) || !keys.every((k) => k in allRates));

  const stats = {};
  cart.forEach((item, i) => {
    const key = getItemKey(item, i);
    (allRates[key] || []).forEach((r) => {
      const c = carrierOf(r);
      const s = stats[c] || (stats[c] = { services: new Set(), cheapest: null });
      s.services.add(r.serviceType);
      if (!s.cheapest || r.charge < s.cheapest.rate.charge) s.cheapest = { key, rate: r };
    });
  });
  const carrierNames = Object.keys(stats);
  const current = carrierNames.includes(activeCarrier) ? activeCarrier : carrierNames[0];

  const priceOf = (key, r) =>
    formattedShipping[key]?.[r.serviceType] ?? (r.charge === 0 ? 'Free' : `${r.currency} ${r.charge}`);

  const selectedRateOf = (key) => {
    const list = allRates[key] || [];
    return list.find((r) => r.serviceType === selectedService[key]) || list[0] || null;
  };

  const pickCarrier = (name) => {
    setActiveCarrier(name);
    cart.forEach((item, i) => {
      const key = getItemKey(item, i);
      const best = (allRates[key] || []).find((r) => carrierOf(r) === name); // sorted cheapest first
      if (best) handleServiceChange(key, best.serviceType);
    });
  };

  const dutyApplies = cart.some((item, i) => selectedRateOf(getItemKey(item, i))?.importFeesNote === 'may_apply');

  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <div className={styles.sectionTitle}>
          <span className={styles.number}>2</span>
          <h2>Delivery service</h2>
        </div>
      </div>

      <div className={styles.sectionBody}>
        {!ready ? (
          <p className={styles.sample} style={{ margin: 0 }}>Enter your delivery address to see shipping options.</p>
        ) : loadingRates ? (
          <p className={styles.sample} style={{ margin: 0 }}>
            <CircularProgress size={14} thickness={5} /> Fetching delivery rates…
          </p>
        ) : !carrierNames.length ? (
          <p className={styles.sample} style={{ margin: 0 }}>Shipping is not available for this destination.</p>
        ) : (
          <>
            <p className={styles.sample}>
              {cart.length > 1 ? `${cart.length} items, shipped separately` : 'One shipment'} · Rates and estimates
              for {dest.city || dest.country}.
            </p>

            <div className={styles.carriers}>
              {carrierNames.map((name) => {
                const s = stats[name];
                return (
                  <button key={name} type="button" aria-pressed={name === current} onClick={() => pickCarrier(name)}>
                    <strong>{name}</strong>
                    <small>
                      {cart.length === 1
                        ? `From ${priceOf(s.cheapest.key, s.cheapest.rate)}`
                        : `${s.services.size} service${s.services.size > 1 ? 's' : ''}`}
                    </small>
                  </button>
                );
              })}
            </div>

            {cart.map((item, i) => {
              const key = getItemKey(item, i);
              const list = (allRates[key] || []).filter((r) => carrierOf(r) === current);
              const selectedType = selectedRateOf(key)?.serviceType;
              return (
                <fieldset className={styles.services} key={key}>
                  <legend className={styles.srOnly}>Delivery service for {item.name}</legend>
                  {cart.length > 1 && <p className={styles.itemLabel}>{item.name}</p>}
                  {list.length === 0 ? (
                    <p className={styles.sample} style={{ margin: 0 }}>Not available with {current}.</p>
                  ) : (
                    list.map((r) => (
                      <label className={styles.option} key={r.serviceType}>
                        <input
                          type="radio"
                          name={`service-${key}`}
                          checked={selectedType === r.serviceType}
                          onChange={() => handleServiceChange(key, r.serviceType)}
                        />
                        <span>
                          <strong>{r.serviceName}</strong>
                          {r.transitDays && <small>{r.transitDays}</small>}
                        </span>
                        <b>{priceOf(key, r)}</b>
                      </label>
                    ))
                  )}
                </fieldset>
              );
            })}

            {dutyApplies && (
              <p className={styles.note}>
                Import duties and taxes may apply at the destination country. They are not included in the shipping
                charge shown.
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}