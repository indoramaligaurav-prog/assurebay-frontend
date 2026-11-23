'use client';

import {
  Box, Stack, Typography, Autocomplete,
  TextField, Button, CircularProgress, Collapse,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ReplayOutlinedIcon      from '@mui/icons-material/ReplayOutlined';
import LocationOnOutlinedIcon  from '@mui/icons-material/LocationOnOutlined';
import InfoOutlinedIcon        from '@mui/icons-material/InfoOutlined';
import AccessTimeIcon          from '@mui/icons-material/AccessTime';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import { useState, useEffect }  from 'react';
import { Countries }            from 'src/utils/Countries';

const HANDLING_LABEL = {
  same_day: 'Same business day',
  '1_day':  '1 business day',
  '2_days': '2 business days',
  '3_days': '3 business days',
  '5_days': '5 business days',
  '6_days': '6 business days',
  '7_days': '7 business days',
  '10_days': '10 business days',
  '14_days': '14 business days',
  '15_days': '15 business days',
  '20_days': '20 business days',
};

const formatDate = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
  });
};

// ── Row ──────────────────────────────────────────────────────────────────────
function Row({ label, children }) {
  return (
    <Stack
      direction="row"
      spacing={2}
      sx={{
        py: 1.5,
        borderBottom: '1px solid',
        borderColor: '#eef2f5',
        '&:last-child': { borderBottom: 'none' },
      }}
    >
      <Typography
        sx={{ width: 92, flexShrink: 0, fontSize: 12, fontWeight: 600, color: '#485f70' }}
      >
        {label.replace(':', '')}
      </Typography>
      <Box flex={1} minWidth={0}>{children}</Box>
    </Stack>
  );
}

// ── Main ─────────────────────────────────────────────────────────────────────
export default function SellerPolicies({
  shippingPolicy,
  product,
  fedexRates   = [],
  ratesLoading = false,
  onZipChange,
    detectedCountryCode,  // ── ADD THIS
}) {
  const [countryOptions,  setCountryOptions]  = useState([]);
    const [open, setOpen] = useState(true);
  const [pendingCountry,  setPendingCountry]  = useState(null);
  const [selectedCountry, setSelectedCountry] = useState(null);

const [pendingZip, setPendingZip] = useState('');
const [selectedZip, setSelectedZip] = useState('');

  // load countries
  useEffect(() => {
    Countries().then((data) => setCountryOptions(data || []));
  }, []);

  useEffect(() => {
  if (!detectedCountryCode || !countryOptions.length) return;
  const found = countryOptions.find((c) => c.code === detectedCountryCode);
  if (found) {
    setPendingCountry(found);
    setSelectedCountry(found);
  }
}, [detectedCountryCode, countryOptions]);

  if (!product) return null;

  const { handlingTime, itemLocation, domesticReturns, internationalReturns } = product;

  // location display
  const locationText = [itemLocation?.city, itemLocation?.country]
    .filter(Boolean)
    .join(', ');

  // best (cheapest) rate
  const bestRate = fedexRates.length
    ? [...fedexRates].sort((a, b) => a.charge - b.charge)[0]
    : null;

const handleUpdate = () => {
  if (!pendingCountry) return;
  setSelectedCountry(pendingCountry);
  setSelectedZip(pendingZip);
  onZipChange(pendingCountry.code, pendingZip);
};

    return (
    <Box
      mt={2.5}
      sx={{ border: '1px solid #e1e9ee', borderRadius: '12px', bgcolor: '#fbfcfd', overflow: 'hidden' }}
    >
      {/* ── Header ── */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.25}
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen((v) => !v); } }}
        sx={{ px: 2, py: 1.5, cursor: 'pointer', userSelect: 'none' }}
      >
        <Box
          sx={{
            width: 33, height: 33, borderRadius: '9px', bgcolor: '#edf3f6', color: '#698595',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}
        >
          <LocalShippingOutlinedIcon sx={{ fontSize: 18 }} />
        </Box>
        <Box minWidth={0} flex={1}>
          <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
            Shipping, returns &amp; payments
          </Typography>
          <Typography sx={{ fontSize: 10.5, color: '#7a8d9a', lineHeight: 1.6 }}>
            Enter your country and ZIP/pincode for the most accurate shipping cost and delivery estimate.
          </Typography>
        </Box>
        <Stack direction="row" alignItems="center" spacing={0.75} sx={{ flexShrink: 0 }}>
          {bestRate && (
            <Typography
              sx={{
                fontSize: 15, fontWeight: 600, letterSpacing: '-0.3px', whiteSpace: 'nowrap',
                color: bestRate.charge === 0 ? '#37704d' : 'text.primary',
              }}
            >
              {bestRate.charge === 0
                ? 'Free'
                : `${bestRate.currency} ${Number(bestRate.charge).toLocaleString()}`}
            </Typography>
          )}
          <ExpandMoreIcon
            sx={{ fontSize: 18, color: '#718b9b', transition: 'transform .2s', transform: open ? 'rotate(180deg)' : 'none' }}
          />
        </Stack>
      </Stack>

      <Collapse in={open}>
      <Box sx={{ px: 2, pb: 0.5, borderTop: '1px solid #e4ebf0' }}>

        {/* ── Delivery to ── */}
        <Stack
          direction="row" alignItems="center" flexWrap="wrap" gap={1} py={1.5}
          sx={{ borderBottom: '1px solid #eef2f5' }}
        >
          <Stack direction="row" alignItems="center" spacing={0.5} sx={{ width: 92, flexShrink: 0 }}>
            <LocationOnOutlinedIcon sx={{ fontSize: 14, color: '#7c909f' }} />
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: '#485f70' }}>
              Delivery to
            </Typography>
          </Stack>

          <Autocomplete
            size="small"
            options={countryOptions}
            getOptionLabel={(o) => o?.label || ''}
            value={pendingCountry}
            onChange={(_, v) => setPendingCountry(v)}
            sx={{
              flex: '1 1 150px', minWidth: 140,
              '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#fff' },
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Country/region"
                sx={{ '& .MuiInputBase-input': { fontSize: 12.5 } }}
              />
            )}
          />
          <TextField
            size="small"
            placeholder="ZIP / Pincode"
            value={pendingZip}
            onChange={(e) => setPendingZip(e.target.value)}
            sx={{
              flex: '0 1 120px', minWidth: 100,
              '& .MuiInputBase-input': { fontSize: 12.5 },
              '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#fff' },
            }}
          />
          <Button
            variant="contained" size="small" disableElevation
            onClick={handleUpdate}
            disabled={!pendingCountry || ratesLoading}
            sx={{
              fontSize: 12, fontWeight: 600, py: 0.8, px: 2, minWidth: 76,
              textTransform: 'none', borderRadius: '8px',
              bgcolor: '#eaf0f4', color: '#4a687d',
              '&:hover': { bgcolor: '#dde7ee' },
            }}
          >
            {ratesLoading ? <CircularProgress size={12} color="inherit" /> : 'Update'}
          </Button>
        </Stack>

        {/* ── Accuracy note ── */}
<Stack
  direction="row"
  spacing={0.75}
  alignItems="flex-start"
  py={1}
  sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
>
  <InfoOutlinedIcon sx={{ fontSize: 14, color: 'text.disabled', mt: '2px' }} />
  <Typography variant="body2" color="text.secondary" fontSize={12.5}>
    Enter your country and ZIP/pincode for the most accurate shipping cost and delivery estimate.
  </Typography>
</Stack>

        {/* ── Shipping ── */}
        <Row label="Shipping:">
          <Stack spacing={0.6}>
            {ratesLoading ? (
              <Stack direction="row" spacing={1} alignItems="center">
                <CircularProgress size={13} />
                <Typography variant="body2" color="text.secondary">
                  Calculating shipping rates...
                </Typography>
              </Stack>
            ) : bestRate ? (
              <>
                               <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                  <Stack direction="row" spacing={0.75} alignItems="center" minWidth={0}>
                    <LocalShippingOutlinedIcon sx={{ fontSize: 15, color: '#7c909f' }} />
                    <Typography sx={{ fontSize: 13, fontWeight: 500 }} noWrap>
                      {bestRate.serviceName}
                    </Typography>
                  </Stack>
                  <Typography
                    sx={{
                      fontSize: 15, fontWeight: 600, letterSpacing: '-0.3px', whiteSpace: 'nowrap',
                      color: bestRate.charge === 0 ? '#37704d' : 'text.primary',
                    }}
                  >
                    {bestRate.charge === 0
                      ? 'Free'
                      : `${bestRate.currency} ${Number(bestRate.charge).toLocaleString()}`}
                  </Typography>
                </Stack>

                {/* all available services */}
                {fedexRates.length > 1 && (
                  <Stack spacing={0.4} pl={2.5}>
                    {fedexRates.slice(1, 4).map((rate, i) => (
                      <Typography key={i} variant="body2" color="text.secondary" fontSize={12}>
                        {rate.serviceName}:{' '}
                        {rate.charge === 0
                          ? 'Free'
                          : `${rate.currency} ${Number(rate.charge).toLocaleString()}`}
                      </Typography>
                    ))}
                  </Stack>
                )}
              </>
            ) : selectedCountry || pendingCountry ? (
  <Typography variant="body2" color="text.secondary">
    No shipping rates available for {(selectedCountry || pendingCountry)?.label}.
  </Typography>
) : (
  <Typography variant="body2" color="text.secondary">
    Select a country to see shipping rates.
  </Typography>
            )}

            {/* item location */}
            {locationText && (
              <Stack direction="row" spacing={0.5} alignItems="center" mt={0.25}>
                <LocationOnOutlinedIcon sx={{ fontSize: 13, color: 'text.disabled' }} />
                <Typography variant="body2" color="text.secondary" fontSize={12}>
                  Located in: {locationText}
                </Typography>
              </Stack>
            )}
          </Stack>
        </Row>

        {/* ── Import fees ── */}
        <Row label="Import fees:">
          {ratesLoading ? (
            <Typography variant="body2" color="text.secondary">Calculating...</Typography>
          ) : bestRate ? (
            <Stack spacing={0.25}>
              {bestRate.importFee ? (
                <>
                  <Typography variant="body2">
                    <b>
                      {bestRate.currency} {Number(bestRate.importFee).toLocaleString()}
                    </b>{' '}
                    estimated import fees
                  </Typography>
                  <Typography variant="body2" color="text.secondary" fontSize={12}>
                    Customs may apply additional duties, taxes, and processing fees on delivery.
                  </Typography>
                </>
              ) : bestRate.importFeesNote === 'may_apply' ? (
                <Stack spacing={0.25}>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <InfoOutlinedIcon sx={{ fontSize: 14, color: 'text.disabled' }} />
                    <Typography variant="body2">
                      Import fees may apply on delivery
                    </Typography>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" fontSize={12}>
                    Customs may apply import fees when your item arrives, including
                    duties, taxes, and processing fees.
                  </Typography>
                </Stack>
              ) : (
                <Typography variant="body2" color="success.main" fontSize={13}>
                  No import fees expected for this destination.
                </Typography>
              )}
            </Stack>
          ) : (
            <Typography variant="body2" color="text.secondary">
              {selectedCountry
                ? 'Could not determine import fees.'
                : 'Select a country to check import fees.'}
            </Typography>
          )}
        </Row>

        {/* ── Delivery ── */}
        <Row label="Delivery:">
          <Stack spacing={0.5}>
            {ratesLoading ? (
              <Typography variant="body2" color="text.secondary">Calculating...</Typography>
            ) : fedexRates.length > 0 ? (
              <>
                {fedexRates.slice(0, 3).map((rate, i) => (
                  <Stack key={i} direction="row" spacing={0.5} alignItems="center">
                    <AccessTimeIcon sx={{ fontSize: 14, color: 'text.disabled' }} />
                    <Typography variant="body2">
                      {rate.deliveryDate ? (
                        <>Estimated by <b>{formatDate(rate.deliveryDate)}</b> · {rate.serviceName}</>
                      ) : rate.transitDays ? (
                        <>{rate.serviceName} · {rate.transitDays}</>
                      ) : (
                        <>{rate.serviceName}</>
                      )}
                    </Typography>
                  </Stack>
                ))}
                {handlingTime && (
                  <Typography variant="body2" color="text.secondary" fontSize={12} mt={0.25}>
                    + Handling time: {HANDLING_LABEL[handlingTime] || handlingTime}
                  </Typography>
                )}
              </>
            ) : (
              <Typography variant="body2" color="text.secondary">
                {selectedCountry || pendingCountry
  ? `No delivery estimate available for ${(selectedCountry || pendingCountry)?.label}.`
  : 'Select a country to see delivery estimate.'}
                {!selectedCountry && handlingTime && (
                  <Box component="span" display="block" mt={0.5} fontSize={12}>
                    Handling time: {HANDLING_LABEL[handlingTime] || handlingTime}
                  </Box>
                )}
              </Typography>
            )}
          </Stack>
        </Row>

        {/* ── Returns ── */}
        <Row label="Returns:">
          <Stack spacing={0.75}>
            {domesticReturns && (
              <Stack direction="row" spacing={0.5} alignItems="flex-start">
                <ReplayOutlinedIcon sx={{ fontSize: 14, color: 'text.disabled', mt: '3px' }} />
                <Typography variant="body2">
                  {domesticReturns.accepted
                    ? `${domesticReturns.allowedWithin} days returns. ${
                        domesticReturns.shippingPaidBy === 'seller'
                          ? 'Seller pays return shipping.'
                          : 'Buyer pays return shipping.'
                      }`
                    : 'No domestic returns accepted.'}
                </Typography>
              </Stack>
            )}
            {internationalReturns && (
              <Stack direction="row" spacing={0.5} alignItems="flex-start">
                <ReplayOutlinedIcon sx={{ fontSize: 14, color: 'text.disabled', mt: '3px' }} />
                <Typography variant="body2" color="text.secondary" fontSize={12}>
                  {internationalReturns.accepted
                    ? `International: ${internationalReturns.allowedWithin} days. ${
                        internationalReturns.shippingPaidBy === 'seller'
                          ? 'Seller pays return shipping.'
                          : 'Buyer pays return shipping.'
                      }`
                    : 'No international returns accepted.'}
                </Typography>
              </Stack>
            )}
          </Stack>
        </Row>

      </Box>
      </Collapse>
    </Box>
  );
}