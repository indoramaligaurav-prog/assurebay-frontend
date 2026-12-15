'use client';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';

import { useSearchParams } from 'next/navigation';
import { useRouter } from '@bprogress/next';
import toast from 'react-hot-toast';
import { useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';

// formik
import { useFormik, Form, FormikProvider } from 'formik';

import Logo from '@/components/logo';
// cookies
import { setCookie } from '@/hooks/use-cookies';
// redux
import { useDispatch } from 'react-redux';
import { setWishlist } from 'src/redux/slices/wishlist';
import { signIn } from 'src/redux/slices/user';
// api
import * as api from 'src/services';
// mui
import { Box } from '@mui/material';
import Link from '@/utils/link';
import { signInSchema } from '@/validations';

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
  '& .wordmark': {
    display: 'inline-flex',
    alignItems: 'center',
    borderRadius: '3px',
    verticalAlign: 'top',
    textDecoration: 'none'
  },
  '& .wordmark-text': {
    fontSize: '18px',
    fontWeight: 700,
    letterSpacing: '-0.03em',
    color: '#29292b',
    lineHeight: 1.2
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
    margin: '18px 0 24px',
    color: '#29292b',
    fontSize: '34px',
    fontWeight: 620,
    letterSpacing: '-.052em',
    lineHeight: 1.12
  },
  '& .auth-rows': {
    display: 'grid',
    gap: '16px'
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
  '& .auth-input input': {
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
  '& .auth-link': {
    color: '#39383a',
    fontWeight: 540,
    textDecorationColor: '#b2afab',
    textUnderlineOffset: '3px',
    '&:hover': {
      textDecorationColor: 'currentColor'
    }
  },
  '& .recover': {
    fontSize: '12px'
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
    cursor: 'pointer'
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
  '& .auth-create': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '44px',
    marginTop: '9px',
    border: '1px solid #dedbd7',
    borderRadius: '8px',
    backgroundColor: '#f5f4f2',
    color: 'var(--ink)',
    fontWeight: 570,
    fontSize: '14px',
    textDecoration: 'none',
    transition: 'background-color 0.15s ease, border-color 0.15s ease',
    '&:hover': {
      backgroundColor: '#edecea',
      borderColor: '#c9c6c2'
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
  }
};

export default function SignInForm({ branding }) {
  const { push } = useRouter();
  const dispatch = useDispatch();

  const searchParam = useSearchParams();
  const redirect = searchParam.get('redirect');
  const [loading, setloading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { mutate } = useMutation({
    mutationFn: api.signIn,
    onSuccess: async (data) => {
      dispatch(signIn(data.user));
      dispatch(setWishlist(data.user.wishlist));
      await setCookie('token', data.token);
      toast.success('Logged in successfully!');

      const isAdmin = data.user?.role?.includes('admin');
      const isVendor = data.user?.role?.includes('vendor');

      push(redirect ? redirect : isAdmin ? '/admin/dashboard' : isVendor ? '/vendor/dashboard' : '/');
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Sign in failed, please try again.');
    },
    onSettled: () => {
      setloading(false);
    }
  });

  const formik = useFormik({
    initialValues: { email: '', password: '', remember: true },
    validationSchema: signInSchema,

    onSubmit: async (values) => {
      const { email, password } = values;
      setloading(true);
      mutate({ email, password });
    }
  });

  const { errors, touched, values, handleSubmit, getFieldProps } = formik;

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setloading(true);

        // Get Google user info
        const userInfo = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`
          }
        });

        // Send to backend
        const response = await api.googleSignIn({
          name: userInfo.data.name,
          email: userInfo.data.email,
          image: userInfo.data.picture,
          google_id: userInfo.data.sub
        });

        const data = response;

        dispatch(signIn(data.user));
        dispatch(setWishlist(data.user.wishlist || []));

        await setCookie('token', data.token);

        toast.success('Google login successful!');

        const isAdmin = data.user?.role?.includes('admin');
        const isVendor = data.user?.role?.includes('vendor');

        push(
          redirect
            ? redirect
            : isAdmin
            ? '/admin/dashboard'
            : isVendor
            ? '/vendor/dashboard'
            : '/'
        );
      } catch (err) {
        toast.error('Google login failed');
        console.log(err);
      } finally {
        setloading(false);
      }
    },

    onError: () => {
      toast.error('Google login failed');
    }
  });

  const emailHasError = Boolean(touched.email && errors.email);
  const passwordHasError = Boolean(touched.password && errors.password);

return (
    <Box component="main" className="signin-main" id="signin" sx={PAPER_STYLES}>
      <Box component="section" className="account-paper" aria-labelledby="signin-title">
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

        <h1 id="signin-title" className="form-title">
          Sign in
        </h1>

        <FormikProvider value={formik}>
          <Form id="account-form" data-mode="sign-in" autoComplete="off" noValidate onSubmit={handleSubmit}>
            <div className="auth-rows">
              <div className="auth-field">
                <div className="label-line">
                  <label htmlFor="email">Email address</label>
                </div>
                <div className={`auth-input${emailHasError ? ' is-error' : ''}`}>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@example.com"
                    autoCapitalize="none"
                    spellCheck={false}
                    aria-invalid={emailHasError ? 'true' : undefined}
                    aria-describedby={emailHasError ? 'email-error' : undefined}
                    {...getFieldProps('email')}
                  />
                </div>
                {emailHasError && (
                  <span className="field-error" id="email-error">
                    {errors.email}
                  </span>
                )}
              </div>

              <div className="auth-field">
                <div className="label-line">
                  <label htmlFor="password">Password</label>
                  <Link className="recover auth-link" href="/auth/forget-password">
                    Forgot password?
                  </Link>
                </div>
                <div className={`auth-input${passwordHasError ? ' is-error' : ''}`}>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder=""
                    aria-invalid={passwordHasError ? 'true' : undefined}
                    aria-describedby={passwordHasError ? 'password-error' : undefined}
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
                {passwordHasError && (
                  <span className="field-error" id="password-error">
                    {errors.password}
                  </span>
                )}
              </div>
            </div>

            <label className="auth-option">
              <input type="checkbox" {...getFieldProps('remember')} checked={values.remember} />
              Remember me
            </label>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>

            <Link
              className="auth-create"
              href={`/auth/sign-up${redirect ? '?redirect=' + redirect : ''}`}
            >
              Create an account
            </Link>

            <div className="auth-separator">or</div>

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
          </Form>
        </FormikProvider>
      </Box>
    </Box>
  );
}