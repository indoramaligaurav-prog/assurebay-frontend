'use client';
import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useRouter } from 'next/navigation';
import { Box, Button, CircularProgress, Dialog, IconButton, MenuItem, Select, Typography } from '@mui/material';
import { IoCloseOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';
import * as api from 'src/services';

const CONDITIONS = [
  { value: 'new', label: 'New' },
  { value: 'refurbished', label: 'Refurbished' },
  { value: 'reconditioned', label: 'Reconditioned' },
  { value: 'overhauled', label: 'Overhauled' },
  { value: 'used', label: 'Used' },
  { value: 'as_is', label: 'As-Is' }
];

const INK = '#20242D';
const MUTED = '#667576';
const LINE = '#DADDE1';
const ACTION = '#EF7541';

const labelSx = { display: 'block', fontSize: 15, fontWeight: 500, color: '#505D5E', mb: '10px' };
const fieldSx = {
  width: '100%',
  height: 52,
  px: '16px',
  fontSize: 16,
  color: INK,
  bgcolor: '#fff',
  border: `1px solid ${LINE}`,
  borderRadius: '12px',
  outline: 'none',
  font: 'inherit',
  '&:focus': { borderColor: '#8A9496', boxShadow: '0 0 0 3px rgba(32,36,45,.06)' },
  '&::placeholder': { color: '#9AA3A4' },
  '&:disabled': { bgcolor: '#F6F7F8' }
};

export default function CreateListingModal({ open, onClose, isVendor }) {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [condition, setCondition] = useState('');
  const [loading, setLoading] = useState(false);

  const buildUrlAndGo = (categoryId) => {
    const params = new URLSearchParams();
    params.set('title', title.trim());
    params.set('condition', condition);
    if (categoryId) params.set('category', categoryId);

    router.push(`/${isVendor ? 'vendor' : 'admin'}/products/add?${params.toString()}`);
    setTimeout(() => {
      setLoading(false);
    }, 8000);
  };

  const handleContinue = async () => {
    if (!title.trim()) return toast.error('Enter a product title');
    if (!condition) return toast.error('Select condition');

    setLoading(true);
    try {
      const res = await api.suggestCategoryFromTitle(title.trim());
      const suggestedId = res?.data?.category?._id || null;
      buildUrlAndGo(suggestedId);
    } catch (err) {
      // category suggestion failing shouldn't block listing creation
      buildUrlAndGo(null);
    }
    // stays loading until navigation unmounts this component
  };

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{ sx: { borderRadius: '20px', boxShadow: '0 24px 60px rgba(20,24,32,.28)', m: { xs: 2, sm: 4 } } }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: { xs: '22px', sm: '32px' }, py: '22px', borderBottom: '1px solid #ECEEF0' }}>
        <Typography component="h2" sx={{ fontSize: 26, fontWeight: 600, letterSpacing: '-.03em', color: INK }}>
          Create a listing
        </Typography>
        <IconButton aria-label="Close" onClick={onClose} disabled={loading} size="small">
          <IoCloseOutline size={24} />
        </IconButton>
      </Box>

      <Box sx={{ px: { xs: '22px', sm: '32px' }, pt: '26px', pb: '8px' }}>
        <Typography sx={{ fontSize: 16, color: '#505D5E', mb: '26px' }}>
          Add a title and condition to get started. We&apos;ll suggest a category on the next step.
        </Typography>

        <Box sx={{ mb: '24px' }}>
          <Box component="label" htmlFor="listing-title" sx={labelSx}>
            Product title
          </Box>
          <Box
            component="input"
            id="listing-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Apple iPhone 14 Pro Max 256GB"
            disabled={loading}
            sx={fieldSx}
          />
        </Box>

        <Box sx={{ mb: '8px' }}>
          <Box component="label" htmlFor="listing-condition" sx={labelSx}>
            Condition
          </Box>
          <Select
            id="listing-condition"
            displayEmpty
            fullWidth
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            disabled={loading}
            renderValue={(v) => (v ? CONDITIONS.find((c) => c.value === v)?.label : <span style={{ color: '#9AA3A4' }}>Select condition</span>)}
            sx={{
              height: 52,
              fontSize: 16,
              color: INK,
              borderRadius: '12px',
              '& .MuiOutlinedInput-notchedOutline': { borderColor: LINE },
              '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#8A9496' },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#8A9496', borderWidth: 1 }
            }}
          >
            {CONDITIONS.map((c) => (
              <MenuItem key={c.value} value={c.value}>
                {c.label}
              </MenuItem>
            ))}
          </Select>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: '12px',
          mx: { xs: '22px', sm: '32px' },
          mt: '20px',
          py: '20px',
          borderTop: '1px solid #ECEEF0'
        }}
      >
        <Button onClick={onClose} disabled={loading} sx={{ textTransform: 'none', fontSize: 15, fontWeight: 500, color: MUTED, borderRadius: '12px', px: '18px', height: 46 }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          disableElevation
          onClick={handleContinue}
          disabled={loading || !title.trim() || !condition}
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}
          sx={{
            textTransform: 'none',
            fontSize: 16,
            fontWeight: 600,
            borderRadius: '12px',
            px: '26px',
            height: 46,
            bgcolor: ACTION,
            '&:hover': { bgcolor: '#E0652F' },
            '&.Mui-disabled': { bgcolor: '#F6C3AC', color: '#fff' }
          }}
        >
          {loading ? 'Finding category…' : 'Continue'}
        </Button>
      </Box>
    </Dialog>
  );
}

CreateListingModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  isVendor: PropTypes.bool
};