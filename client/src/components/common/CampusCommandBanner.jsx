import React, { useState, useEffect } from 'react';
import { Box, Typography, Chip, useTheme, Skeleton } from '@mui/material';
import {
  ShieldOutlined,
  AccessTimeOutlined,
  WifiTetheringOutlined,
  DateRangeOutlined,
} from '@mui/icons-material';

/**
 * CampusCommandBanner - Executive glassmorphic hero banner with aurora mesh,
 * live real-time digital clock, campus pulse ticker, and fast action launchpad.
 */
export default function CampusCommandBanner({
  user,
  activeSession,
  loadingSession = false,
  actions,
  ratio,
  badgeText,
  title,
  subtitle,
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // Live real-time digital clock
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Time-aware greeting
  const getGreeting = () => {
    const hrs = currentTime.getHours();
    const firstName = user?.name?.split(' ')[0] || 'Administrator';
    if (hrs >= 5 && hrs < 12) return `Good morning, ${firstName}`;
    if (hrs >= 12 && hrs < 17) return `Good afternoon, ${firstName}`;
    if (hrs >= 17 && hrs < 22) return `Good evening, ${firstName}`;
    return `Working late, ${firstName}`;
  };

  const formattedTime = currentTime.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const formattedDate = currentTime.toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const primaryColor = theme.palette.primary.main;
  const secondaryColor = theme.palette.secondary?.main || '#0284c7';

  // Keyframes for aurora drift and pulse animations
  const bannerStyles = `
    @keyframes auroraDrift1 {
      0%, 100% {
        transform: translate(0px, 0px) scale(1);
      }
      50% {
        transform: translate(40px, -20px) scale(1.15);
      }
    }
    @keyframes auroraDrift2 {
      0%, 100% {
        transform: translate(0px, 0px) scale(1.1);
      }
      50% {
        transform: translate(-30px, 25px) scale(0.95);
      }
    }
    @keyframes beaconPulse {
      0% {
        transform: scale(0.95);
        box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
      }
      70% {
        transform: scale(1);
        box-shadow: 0 0 0 8px rgba(16, 185, 129, 0);
      }
      100% {
        transform: scale(0.95);
        box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
      }
    }
  `;

  return (
    <Box
      sx={{
        position: 'relative',
        borderRadius: '26px',
        overflow: 'hidden',
        border: `1px solid ${
          isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(79, 70, 229, 0.12)'
        }`,
        background: isDark
          ? 'linear-gradient(135deg, rgba(17, 24, 39, 0.75) 0%, rgba(30, 41, 59, 0.65) 100%)'
          : 'linear-gradient(135deg, rgba(255, 255, 255, 0.85) 0%, rgba(241, 245, 249, 0.75) 100%)',
        backdropFilter: 'blur(20px)',
        boxShadow: isDark
          ? '0 20px 50px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
          : '0 20px 50px rgba(79, 70, 229, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
        p: { xs: 3, md: 4 },
      }}
    >
      <style>{bannerStyles}</style>

      {/* Aurora Ambient Light Blob 1 (Top-Left Violet/Indigo) */}
      <Box
        sx={{
          position: 'absolute',
          top: '-30%',
          left: '-10%',
          width: '55%',
          height: '140%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${primaryColor}28 0%, transparent 68%)`,
          filter: 'blur(45px)',
          pointerEvents: 'none',
          animation: 'auroraDrift1 12s ease-in-out infinite',
        }}
      />

      {/* Aurora Ambient Light Blob 2 (Bottom-Right Cyan/Blue) */}
      <Box
        sx={{
          position: 'absolute',
          bottom: '-35%',
          right: '-5%',
          width: '50%',
          height: '130%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${secondaryColor}25 0%, transparent 70%)`,
          filter: 'blur(45px)',
          pointerEvents: 'none',
          animation: 'auroraDrift2 14s ease-in-out infinite',
        }}
      />

      {/* Top Meta Strip: Role Badge + Live Digital Clock + System Beacon */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          mb: 2.5,
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Left: Role Chip */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Chip
            icon={
              <ShieldOutlined
                sx={{
                  fontSize: '0.95rem !important',
                  color: `${primaryColor} !important`,
                }}
              />
            }
            label={badgeText || (user?.role === 'SUPER_ADMIN' ? 'SUPER ADMIN COMMAND CENTER' : 'CAMPUS SPHERE EXECUTIVE')}
            size="small"
            sx={{
              bgcolor: `${primaryColor}18`,
              color: primaryColor,
              border: `1px solid ${primaryColor}33`,
              fontWeight: 800,
              fontSize: '0.68rem',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              borderRadius: '999px',
              px: 0.5,
              backdropFilter: 'blur(8px)',
            }}
          />

          {/* Operational Pulse Pill */}
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              px: 1.5,
              py: 0.4,
              borderRadius: '999px',
              bgcolor: isDark ? 'rgba(16, 185, 129, 0.12)' : 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              backdropFilter: 'blur(8px)',
            }}
          >
            <Box
              sx={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                bgcolor: '#10b981',
                animation: 'beaconPulse 2.2s infinite',
              }}
            />
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                color: '#10b981',
                fontSize: '0.72rem',
                letterSpacing: '0.02em',
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
              }}
            >
              <WifiTetheringOutlined sx={{ fontSize: '0.82rem' }} />
              Gateway 99.9% Uptime
            </Typography>
          </Box>
        </Box>

        {/* Right: Real-Time Clock & Date Widget */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            px: 1.75,
            py: 0.6,
            borderRadius: '12px',
            bgcolor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.03)',
            border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
            backdropFilter: 'blur(10px)',
          }}
        >
          <AccessTimeOutlined
            sx={{
              fontSize: '1rem',
              color: isDark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.5)',
            }}
          />
          <Typography
            variant="caption"
            sx={{
              fontFamily: 'monospace',
              fontWeight: 700,
              fontSize: '0.8rem',
              letterSpacing: '0.04em',
              color: 'text.primary',
            }}
          >
            {formattedTime}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              fontSize: '0.75rem',
              fontWeight: 600,
            }}
          >
            · {formattedDate}
          </Typography>
        </Box>
      </Box>

      {/* Middle: Headline Greeting & Session Details */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', md: 'center' },
          flexDirection: { xs: 'column', md: 'row' },
          gap: 3,
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Box sx={{ maxWidth: { xs: '100%', md: '60%' } }}>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontWeight: 850,
              fontSize: { xs: '1.75rem', sm: '2.15rem', md: '2.5rem' },
              letterSpacing: '-0.03em',
              lineHeight: 1.15,
              mb: 1.25,
              background: isDark
                ? 'linear-gradient(135deg, #ffffff 30%, #cbd5e1 100%)'
                : 'linear-gradient(135deg, #0f172a 30%, #334155 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {title || getGreeting()}
          </Typography>

          {subtitle && (
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1, fontWeight: 500 }}>
              {subtitle}
            </Typography>
          )}

          {/* Active Session / Sub-meta */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            {loadingSession ? (
              <Skeleton variant="text" width={260} height={24} />
            ) : activeSession ? (
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 1.5,
                  py: 0.4,
                  borderRadius: '10px',
                  bgcolor: `${primaryColor}10`,
                  border: `1px solid ${primaryColor}22`,
                }}
              >
                <DateRangeOutlined sx={{ fontSize: '0.9rem', color: primaryColor }} />
                <Typography variant="body2" sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>
                  Academic Session:{' '}
                  <Box component="span" sx={{ fontWeight: 800, color: 'text.primary' }}>
                    {activeSession.academicYear}
                  </Box>{' '}
                  ·{' '}
                  <Box component="span" sx={{ fontWeight: 600, color: primaryColor }}>
                    {activeSession.semesterType === 'ODD' ? 'Odd Term' : 'Even Term'}
                  </Box>
                </Typography>
              </Box>
            ) : (
              <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
                No active session configured —{' '}
                <Box
                  component="a"
                  href="/admin/academic-calendar"
                  sx={{
                    color: primaryColor,
                    fontWeight: 700,
                    textDecoration: 'none',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  Configure Calendar &rarr;
                </Box>
              </Typography>
            )}

            {ratio && (
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.8,
                  px: 1.4,
                  py: 0.4,
                  borderRadius: '10px',
                  bgcolor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                  Student-Faculty Ratio:
                </Typography>
                <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.primary' }}>
                  {ratio}
                </Typography>
              </Box>
            )}
          </Box>
        </Box>

        {/* Right: Quick Action Launchpad */}
        {actions && (
          <Box
            sx={{
              display: 'flex',
              gap: 1.5,
              alignItems: 'center',
              flexWrap: 'wrap',
              alignSelf: { xs: 'stretch', md: 'auto' },
            }}
          >
            {actions}
          </Box>
        )}
      </Box>
    </Box>
  );
}
