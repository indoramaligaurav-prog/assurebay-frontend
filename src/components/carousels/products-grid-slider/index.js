'use client';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import useEmblaCarousel from 'embla-carousel-react';

import { Box, Paper, IconButton, useMediaQuery, Button, Stack , Typography} from '@mui/material';
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu';

import ProductCard from 'src/components/cards/product';

function ProductsCarousel({ data, isLoading, query }) {
  const isLarge = useMediaQuery('(min-width:1200px)');
  const isDesktop = useMediaQuery('(min-width:900px)');
  const isTablet = useMediaQuery('(min-width:600px)');
  const isMobile = useMediaQuery('(max-width:600px)');

  const slidesToShow = isLarge ? 4 : isDesktop ? 4 : isTablet ? 2 : 1;
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: 'start',
    slidesToScroll: slidesToShow
  });

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  useEffect(() => {
    if (!emblaApi) return;
    const handleSelect = () => {
      setCanScrollPrev(emblaApi.canScrollPrev());
      setCanScrollNext(emblaApi.canScrollNext());
    };
    emblaApi.on('select', handleSelect);
    handleSelect();
  }, [emblaApi]);

  const scrollPrev = () => emblaApi && emblaApi.scrollPrev();
  const scrollNext = () => emblaApi && emblaApi.scrollNext();

  const renderSlides = () =>
    (isLoading ? Array.from(new Array(slidesToShow)) : data).map((item, index) => (
      <Box
        key={index}
        sx={{
          flex: `0 0 ${100 / slidesToShow}%`,
          minWidth: 0,
          px: 1,
          pb: 1,
          boxSizing: 'border-box',
          bgcolor: 'fcfbf7'
        }}
      >
        <ProductCard loading={isLoading} product={!isLoading ? item : null} />
      </Box>
    ));

  return (
    <Paper elevation={0} sx={{ position: 'relative', width: '100%', overflow: 'hidden', background: "#fff" }}>
      <Box
        ref={emblaRef}
        sx={{
          overflow: 'hidden',
          width: '100%'
        }}
      >
        <Box sx={{ display: 'flex' }}>{renderSlides()}</Box>
      </Box>

  {/* Bottom Navigation */}
<Stack
  direction="row"
  justifyContent="space-between"
  alignItems="center"
  mt={3}
  px={1}
>

 {/* Bottom Left Text */}
  <Box>
    <Typography
      sx={{
        fontSize: '14px',
        color: '#666',
        fontWeight: 400,
      }}
    >
      Includes sample products and prices.
    </Typography>
  </Box>

  <Stack direction="row" spacing={1.5} alignItems="center">

    {/* Previous Arrow */}
    <IconButton
      onClick={scrollPrev}
      disabled={!canScrollPrev}
      sx={{
        width: 36,
        height: 36,
        border: '1px solid',
        borderColor: '#e5e5e5',
        borderRadius: '50%',
        color: '#999',
        '&:hover': {
          backgroundColor: '#f5f5f5',
        },
        '&.Mui-disabled': {
          color: '#bbb',
          borderColor: '#eee',
        },
      }}
    >
      <LuArrowLeft size={22} />
    </IconButton>

    {/* Next Arrow */}
    <IconButton
      onClick={scrollNext}
      disabled={!canScrollNext}
      sx={{
        width: 36,
        height: 36,
        border: '1px solid',
        borderColor: '#d5d5d5',
        borderRadius: '50%',
        color: '#111',
        '&:hover': {
          backgroundColor: '#f5f5f5',
        },
        '&.Mui-disabled': {
          color: '#bbb',
        },
      }}
    >
      <LuArrowRight size={22} />
    </IconButton>

  </Stack>
</Stack>
    </Paper>
  );
}

ProductsCarousel.propTypes = {
  data: PropTypes.array.isRequired,
  isLoading: PropTypes.bool.isRequired
};

export default ProductsCarousel;
