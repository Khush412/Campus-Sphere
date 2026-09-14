import React from 'react';
import { Box, Typography, Paper, Skeleton, useTheme } from '@mui/material';
import { ArrowForwardOutlined } from '@mui/icons-material';

/**
 * GlassStatCard - Luxury 3D glassmorphic metric card with glowing aura,
 * smooth hover elevation, and interactive navigation cues.
 */
export default function GlassStatCard({
  label,
  subLabel,
  value,
  icon,
  color,
  route,
  onClick,
  trend,
  isLoading = false,
  sx = {},
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const cardColor = color || theme.palette.primary.main;

  const handleClick = (e) => {
    if (onClick) {
      onClick(e);
    } else if (route && typeof window !== 'undefined') {
      window.location.href = route;
    }
  };

  const isInteractive = Boolean(route || onClick);

  return (
    <Paper
      elevation={0}
      onClick={handleClick}
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      onKeyDown={(e) => {
        if (isInteractive && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleClick(e);
        }
      }}
      sx={{
        p: 3,
        height: '100%',
        borderRadius: '20px',
        position: 'relative',
        overflow: 'hidden',
        cursor: route ? 'pointer' : 'default',
        border: `1px solid ${
          isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'
        }`,
        background: isDark
          ? 'linear-gradient(135deg, rgba(23, 30, 48, 0.7) 0%, rgba(15, 23, 42, 0.6) 100%)'
          : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.8) 100%)',
        backdropFilter: 'blur(16px)',
        boxShadow: isDark
          ? '0 10px 30px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.08)'
          : '0 10px 30px rgba(0, 0, 0, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
        transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
        '&:hover': route
          ? {
              transform: 'translateY(-5px)',
              borderColor: `${cardColor}66`,
              boxShadow: isDark
                ? `0 20px 40px rgba(0, 0, 0, 0.5), 0 0 25px ${cardColor}28, inset 0 1px 0 rgba(255, 255, 255, 0.15)`
                : `0 20px 40px rgba(0, 0, 0, 0.08), 0 0 25px ${cardColor}22, inset 0 1px 0 rgba(255, 255, 255, 1)`,
              '& .stat-icon-halo': {
                transform: 'scale(1.15)',
                opacity: 0.9,
              },
              '& .stat-arrow': {
                opacity: 1,
                transform: 'translateX(3px)',
              },
            }
          : {},
        ...sx,
      }}
    >
      {/* Ambient background glow orb focused on icon corner */}
      <Box
        className="stat-icon-halo"
        sx={{
          position: 'absolute',
          top: -20,
          right: -20,
          width: 120,
          height: 120,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${cardColor}28 0%, transparent 70%)`,
          filter: 'blur(20px)',
          pointerEvents: 'none',
          opacity: 0.6,
          transition: 'all 0.4s ease',
        }}
      />

      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          mb: 2.5,
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Metric Label & Subtitle */}
        <Box sx={{ minWidth: 0, pr: 1 }}>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              fontSize: '0.74rem',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'text.secondary',
              display: 'block',
              mb: 0.5,
            }}
          >
            {label}
          </Typography>
          {subLabel && (
            <Typography
              variant="caption"
              sx={{
                color: isDark ? 'rgba(255, 255, 255, 0.45)' : 'rgba(0, 0, 0, 0.45)',
                fontSize: '0.7rem',
                display: 'block',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {subLabel}
            </Typography>
          )}
        </Box>

        {/* Glowing Icon Badge */}
        <Box
          sx={{
            width: 46,
            height: 46,
            borderRadius: '14px',
            bgcolor: `${cardColor}15`,
            color: cardColor,
            border: `1px solid ${cardColor}33`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: `0 4px 12px ${cardColor}22`,
            transition: 'transform 0.3s ease',
          }}
        >
          {icon}
        </Box>
      </Box>

      {/* Main Metric Value & Trend Row */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Box>
          {isLoading ? (
            <Skeleton variant="text" width={90} height={46} />
          ) : (
            <Typography
              variant="h3"
              sx={{
                fontWeight: 850,
                fontSize: { xs: '1.85rem', md: '2.2rem' },
                letterSpacing: '-0.03em',
                lineHeight: 1,
                color: 'text.primary',
              }}
            >
              {value ?? '—'}
            </Typography>
          )}

          {trend && (
            <Typography
              variant="caption"
              sx={{
                display: 'inline-block',
                mt: 1,
                fontWeight: 700,
                color: '#10b981',
                fontSize: '0.72rem',
              }}
            >
              {trend}
            </Typography>
          )}
        </Box>

        {/* Hover Arrow Indicator if route is linked */}
        {route && (
          <Box
            className="stat-arrow"
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: cardColor,
              opacity: 0.5,
              transition: 'all 0.3s ease',
            }}
          >
            <ArrowForwardOutlined sx={{ fontSize: '1.2rem' }} />
          </Box>
        )}
      </Box>
    </Paper>
  );
}
