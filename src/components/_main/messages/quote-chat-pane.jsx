'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-hot-toast';
import { Box, Avatar, Typography, IconButton, Stack, Button, Chip } from '@mui/material';
import { FiArrowLeft } from 'react-icons/fi';

import { addCart } from 'src/redux/slices/product';
import { getAssetUrl } from '@/utils/getAssetUrl';
import * as api from '@/services';

import {
  INK,
  MUTED,
  LINE,
  BRAND_FILL,
  BRAND_FILL_HOVER,
  HEADER_BG,
  HEADER_LINE,
  CANVAS,
  PREDEFINED_MESSAGES,
  initials,
  formatTime,
  getQuoteStatusStyles
} from './shared';

const pillBtn = {
  textTransform: 'none',
  borderRadius: '6px',
  fontSize: 13,
  fontWeight: 400,
  boxShadow: 'none'
};

/* Product enquiry chat (right pane). Quote logic is unchanged from your existing view. */
export default function QuoteChatPane({ quote: activeChat, sellerName, onBack }) {
  const dispatch = useDispatch();
  const endRef = useRef(null);
  const [chatMessages, setChatMessages] = useState([]);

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

  /* ---------------- LOAD + POLL CHAT ---------------- */
  useEffect(() => {
    if (!activeChat?._id) return undefined;

    let mounted = true;
    setChatMessages([]);

    const load = async () => {
      try {
        const res = await api.getQuoteChat(activeChat._id);
        if (mounted) setChatMessages(res.messages || []);
      } catch (err) {
        console.error(err);
      }
    };

    load();
    const interval = setInterval(load, 3000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [activeChat?._id]);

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

  // UI only: keep the latest message in view
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chatMessages.length, activeChat?._id]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, minWidth: 0 }}>
      {/* HEADER */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{ px: 2.5, py: 1.75, bgcolor: HEADER_BG, borderBottom: `1px solid ${HEADER_LINE}`, flexShrink: 0 }}
      >
        <IconButton
          onClick={onBack}
          size="small"
          aria-label="Back to messages"
          sx={{ display: { md: 'none' }, color: MUTED }}
        >
          <FiArrowLeft size={19} />
        </IconButton>
        <Avatar variant="rounded" sx={{ width: 42, height: 42, borderRadius: '10px', bgcolor: '#fff', color: INK, fontSize: 13, fontWeight: 500 }}>
          {initials(sellerName)}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography noWrap sx={{ fontSize: 17, fontWeight: 500, color: INK }}>
            {sellerName}
          </Typography>
          <Typography sx={{ fontSize: 13, color: MUTED }}>Seller conversation</Typography>
        </Box>
      </Stack>

      {/* PRODUCT STRIP */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{ px: 2.5, py: 1.5, bgcolor: '#fff', borderBottom: `1px solid ${LINE}`, flexShrink: 0 }}
      >
        <Avatar
          src={getAssetUrl(activeChat.product?.image || activeChat.product?.images?.[0]?.url)}
          variant="rounded"
          sx={{ width: 40, height: 40, borderRadius: '8px', bgcolor: '#F3F4F2' }}
        />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography noWrap sx={{ fontSize: 15, fontWeight: 500, color: INK }}>
            {activeChat.product?.title}
          </Typography>
          <Typography sx={{ fontSize: 13, color: MUTED }}>Quantity: {activeChat.quantity}</Typography>
        </Box>
        <Chip
          size="small"
          label={activeChat.status || 'pending'}
          sx={{
            ...getQuoteStatusStyles(activeChat.status),
            height: 22,
            borderRadius: '20px',
            fontSize: 11,
            textTransform: 'capitalize',
            '& .MuiChip-label': { px: 1.25 }
          }}
        />
      </Stack>

      {/* CHAT BODY */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          px: 2.5,
          py: 2.5,
          bgcolor: CANVAS,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5
        }}
      >
        <Box sx={{ alignSelf: 'flex-start', maxWidth: { xs: '92%', md: '70%' }, px: 2, py: 1.5, bgcolor: '#fff', border: `1px solid ${LINE}`, borderRadius: '12px 12px 12px 4px' }}>
          <Typography sx={{ fontSize: 14, color: INK }}>
            You requested a quote for {activeChat.quantity} units.
          </Typography>
        </Box>

        {chatMessages.map((msg, i) => {
          const isBuyer = msg.senderType === 'buyer';

          return (
            <Box key={msg._id || i} sx={{ display: 'flex', justifyContent: isBuyer ? 'flex-end' : 'flex-start' }}>
              <Box
                sx={{
                  maxWidth: { xs: '92%', md: '70%' },
                  px: 2,
                  py: 1.5,
                  borderRadius: isBuyer ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
                  bgcolor: isBuyer ? '#fff2ec' : '#fff',
                  border: isBuyer ? 'none' : `1px solid ${LINE}`,
                  color: INK
                }}
              >
                {msg.messageType === 'PRICE_OFFER' ? (
                  <Stack spacing={1}>
                    <Typography sx={{ fontSize: 14 }}>{msg.messageText}</Typography>

                    {msg.payload?.shippingPrice && (
                      <Typography sx={{ fontSize: 13, color: MUTED }}>
                        Shipping: ₹{msg.payload.shippingPrice}
                      </Typography>
                    )}

                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      {!alreadyAccepted && (
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => acceptPrice(msg.payload)}
                          sx={{ ...pillBtn, bgcolor: BRAND_FILL, '&:hover': { bgcolor: BRAND_FILL_HOVER, boxShadow: 'none' } }}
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
                  <Typography sx={{ fontSize: 14, lineHeight: 1.6 }}>{msg.messageText}</Typography>
                )}
                <Typography sx={{ mt: 0.5, fontSize: 11, color: MUTED, textAlign: isBuyer ? 'right' : 'left' }}>
                  {isBuyer ? 'You' : sellerName} · {formatTime(msg.createdAt)}
                </Typography>
              </Box>
            </Box>
          );
        })}

        <div ref={endRef} />
      </Box>

      {/* FOOTER */}
      <Box sx={{ px: 2.5, py: 1.75, borderTop: `1px solid ${LINE}`, bgcolor: '#fff', flexShrink: 0 }}>
        <Typography sx={{ fontSize: 13, color: MUTED, mb: 1 }}>Quick replies to {sellerName}</Typography>
        <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1}>
          {PREDEFINED_MESSAGES.map((msg) => (
            <Button
              key={msg.key}
              variant="outlined"
              onClick={() => sendMessage(msg)}
              sx={{ ...pillBtn, color: INK, borderColor: LINE, minHeight: 38, px: 1.75 }}
            >
              {msg.label}
            </Button>
          ))}
        </Stack>
      </Box>
    </Box>
  );
}
