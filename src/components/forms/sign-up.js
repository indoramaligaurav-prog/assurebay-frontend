'use client';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@bprogress/next';
import Link from '@/utils/link';
import { toast } from 'react-hot-toast';
// formik
import { useFormik, Form, FormikProvider } from 'formik';
// redux
import { useDispatch } from 'react-redux';
import { signIn } from 'src/redux/slices/user';
import { setWishlist } from 'src/redux/slices/wishlist';
// api
import { useMutation } from '@tanstack/react-query';
import * as api from 'src/services';
import { useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';
// mui
import { Box } from '@mui/material';
// data + hooks + components
import countries from 'src/data/countries.json';
import { setCookie } from '@/hooks/use-cookies';
import { signUpSchema, businessSignUpSchema } from '@/validations';
import Logo from '@/components/logo';

const GOOGLE_ICON_DATA_URI =
  'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+CjwhLS0gQ29weXJpZ2h0IChjKSAyMDE2IEdvb2dsZSBJbmMuIEFsbCByaWdodHMgcmVzZXJ2ZWQuIC0tPgo8c3ZnIHdpZHRoPSIxMThweCIgaGVpZ2h0PSIxMjBweCIgdmlld0JveD0iMCAwIDExOCAxMjAiIHZlcnNpb249IjEuMSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4bWxuczp4bGluaz0iaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayI+CiAgICA8IS0tIEdlbmVyYXRvcjogU2tldGNoIDMuNiAoMjYzMDQpIC0gaHR0cDovL3d3dy5ib2hlbWlhbmNvZGluZy5jb20vc2tldGNoIC0tPgogICAgPHRpdGxlPmdvb2dsZV9idXR0bjwvdGl0bGU+CiAgICA8ZGVzYz5DcmVhdGVkIHdpdGggU2tldGNoLjwvZGVzYz4KICAgIDxkZWZzPjwvZGVmcz4KICAgIDxnIGlkPSJQYWdlLTEiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIxIiBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPgogICAgICAgIDxnIGlkPSJBcnRib2FyZC0xIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMzMyLjAwMDAwMCwgLTYzOS4wMDAwMDApIj4KICAgICAgICAgICAgPGcgaWQ9Imdvb2dsZV9idXR0biIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMzMyLjAwMDAwMCwgNjM5LjAwMDAwMCkiPgogICAgICAgICAgICAgICAgPGcgaWQ9ImxvZ29fZ29vZ2xlZ180OGRwIj4KICAgICAgICAgICAgICAgICAgICA8cGF0aCBkPSJNMTE3LjYsNjEuMzYzNjM2NCBDMTE3LjYsNTcuMTA5MDkwOSAxMTcuMjE4MTgyLDUzLjAxODE4MTggMTE2LjUwOTA5MSw0OS4wOTA5MDkxIEw2MCw0OS4wOTA5MDkxIEw2MCw3Mi4zIEw5Mi4yOTA5MDkxLDcyLjMgQzkwLjksNzkuOCA4Ni42NzI3MjczLDg2LjE1NDU0NTUgODAuMzE4MTgxOCw5MC40MDkwOTA5IEw4MC4zMTgxODE4LDEwNS40NjM2MzYgTDk5LjcwOTA5MDksMTA1LjQ2MzYzNiBDMTExLjA1NDU0NSw5NS4wMTgxODE4IDExNy42LDc5LjYzNjM2MzYgMTE3LjYsNjEuMzYzNjM2NCBMMTE3LjYsNjEuMzYzNjM2NCBaIiBpZD0iU2hhcGUiIGZpbGw9IiM0Mjg1RjQiPjwvcGF0aD4KICAgICAgICAgICAgICAgICAgICA8cGF0aCBkPSJNNjAsMTIwIEM3Ni4yLDEyMCA4OS43ODE4MTgyLDExNC42MjcyNzMgOTkuNzA5MDkwOSwxMDUuNDYzNjM2IEw4MC4zMTgxODE4LDkwLjQwOTA5MDkgQzc0Ljk0NTQ1NDUsOTQuMDA5MDkwOSA2OC4wNzI3MjczLDk2LjEzNjM2MzYgNjAsOTYuMTM2MzYzNiBDNDQuMzcyNzI3Myw5Ni4xMzYzNjM2IDMxLjE0NTQ1NDUsODUuNTgxODE4MiAyNi40MjcyNzI3LDcxLjQgTDYuMzgxODE4MTgsNzEuNCBMNi4zODE4MTgxOCw4Ni45NDU0NTQ1IEMxNi4yNTQ1NDU1LDEwNi41NTQ1NDUgMzYuNTQ1NDU0NSwxMjAgNjAsMTIwIEw2MCwxMjAgWiIgaWQ9IlNoYXBlIiBmaWxsPSIjMzRBODUzIj48L3BhdGg+CiAgICAgICAgICAgICAgICAgICAgPHBhdGggZD0iTTI2LjQyNzI3MjcsNzEuNCBDMjUuMjI3MjcyNyw2Ny44IDI0LjU0NTQ1NDUsNjMuOTU0NTQ1NSAyNC41NDU0NTQ1LDYwIEMyNC41NDU0NTQ1LDU2LjA0NTQ1NDUgMjUuMjI3MjcyNyw1Mi4yIDI2LjQyNzI3MjcsNDguNiBMMjYuNDI3MjcyNywzMy4wNTQ1NDU1IEw2LjM4MTgxODE4LDMzLjA1NDU0NTUgQzIuMzE4MTgxODIsNDEuMTU0NTQ1NSAwLDUwLjMxODE4MTggMCw2MCBDMCw2OS42ODE4MTgyIDIuMzE4MTgxODIsNzguODQ1NDU0NSA2LjM4MTgxODE4LDg2Ljk0NTQ1NDUgTDI2LjQyNzI3MjcsNzEuNCBMMjYuNDI3MjcyNyw3MS40IFoiIGlkPSJTaGFwZSIgZmlsbD0iI0ZCQkMwNSI+PC9wYXRoPgogICAgICAgICAgICAgICAgICAgIDxwYXRoIGQ9Ik02MCwyMy44NjM2MzY0IEM2OC44MDkwOTA5LDIzLjg2MzYzNjQgNzYuNzE4MTgxOCwyNi44OTA5MDkxIDgyLjkzNjM2MzYsMzIuODM2MzYzNiBMMTAwLjE0NTQ1NSwxNS42MjcyNzI3IEM4OS43NTQ1NDU1LDUuOTQ1NDU0NTUgNzYuMTcyNzI3MywwIDYwLDAgQzM2LjU0NTQ1NDUsMCAxNi4yNTQ1NDU1LDEzLjQ0NTQ1NDUgNi4zODE4MTgxOCwzMy4wNTQ1NDU1IEwyNi40MjcyNzI3LDQ4LjYgQzMxLjE0NTQ1NDUsMzQuNDE4MTgxOCA0NC4zNzI3MjczLDIzLjg2MzYzNjQgNjAsMjMuODYzNjM2NCBMNjAsMjMuODYzNjM2NCBaIiBpZD0iU2hhcGUiIGZpbGw9IiNFQTQzMzUiPjwvcGF0aD4KICAgICAgICAgICAgICAgICAgICA8cGF0aCBkPSJNMCwwIEwxMjAsMCBMMTIwLDEyMCBMMCwxMjAgTDAsMCBaIiBpZD0iU2hhcGUiPjwvcGF0aD4KICAgICAgICAgICAgICAgIDwvZz4KICAgICAgICAgICAgPC9nPgogICAgICAgIDwvZz4KICAgIDwvZz4KPC9zdmc+Cg==';

const PAPER_STYLES = {
  '--ink': '#272729',
  '--subtle': '#62636a',
  '--focus': '#8a5536',
  '--rule': '#e3e1df',
  '--ground': '#fcfbf9',
  display: 'grid',
  placeItems: 'center',
  minHeight: '100vh',
  padding: { xs: '16px', sm: '32px 24px' },
  backgroundColor: 'var(--ground)',
  color: 'var(--ink)',
  WebkitFontSmoothing: 'antialiased',
  fontFamily: '"Wreeo Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  fontSize: '14px',
  lineHeight: 1.46,
  '& *, & *::before, & *::after': {
    boxSizing: 'border-box'
  },
  '& button, & input, & select': {
    fontFamily: 'inherit'
  },
  '& button, & select': {
    cursor: 'pointer'
  },
  '& a': {
    color: 'inherit'
  },
  '& :focus-visible': {
    outline: '2px solid var(--focus)',
    outlineOffset: '4px'
  },
  '& .account-paper': {
    width: '100%',
    maxWidth: '448px',
    backgroundColor: '#ffffff',
    border: '1px solid #e4e2df',
    borderRadius: '20px',
    padding: { xs: '24px 20px', sm: '32px 36px' },
    boxShadow: '0 14px 52px -32px #3f31282b, 0 2px 5px #26201e04'
  },
  '& .form-title': {
    margin: '18px 0 18px',
    color: '#29292b',
    fontSize: '34px',
    fontWeight: 620,
    letterSpacing: '-.052em',
    lineHeight: 1.12
  },
  '& .account-tabs': {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '6px',
    padding: '4px',
    marginBottom: '20px',
    backgroundColor: '#f5f4f2',
    border: '1px solid #e4e2df',
    borderRadius: '10px'
  },
  '& .account-tab': {
    height: '36px',
    border: 0,
    borderRadius: '7px',
    backgroundColor: 'transparent',
    color: '#57575a',
    fontSize: '13px',
    fontWeight: 560,
    transition: 'background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease',
    '&:hover': {
      color: '#272729'
    },
    '&.is-active': {
      backgroundColor: '#ffffff',
      color: '#272729',
      fontWeight: 600,
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)'
    }
  },
  '& .auth-rows': {
    display: 'grid',
    gap: '16px'
  },
  '& .auth-two-col': {
    display: 'grid',
    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
    gap: '12px'
  },
  '& .auth-field': {
    minWidth: 0
  },
  '& .label-line': {
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: '7px',
    marginBottom: '5px'
  },
  '& .label-line label': {
    fontSize: '13px',
    fontWeight: 580,
    color: '#353537',
    cursor: 'pointer'
  },
  '& .auth-input': {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    border: '1px solid #cac9c6',
    borderRadius: '8px',
    height: '43px',
    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
    '&:hover': {
      borderColor: '#aaa7a3'
    },
    '&:focus-within': {
      borderColor: '#76706b',
      boxShadow: '0 0 0 3px #786b5f16'
    },
    '&.is-error': {
      borderColor: '#a34c32'
    }
  },
  '& .auth-input input, & .auth-input select': {
    minWidth: 0,
    width: '100%',
    height: '100%',
    border: 0,
    outline: 0,
    borderRadius: 'inherit',
    backgroundColor: 'transparent',
    padding: '0 11px',
    color: '#262628',
    fontSize: '14px',
    '&::placeholder': {
      color: '#757477'
    }
  },
  '& .auth-input select': {
    paddingRight: '28px'
  },
  '& .auth-pass': {
    border: 0,
    boxShadow: 'none',
    backgroundColor: 'transparent',
    color: '#57575a',
    marginRight: '5px',
    padding: '5px 7px',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    borderRadius: '5px',
    fontSize: '12px',
    fontWeight: 540,
    flexShrink: 0,
    '&:hover': {
      backgroundColor: '#f3f2f0'
    }
  },
  '& .field-error': {
    display: 'block',
    color: '#99452e',
    fontSize: '12px',
    margin: '4px 0 0'
  },
  '& .auth-option': {
    width: 'fit-content',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    margin: '15px 0 19px',
    fontSize: '12.5px',
    color: '#404042',
    userSelect: 'none'
  },
  '& .auth-option input': {
    accentColor: '#333334',
    width: '16px',
    height: '16px',
    margin: 0,
    cursor: 'pointer',
    flexShrink: 0
  },
  '& .auth-submit, & .auth-social': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '9px',
    width: '100%',
    minHeight: '44px',
    borderRadius: '8px',
    fontWeight: 570,
    fontSize: '14px',
    transition: 'background-color 0.15s ease, border-color 0.15s ease'
  },
  '& .auth-submit': {
    backgroundColor: '#2a2a2b',
    border: '1px solid #2a2a2b',
    color: '#ffffff',
    boxShadow: '0 1px 2px #00000012',
    '&:hover:not(:disabled)': {
      backgroundColor: '#181819'
    },
    '&:disabled': {
      opacity: 0.7,
      cursor: 'not-allowed'
    }
  },
  '& .auth-separator': {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    margin: '14px 0',
    color: 'var(--subtle)',
    fontSize: '11.5px',
    '&::before, &::after': {
      content: '""',
      height: '1px',
      flex: 1,
      backgroundColor: '#e6e4e0'
    }
  },
  '& .auth-social-stack': {
    display: 'grid',
    gap: '9px'
  },
  '& .auth-social': {
    backgroundColor: '#ffffff',
    color: '#323235',
    border: '1px solid #cecdca',
    fontSize: '13px',
    '&:hover:not(:disabled)': {
      backgroundColor: '#f6f5f3',
      borderColor: '#b7b4b1'
    },
    '&:disabled': {
      opacity: 0.7,
      cursor: 'not-allowed'
    }
  },
  '& .auth-social img': {
    width: '16px',
    height: '16px',
    objectFit: 'contain'
  },
  '& .auth-footer-note': {
    margin: '18px 0 0',
    textAlign: 'center',
    fontSize: '13px',
    color: '#57575a'
  },
  '& .auth-legal-note': {
    margin: '10px 0 0',
    textAlign: 'center',
    fontSize: '12px',
    lineHeight: 1.5,
    color: 'var(--subtle)'
  },
  '& .auth-link': {
    color: '#39383a',
    fontWeight: 540,
    textDecorationColor: '#b2afab',
    textUnderlineOffset: '3px',
    '&:hover': {
      textDecorationColor: 'currentColor'
    }
  }
};

export default function SignUpForm({ branding }) {
  const router = useRouter();
  const searchParam = useSearchParams();
  const redirect = searchParam.get('redirect');
  const dispatch = useDispatch();

  const [loading, setloading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [accountType, setAccountType] = useState('personal');

  useEffect(() => {
    const init = () => {
      if (typeof window !== 'undefined' && window.AppleID) {
        window.AppleID.auth.init({
          clientId: process.env.NEXT_PUBLIC_APPLE_CLIENT_ID,
          scope: 'name email',
          redirectURI: process.env.NEXT_PUBLIC_APPLE_REDIRECT_URI,
          usePopup: true
        });
      }
    };

    if (window.AppleID) {
      init();
    } else {
      const script = document.querySelector('script[src*="appleid.cdn-apple.com"]');
      if (script) script.addEventListener('load', init);
    }
  }, []);

  const { mutate } = useMutation({
    mutationFn: api.signUp,
    onSuccess: async (data, variables) => {
      dispatch(signIn(data.user));
      await setCookie('token', data.token);
      toast.success(`OTP sent to your email ${data.user.firstName || data.user.email}`);
      const otpRedirect =
        variables.accountType === 'business' && !variables.buyingOnly
          ? '/create-shop'
          : redirect || '/';
      router.push(`/auth/verify-otp?redirect=${encodeURIComponent(otpRedirect)}`);
    },
    onError: (err) => {
      const message = err?.response?.data?.message;
      toast.error(message || 'Something went wrong!');
    },
    onSettled: () => {
      setloading(false);
    }
  });

  const formik = useFormik({
    initialValues: {
      firstName: '',
      lastName: '',
      companyName: '',
      businessCountry: '',
      phone: '',
      email: '',
      password: '',
      buyingOnly: false
    },
    validationSchema: accountType === 'business' ? businessSignUpSchema : signUpSchema,
    onSubmit: async (values) => {
      setloading(true);
      const payload =
        accountType === 'business'
          ? {
              accountType: 'business',
              companyName: values.companyName,
              businessCountry: values.businessCountry,
              email: values.email,
              password: values.password,
              buyingOnly: values.buyingOnly
            }
          : {
              accountType: 'personal',
              firstName: values.firstName,
              lastName: values.lastName,
              email: values.email,
              password: values.password
            };
      mutate(payload);
    }
  });

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setloading(true);
        const userInfo = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
        });

        const response = await api.googleSignIn({
          name: userInfo.data.name,
          email: userInfo.data.email,
          image: userInfo.data.picture,
          google_id: userInfo.data.sub
        });

        dispatch(signIn(response.user));
        dispatch(setWishlist(response.user.wishlist || []));
        await setCookie('token', response.token);
        toast.success('Google sign-up successful!');

        const isAdmin = response.user?.role?.includes('admin');
        const isVendor = response.user?.role?.includes('vendor');
        router.push(
          redirect ? redirect : isAdmin ? '/admin/dashboard' : isVendor ? '/vendor/dashboard' : '/'
        );
      } catch (err) {
        toast.error('Google sign-up failed');
      } finally {
        setloading(false);
      }
    },
    onError: () => toast.error('Google sign-up failed')
  });

  const handleAppleLogin = async () => {
    try {
      setloading(true);
      const appleResponse = await window.AppleID.auth.signIn();
      const response = await api.appleSignIn({
        id_token: appleResponse.authorization.id_token,
        firstName: appleResponse.user?.name?.firstName || '',
        lastName: appleResponse.user?.name?.lastName || '',
        email: appleResponse.user?.email || ''
      });
      dispatch(signIn(response.user));
      dispatch(setWishlist(response.user.wishlist || []));
      await setCookie('token', response.token);
      toast.success('Apple sign-up successful!');
      const isAdmin = response.user?.role?.includes('admin');
      const isVendor = response.user?.role?.includes('vendor');
      router.push(
        redirect ? redirect : isAdmin ? '/admin/dashboard' : isVendor ? '/vendor/dashboard' : '/'
      );
    } catch (err) {
      toast.error('Apple sign-up failed');
    } finally {
      setloading(false);
    }
  };

  const { errors, touched, handleSubmit, values, getFieldProps, setFieldValue } = formik;

  const firstNameError = Boolean(touched.firstName && errors.firstName);
  const lastNameError = Boolean(touched.lastName && errors.lastName);
  const companyNameError = Boolean(touched.companyName && errors.companyName);
  const businessCountryError = Boolean(touched.businessCountry && errors.businessCountry);
  const emailError = Boolean(touched.email && errors.email);
  const passwordError = Boolean(touched.password && errors.password);

  return (
    <Box component="main" className="signup-main" id="signup" sx={PAPER_STYLES}>
      <Box component="section" className="account-paper" aria-labelledby="signup-title">
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            minHeight: 44,
            '& a': { display: 'inline-flex', alignItems: 'center' },
            '& img': { display: 'block', objectFit: 'contain', objectPosition: 'left center' }
          }}
        >
          <Logo branding={branding} />
        </Box>

        <h1 id="signup-title" className="form-title">
          Create an account
        </h1>

        <div className="account-tabs" role="tablist" aria-label="Account type">
          <button
            type="button"
            role="tab"
            aria-selected={accountType === 'personal'}
            className={`account-tab${accountType === 'personal' ? ' is-active' : ''}`}
            onClick={() => {
              setAccountType('personal');
              formik.setTouched({}, false);
              formik.setErrors({});
            }}
          >
            Personal
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={accountType === 'business'}
            className={`account-tab${accountType === 'business' ? ' is-active' : ''}`}
            onClick={() => {
              setAccountType('business');
              formik.setTouched({}, false);
              formik.setErrors({});
            }}
          >
            Business
          </button>
        </div>

        <FormikProvider value={formik}>
          <Form id="signup-form" autoComplete="off" noValidate onSubmit={handleSubmit}>
            <div className="auth-rows">
              {accountType === 'personal' ? (
                <div className="auth-two-col">
                  <div className="auth-field">
                    <div className="label-line">
                      <label htmlFor="firstName">First name</label>
                    </div>
                    <div className={`auth-input${firstNameError ? ' is-error' : ''}`}>
                      <input
                        id="firstName"
                        type="text"
                        placeholder="First name"
                        autoComplete="given-name"
                        aria-invalid={firstNameError ? 'true' : undefined}
                        aria-describedby={firstNameError ? 'firstName-error' : undefined}
                        {...getFieldProps('firstName')}
                      />
                    </div>
                    {firstNameError && (
                      <span className="field-error" id="firstName-error">
                        {errors.firstName}
                      </span>
                    )}
                  </div>

                  <div className="auth-field">
                    <div className="label-line">
                      <label htmlFor="lastName">Last name</label>
                    </div>
                    <div className={`auth-input${lastNameError ? ' is-error' : ''}`}>
                      <input
                        id="lastName"
                        type="text"
                        placeholder="Last name"
                        autoComplete="family-name"
                        aria-invalid={lastNameError ? 'true' : undefined}
                        aria-describedby={lastNameError ? 'lastName-error' : undefined}
                        {...getFieldProps('lastName')}
                      />
                    </div>
                    {lastNameError && (
                      <span className="field-error" id="lastName-error">
                        {errors.lastName}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <div className="auth-field">
                    <div className="label-line">
                      <label htmlFor="companyName">Business name</label>
                    </div>
                    <div className={`auth-input${companyNameError ? ' is-error' : ''}`}>
                      <input
                        id="companyName"
                        type="text"
                        placeholder="Business name"
                        autoComplete="organization"
                        aria-invalid={companyNameError ? 'true' : undefined}
                        aria-describedby={companyNameError ? 'companyName-error' : undefined}
                        {...getFieldProps('companyName')}
                      />
                    </div>
                    {companyNameError && (
                      <span className="field-error" id="companyName-error">
                        {errors.companyName}
                      </span>
                    )}
                  </div>

                  <div className="auth-field">
                    <div className="label-line">
                      <label htmlFor="businessCountry">Country where business is registered</label>
                    </div>
                    <div className={`auth-input${businessCountryError ? ' is-error' : ''}`}>
                      <select
                        id="businessCountry"
                        aria-invalid={businessCountryError ? 'true' : undefined}
                        aria-describedby={businessCountryError ? 'businessCountry-error' : undefined}
                        {...getFieldProps('businessCountry')}
                      >
                        <option value="">Select country</option>
                        {countries.map((c) => (
                          <option key={c.code} value={c.label}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    {businessCountryError && (
                      <span className="field-error" id="businessCountry-error">
                        {errors.businessCountry}
                      </span>
                    )}
                  </div>
                </>
              )}

              <div className="auth-field">
                <div className="label-line">
                  <label htmlFor="email">
                    {accountType === 'business' ? 'Business email' : 'Email address'}
                  </label>
                </div>
                <div className={`auth-input${emailError ? ' is-error' : ''}`}>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@example.com"
                    autoCapitalize="none"
                    spellCheck={false}
                    aria-invalid={emailError ? 'true' : undefined}
                    aria-describedby={emailError ? 'email-error' : undefined}
                    {...getFieldProps('email')}
                  />
                </div>
                {emailError && (
                  <span className="field-error" id="email-error">
                    {errors.email}
                  </span>
                )}
              </div>

              <div className="auth-field">
                <div className="label-line">
                  <label htmlFor="password">Password</label>
                </div>
                <div className={`auth-input${passwordError ? ' is-error' : ''}`}>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder=""
                    aria-invalid={passwordError ? 'true' : undefined}
                    aria-describedby={passwordError ? 'password-error' : undefined}
                    {...getFieldProps('password')}
                  />
                  <button
                    type="button"
                    className="auth-pass"
                    aria-controls="password"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? (
                      <svg
                        aria-hidden="true"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.65"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 3l18 18M9.8 5.8A11.7 11.7 0 0 1 12 5.5c6.4 0 10 6.5 10 6.5a21.7 21.7 0 0 1-3.1 3.8M6.5 6.9A20.8 20.8 0 0 0 2 12s3.6 6.5 10 6.5c1.5 0 2.8-.3 4-.8M10.1 10.2a2.6 2.6 0 0 0 3.7 3.7" />
                      </svg>
                    ) : (
                      <svg
                        aria-hidden="true"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.65"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
                        <circle cx="12" cy="12" r="2.6" />
                      </svg>
                    )}
                    <span>{showPassword ? 'Hide' : 'Show'}</span>
                  </button>
                </div>
                {passwordError && (
                  <span className="field-error" id="password-error">
                    {errors.password}
                  </span>
                )}
              </div>
            </div>

            {accountType === 'business' && (
              <label className="auth-option">
                <input
                  type="checkbox"
                  checked={values.buyingOnly}
                  onChange={(e) => setFieldValue('buyingOnly', e.target.checked)}
                />
                I&apos;m only interested in buying on Assuredbay for now
              </label>
            )}

            <button
              type="submit"
              className="auth-submit"
              style={accountType === 'personal' ? { marginTop: '20px' } : undefined}
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>

            {accountType === 'personal' && (
              <>
                <div className="auth-separator">or</div>

                <div className="auth-social-stack">
                  <button
                    type="button"
                    className="auth-social"
                    data-provider="Google"
                    aria-label="Continue with Google"
                    disabled={loading}
                    onClick={() => googleLogin()}
                  >
                    <img src={GOOGLE_ICON_DATA_URI} alt="" />
                    Continue with Google
                  </button>

                  <button
                    type="button"
                    className="auth-social"
                    data-provider="Apple"
                    aria-label="Continue with Apple"
                    disabled={loading}
                    onClick={handleAppleLogin}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 814 1000"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105-37.5-155.5-118.3c-58.1-91.3-108.4-235.7-108.4-373.7 0-222.4 145.1-339.9 287.9-339.9 75.8 0 139 49.7 186.6 49.7 45.5 0 117.1-52.7 203.7-52.7 32.4 0 133.6 2.9 203.6 88.7zm-86.3-161.3c37.3-44.5 64.2-107.4 64.2-170.3 0-8.7-.6-17.4-2-25.4-60.5 2.3-132.3 40.7-175.9 91.3-33.8 37.9-66.3 101.5-66.3 165.5 0 9.3 1.5 18.7 2.2 21.8 3.9.7 10.4 1.4 16.8 1.4 54 0 121.2-36.2 161-84.3z" />
                    </svg>
                    Continue with Apple
                  </button>
                </div>
              </>
            )}

            <p className="auth-footer-note">
              Already have an account?{' '}
              <Link
                className="auth-link"
                href={`/auth/sign-in${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
              >
                Sign in
              </Link>
            </p>

            <p className="auth-legal-note">
              By registering, I agree to Assuredbay{' '}
              <Link className="auth-link" href="/terms">
                Terms
              </Link>{' '}
              and{' '}
              <Link className="auth-link" href="/privacy-policy">
                Privacy policy
              </Link>
              .
            </p>
          </Form>
        </FormikProvider>
      </Box>
    </Box>
  );
}