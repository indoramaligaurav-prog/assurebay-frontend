'use client';
import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { formatPrice } from '@/utils/formatPrice';
import * as api from 'src/services';

export const getItemKey = (item, index) => item.sku || `${item.pid}-${index}`;
export const isAddressReady = (dest) => Boolean(dest?.country && dest.country.trim().length > 0);

async function fetchAllRates(item, dest) {
  try {
    const result = await api.getFedexRates({
      productId: item.pid,
      destCountry: dest.country,
      destZip: dest.zip || '',
      destCity: dest.city || '',
      destState: dest.state || '',
      destAddress: dest.address || '',
      quantity: item.quantity
    });
    if (!result?.success || !result.rates?.length) return [];
    return [...result.rates].sort((a, b) => a.charge - b.charge);
  } catch {
    return [];
  }
}

const pickRate = (rates, svc) => rates.find((r) => r.serviceType === svc) || rates[0] || null;

export default function useShippingRates({ cart, dest, onShippingCalculated, onRatesReady }) {
  const { user } = useSelector((state) => state.user);
  const { code: currency } = useSelector((state) => state.currency);

  const [allRates, setAllRates] = useState({});
  const [selectedService, setSelectedService] = useState({});
  const [shippingLoading, setShippingLoading] = useState({});
  const [formattedShipping, setFormattedShipping] = useState({});

  const lastDestRef = useRef(null);
  const selectedRef = useRef({});

  const bubble = (ratesByKey, selectedByKey) => {
    const picked = {};
    let total = 0;
    Object.keys(ratesByKey).forEach((k) => {
      const rate = pickRate(ratesByKey[k] || [], selectedByKey[k]);
      picked[k] = rate;
      total += rate?.charge || 0;
    });
    onShippingCalculated?.(total);
    onRatesReady?.(picked);
  };

  useEffect(() => {
    if (!cart?.length || !isAddressReady(dest)) return;

    const destKey = `${dest.country}|${dest.zip}`;
    if (lastDestRef.current === destKey) return;
    lastDestRef.current = destKey;

    let mounted = true;

    const loadShipping = async () => {
      const initLoading = {};
      cart.forEach((item, i) => {
        initLoading[getItemKey(item, i)] = true;
      });
      if (mounted) setShippingLoading(initLoading);

      const newAllRates = {};
      const newSelected = {};

      for (let index = 0; index < cart.length; index++) {
        const item = cart[index];
        const key = getItemKey(item, index);

        const rates = await fetchAllRates(item, dest);
        newAllRates[key] = rates;
        if (rates.length) newSelected[key] = rates[0].serviceType;

        const formatted = {};
        for (const r of rates) {
          if (r.charge > 0) {
            try {
              formatted[r.serviceType] = await formatPrice({
                amount: r.charge,
                vendorId: item.vendorid,
                userId: user?._id || null,
                currency
              });
            } catch {
              formatted[r.serviceType] = `${r.currency} ${r.charge.toFixed(2)}`;
            }
          } else {
            formatted[r.serviceType] = 'Free';
          }
        }

        if (mounted) {
          selectedRef.current = { ...selectedRef.current, ...newSelected };
          setShippingLoading((prev) => ({ ...prev, [key]: false }));
          setAllRates((prev) => ({ ...prev, [key]: rates }));
          setSelectedService((prev) => ({ ...prev, ...newSelected }));
          setFormattedShipping((prev) => ({ ...prev, [key]: formatted }));
        }
      }

      if (mounted) bubble(newAllRates, newSelected);
    };

    loadShipping();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart, dest, user, currency]);

  const handleServiceChange = (itemKey, serviceType) => {
    const updated = { ...selectedRef.current, [itemKey]: serviceType };
    selectedRef.current = updated;
    setSelectedService(updated);
    bubble(allRates, updated);
  };

  return { allRates, selectedService, shippingLoading, formattedShipping, handleServiceChange };
}