'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { Box, Avatar, Typography, Stack, CircularProgress } from '@mui/material';
import { FiMessageCircle, FiHelpCircle, FiSearch } from 'react-icons/fi';

import * as api from '@/services';
import QuoteChatPane from './quote-chat-pane';
import TicketPane from './ticket-pane';
import {
  INK,
  MUTED,
  LINE,
  NEUTRAL,
  BRAND,
  SOFT,
  HEADER_LINE,
  SELECTED,
  ACCENT,
  CANVAS,
  initials,
  formatStamp,
  readSeen,
  writeSeen
} from './shared';

/* Messages page: product enquiries (chats) and support queries in one place.
   Uses the same APIs as the Messages widget, but none of its components. */

const TOP_TABS = [
  { value: 'chats', label: 'Chats', icon: FiMessageCircle },
  { value: 'support', label: 'Support queries', icon: FiHelpCircle }
];

const underlineTab = (selected) => ({
  position: 'relative',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '8px',
  border: 0,
  bgcolor: 'transparent',
  cursor: 'pointer',
  fontFamily: 'inherit',
  fontSize: 14,
  minHeight: 44,
  px: 0,
  color: selected ? INK : MUTED,
  fontWeight: selected ? 500 : 400,
  '&::after': selected
    ? { content: '""', position: 'absolute', left: 0, right: 0, bottom: -1, height: 2, borderRadius: '2px', bgcolor: BRAND }
    : undefined
});

export default function MessagesPage() {
  const { user } = useSelector((state) => state.user);

  const [quotes, setQuotes] = useState([]);
  const [quotesLoading, setQuotesLoading] = useState(true);
  const [kind, setKind] = useState('chats'); // chats | support
  const [filter, setFilter] = useState('all'); // all | unread
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState(null);
  const [seen, setSeen] = useState({});

  useEffect(() => {
    setSeen(readSeen());
  }, []);

  /* ---------------- FETCH USER QUOTES (product enquiries) ---------------- */
  useEffect(() => {
    if (!user?._id) return;

    api
      .getqoutbyuser(user._id)
      .then((res) => {
        setQuotes(res.data || []);
      })
      .finally(() => setQuotesLoading(false));
  }, [user?._id]);

  /* ---------------- FETCH SUPPORT TICKETS (same query key as before) ---------------- */
  const { data: ticketData, isPending: ticketsLoading } = useQuery({
    queryKey: ['user-support-tickets'],
    queryFn: () => api.userGetMySupportTickets({})
  });

  /* ---------------- ONE LIST FOR BOTH ---------------- */
  const items = useMemo(() => {
    const chatItems = quotes.map((q) => {
      const date = q.lastMessageAt || q.updatedAt || q.createdAt;
      const lastFrom = q.lastMessage?.senderType || q.lastMessageSenderType || q.lastMessageBy;
      return {
        id: `q-${q._id}`,
        type: 'chat',
        raw: q,
        name: q.product?.vendorName || q.vendor?.name || q.product?.vendor?.shopName || 'Seller',
        context: `Product enquiry · ${q.product?.title || 'Product'}`,
        preview: q.lastMessage?.messageText || q.lastMessagePreview || `Quantity: ${q.quantity}`,
        date,
        // unread = the seller wrote last and you haven't opened it since (needs the API to send who wrote last)
        newActivity: lastFrom === 'vendor' || lastFrom === 'seller'
      };
    });

    const supportItems = (ticketData?.tickets || []).map((t) => ({
      id: `t-${t._id}`,
      type: 'support',
      raw: t,
      name: 'Wreeo',
      context: t.subject,
      preview: t.lastMessagePreview || t.subject || 'No messages yet',
      date: t.lastMessageAt || t.updatedAt || t.createdAt,
      newActivity: t.lastMessageByRole === 'admin' && t.status !== 'closed'
    }));

    return [...chatItems, ...supportItems]
      .map((item) => ({
        ...item,
        unread:
          item.newActivity &&
          (!seen[item.id] || (item.date && new Date(item.date) > new Date(seen[item.id])))
      }))
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  }, [quotes, ticketData, seen]);

  const inKind = items.filter((i) => (kind === 'support' ? i.type === 'support' : true));
  const counts = { all: inKind.length, unread: inKind.filter((i) => i.unread).length };

  const q = search.trim().toLowerCase();
  const visible = inKind
    .filter((i) => (filter === 'unread' ? i.unread : true))
    .filter(
      (i) =>
        !q || `${i.name} ${i.context} ${i.preview}`.toLowerCase().includes(q)
    );

  const active = items.find((i) => i.id === activeId) || null;

  const select = (item) => {
    setActiveId(item.id);
    const next = { ...seen, [item.id]: new Date().toISOString() };
    setSeen(next);
    writeSeen(next);
  };

  const loading = quotesLoading || ticketsLoading;

  return (
    <Box>
      {/* Chats | Support queries */}
      <Box
        role="tablist"
        aria-label="Message type"
        sx={{ display: 'flex', gap: '28px', borderBottom: `1px solid ${LINE}` }}
      >
        {TOP_TABS.map((t) => {
          const Icon = t.icon;
          return (
            <Box
              key={t.value}
              component="button"
              type="button"
              role="tab"
              aria-selected={kind === t.value}
              onClick={() => {
                setKind(t.value);
                setActiveId(null);
              }}
              sx={underlineTab(kind === t.value)}
            >
              <Icon size={16} />
              {t.label}
            </Box>
          );
        })}
      </Box>

      {/* All | Unread */}
      <Box role="group" aria-label="Filter messages" sx={{ display: 'flex', gap: '24px', mt: '4px', mb: '16px' }}>
        {[
          { value: 'all', label: 'All' },
          { value: 'unread', label: 'Unread' }
        ].map((f) => (
          <Box
            key={f.value}
            component="button"
            type="button"
            aria-pressed={filter === f.value}
            onClick={() => setFilter(f.value)}
            sx={{ ...underlineTab(filter === f.value), '&::after': undefined, borderBottom: filter === f.value ? `2px solid ${BRAND}` : '2px solid transparent', borderRadius: 0 }}
          >
            {f.label}
            <Box component="span" sx={{ fontSize: 12, color: MUTED }}>
              {loading ? '' : counts[f.value]}
            </Box>
          </Box>
        ))}
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '340px minmax(0, 1fr)' },
          bgcolor: '#fff',
          border: `1px solid ${HEADER_LINE}`,
          borderRadius: '12px',
          overflow: 'hidden',
          height: { xs: 'calc(100vh - 260px)', md: 'calc(100vh - 380px)' },
          minHeight: 520
        }}
      >
        {/* ---------------- LEFT: LIST ---------------- */}
        <Box
          sx={{
            display: { xs: active ? 'none' : 'flex', md: 'flex' },
            flexDirection: 'column',
            borderRight: { md: `1px solid ${HEADER_LINE}` },
            minHeight: 0
          }}
        >
          <Box sx={{ p: '8px', borderBottom: `1px solid ${LINE}`, flexShrink: 0 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                height: 44,
                px: '12px',
                border: `1px solid ${LINE}`,
                borderRadius: '6px',
                '&:focus-within': { borderColor: BRAND }
              }}
            >
              <Box
                component="input"
                type="search"
                aria-label="Search chats"
                placeholder={kind === 'support' ? 'Search queries' : 'Search chats'}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ flex: 1, minWidth: 0, border: 0, outline: 0, bgcolor: 'transparent', fontFamily: 'inherit', fontSize: 14, color: INK }}
              />
              <FiSearch size={16} color="#8A9199" />
            </Box>
          </Box>

          <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress size={26} />
              </Box>
            ) : visible.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6, px: 2 }}>
                <Typography sx={{ fontSize: 14, fontWeight: 500, color: INK }}>
                  {filter === 'unread' ? 'No unread messages' : kind === 'support' ? 'No support queries' : 'No conversations yet'}
                </Typography>
                <Typography sx={{ mt: 0.5, fontSize: 13, color: MUTED }}>
                  {kind === 'support'
                    ? "You haven't raised any support queries yet."
                    : 'Your seller chats and support queries will appear here.'}
                </Typography>
              </Box>
            ) : (
              visible.map((item) => {
                const selected = item.id === activeId;
                const isSupport = item.type === 'support';
                return (
                  <Box
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => select(item)}
                    onKeyDown={(e) => (e.key === 'Enter' ? select(item) : undefined)}
                    sx={{
                      position: 'relative',
                      display: 'grid',
                      gridTemplateColumns: '40px minmax(0, 1fr)',
                      columnGap: '12px',
                      px: '16px',
                      py: '16px',
                      cursor: 'pointer',
                      bgcolor: selected ? SELECTED : 'transparent',
                      borderBottom: `1px solid ${NEUTRAL}`,
                      '&:hover': { bgcolor: selected ? SELECTED : CANVAS },
                      '&::before': selected
                        ? { content: '""', position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, bgcolor: ACCENT }
                        : undefined
                    }}
                  >
                    <Avatar
                      variant="rounded"
                      sx={{
                        width: 38,
                        height: 38,
                        borderRadius: '10px',
                        bgcolor: isSupport ? SOFT : '#fff',
                        color: isSupport ? BRAND : INK,
                        border: isSupport ? 'none' : `1px solid ${LINE}`,
                        fontSize: 13,
                        fontWeight: 500
                      }}
                    >
                      {isSupport ? 'W' : initials(item.name)}
                    </Avatar>

                    <Box sx={{ minWidth: 0 }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                        <Typography noWrap sx={{ fontSize: 15, fontWeight: 500, color: INK }}>
                          {item.name}
                        </Typography>
                        {item.unread && (
                          <Box aria-label="Unread" sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: BRAND, flexShrink: 0 }} />
                        )}
                      </Stack>
                      <Typography noWrap sx={{ mt: '2px', fontSize: 13, color: MUTED }}>
                        {item.context}
                      </Typography>
                      <Typography
                        sx={{
                          mt: '6px',
                          fontSize: 14,
                          color: MUTED,
                          display: '-webkit-box',
                          WebkitLineClamp: 1,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}
                      >
                        {item.preview}
                      </Typography>
                      <Typography sx={{ mt: '6px', fontSize: 13, color: MUTED }}>{formatStamp(item.date)}</Typography>
                    </Box>
                  </Box>
                );
              })
            )}
          </Box>
        </Box>

        {/* ---------------- RIGHT: CONVERSATION ---------------- */}
        <Box
          sx={{
            display: { xs: active ? 'block' : 'none', md: 'block' },
            minHeight: 0,
            minWidth: 0,
            height: '100%'
          }}
        >
          {!active ? (
            <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: CANVAS }}>
              <Typography sx={{ fontSize: 14, color: MUTED }}>Select a conversation to read it.</Typography>
            </Box>
          ) : active.type === 'support' ? (
            <TicketPane ticketId={active.raw._id} onBack={() => setActiveId(null)} />
          ) : (
            <QuoteChatPane quote={active.raw} sellerName={active.name} onBack={() => setActiveId(null)} />
          )}
        </Box>
      </Box>
    </Box>
  );
}
