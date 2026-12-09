'use client';
import React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { useRouter } from '@bprogress/next';
import Link from 'next/link';
import { useDispatch } from 'react-redux';
import { Box, Dialog, Skeleton, TextField } from '@mui/material';
import { FiX } from 'react-icons/fi';
import { FormikProvider, useFormik } from 'formik';

import * as api from 'src/services';
import countries from 'src/data/countries.json';
import PhoneInputField from 'src/components/phone-input-field';
import UploadAvatar from '@/components/upload/upload-avatar';
import SellerTierCard from '@/components/seller-tier-card';
import AccountChangePassword from '@/components/forms/settings/change-password-form';
import ShippingCurrencyDialog from '@/components/dialog/Shippingcurrencydialog';
import { useUploadSingleFile } from '@/hooks/use-upload-file';
import { useGeoPrefs } from '@/hooks/useGeoPrefs';
import { signIn } from 'src/redux/slices/user';
import { setCurrency } from '@/redux/slices/currency';
import { profileSchema } from '@/validations';

import {
  ADDRESS_BOOK,
  NOTIFICATION_PREFERENCES,
  SECURITY_STATUS,
  SIGNED_IN_DEVICES,
  SETTINGS_TABS,
  STATIC_NOTE,
  getAccountType,
  staticSettingsApi
} from './settings-data';

/* ───────────────────────── design tokens (from the prototype) ───────────── */
const T = { ink: '#15171A', muted: '#676D76', line: '#E1E4E8', neutral: '#F7F8FA', brand: '#EC5800', fill: '#F28748' };

const btnSx = (primary) => ({
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
  minHeight: 44, px: 2, borderRadius: '6px', border: '1px solid',
  borderColor: primary ? 'transparent' : T.line, bgcolor: primary ? T.fill : '#fff',
  color: primary ? '#fff' : T.ink, font: 'inherit', fontSize: 14, fontWeight: primary ? 500 : 400,
  cursor: 'pointer', whiteSpace: 'nowrap',
  '&:hover:not(:disabled)': { bgcolor: primary ? T.brand : T.neutral },
  '&:disabled': { opacity: 0.55, cursor: 'not-allowed' },
  '&:focus-visible': { outline: `2px solid ${T.muted}`, outlineOffset: '-2px' }
});
const Btn = ({ primary, sx, ...p }) => <Box component="button" type="button" sx={{ ...btnSx(primary), ...sx }} {...p} />;

const linkBtnSx = {
  border: 0, bgcolor: 'transparent', color: T.ink, font: 'inherit', fontSize: 14, cursor: 'pointer',
  minWidth: 44, minHeight: 44, px: 1, borderRadius: '6px',
  '&:hover:not(:disabled)': { bgcolor: T.neutral }, '&:disabled': { color: '#9299A3', cursor: 'not-allowed' }
};

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '6px', fontSize: 14, bgcolor: '#fff',
    '& fieldset': { borderColor: T.line },
    '&:hover fieldset': { borderColor: '#B9BFC7' },
    '&.Mui-focused fieldset': { borderColor: '#929AA5', borderWidth: '1px' }
  },
  '& .MuiInputBase-input': { py: '10px' },
  '& .MuiFormHelperText-root': { mx: 0, fontSize: 12 }
};
const TF = (props) => <TextField fullWidth size="small" sx={fieldSx} {...props} />;

const panelSx = { bgcolor: '#fff', border: `1px solid ${T.line}`, borderRadius: '12px', p: { xs: '19px 17px', sm: '28px' } };
const h2Sx = { m: 0, fontSize: 18, fontWeight: 500, lineHeight: 1.4, letterSpacing: '-.2px', color: T.ink };
const subSx = { m: '5px 0 0', color: T.muted, fontSize: 14, lineHeight: 1.6, maxWidth: 650 };
const noteSx = { m: '17px 0 0', color: T.muted, fontSize: 12, lineHeight: 1.7 };

const Heading = ({ title, copy }) => (
  <Box sx={{ mb: '22px' }}>
    <Box component="h2" sx={h2Sx}>{title}</Box>
    {copy && <Box component="p" sx={subSx}>{copy}</Box>}
  </Box>
);

const Chip = ({ children, tone }) => (
  <Box component="span" sx={{ display: 'inline-flex', px: '7px', py: '2px', borderRadius: '4px', fontSize: 12, lineHeight: 1.5,
    bgcolor: tone === 'good' ? '#E8F5EC' : T.neutral, color: tone === 'good' ? '#1E6B34' : T.muted }}>
    {children}
  </Box>
);

function Modal({ open, onClose, title, copy, children, maxWidth = 580 }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth={false}
      PaperProps={{ sx: { maxWidth, width: 'calc(100% - 24px)', m: '12px', borderRadius: '14px', border: `1px solid ${T.line}`, boxShadow: '0 20px 70px #15171A26' } }}>
      <Box sx={{ p: { xs: '20px', sm: '26px' }, color: T.ink }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: '13px' }}>
          <Box component="h2" sx={{ ...h2Sx, flex: 1 }}>{title}</Box>
          <Box component="button" type="button" aria-label="Close" onClick={onClose}
            sx={{ ...linkBtnSx, display: 'grid', placeItems: 'center', width: 44, p: 0, color: T.muted }}>
            <FiX size={20} />
          </Box>
        </Box>
        {copy && <Box component="p" sx={{ m: '0 0 22px', color: T.muted, fontSize: 14, lineHeight: 1.7 }}>{copy}</Box>}
        {children}
      </Box>
    </Dialog>
  );
}
const Actions = ({ children }) => (
  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap', mt: '26px', pt: '20px', borderTop: `1px solid ${T.line}` }}>{children}</Box>
);

/* A label column + content column row, like the prototype's open profile rows. */
function DetailRow({ label, children, last, top }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0,1fr)', sm: '160px minmax(0,1fr)' }, gap: { xs: '7px', sm: '6px 26px' },
      py: '12px', borderBottom: last ? 0 : `1px solid ${T.line}`, alignItems: 'start' }}>
      <Box component="span" sx={{ pt: { xs: 0, sm: top === false ? 0 : '10px' }, fontSize: 14, lineHeight: '24px' }}>{label}</Box>
      <Box sx={{ minWidth: 0 }}>{children}</Box>
    </Box>
  );
}


/* One profile row: display <-> inline editor. Defined at module level so inputs keep focus while typing. */
function EditableRow({ id, label, fields, display, editor, last, top, editing, busy, saving, onEdit, onSave, onCancel }) {
  const isEditing = editing === id;
  return (
    <DetailRow label={label} last={last} top={top}>
      {isEditing ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {editor}
          <Box sx={{ display: 'flex', gap: '8px', flexWrap: 'wrap', pt: '5px' }}>
            <Btn primary disabled={busy} onClick={() => onSave(fields)}>{saving ? 'Saving…' : 'Save'}</Btn>
            <Btn onClick={() => onCancel(fields)}>Cancel</Btn>
          </Box>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, minHeight: 44 }}>
          <Box sx={{ minWidth: 0, fontSize: 14, lineHeight: '24px', overflowWrap: 'anywhere' }}>{display}</Box>
          <Box component="button" type="button" sx={linkBtnSx} disabled={Boolean(editing)} onClick={() => onEdit(id)}
            aria-label={`Edit ${label.toLowerCase()}`}>Edit</Box>
        </Box>
      )}
    </DetailRow>
  );
}

/* Security list row. `trailing` overrides the button (use null to show nothing). */
function SecRow({ title, copy, action, onClick, link, trailing }) {
  return (
    <Box sx={{ display: 'flex', alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between', gap: 3, flexDirection: { xs: 'column', sm: 'row' },
      minHeight: 92, py: '22px', borderBottom: `1px solid ${T.line}`, '&:last-of-type': { borderBottom: 0 } }}>
      <Box sx={{ minWidth: 0 }}>
        <Box component="strong" sx={{ display: 'block', fontSize: 14, fontWeight: 500 }}>{title}</Box>
        <Box component="p" sx={{ m: '4px 0 0', color: T.muted, fontSize: 13, lineHeight: 1.6, maxWidth: 600 }}>{copy}</Box>
      </Box>
      {trailing !== undefined ? trailing : link
        ? <Box component="button" type="button" onClick={onClick} sx={{ ...linkBtnSx, textDecoration: 'underline', textDecorationColor: '#A7ADB5', textUnderlineOffset: '4px', whiteSpace: 'nowrap' }}>{action}</Box>
        : <Btn onClick={onClick}>{action}</Btn>}
    </Box>
  );
}

/* ───────────────────────────── main component ───────────────────────────── */
export default function AccountSettings({ user, isLoading }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  const [tab, setTab] = React.useState('profile');
  const [editing, setEditing] = React.useState(null);
  const [verifyLoading, setVerifyLoading] = React.useState(false);

  /* ── existing mutations (unchanged logic) ── */
  const { mutate, isPending: updateLoading } = useMutation({
    mutationFn: api.updateProfile,
    onSuccess: (res) => {
      dispatch(signIn(res.data));
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      toast.success('Updated profile');
    }
  });

  const { mutateAsync: deleteMutate, isPending: deleteLoading } = useMutation({
    mutationFn: api.singleDeleteFile,
    onError: (error) => toast.error(error?.response?.data?.message || 'Something went wrong!')
  });

  const { mutate: uploadMutate, isPending: avatarLoading } = useUploadSingleFile(
    async (data) => {
      if (Boolean(values.cover?._id)) await deleteMutate(values.cover._id);
      setFieldValue('cover', { _id: data.public_id, url: data.secure_url });
      toast.success('Image Uploaded');
    },
    (error) => {
      console.error(error);
      toast.error(error.message);
    }
  );

  const { mutate: resendOtpMutate } = useMutation({
    mutationFn: api.resendOTP,
    retry: false,
    onSuccess: () => {
      toast.success('OTP resent');
      setVerifyLoading(false);
      router.push('/auth/verify-otp');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Invalid OTP.');
      setVerifyLoading(false);
    }
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      username: user?.username || '',
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      gender: user?.gender || '',
      about: user?.about || '',
      cover: user?.cover,
      address: user?.address || '',
      city: user?.city || '',
      state: user?.state || '',
      country: user?.country || 'Andorra',
      zip: user?.zip || ''
    },
    validationSchema: profileSchema,
    onSubmit: (values) => mutate({ ...values })
  });
  const { values, errors, touched, getFieldProps, setFieldValue, setFieldTouched, setFieldError } = formik;

  /* ── row editing helpers ── */
  const startEdit = (key) => setEditing(key);
  const cancelEdit = (fields) => {
    fields.forEach((f) => {
      setFieldValue(f, formik.initialValues[f], false);
      setFieldError(f, undefined);
      setFieldTouched(f, false, false);
    });
    setEditing(null);
  };
  const saveFields = async (fields) => {
    const errs = await formik.validateForm();
    fields.forEach((f) => setFieldTouched(f, true, false));
    if (fields.some((f) => errs[f])) return;
    mutate({ ...formik.values }, { onSuccess: () => setEditing(null) });
  };
  const err = (f) => Boolean(touched[f] && errors[f]);
  const help = (f) => (touched[f] && errors[f]) || undefined;

  const handleDrop = (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) uploadMutate({ file });
  };

  const onVerifyEmail = () => {
    setVerifyLoading(true);
    resendOtpMutate({ email: user.email });
  };

  const fullName = [values.firstName, values.lastName].filter(Boolean).join(' ');
  const initials = (fullName || values.username || 'U').split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase();

  /* shared props for every editable row (EditableRow lives outside this component so it keeps its identity) */
  const rp = { editing, busy: updateLoading || avatarLoading || deleteLoading, saving: updateLoading, onEdit: startEdit, onSave: saveFields, onCancel: cancelEdit };
  const empty = <Box component="span" sx={{ color: T.muted }}>Not added</Box>;

  /* ───────────────────────────── PROFILE TAB ───────────────────────────── */
  const profileTab = (
    <Box>
      {/* Seller tier: component renders only for vendor accounts, nothing for buyers */}
      <Box sx={{ mb: '24px', '&:empty': { display: 'none' },
        '& .MuiCard-root': { boxShadow: 'none', border: `1px solid ${T.line}`, borderRadius: '12px' } }}>
        <SellerTierCard />
      </Box>

      <Box component="h2" sx={{ ...h2Sx, mb: '16px' }}>Profile details</Box>
      {isLoading ? (
        [0, 1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" height={44} sx={{ mb: '14px' }} />)
      ) : (
        <>
          <EditableRow {...rp} id="photo" label="Profile photo" fields={['cover']} top={false}
            display={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Box sx={{ width: 48, height: 48, borderRadius: '12px', bgcolor: T.neutral, display: 'grid', placeItems: 'center',
                  fontWeight: 500, overflow: 'hidden', flex: 'none', backgroundImage: values.cover?.url ? `url(${values.cover.url})` : 'none',
                  backgroundSize: 'cover', backgroundPosition: 'center' }}>
                  {!values.cover?.url && initials}
                </Box>
                <Box component="span" sx={{ color: T.muted }}>{values.cover?.url ? 'Photo added' : 'No photo yet'}</Box>
              </Box>
            }
            editor={
              <UploadAvatar accept="image/*" file={values.cover?.url || ''} loading={avatarLoading || deleteLoading}
                maxSize={3145728} onDrop={handleDrop} error={Boolean(touched.cover?.url && errors.cover?.url)}
                caption={<Box component="span" sx={{ display: 'block', textAlign: 'center', color: T.muted, fontSize: 12, mt: 1 }}>
                  Allowed *.jpeg, *.jpg, *.png, *.gif · max 3 MB</Box>} />
            } />

          <DetailRow label="Username">
            <Box sx={{ display: 'flex', alignItems: 'center', minHeight: 44, fontSize: 14 }}>{values.username || empty}</Box>
          </DetailRow>

          <EditableRow {...rp} id="name" label="Full name" fields={['firstName', 'lastName']}
            display={fullName || empty}
            editor={
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: '12px' }}>
                <TF label="First name" {...getFieldProps('firstName')} error={err('firstName')} helperText={help('firstName')} />
                <TF label="Last name" {...getFieldProps('lastName')} error={err('lastName')} helperText={help('lastName')} />
              </Box>
            } />

          <DetailRow label="Email address">
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, minHeight: 44, flexWrap: 'wrap' }}>
              <Box sx={{ fontSize: 14, overflowWrap: 'anywhere' }}>
                {values.email || empty}{' '}
                {values.email && <Chip tone={user?.isVerified ? 'good' : undefined}>{user?.isVerified ? 'Verified' : 'Not verified'}</Chip>}
              </Box>
              {values.email && !user?.isVerified && (
                <Box component="button" type="button" sx={linkBtnSx} disabled={verifyLoading} onClick={onVerifyEmail}>
                  {verifyLoading ? 'Sending…' : 'Verify'}
                </Box>
              )}
            </Box>
          </DetailRow>

          <EditableRow {...rp} id="phone" label="Phone number" fields={['phone']}
            display={values.phone || empty}
            editor={<PhoneInputField error={errors?.phone} onChange={(val) => setFieldValue('phone', val)} value={values.phone} />} />

          <EditableRow {...rp} id="gender" label="Gender" fields={['gender']}
            display={values.gender ? values.gender[0].toUpperCase() + values.gender.slice(1) : empty}
            editor={
              <TF select SelectProps={{ native: true }} {...getFieldProps('gender')} error={err('gender')} helperText={help('gender')}>
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </TF>
            } />

          <EditableRow {...rp} id="about" label="About" fields={['about']}
            display={values.about || empty}
            editor={<TF multiline minRows={4} maxRows={6} {...getFieldProps('about')} />} />

          <DetailRow label="Account type" last top={false}>
            <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px 12px', minHeight: 24, fontSize: 14 }}>
              <Box component="span" sx={{ fontWeight: 500 }}>{getAccountType(user)}</Box>
              <Box component="span" sx={{ color: T.muted, fontSize: 12 }}>Fixed at registration</Box>
            </Box>
          </DetailRow>
        </>
      )}
    </Box>
  );

  /* ─────────────────────────── ADDRESSES TAB ─────────────────────────── */
  const [book, setBook] = React.useState(ADDRESS_BOOK);
  const [primaryOpen, setPrimaryOpen] = React.useState(false);
  const [addrDialog, setAddrDialog] = React.useState(null); // null | {} (new) | address (edit)
  const [addrNote, setAddrNote] = React.useState('');

  const hasPrimary = Boolean(values.address || values.city || values.zip);
  const primaryLines = [values.address, [values.city, values.state, values.zip].filter(Boolean).join(', '), values.country].filter(Boolean);

  const AddressCard = ({ title, badge, lines, extra, onEdit, onRemove }) => (
    <Box component="article" sx={{ border: `1px solid ${T.line}`, borderRadius: '8px', p: { xs: '17px', sm: '20px' }, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', mb: '13px' }}>
        <Box component="h3" sx={{ m: 0, fontSize: 15, fontWeight: 500 }}>{title}</Box>
        {badge && <Chip>{badge}</Chip>}
      </Box>
      <Box component="address" sx={{ m: 0, color: T.muted, fontSize: 14, lineHeight: 1.7, fontStyle: 'normal', overflowWrap: 'anywhere' }}>
        {lines.map((l, i) => <React.Fragment key={i}>{i > 0 && <br />}{i === 0 ? <Box component="strong" sx={{ color: T.ink, fontWeight: 400 }}>{l}</Box> : l}</React.Fragment>)}
      </Box>
      {extra && <Box component="p" sx={{ m: '10px 0 0', color: T.muted, fontSize: 13 }}>{extra}</Box>}
      <Box sx={{ display: 'flex', gap: '8px', mt: 'auto', pt: '16px' }}>
        <Btn onClick={onEdit}>Edit</Btn>
        {onRemove && <Btn onClick={onRemove}>Remove</Btn>}
      </Box>
    </Box>
  );

  const addressesTab = (
    <Box sx={panelSx}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: '18px', flexDirection: { xs: 'column', sm: 'row' }, mb: '22px' }}>
        <Box>
          <Box component="h2" sx={h2Sx}>Your addresses</Box>
          <Box component="p" sx={subSx}>Save delivery and billing details for your next purchase.</Box>
        </Box>
        <Btn primary onClick={() => setAddrDialog({})}>Add address</Btn>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: '16px' }}>
        {hasPrimary ? (
          <AddressCard title="Primary address" badge="Default delivery & billing" lines={[fullName || values.username, ...primaryLines]}
            onEdit={() => setPrimaryOpen(true)} />
        ) : (
          <Box sx={{ gridColumn: '1 / -1', p: '26px', border: `1px dashed ${T.line}`, borderRadius: '8px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
            <Box component="h3" sx={{ m: 0, fontSize: 15, fontWeight: 500 }}>No saved address yet</Box>
            <Box component="p" sx={{ m: 0, color: T.muted, fontSize: 14, lineHeight: 1.6, maxWidth: 530 }}>
              Add your primary address to keep your delivery and billing details together.
            </Box>
            <Btn sx={{ mt: '9px' }} onClick={() => setPrimaryOpen(true)}>Add primary address</Btn>
          </Box>
        )}
        {book.map((a) => (
          <AddressCard key={a._id} title={a.label || 'Address'} badge={a.isDefaultDelivery ? 'Default delivery' : ''}
            lines={[a.recipient, a.company, a.line1, a.line2, [a.city, a.region, a.postal].filter(Boolean).join(', '), a.country, a.phone].filter(Boolean)}
            extra={a.instructions ? `Delivery instructions: ${a.instructions}` : ''}
            onEdit={() => setAddrDialog(a)}
            onRemove={async () => {
              await staticSettingsApi.removeAddress(a._id);
              setBook((b) => b.filter((x) => x._id !== a._id));
              setAddrNote(`Address removed. ${STATIC_NOTE}`);
            }} />
        ))}
      </Box>
      <Box component="p" sx={noteSx} role="status">{addrNote || 'Your primary address is saved to your profile and used at checkout.'}</Box>
    </Box>
  );

  /* ─────────────────────────── PREFERENCES TAB ─────────────────────────── */
  const { prefs, savePrefs } = useGeoPrefs(countries);
  const [currencyOpen, setCurrencyOpen] = React.useState(false);
  const onCurrencyClose = (result) => {
    setCurrencyOpen(false);
    if (result) {
      savePrefs({ currency: result.currency });
      dispatch(setCurrency(result.currency));
    }
  };

  const [notifs, setNotifs] = React.useState(() => Object.fromEntries(NOTIFICATION_PREFERENCES.map((n) => [n.key, n.enabled])));
  const [notifSaving, setNotifSaving] = React.useState(false);
  const [notifNote, setNotifNote] = React.useState('');
  const saveNotifs = async (e) => {
    e.preventDefault();
    setNotifSaving(true);
    await staticSettingsApi.saveNotifications(notifs);
    setNotifSaving(false);
    setNotifNote(`Preferences saved. ${STATIC_NOTE}`);
    toast.success('Preferences saved');
  };

  const preferencesTab = (
    <Box sx={panelSx}>
      <Heading title="Delivery & preferences" copy="Choose where you shop from and the currency you prefer to see." />
      <Box sx={{ display: 'flex', alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between', gap: '16px', flexDirection: { xs: 'column', sm: 'row' },
        p: { xs: '16px', sm: '19px 20px' }, border: `1px solid ${T.line}`, borderRadius: '8px', bgcolor: T.neutral }}>
        <Box component="dl" sx={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(110px,1fr))', gap: '24px', m: 0 }}>
          <Box><Box component="dt" sx={{ color: T.muted, fontSize: 12, mb: '5px' }}>Ship to</Box>
            <Box component="dd" sx={{ m: 0, fontSize: 14 }}>{prefs?.country?.label || values.country || '—'}</Box></Box>
          <Box><Box component="dt" sx={{ color: T.muted, fontSize: 12, mb: '5px' }}>Display currency</Box>
            <Box component="dd" sx={{ m: 0, fontSize: 14 }}>{prefs?.currency || '—'}</Box></Box>
        </Box>
        <Btn onClick={() => setCurrencyOpen(true)}>Change preferences</Btn>
      </Box>

      <Box component="form" onSubmit={saveNotifs} sx={{ mt: '28px', pt: '28px', borderTop: `1px solid ${T.line}` }}>
        <Heading title="Email notifications" copy="Choose which buying updates you receive by email. Security notices are managed separately." />
        {NOTIFICATION_PREFERENCES.map((n, i) => (
          <Box key={n.key} component="label" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 3, minHeight: 76, py: '16px',
            pt: i === 0 ? 0 : '16px', borderTop: i === 0 ? 0 : `1px solid ${T.line}`, cursor: 'pointer' }}>
            <Box sx={{ minWidth: 0 }}>
              <Box component="strong" sx={{ display: 'block', fontSize: 14, fontWeight: 400 }}>{n.title}</Box>
              <Box component="small" sx={{ display: 'block', mt: '4px', color: T.muted, fontSize: 12, lineHeight: 1.6, maxWidth: 620 }}>{n.description}</Box>
            </Box>
            <Box component="input" type="checkbox" aria-label={n.title} checked={Boolean(notifs[n.key])}
              onChange={(e) => { setNotifs((s) => ({ ...s, [n.key]: e.target.checked })); setNotifNote('Unsaved changes'); }}
              sx={{ flex: 'none', width: 19, height: 19, m: '0 4px 0 0', accentColor: T.brand, cursor: 'pointer' }} />
          </Box>
        ))}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mt: '28px', pt: '22px', borderTop: `1px solid ${T.line}`, flexWrap: 'wrap' }}>
          <Box component="p" sx={{ m: 0, color: T.muted, fontSize: 12, flex: 1 }} role="status">{notifNote || STATIC_NOTE}</Box>
          <Btn primary type="submit" disabled={notifSaving}>{notifSaving ? 'Saving…' : 'Save preferences'}</Btn>
        </Box>
      </Box>
    </Box>
  );

  /* ───────────────────────────── SECURITY TAB ───────────────────────────── */
  const [pwOpen, setPwOpen] = React.useState(false);
  const [devicesOpen, setDevicesOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const soon = () => toast('This option is coming soon.');

  const securityTab = (
    <Box sx={panelSx}>
      <Heading title="Sign-in & security" copy="Manage how you access and protect your buyer account." />
      <Box sx={{ borderTop: `1px solid ${T.line}` }}>
        <SecRow title="Password" copy="Use a unique password for your Wreeo account." action="Change password" onClick={() => setPwOpen(true)} />
        <SecRow title="Email verification"
          copy={user?.email ? `${user.email} · ${user?.isVerified ? 'Verified' : 'Not verified'}` : 'Add an email address to verify it.'}
          action={verifyLoading ? 'Sending…' : 'Verify email'} onClick={onVerifyEmail}
          trailing={user?.isVerified ? <Chip tone="good">Verified</Chip> : user?.email ? undefined : null} />
        <SecRow title="Phone verification"
          copy={values.phone ? `${values.phone} · ${SECURITY_STATUS.phoneVerified ? 'Verified' : 'Not verified'}` : 'Add a phone number in Profile to verify it.'}
          action="Verify phone" onClick={soon} />
        <SecRow title="Two-step verification"
          copy={SECURITY_STATUS.twoStep.enabled ? 'On · Authenticator app' : 'Not set up · Add an extra step when signing in.'}
          action="Set up" onClick={soon} />
        <SecRow title="Signed-in devices" copy="Review your sessions and sign out of other devices." action="View devices" onClick={() => setDevicesOpen(true)} />
      </Box>

      <Box sx={{ mt: '28px', pt: '28px', borderTop: `1px solid ${T.line}` }}>
        <Heading title="Privacy & account" copy="Access your account information or review account closure." />
        <Box sx={{ borderTop: `1px solid ${T.line}` }}>
          <SecRow title="Your account data" copy="Download the profile, addresses and preferences saved on your account." action="Download my data" onClick={soon} />
          <SecRow title="Delete account" copy="Review what happens before requesting account deletion." action="Delete account" link onClick={() => setDeleteOpen(true)} />
        </Box>
      </Box>
    </Box>
  );

  /* ─────────────────────────────── DIALOGS ─────────────────────────────── */
  const primaryFields = ['address', 'city', 'state', 'country', 'zip'];

  return (
    <FormikProvider value={formik}>
      <Box>
        <Box sx={{ maxWidth: 1040, minWidth: 0, pb: 2, color: T.ink, fontSize: 14 }}>
          <Box role="tablist" aria-label="Settings sections"
            sx={{ display: 'flex', gap: { xs: '22px', sm: '28px' }, overflowX: 'auto', mb: '24px', borderBottom: `1px solid ${T.line}`, scrollbarWidth: 'thin' }}>
            {SETTINGS_TABS.map((t) => (
              <Box key={t.id} component="button" type="button" role="tab" aria-selected={tab === t.id}
                onClick={() => { if (!editing) setTab(t.id); else toast('Save or cancel your current edit first.'); }}
                sx={{ flex: 'none', minHeight: 49, p: '0 0 14px', border: 0, borderBottom: '2px solid', borderBottomColor: tab === t.id ? T.brand : 'transparent',
                  bgcolor: 'transparent', color: tab === t.id ? T.ink : T.muted, font: 'inherit', fontSize: 14,
                  fontWeight: tab === t.id ? 500 : 400, cursor: 'pointer', whiteSpace: 'nowrap', '&:hover': { color: T.ink } }}>
                {t.label}
              </Box>
            ))}
          </Box>

          <Box role="tabpanel">
            {tab === 'profile' && profileTab}
            {tab === 'addresses' && addressesTab}
            {tab === 'preferences' && preferencesTab}
            {tab === 'security' && securityTab}
          </Box>
        </Box>
      </Box>

      {/* Primary address → saved through the existing profile mutation */}
      <Modal open={primaryOpen} onClose={() => { cancelEdit(primaryFields); setPrimaryOpen(false); }} title="Primary address"
        copy="This is the address used for delivery and billing at checkout.">
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: '18px 20px' }}>
          <Box sx={{ gridColumn: '1 / -1' }}><TF label="Address" {...getFieldProps('address')} /></Box>
          <TF label="Country" select SelectProps={{ native: true }} {...getFieldProps('country')}>
            {countries.map((o) => <option key={o.code} value={o.label}>{o.label}</option>)}
          </TF>
          <TF label="Town / city" {...getFieldProps('city')} />
          <TF label="State" {...getFieldProps('state')} />
          <TF label="Zip / postal code" {...getFieldProps('zip')} />
        </Box>
        <Actions>
          <Btn onClick={() => { cancelEdit(primaryFields); setPrimaryOpen(false); }}>Cancel</Btn>
          <Btn primary disabled={updateLoading} onClick={() => { mutate({ ...formik.values }, { onSuccess: () => setPrimaryOpen(false) }); }}>
            {updateLoading ? 'Saving…' : 'Save address'}
          </Btn>
        </Actions>
      </Modal>

      {/* Extra addresses → static array until the address API is wired */}
      <AddressDialog
        value={addrDialog}
        defaults={{ recipient: fullName, phone: values.phone, country: values.country }}
        onClose={() => setAddrDialog(null)}
        onSave={async (a) => {
          const res = await staticSettingsApi.saveAddress(a);
          setBook((b) => (b.some((x) => x._id === res.data._id) ? b.map((x) => (x._id === res.data._id ? res.data : x)) : [...b, res.data]));
          setAddrNote(`Address saved. ${STATIC_NOTE}`);
          setAddrDialog(null);
        }} />

      <ShippingCurrencyDialog open={currencyOpen} onClose={onCurrencyClose} initialCurrency={prefs?.currency} initialPrefs={prefs} />

      <Modal open={pwOpen} onClose={() => setPwOpen(false)} title="Change password" copy="Enter your current password, then choose a new one." maxWidth={520}>
        <AccountChangePassword />
      </Modal>

      <Modal open={devicesOpen} onClose={() => setDevicesOpen(false)} title="Signed-in devices" copy="Review where your account is being used.">
        {SIGNED_IN_DEVICES.map((d) => (
          <Box key={d._id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, py: '14px', borderTop: `1px solid ${T.line}` }}>
            <Box><Box component="strong" sx={{ display: 'block', fontWeight: 500 }}>{d.device}</Box>
              <Box component="p" sx={{ m: '3px 0 0', color: T.muted, fontSize: 13 }}>{[d.location, d.lastActive && new Date(d.lastActive).toLocaleString()].filter(Boolean).join(' · ')}</Box></Box>
            {d.current && <Chip>Current device</Chip>}
          </Box>
        ))}
        <Actions>
          <Btn disabled>Sign out other devices</Btn>
          <Btn onClick={() => setDevicesOpen(false)}>Done</Btn>
        </Actions>
      </Modal>

      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete account"
        copy="Account deletion needs a review of open orders, refunds and support queries before it can be completed. Contact support and we’ll walk you through it.">
        <Actions>
          <Btn onClick={() => setDeleteOpen(false)}>Cancel</Btn>
          <Btn primary component={Link} href="/support" sx={{ textDecoration: 'none' }}>Contact support</Btn>
        </Actions>
      </Modal>
    </FormikProvider>
  );
}

/* Add / edit an address-book entry. Local state until /users/addresses is wired. */
function AddressDialog({ value, defaults, onClose, onSave }) {
  const open = value !== null;
  const [f, setF] = React.useState({});
  const [errs, setErrs] = React.useState({});
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (open) { setF({ ...defaults, ...value }); setErrs({}); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const p = (k, label, extra = {}) => (
    <TF label={label} value={f[k] || ''} onChange={set(k)} error={Boolean(errs[k])} helperText={errs[k]} {...extra} />
  );

  const submit = async () => {
    const e = {};
    if (!f.recipient?.trim()) e.recipient = 'Enter the recipient name.';
    if (!f.line1?.trim()) e.line1 = 'Enter the street address.';
    if (!f.city?.trim()) e.city = 'Enter the city.';
    if (!/^[+\d() .-]{6,24}$/.test((f.phone || '').trim())) e.phone = 'Enter a phone number, including the country code.';
    setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    await onSave(f);
    setBusy(false);
  };

  return (
    <Modal open={open} onClose={onClose} title={value?._id ? 'Edit address' : 'Add an address'}
      copy="Use the contact and address where you want your purchases delivered.">
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: '18px 20px' }}>
        {p('label', 'Address label (optional)', { placeholder: 'Home, office or warehouse', inputProps: { maxLength: 40 } })}
        {p('recipient', 'Recipient name')}
        {p('company', 'Company (optional)')}
        {p('phone', 'Phone number', { placeholder: 'Include country code' })}
        <Box sx={{ gridColumn: '1 / -1' }}>{p('line1', 'Address line 1')}</Box>
        <Box sx={{ gridColumn: '1 / -1' }}>{p('line2', 'Address line 2 (optional)')}</Box>
        <TF label="Country" select SelectProps={{ native: true }} value={f.country || ''} onChange={set('country')}>
          {countries.map((o) => <option key={o.code} value={o.label}>{o.label}</option>)}
        </TF>
        {p('city', 'City')}
        {p('region', 'State / province / region')}
        {p('postal', 'Postal code (if applicable)', { inputProps: { maxLength: 20 } })}
        <Box sx={{ gridColumn: '1 / -1' }}>
          {p('instructions', 'Delivery instructions (optional)', { multiline: true, minRows: 2, inputProps: { maxLength: 300 }, placeholder: 'Receiving hours, entrance or delivery contact' })}
        </Box>
      </Box>
      <Actions>
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn primary disabled={busy} onClick={submit}>{busy ? 'Saving…' : 'Save address'}</Btn>
      </Actions>
    </Modal>
  );
}
