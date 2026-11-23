'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useFormik, Form, FormikProvider, setNestedObjectValues } from 'formik';

import { useRouter } from '@bprogress/next';
import { useDispatch, useSelector } from 'react-redux';

import { toast } from 'react-hot-toast';
import { sum } from 'lodash';


// ADD to your MUI imports
import { Dialog, DialogTitle, DialogContent, DialogActions, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

// Stripe
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';

// MUI
import {
  Box, Collapse, Grid, Button,
  Typography, CircularProgress, Paper
} from '@mui/material';

// API & Redux
import * as api from 'src/services';
import { resetCart, getCart } from 'src/redux/slices/product';

// Components
import CheckoutForm from 'src/components/forms/checkout';
import ShipmentCheckoutForm from '@/components/forms/shipment-address';
import PaymentInfo from '@/components/_main/checkout/payment-info';
import CartItemsCard from '@/components/cards/cart-Items';

import styles from './checkout.module.css';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

// Validation
import { checkoutSchema } from '@/validations';

// ─── Stripe singleton (outside component to avoid re-instantiation) ───────────
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);


// ─── Inner Stripe payment form (rendered inside <Elements>) ───────────────────
function StripePaymentForm({ onConfirm, isSubmitting }) {
  const stripe   = useStripe();
  const elements = useElements();
  const [stripeError, setStripeError] = useState('');

  const handleConfirm = async () => {
    if (!stripe || !elements) return;
    setStripeError('');

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      // We handle the redirect ourselves
      redirect: 'if_required'
    });

    if (error) {
      setStripeError(error.message);
      return;
    }

    if (paymentIntent?.status === 'succeeded') {
      onConfirm(paymentIntent.id);
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: 2, mt: 2 }}>
      <Typography variant="subtitle2" mb={1.5}>
        Card Details
      </Typography>

      {/* Stripe's hosted Payment Element — handles card, wallet, etc. */}
      <PaymentElement />

      {stripeError && (
        <Typography variant="caption" color="error" mt={1} display="block">
          {stripeError}
        </Typography>
      )}

      <Button
        variant="contained"
        fullWidth
        size="large"
        sx={{ mt: 2 , bgcolor: '#c74735',}}
        onClick={handleConfirm}
        disabled={!stripe || isSubmitting}
      >
        {isSubmitting ? <CircularProgress size={20} sx={{ color: 'white' }} /> : 'Pay Now'}
      </Button>
    </Paper>
  );
}

const ADDRESS_FIELDS = ['firstName', 'address', 'city', 'country', 'zip', 'email', 'phone'];

const pillSx = {
  minHeight: 45, borderRadius: '25px', boxShadow: 'none', bgcolor: '#c74735',
  fontSize: 13, fontWeight: 500, textTransform: 'none',
  '&:hover': { bgcolor: '#b13d2c', boxShadow: 'none' }
};

const addressFormSx = {
  '& .MuiCard-root': { boxShadow: 'none', border: 0, borderRadius: 0, bgcolor: 'transparent', overflow: 'visible' },
  '& > .MuiCard-root > .MuiCardHeader-root': { display: 'none' },
  '& .MuiCard-root > .MuiStack-root': { p: 0, mt: 0 },
  '& .MuiTypography-overline': { textTransform: 'none', letterSpacing: 0, fontSize: 12, fontWeight: 400, lineHeight: 1.6, color: '#4c5f69' },
  '& .MuiOutlinedInput-root': { borderRadius: '6px', fontSize: 13, bgcolor: '#fff', '& fieldset': { borderColor: '#dce3e6' } },
  '& .MuiOutlinedInput-input': { py: '10px', px: '11px' },
  '& .MuiOutlinedInput-root.MuiInputBase-multiline': { p: 0 }
};


// ─── Main checkout ─────────────────────────────────────────────────────────────
const CheckoutMain = () => {
  const router   = useRouter();
  const dispatch = useDispatch();

  const { checkout }                    = useSelector((state) => state.product);
  const { user: userData }              = useSelector((state) => state.user);
  const { currency, rate }              = useSelector((state) => state.settings);
  const { cart, total, shipping }       = checkout;

  // ── UI state ──────────────────────────────────────────────
  const [checked, setChecked]                   = useState(false);
  const [couponCode, setCouponCode]             = useState(null);
  const [totalWithDiscount, setTotalWithDiscount] = useState(null);
  const [loading, setLoading]                   = useState(true);
  const [hasPlacedOrder, setHasPlacedOrder]     = useState(false);
  const [calculatedShipping, setCalculatedShipping] = useState(0);
  const [itemShippingRates, setItemShippingRates]   = useState({});

  // Stripe-specific state
  const [clientSecret, setClientSecret]           = useState(null);
  const [pendingPaymentIntentId, setPendingPaymentIntentId] = useState(null);
  const [stripeSubmitting, setStripeSubmitting]   = useState(false);

  // ── COD mutation ──────────────────────────────────────────


  // ── Validation schema ─────────────────────────────────────
  const newAddressSchema = useMemo(() => checkoutSchema(checked), [checked]);

  // ── Shared order payload builder ──────────────────────────
  const buildPayload = useCallback(
    (values, extraFields = {}) => {
      const items = cart.map((item, index) => {
        const key  = item.sku || `${item.pid}-${index}`;
        const r    = itemShippingRates[key];
        return {
          ...item,
          shipping:         r?.charge      || 0,
          shippingService:  r?.serviceName || null,
          shippingCurrency: r?.currency    || null
        };
      });
      const totalItems = sum(items.map((i) => i.quantity));

      return {
        items,
        totalItems,
        couponCode,
        currency,
        conversionRate:  rate,
        shipping:        calculatedShipping,
        total:           totalWithDiscount || total,
        user: {
          firstName: values.firstName,
          lastName:  values.lastName,
          phone:     values.phone,
          email:     values.email,
          address:   values.address,
          city:      values.city,
          state:     values.state,
          country:   values.country,
          zip:       String(values.zip),
          note:      values.note
        },
        shippingAddress:
          checked && values.shippingAddress?.country ? values.shippingAddress : null,
        ...extraFields
      };
    },
    [cart, itemShippingRates, couponCode, currency, rate, calculatedShipping, totalWithDiscount, total, checked]
  );

  // ── Formik ────────────────────────────────────────────────
  const formik = useFormik({
    initialValues: {
      firstName: userData?.firstName || '',
      lastName:  userData?.lastName  || '',
      phone:     userData?.phone     || '',
      email:     userData?.email     || '',
      address:   userData?.address   || '',
      city:      userData?.city      || '',
      state:     userData?.state     || '',
      country:   userData?.country   || '',
      zip:       userData?.zip       || '',
      note:      '',
      shippingAddress: checked
        ? { firstName: '', lastName: '', phone: '', email: '', address: '', city: '', state: '', country: '', zip: '' }
        : {}
    },
    enableReinitialize:  true,
    validationSchema:    newAddressSchema,

    onSubmit: async (values) => {
      // ── STRIPE step 1: request PaymentIntent from backend ──
      setStripeSubmitting(true);
      try {
        const res = await api.placeOrder({
          paymentMethod: 'Stripe',
          ...buildPayload(values)
          // paymentId is absent → backend returns clientSecret
        });

        if (res?.requiresPayment && res?.clientSecret) {
          setClientSecret(res.clientSecret);
          setPendingPaymentIntentId(res.paymentIntentId);
            setStripeSubmitting(false);  // ← ADD THIS
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to initialise payment');
        setStripeSubmitting(false);
      }
    }
  });

  const { errors, values, touched, handleSubmit, getFieldProps, setFieldValue } = formik;

  const [addressConfirmed, setAddressConfirmed] = useState(false);
const initialised = useRef(false);
const hasAddress = ADDRESS_FIELDS.every((k) => Boolean(values[k]));

// saved address on load → show summary (never while the user is typing)
useEffect(() => {
  if (initialised.current || !hasAddress || formik.dirty) return;
  initialised.current = true;
  setAddressConfirmed(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [hasAddress, formik.dirty]);

// submit failed validation while the form is hidden → reopen it
useEffect(() => {
  if (formik.submitCount > 0 && Object.keys(errors).length > 0) setAddressConfirmed(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [formik.submitCount, errors]);

const handleSaveAddress = async () => {
  const errs = await formik.validateForm();
  if (Object.keys(errs).length) {
    formik.setTouched(setNestedObjectValues(errs, true));
    return;
  }
  setAddressConfirmed(true);
};

  // ── STRIPE step 2: called by StripePaymentForm after card confirmed ──
  const handleStripeConfirmed = async (paymentIntentId) => {
    try {
      const res = await api.placeOrder({
        paymentMethod: 'Stripe',
        paymentId:     paymentIntentId,   // backend verifies & saves order
        ...buildPayload(values)
      });

      if (res?.orderId) {
        setHasPlacedOrder(true);
        toast.success('Payment successful! Order placed.');
        router.push(`/order/${res.orderId}`);
        dispatch(resetCart());
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order save failed after payment');
    } finally {
      setStripeSubmitting(false);
    }
  };

  // ── Cart safety ───────────────────────────────────────────
  useEffect(() => {
    formik.validateForm();
    if (!hasPlacedOrder && cart.length < 1) {
      router.push('/');
      return;
    }
    setLoading(false);
    dispatch(getCart({ cart, shipping }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasPlacedOrder]);

  // ── Destination address for FedEx rate lookup ─────────────
  const dest = useMemo(() => {
    if (checked && values.shippingAddress) {
      return {
        country: values.shippingAddress.country || '',
        zip:     values.shippingAddress.zip     || '',
        city:    values.shippingAddress.city    || '',
        state:   values.shippingAddress.state   || '',
        address: values.shippingAddress.address || ''
      };
    }
    return {
      country: values.country || '',
      zip:     values.zip     || '',
      city:    values.city    || '',
      state:   values.state   || '',
      address: values.address || ''
    };
  }, [checked, values.country, values.zip, values.city, values.state, values.address, values.shippingAddress]);

 const isStripeReady = !!clientSecret;

  return (
    <FormikProvider value={formik}>
      <Form noValidate onSubmit={handleSubmit}>
        <div className={styles.root}>
  <div className={styles.wrap}>
    <button type="button" className={styles.back} onClick={() => router.push('/cart')}>
      <ArrowBackIcon sx={{ fontSize: 16 }} /> Back to cart
    </button>

    <div className={styles.heading}>
      <div>
        <h1>Checkout</h1>
        <p>Delivery, payment and your order. All together.</p>
      </div>
      {userData?.firstName && (
        <div className={styles.identity}>
          <span className={styles.initials}>
            {`${userData.firstName?.[0] || ''}${userData.lastName?.[0] || ''}`.toUpperCase()}
          </span>
          {userData.firstName} {userData.lastName}
        </div>
      )}
    </div>

    <div className={styles.columns}>
      {/* LEFT */}
      <div className={styles.left}>
          <section className={styles.section}>
  <div className={styles.sectionHead}>
    <div className={styles.sectionTitle}>
      <span className={styles.number}>1</span>
      <h2>Delivery address</h2>
    </div>
    {addressConfirmed && (
      <button type="button" className={styles.link} onClick={() => setAddressConfirmed(false)}>
        Change
      </button>
    )}
  </div>

  <Box className={styles.sectionBody} sx={addressFormSx}>
    {addressConfirmed ? (
      <>
        <div className={styles.address}>
          <strong>{values.firstName} {values.lastName}</strong>
          <p>
            {values.address}
            <br />
            {[values.city, values.state, values.zip, values.country].filter(Boolean).join(', ')}
            <br />
            {values.phone}
          </p>
        </div>
        <p className={styles.contact}>Order updates to {values.email}</p>
      </>
    ) : (
      <>
        <CheckoutForm
          getFieldProps={getFieldProps}
          setFieldValue={setFieldValue}
          touched={touched}
          errors={errors}
          handleChangeShipping={(e) => setChecked(e.target.checked)}
          checked={checked}
          phone={values.phone}
        />
        <Collapse in={checked}>
          <ShipmentCheckoutForm getFieldProps={getFieldProps} touched={touched} errors={errors} />
        </Collapse>
        <Button variant="contained" onClick={handleSaveAddress} sx={{ mt: 2.5, ...pillSx }}>
          Save address
        </Button>
      </>
    )}
  </Box>
</section>
      </div>

      {/* RIGHT */}
      <aside className={styles.summary}>
        <CartItemsCard
          cart={cart}
          loading={loading}
          dest={dest}
          onShippingCalculated={setCalculatedShipping}
          onRatesReady={setItemShippingRates}
        />
        <PaymentInfo
          loading={loading}
          setCouponCode={setCouponCode}
          setTotal={setTotalWithDiscount}
          shippingTotal={calculatedShipping}
          zip={checked ? values.shippingAddress?.zip : values.zip}
          setFieldValue={setFieldValue}
          checked={checked}
        />
        {!isStripeReady && (
          <Button
            variant="contained"
            fullWidth
            type="submit"
            disabled={loading || stripeSubmitting}
            endIcon={<ArrowForwardIcon sx={{ fontSize: 17 }} />}
            sx={{ mt: 2.75, ...pillSx }}
          >
            {stripeSubmitting ? 'Processing...' : 'Continue to Payment'}
          </Button>
        )}
      </aside>
    </div>
  </div>
</div>
        {/* ── STRIPE card entry step ── */}
      
              <Dialog
                open={isStripeReady}
                onClose={() => {
                  setClientSecret(null);
                  setStripeSubmitting(false);
                }}
                maxWidth="sm"
                fullWidth
              >
                <DialogTitle>
                  Complete Payment
                  <IconButton
                    onClick={() => {
                      setClientSecret(null);
                      setStripeSubmitting(false);
                    }}
                    sx={{ position: 'absolute', right: 8, top: 8 }}
                  >
                    <CloseIcon />
                  </IconButton>
                </DialogTitle>

                <DialogContent>
                  {isStripeReady && (
                    <Elements
                      stripe={stripePromise}
                      options={{ clientSecret, appearance: { theme: 'stripe' } }}
                    >
                      <StripePaymentForm
                        onConfirm={handleStripeConfirmed}
                        isSubmitting={stripeSubmitting}
                      />
                    </Elements>
                  )}
                </DialogContent>
              </Dialog>

      </Form>
    </FormikProvider>
  );
};

export default CheckoutMain;