'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { addCart } from 'src/redux/slices/product';
import { toast } from 'react-hot-toast';

import { Box, Avatar, Typography, IconButton, Stack, Button, Chip } from '@mui/material';
import { FiArrowLeft } from 'react-icons/fi';

import { getAssetUrl } from '@/utils/getAssetUrl';
import * as api from '@/services';

const INK = '#29333c';
const MUTED = '#65727d';
const LINE = '#e6ebef';
const SURFACE = '#f8fafc';
const ACTION = '#b64e39';

/* ---------------- PREDEFINED MESSAGES (USER SIDE) ---------------- */
const PREDEFINED_MESSAGES = [
  { key: 'price_request', label: 'Can you share your best price?' },
  { key: 'delivery_time', label: 'What is the expected delivery time?' },
  { key: 'bulk_discount', label: 'Is bulk discount available?' },
  { key: 'availability', label: 'Is this item available in stock?' }
];

const getStatusStyles = (status) => {
  if (status === 'pending') return { bgcolor: '#fbf2e4', color: '#906337' };
  if (status === 'accepted') return { bgcolor: '#edf5ee', color: '#376f54' };
  return { bgcolor: '#f0f1f2', color: '#69737b' };
};

const pillBtn = {
  textTransform: 'none',
  borderRadius: '22px',
  fontSize: 11,
  fontWeight: 500,
  boxShadow: 'none'
};

export default function QuoteMessagesView() {
  const { user } = useSelector((state) => state.user);

  const [quotes, setQuotes] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);

  const dispatch = useDispatch();
  const endRef = useRef(null);

  const acceptPrice = async (payload) => {
    const { price: quotedPrice, shippingPrice = 0, shippingType } = payload || {};

    const quantity = activeChat.quantity;
    const mrp = Number(activeChat.product.mrp || 0);

    let unitPrice = 0;
    let subtotal = 0;
    let pricingSource = '';

    if (!activeChat?.product?.vendor || !activeChat?.product?.shipping_policy) {
      toast.error('Shipping or vendor data missing. Please refresh.');
      return;
    }

    /* ---------------- CASE A ---------------- */
    // DECLARE PRICE + FREIGHT
    if (!quotedPrice && shippingType === 'FREIGHT') {
      unitPrice = mrp;
      subtotal = mrp * quantity + shippingPrice;
      pricingSource = 'DECLARED_MRP + FREIGHT';
    } else if (quotedPrice && !shippingType) {
      /* ---------------- CASE B ---------------- */
      // QUOTE PRICE ONLY
      unitPrice = quotedPrice;
      subtotal = quotedPrice * quantity;
      pricingSource = 'QUOTE_ONLY';
    } else if (quotedPrice && shippingType === 'FREIGHT') {
      /* ---------------- CASE C ---------------- */
      // QUOTE PRICE + FREIGHT
      unitPrice = quotedPrice;
      subtotal = quotedPrice * quantity + shippingPrice;
      pricingSource = 'QUOTE + FREIGHT';
    }

    await api.sendQuoteMessage({
      quoteId: activeChat._id,
      senderType: 'buyer',
      messageType: 'PRICE_ACCEPTED',
      messageText: 'Price accepted'
    });

    dispatch(
      addCart({
        pid: activeChat.product._id,
        sku: activeChat.product._id,
        name: activeChat.product.title,

        quantity, // 🔒 accepted qty
        price: unitPrice,
        shipping: shippingPrice,
        subtotal,
        image: getAssetUrl(activeChat.product?.images?.[0]?.url || activeChat.product?.image || ''),

        isQuoted: true, // 🔥 NEW
        quoteId: activeChat._id,
        acceptedQty: quantity, // 🔒 reference

        vendorid: activeChat.product.vendor,
        shippingPolicyId: activeChat.product.shipping_policy
      })
    );

    toast.success('Added to cart at quoted price');
  };

  const rejectPrice = async () => {
    await api.sendQuoteMessage({
      quoteId: activeChat._id,
      senderType: 'buyer',
      messageType: 'PRICE_REJECTED',
      messageText: 'Price rejected'
    });

    toast('Quote rejected');
  };

  const alreadyAccepted = chatMessages.some((m) => m.messageType === 'PRICE_ACCEPTED');

  /* ---------------- FETCH USER QUOTES ---------------- */
  useEffect(() => {
    if (!user?._id) return;

    api.getqoutbyuser(user._id).then((res) => {
      setQuotes(res.data || []);
    });
  }, [user]);

  /* ---------------- OPEN CHAT ---------------- */
  const openChat = async (quote) => {
    const res = await api.getQuoteChat(quote._id);

    setActiveChat({
      ...quote,
      product: {
        ...quote.product,
        vendor: quote.product.vendor,
        shipping_policy: quote.product.shipping_policy
      }
    });

    setChatMessages(res.messages || []);
  };

  /* ---------------- SEND MESSAGE ---------------- */
  const sendMessage = async (msg) => {
    await api.sendQuoteMessage({
      quoteId: activeChat._id,
      senderType: 'buyer',
      messageType: 'TEXT',
      messageText: msg.label
    });

    // optimistic update
    setChatMessages((prev) => [
      ...prev,
      {
        senderType: 'buyer',
        messageType: 'TEXT',
        messageText: msg.label,
        createdAt: new Date()
      }
    ]);
  };

  useEffect(() => {
    if (!activeChat?._id) return;

    const interval = setInterval(async () => {
      try {
        const res = await api.getQuoteChat(activeChat._id);
        setChatMessages(res.messages || []);
      } catch (err) {
        console.error(err);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [activeChat]);

  // UI only: keep the latest message in view
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chatMessages.length, activeChat?._id]);

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '340px minmax(0, 1fr)' },
        bgcolor: '#fff',
        border: `1px solid ${LINE}`,
        borderRadius: '18px',
        overflow: 'hidden',
        height: { xs: 'calc(100vh - 220px)', md: 'calc(100vh - 300px)' },
        minHeight: 520
      }}
    >
      {/* ---------------- LEFT: QUOTE LIST ---------------- */}
      <Box
        sx={{
          display: { xs: activeChat ? 'none' : 'block', md: 'block' },
          borderRight: { md: `1px solid ${LINE}` },
          overflowY: 'auto',
          p: 2,
          minHeight: 0
        }}
      >
        {quotes.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 6, px: 2 }}>
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: INK }}>No quote requests</Typography>
            <Typography sx={{ mt: 0.5, fontSize: 11, color: MUTED }}>
              Your quote requests will appear here.
            </Typography>
          </Box>
        ) : (
          <Stack spacing={0.5}>
            {quotes.map((q) => {
              const active = activeChat?._id === q._id;
              return (
                <Box
                  key={q._id}
                  onClick={() => openChat(q)}
                  sx={{
                    display: 'flex',
                    gap: 1.5,
                    p: 1.5,
                    borderRadius: '14px',
                    cursor: 'pointer',
                    bgcolor: active ? '#edf1f5' : 'transparent',
                    '&:hover': { bgcolor: active ? '#edf1f5' : SURFACE }
                  }}
                >
                  <Avatar
                    src={getAssetUrl(q.product?.image)}
                    variant="rounded"
                    sx={{ width: 48, height: 48, borderRadius: '10px', bgcolor: '#f0f3f6', flexShrink: 0 }}
                  />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                      <Typography noWrap sx={{ fontSize: 13, fontWeight: 600, color: INK }}>
                        {q.product?.title}
                      </Typography>
                      <Chip
                        size="small"
                        label={q.status}
                        sx={{
                          ...getStatusStyles(q.status),
                          height: 20,
                          borderRadius: '20px',
                          fontSize: 10,
                          flexShrink: 0,
                          textTransform: 'capitalize',
                          '& .MuiChip-label': { px: 1 }
                        }}
                      />
                    </Stack>
                    <Typography sx={{ mt: 0.4, fontSize: 11, color: MUTED }}>Qty {q.quantity}</Typography>
                  </Box>
                </Box>
              );
            })}
          </Stack>
        )}
      </Box>

      {/* ---------------- RIGHT: CHAT ---------------- */}
      <Box sx={{ display: { xs: activeChat ? 'flex' : 'none', md: 'flex' }, flexDirection: 'column', minHeight: 0, minWidth: 0 }}>
        {!activeChat ? (
          <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: SURFACE }}>
            <Typography sx={{ fontSize: 13, color: MUTED }}>Select a quote to open the conversation.</Typography>
          </Box>
        ) : (
          <>
            {/* HEADER */}
            <Stack
              direction="row"
              alignItems="center"
              spacing={1.5}
              sx={{ px: 2.5, py: 1.75, borderBottom: `1px solid ${LINE}`, flexShrink: 0 }}
            >
              <IconButton
                onClick={() => setActiveChat(null)}
                size="small"
                aria-label="Back to quotes"
                sx={{ display: { md: 'none' }, color: MUTED }}
              >
                <FiArrowLeft size={19} />
              </IconButton>
              <Avatar
                src={getAssetUrl(activeChat.product?.image)}
                variant="rounded"
                sx={{ width: 44, height: 44, borderRadius: '10px', bgcolor: '#f0f3f6' }}
              />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography noWrap sx={{ fontSize: 14, fontWeight: 600, color: INK }}>
                  {activeChat.product?.title}
                </Typography>
                <Typography sx={{ fontSize: 11, color: MUTED }}>Quantity: {activeChat.quantity}</Typography>
              </Box>
            </Stack>

            {/* CHAT BODY */}
            <Box
              sx={{
                flex: 1,
                minHeight: 0,
                overflowY: 'auto',
                px: 2.5,
                py: 2.5,
                bgcolor: SURFACE,
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5
              }}
            >
              <Box sx={{ alignSelf: 'flex-start', maxWidth: { xs: '92%', md: '70%' }, px: 2, py: 1.5, bgcolor: '#fff', border: `1px solid ${LINE}`, borderRadius: '16px 16px 16px 4px' }}>
                <Typography sx={{ fontSize: 12.5, color: INK }}>
                  You requested a quote for {activeChat.quantity} units.
                </Typography>
              </Box>

              {chatMessages.map((msg, i) => {
                const isBuyer = msg.senderType === 'buyer';

                return (
                  <Box key={i} sx={{ display: 'flex', justifyContent: isBuyer ? 'flex-end' : 'flex-start' }}>
                    <Box
                      sx={{
                        maxWidth: { xs: '92%', md: '70%' },
                        px: 2,
                        py: 1.5,
                        borderRadius: isBuyer ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        bgcolor: isBuyer ? '#fff2ec' : '#fff',
                        border: isBuyer ? 'none' : `1px solid ${LINE}`,
                        color: INK
                      }}
                    >
                      {msg.messageType === 'PRICE_OFFER' ? (
                        <Stack spacing={1}>
                          <Typography sx={{ fontSize: 12.5 }}>{msg.messageText}</Typography>

                          {msg.payload?.shippingPrice && (
                            <Typography sx={{ fontSize: 11, color: MUTED }}>
                              Shipping: ₹{msg.payload.shippingPrice}
                            </Typography>
                          )}

                          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                            {!alreadyAccepted && (
                              <Button
                                size="small"
                                variant="contained"
                                onClick={() => acceptPrice(msg.payload)}
                                sx={{ ...pillBtn, bgcolor: ACTION, '&:hover': { bgcolor: '#a44331', boxShadow: 'none' } }}
                              >
                                Accept & Add to Cart
                              </Button>
                            )}
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={rejectPrice}
                              sx={{ ...pillBtn, color: INK, borderColor: LINE }}
                            >
                              Reject
                            </Button>
                          </Stack>
                        </Stack>
                      ) : (
                        <Typography sx={{ fontSize: 12.5, lineHeight: 1.6 }}>{msg.messageText}</Typography>
                      )}
                    </Box>
                  </Box>
                );
              })}

              <div ref={endRef} />
            </Box>

            {/* FOOTER */}
            <Box sx={{ px: 2.5, py: 1.75, borderTop: `1px solid ${LINE}`, bgcolor: '#fff', flexShrink: 0 }}>
              <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1}>
                {PREDEFINED_MESSAGES.map((msg) => (
                  <Button
                    key={msg.key}
                    variant="outlined"
                    onClick={() => sendMessage(msg)}
                    sx={{ ...pillBtn, color: INK, borderColor: LINE, minHeight: 34, px: 1.75 }}
                  >
                    {msg.label}
                  </Button>
                ))}
              </Stack>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}