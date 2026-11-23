'use client';

import React, { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useRouter } from 'next/navigation';
import {
  Alert, Avatar, Box, Chip, CircularProgress, IconButton, Stack, TextField, Typography
} from '@mui/material';
import { FiArrowLeft, FiSend } from 'react-icons/fi';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import * as api from 'src/services';
import { SUPPORT_STATUS_LABELS, SUPPORT_CATEGORY_LABELS } from 'src/constants/support';
import { VendorDecisionResponse } from './thread';

const INK = '#29333c';
const MUTED = '#65727d';
const LINE = '#e6ebef';
const SURFACE = '#f8fafc';
const ACTION = '#b64e39';

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'awaiting', label: 'Awaiting' }
];

const AWAITING_STATUSES = ['awaiting_reply', 'awaiting_vendor_response', 'awaiting_customer_decision'];

const getStatusLabel = (status) =>
  AWAITING_STATUSES.includes(status) ? 'Awaiting' : SUPPORT_STATUS_LABELS[status] || status;

const getStatusStyles = (status) => {
  if (status === 'open' || status === 'resolved') return { bgcolor: '#edf5ee', color: '#376f54' };
  if (status === 'in_progress') return { bgcolor: '#edf1f5', color: '#394956' };
  if (AWAITING_STATUSES.includes(status)) return { bgcolor: '#fbf2e4', color: '#906337' };
  if (status === 'escalated') return { bgcolor: '#fdeceb', color: '#bd493d' };
  return { bgcolor: '#f0f1f2', color: '#69737b' };
};

const formatDate = (date) => {
  if (!date) return '';
  const v = new Date(date);
  return Number.isNaN(v.getTime()) ? '' : v.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
};

const formatTime = (date) =>
  date ? new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

const formatDateLabel = (date) => {
  if (!date) return '';
  const v = new Date(date);
  if (Number.isNaN(v.getTime())) return '';
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (v.toDateString() === today.toDateString()) return 'Today';
  if (v.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return v.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const supportAvatar = (size = 42) => ({
  width: size,
  height: size,
  bgcolor: '#edf1f5',
  color: MUTED,
  fontSize: 12,
  fontWeight: 700,
  flexShrink: 0
});

/* ---------------- left: conversation list ---------------- */

function TicketList({ activeId, onSelect }) {
  const [statusFilter, setStatusFilter] = useState('all');

  const { data, isPending: isLoading } = useQuery({
    queryKey: ['user-support-tickets'],
    queryFn: () => api.userGetMySupportTickets({})
  });

  const tickets = data?.tickets || [];

  const counts = {
    all: tickets.length,
    open: tickets.filter((t) => t.status === 'open').length,
    in_progress: tickets.filter((t) => t.status === 'in_progress').length,
    awaiting: tickets.filter((t) => AWAITING_STATUSES.includes(t.status)).length
  };

  const filtered = tickets.filter((t) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'awaiting') return AWAITING_STATUSES.includes(t.status);
    return t.status === statusFilter;
  });

  return (
    <Box sx={{ p: 2, overflowY: 'auto', height: '100%' }}>
      {/* filter pills */}
      <Stack direction="row" spacing={0.5} sx={{ mb: 1.5, flexWrap: 'wrap', rowGap: 0.5 }}>
        {STATUS_FILTERS.map((f) => {
          const selected = statusFilter === f.value;
          return (
            <Box
              key={f.value}
              component="button"
              type="button"
              onClick={() => setStatusFilter(f.value)}
              sx={{
                border: 0,
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 11,
                px: '11px',
                minHeight: 32,
                borderRadius: '20px',
                color: selected ? '#394956' : MUTED,
                bgcolor: selected ? '#edf1f5' : 'transparent',
                '&:hover': { bgcolor: selected ? '#edf1f5' : 'rgba(0,0,0,0.04)' }
              }}
            >
              {f.label} {counts[f.value]}
            </Box>
          );
        })}
      </Stack>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress size={26} />
        </Box>
      ) : filtered.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 6, px: 2 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 600, color: INK }}>No queries here</Typography>
          <Typography sx={{ mt: 0.5, fontSize: 11, color: MUTED }}>
            {statusFilter === 'all'
              ? "You haven't raised any support queries yet."
              : 'No tickets found in this category.'}
          </Typography>
        </Box>
      ) : (
        <Stack spacing={0.5}>
          {filtered.map((ticket) => {
            const preview = ticket.lastMessagePreview || ticket.subject || 'No messages yet';
            const isSupportReply = ticket.lastMessageByRole === 'admin';
            const active = ticket._id === activeId;

            return (
              <Box
                key={ticket._id}
                onClick={() => onSelect(ticket._id)}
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
                <Avatar sx={supportAvatar(40)}>WS</Avatar>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                    <Typography noWrap sx={{ fontSize: 13, fontWeight: 600, color: INK }}>
                      Wreeo Support
                    </Typography>
                    <Chip
                      size="small"
                      label={getStatusLabel(ticket.status)}
                      sx={{
                        ...getStatusStyles(ticket.status),
                        height: 20,
                        borderRadius: '20px',
                        fontSize: 10,
                        flexShrink: 0,
                        '& .MuiChip-label': { px: 1 }
                      }}
                    />
                  </Stack>

                  <Typography noWrap sx={{ mt: 0.4, fontSize: 11, color: MUTED }}>
                    {ticket.subject}
                  </Typography>

                  <Typography
                    sx={{
                      mt: 0.3,
                      fontSize: 11,
                      color: MUTED,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}
                  >
                    {isSupportReply ? `Wreeo Support: ${preview}` : preview}
                  </Typography>

                  <Typography sx={{ mt: 0.5, fontSize: 10, color: '#899198' }}>
                    {ticket.ticketNo}
                    {ticket.category ? ` · ${SUPPORT_CATEGORY_LABELS[ticket.category] || ticket.category}` : ''}
                    {` · ${formatDate(ticket.lastMessageAt)}`}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}

/* ---------------- right: conversation ---------------- */

function ThreadPane({ ticketId, onBack }) {
  const queryClient = useQueryClient();
  const [reply, setReply] = useState('');
  const messagesEndRef = useRef(null);

  const { data, isPending: isLoading } = useQuery({
    queryKey: ['user-support-ticket', ticketId],
    queryFn: () => api.userGetSupportTicketById(ticketId),
    enabled: Boolean(ticketId)
  });

  const { mutate: sendReply, isPending: sending } = useMutation({
    mutationFn: (payload) => api.userReplySupportTicket({ id: ticketId, payload }),
    onSuccess: () => {
      setReply('');
      queryClient.invalidateQueries({ queryKey: ['user-support-ticket', ticketId] });
      queryClient.invalidateQueries({ queryKey: ['user-support-tickets'] });
    }
  });

  const ticket = data?.ticket;
  const messages = data?.messages || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isLoading]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!reply.trim() || ticket?.status === 'closed' || sending) return;
    sendReply({ message: reply.trim() });
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: 300 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (!ticket) {
    return (
      <Box sx={{ py: 8, textAlign: 'center' }}>
        <Typography fontWeight={600} color={INK}>Ticket not found</Typography>
        <Typography sx={{ mt: 1, fontSize: 13, color: MUTED }}>
          This ticket may have been removed or is no longer available.
        </Typography>
      </Box>
    );
  }

  const closed = ticket.status === 'closed';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      {/* header */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{ px: 2.5, py: 1.75, borderBottom: `1px solid ${LINE}`, flexShrink: 0 }}
      >
        <IconButton
          onClick={onBack}
          size="small"
          aria-label="Back to tickets"
          sx={{ display: { md: 'none' }, color: MUTED }}
        >
          <FiArrowLeft size={19} />
        </IconButton>
        <Avatar sx={supportAvatar(42)}>WS</Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography sx={{ fontSize: 14, fontWeight: 600, color: INK }}>Wreeo Support</Typography>
          <Typography noWrap sx={{ fontSize: 11, color: MUTED }}>
            {ticket.ticketNo} · {SUPPORT_STATUS_LABELS[ticket.status] || ticket.status} · {ticket.subject}
          </Typography>
        </Box>
      </Stack>

      {/* messages */}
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
        {ticket.category === 'order_issue' &&
          ticket.vendorDecision?.decision &&
          ticket.currentHandler === 'customer' && (
            <VendorDecisionResponse ticket={ticket} ticketId={ticketId} />
          )}

        {ticket.category === 'order_issue' &&
          ticket.vendorDecision?.decision &&
          ticket.currentHandler === 'admin' && (
            <Alert severity="info" sx={{ borderRadius: 2, fontSize: 12 }}>
              Your appeal has been sent to Wreeo customer support. They will reply here.
            </Alert>
          )}

        {ticket.evidence?.length > 0 && (
          <Box sx={{ p: 1.5, bgcolor: '#fff', borderRadius: '14px', border: `1px solid ${LINE}` }}>
            <Typography sx={{ fontSize: 12, fontWeight: 600, mb: 1, color: INK }}>
              Attached evidence ({ticket.evidence.length})
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" rowGap={1}>
              {ticket.evidence.map((ev, index) => (
                <Box
                  key={index}
                  component="a"
                  href={`${process.env.NEXT_PUBLIC_API_URL}${ev.url}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ width: 64, height: 64, borderRadius: '10px', overflow: 'hidden', border: `1px solid ${LINE}`, display: 'block' }}
                >
                  <Box
                    component="img"
                    src={`${process.env.NEXT_PUBLIC_API_URL}${ev.url}`}
                    alt="Evidence"
                    sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </Box>
              ))}
            </Stack>
          </Box>
        )}

        {messages.length > 0 && (
          <Typography sx={{ textAlign: 'center', fontSize: 10, letterSpacing: 0.6, color: MUTED, textTransform: 'uppercase' }}>
            {formatDateLabel(messages[0].createdAt)}
          </Typography>
        )}

        {messages.map((message, index) => {
          if (message.isInternalNote) return null;

          const mine = message.sender?.role === 'user';
          const prev = messages[index - 1];
          const showDate =
            prev && new Date(message.createdAt).toDateString() !== new Date(prev.createdAt).toDateString();

          return (
            <React.Fragment key={message._id || index}>
              {showDate && (
                <Typography sx={{ textAlign: 'center', fontSize: 10, letterSpacing: 0.6, color: MUTED, textTransform: 'uppercase' }}>
                  {formatDateLabel(message.createdAt)}
                </Typography>
              )}

              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: mine ? 'flex-end' : 'flex-start' }}>
                <Box
                  sx={{
                    maxWidth: { xs: '92%', md: '70%' },
                    px: 2,
                    py: 1.5,
                    borderRadius: mine ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                    bgcolor: mine ? '#fff2ec' : '#fff',
                    color: INK,
                    border: mine ? 'none' : `1px solid ${LINE}`
                  }}
                >
                  <Typography sx={{ fontSize: 12.5, lineHeight: 1.6, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                    {message.message}
                  </Typography>
                </Box>
                <Typography sx={{ mt: 0.5, px: 0.5, fontSize: 10, color: MUTED }}>
                  {formatTime(message.createdAt)}
                  {mine ? ' · You' : ''}
                </Typography>
              </Box>
            </React.Fragment>
          );
        })}

        <div ref={messagesEndRef} />
      </Box>

      {/* composer */}
      <Box sx={{ px: 2.5, py: 1.75, borderTop: `1px solid ${LINE}`, bgcolor: '#fff', flexShrink: 0 }}>
        {closed ? (
          <Box sx={{ p: 1.5, bgcolor: SURFACE, borderRadius: '12px', textAlign: 'center' }}>
            <Typography sx={{ fontSize: 12, color: MUTED }}>
              This ticket is closed. Raise a new query if you need further help.
            </Typography>
          </Box>
        ) : (
          <form onSubmit={handleSend}>
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{
                p: 0.6,
                pl: 1.5,
                border: `1px solid ${LINE}`,
                borderRadius: '22px',
                '&:focus-within': { borderColor: ACTION }
              }}
            >
              <TextField
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Write a message..."
                disabled={sending}
                fullWidth
                multiline
                maxRows={4}
                variant="standard"
                InputProps={{ disableUnderline: true }}
                sx={{
                  '& .MuiInputBase-root': { fontSize: 12.5, lineHeight: 1.5, py: 0.6 },
                  '& textarea': { padding: 0 }
                }}
              />
              <IconButton
                type="submit"
                disabled={sending || !reply.trim()}
                aria-label="Send message"
                sx={{
                  width: 38,
                  height: 38,
                  bgcolor: ACTION,
                  color: '#fff',
                  flexShrink: 0,
                  '&:hover': { bgcolor: '#a44331' },
                  '&.Mui-disabled': { bgcolor: '#e8c5be', color: '#fff' }
                }}
              >
                {sending ? <CircularProgress size={17} color="inherit" /> : <FiSend size={17} />}
              </IconButton>
            </Stack>
          </form>
        )}
      </Box>
    </Box>
  );
}

/* ---------------- page view ---------------- */

export default function SupportMessages({ ticketId }) {
  const router = useRouter();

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
      {/* list: hidden on mobile while a conversation is open */}
      <Box
        sx={{
          display: { xs: ticketId ? 'none' : 'block', md: 'block' },
          borderRight: { md: `1px solid ${LINE}` },
          minHeight: 0
        }}
      >
        <TicketList activeId={ticketId} onSelect={(id) => router.push(`/support/${id}`)} />
      </Box>

      {/* conversation: hidden on mobile until a ticket is picked */}
      <Box sx={{ display: { xs: ticketId ? 'block' : 'none', md: 'block' }, minHeight: 0, minWidth: 0 }}>
        {ticketId ? (
          <ThreadPane ticketId={ticketId} onBack={() => router.push('/support')} />
        ) : (
          <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: SURFACE }}>
            <Typography sx={{ fontSize: 13, color: MUTED }}>Select a conversation to read it.</Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}

SupportMessages.propTypes = {
  ticketId: PropTypes.string
};