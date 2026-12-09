'use client';

import React, { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Alert, Avatar, Box, CircularProgress, IconButton, Stack, TextField, Typography } from '@mui/material';
import { FiArrowLeft, FiSend } from 'react-icons/fi';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import * as api from 'src/services';
import { SUPPORT_STATUS_LABELS } from 'src/constants/support';
import { VendorDecisionResponse } from 'src/components/_main/support/thread';

import {
  INK,
  MUTED,
  LINE,
  BRAND,
  BRAND_FILL,
  BRAND_FILL_HOVER,
  SOFT,
  NEUTRAL,
  HEADER_BG,
  HEADER_LINE,
  CANVAS,
  formatTime,
  formatDateLabel
} from './shared';

/* Support ticket conversation (right pane). Same API calls and query keys as your existing support view. */
export default function TicketPane({ ticketId, onBack }) {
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
        <Typography fontWeight={500} color={INK}>
          Ticket not found
        </Typography>
        <Typography sx={{ mt: 1, fontSize: 14, color: MUTED }}>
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
        sx={{ px: 2.5, py: 1.75, bgcolor: HEADER_BG, borderBottom: `1px solid ${HEADER_LINE}`, flexShrink: 0 }}
      >
        <IconButton onClick={onBack} size="small" aria-label="Back to messages" sx={{ display: { md: 'none' }, color: MUTED }}>
          <FiArrowLeft size={19} />
        </IconButton>
        <Avatar
          variant="rounded"
          sx={{ width: 42, height: 42, borderRadius: '10px', bgcolor: SOFT, color: BRAND, fontSize: 14, fontWeight: 500 }}
        >
          W
        </Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography sx={{ fontSize: 17, fontWeight: 500, color: INK }}>Wreeo Support</Typography>
          <Typography noWrap sx={{ fontSize: 13, color: MUTED }}>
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
          bgcolor: CANVAS,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5
        }}
      >
        {ticket.category === 'order_issue' &&
          ticket.vendorDecision?.decision &&
          ticket.currentHandler === 'customer' && <VendorDecisionResponse ticket={ticket} ticketId={ticketId} />}

        {ticket.category === 'order_issue' &&
          ticket.vendorDecision?.decision &&
          ticket.currentHandler === 'admin' && (
            <Alert severity="info" sx={{ borderRadius: 2, fontSize: 13 }}>
              Your appeal has been sent to Wreeo customer support. They will reply here.
            </Alert>
          )}

        {ticket.evidence?.length > 0 && (
          <Box sx={{ p: 1.5, bgcolor: '#fff', borderRadius: '12px', border: `1px solid ${LINE}` }}>
            <Typography sx={{ fontSize: 13, fontWeight: 500, mb: 1, color: INK }}>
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
          <Typography sx={{ textAlign: 'center', fontSize: 11, letterSpacing: 0.6, color: MUTED, textTransform: 'uppercase' }}>
            {formatDateLabel(messages[0].createdAt)}
          </Typography>
        )}

        {messages.map((message, index) => {
          if (message.isInternalNote) return null;

          const mine = message.sender?.role === 'user';
          const prev = messages[index - 1];
          const showDate = prev && new Date(message.createdAt).toDateString() !== new Date(prev.createdAt).toDateString();

          return (
            <React.Fragment key={message._id || index}>
              {showDate && (
                <Typography sx={{ textAlign: 'center', fontSize: 11, letterSpacing: 0.6, color: MUTED, textTransform: 'uppercase' }}>
                  {formatDateLabel(message.createdAt)}
                </Typography>
              )}

              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: mine ? 'flex-end' : 'flex-start' }}>
                <Box
                  sx={{
                    maxWidth: { xs: '92%', md: '70%' },
                    px: 2,
                    py: 1.5,
                    borderRadius: mine ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
                    bgcolor: mine ? '#fff2ec' : '#fff',
                    color: INK,
                    border: mine ? 'none' : `1px solid ${LINE}`
                  }}
                >
                  <Typography sx={{ fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                    {message.message}
                  </Typography>
                </Box>
                <Typography sx={{ mt: 0.5, px: 0.5, fontSize: 11, color: MUTED }}>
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
          <Box sx={{ p: 1.5, bgcolor: NEUTRAL, borderRadius: '8px', textAlign: 'center' }}>
            <Typography sx={{ fontSize: 13, color: MUTED }}>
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
                borderRadius: '8px',
                '&:focus-within': { borderColor: BRAND }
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
                  '& .MuiInputBase-root': { fontSize: 14, lineHeight: 1.5, py: 0.6 },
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
                  borderRadius: '6px',
                  bgcolor: BRAND_FILL,
                  color: '#fff',
                  flexShrink: 0,
                  '&:hover': { bgcolor: BRAND_FILL_HOVER },
                  '&.Mui-disabled': { bgcolor: '#F6CDB5', color: '#fff' }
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

TicketPane.propTypes = {
  ticketId: PropTypes.string.isRequired,
  onBack: PropTypes.func
};
