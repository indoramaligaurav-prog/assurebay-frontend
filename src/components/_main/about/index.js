
'use client';

import React from 'react';
import { Box, Grid, Stack, Typography, useTheme } from '@mui/material';
import Image from 'next/image';

import AboutImage from 'public/images/about-1.png';
import AboutImage2 from 'public/images/about-2.png';
import WhyUs from '../home/why-us';

const ABOUT_POINTS = [
  {
    title: 'Global reach',
    description:
      'WREEO aims to connect customers with products and services across international markets.'
  },
  {
    title: 'Convenient shopping',
    description:
      'We focus on a user-friendly shopping experience that makes online commerce more accessible and efficient.'
  },
  {
    title: 'Digital solutions',
    description:
      'Our platform uses modern technology and digital solutions to support efficient order management and marketplace services.'
  },
  {
    title: 'Strategic partnerships',
    description:
      'We aim to build an internationally accessible e-commerce ecosystem through partnerships with service providers.'
  }
];

export default function Index() {
  const theme = useTheme();

  return (
    <>
      <Box sx={{ my: { xs: 4, md: 8 } }}>
        <Grid container spacing={3} alignItems="center">
          <Grid size={{ md: 6, xs: 12 }}>
            <Stack
              direction="row"
              spacing={{ xs: 1.5, md: 3 }}
              sx={{ mt: { xs: 0, md: 5 } }}
            >
              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  height: { xs: 260, sm: 340, md: 418 },
                  borderRadius: 4,
                  overflow: 'hidden',
                  '& img': { objectFit: 'cover' }
                }}
              >
                <Image
                  src={AboutImage}
                  alt="WREEO online marketplace"
                  fill
                  placeholder="blur"
                  sizes="(max-width: 600px) 50vw, 25vw"
                />
              </Box>

              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  height: { xs: 260, sm: 340, md: 418 },
                  borderRadius: 4,
                  overflow: 'hidden',
                  transform: { xs: 'translateY(20px)', md: 'translateY(-40px)' },
                  '& img': { objectFit: 'cover' }
                }}
              >
                <Image
                  src={AboutImage2}
                  alt="Global shopping with WREEO"
                  fill
                  placeholder="blur"
                  sizes="(max-width: 600px) 50vw, 25vw"
                />
              </Box>
            </Stack>
          </Grid>

          <Grid
            size={{ md: 6, xs: 12 }}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}
          >
            <Typography
              variant="h6"
              fontSize="16px"
              textTransform="uppercase"
              color="primary"
            >
              Who We Are
            </Typography>

            <Typography
              variant="h2"
              fontWeight={800}
              sx={{ mt: 1, fontSize: { xs: 30, md: 42 } }}
            >
              Connecting Buyers and Sellers Worldwide
            </Typography>

            <Typography
              variant="body1"
              fontWeight={400}
              color="text.secondary"
              mt={2}
            >
              WREEO is a global e-commerce platform focused on providing a
              seamless, reliable, and convenient online shopping experience to
              customers worldwide. Our platform aims to connect customers with
              products and services across international markets, making online
              commerce more accessible and efficient.
            </Typography>

            <Typography
              variant="body1"
              fontWeight={400}
              color="text.secondary"
              mt={2}
            >
              Powered by NEXT BAY COMMERCIAL BROKER L.L.C, a UAE-based company,
              WREEO is focused on building a secure, scalable, and
              internationally accessible e-commerce ecosystem.
            </Typography>

            <Typography
              variant="body1"
              fontWeight={400}
              color="text.secondary"
              mt={2}
            >
              With a global business vision, we aim to simplify online commerce
              through modern technology, efficient order management, reliable
              digital services, and strategic business partnerships.
            </Typography>
          </Grid>
        </Grid>

        <Box sx={{ mt: { xs: 8, md: 10 }, mb: 4 }}>
          <Typography variant="h3" fontWeight={700} textAlign="center">
            What We Focus On
          </Typography>

          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ maxWidth: 550, textAlign: 'center', mx: 'auto', mt: 1 }}
          >
            Building a convenient and reliable marketplace experience for
            customers and business partners around the world.
          </Typography>

          <Grid container spacing={3} sx={{ mt: 3 }}>
            {ABOUT_POINTS.map((item) => (
              <Grid size={{ md: 3, sm: 6, xs: 12 }} key={item.title}>
                <Stack
                  spacing={1}
                  sx={{
                    height: '100%',
                    border: `1px solid ${theme.palette.divider}`,
                    borderRadius: 2,
                    p: 3
                  }}
                >
                  <Typography variant="h5" fontWeight={700}>
                    {item.title}
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                    {item.description}
                  </Typography>
                </Stack>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Box>

      <WhyUs />

      <Box
        sx={{
          my: { xs: 5, md: 8 },
          p: { xs: 3, md: 5 },
          borderRadius: 3,
          bgcolor: 'background.neutral',
          textAlign: 'center'
        }}
      >
        <Typography variant="h4" fontWeight={700}>
          WREEO
        </Typography>

        <Typography color="text.secondary" mt={1}>
          Global E-Commerce Marketplace
        </Typography>

        <Typography color="text.secondary" mt={1}>
          Powered by NEXT BAY COMMERCIAL BROKER L.L.C
        </Typography>

        <Typography color="text.secondary">
          United Arab Emirates (UAE)
        </Typography>
      </Box>
    </>
  );
}
