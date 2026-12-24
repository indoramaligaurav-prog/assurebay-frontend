
'use client';

import React from 'react';
import Link from 'next/link';

import { Stack, Typography, Box, Grid, IconButton } from '@mui/material';

import ContactUs from '@/components/forms/contact-us';
import RootStyled from './styled';

import { MdEmail } from 'react-icons/md';

const ContactUsMain = () => {
  return (
    <RootStyled>
      <Grid container spacing={6}>
        <Grid
          size={{ md: 6, xs: 12 }}
          textAlign={{ xs: 'center', md: 'left' }}
          display="flex"
          justifyContent="center"
          alignItems="center"
        >
          <Stack>
            <Typography
              variant="h6"
              fontSize="16px"
              textTransform="uppercase"
              color="primary"
            >
              WREEO Global Marketplace
            </Typography>

            <Typography variant="h1" fontWeight={800} sx={{ my: 2 }}>
              Get in touch <span>with us!</span>
            </Typography>

            <Typography
              variant="body1"
              fontWeight={500}
              color="text.secondary"
              sx={{ mb: 3 }}
            >
              Have a question about shopping, selling, orders, or partnerships?
              We're here to help. Contact the WREEO team and we'll do our best
              to assist you with your enquiry.
            </Typography>

            <Grid container spacing={2}>
              <Grid size={{ md: 6, sm: 6, xs: 12 }}>
                <Stack
                  spacing={2}
                  direction="row"
                  alignItems="center"
                  className="mail-box"
                >
                  <IconButton className="choose-btn" aria-label="Email">
                    <MdEmail />
                  </IconButton>

                  <Box textAlign="left">
                    <Typography
                      variant="h6"
                      fontSize="18px!important"
                      color="text.primary"
                    >
                      Contact WREEO
                    </Typography>

                    <Typography
                      variant="subtitle2"
                      fontSize="14px"
                      fontWeight={600}
                      color="text.secondary"
                    >
                      Send us your enquiry using the contact form.
                    </Typography>
                  </Box>
                </Stack>
              </Grid>
            </Grid>
          </Stack>
        </Grid>

        <Grid size={{ md: 6, xs: 12 }}>
          <ContactUs />
        </Grid>
      </Grid>
    </RootStyled>
  );
};

export default ContactUsMain;
