import React from 'react';
import { Typography, Container, Stack } from '@mui/material';
import ProductsCarousel from '@/components/carousels/products-grid-slider';

export default function Index({ data, title, description, path }) {
  return (
    <Container
      maxWidth="xl"
      disableGutters
      sx={{
        width: '100%',
        mx: 'auto',
      }}
    >
      <Stack gap={3}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Stack>
            <Typography
              sx={{
                fontSize: '30px',
                fontWeight: 800,
              }}
              color="text.primary"
            >
              {title}
            </Typography>

            <Typography
              sx={{
                fontSize: '14px',
                color: 'text.secondary',
              }}
            >
              {description}
            </Typography>
          </Stack>

          <Typography
            component="a"
            href="/products"
            sx={{
              fontSize: '14px',
              fontWeight: 700,
              color: 'text.primary',
              textDecoration: 'underline',
              whiteSpace: 'nowrap',
              cursor: 'pointer',
            }}
          >
            View all products
          </Typography>
        </Stack>

        {!Boolean(data.length) ? (
          <Typography
            sx={{ fontSize: '30px', fontWeight: 600 }}
            color="error.main"
            textAlign="center"
          >
            Products not found
          </Typography>
        ) : (
          <ProductsCarousel data={data} query={path} />
        )}
      </Stack>
    </Container>
  );
}