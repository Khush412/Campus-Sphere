import React, { useState, useEffect } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';

const DEFAULT_MESSAGES = [
  'Initializing CampusSphere...',
  'Securing institutional gateway...',
  'Syncing academic department profiles...',
  'Verifying cryptographic credentials...',
  'Preparing your campus workspace...',
];

/**
 * CampusLoader - Futuristic 3D Orbital Gyroscope loader for CampusSphere.
 * 
 * @param {string} mode - 'fullscreen' | 'page' | 'inline' | 'compact'
 * @param {'sm' | 'md' | 'lg' | number} size - Size scale
 * @param {string} message - Optional static message (if omitted, cycles dynamically in fullscreen/page modes)
 * @param {boolean} showText - Whether to display branding & status text (default: true for fullscreen/page/md/lg)
 */
export default function CampusLoader({
  mode = 'inline',
  size = 'md',
  message,
  showText = true,
  sx = {},
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // Dynamic status message ticker for prolonged loading states
  const [msgIndex, setMsgIndex] = useState(0);
  const [msgFade, setMsgFade] = useState(true);

  useEffect(() => {
    if (message) return; // Use custom static message if provided
    const interval = setInterval(() => {
      setMsgFade(false);
      setTimeout(() => {
        setMsgIndex((prev) => (prev + 1) % DEFAULT_MESSAGES.length);
        setMsgFade(true);
      }, 300);
    }, 2400);

    return () => clearInterval(interval);
  }, [message]);

  // Size mapping
  const sizeMap = {
    sm: 64,
    md: 110,
    lg: 160,
  };
  const pixelSize = typeof size === 'number' ? size : sizeMap[size] || 110;
  const coreSize = Math.round(pixelSize * 0.42);
  const iconSize = Math.max(14, Math.round(coreSize * 0.52));

  // Determine primary & secondary neon accents from theme
  const primaryColor = theme.palette.primary.light || '#6366f1';
  const secondaryColor = theme.palette.secondary?.light || '#38bdf8';
  const tertiaryColor = '#a855f7';

  // Keyframe styles injected inline for reliability and zero external CSS dependencies
  const keyframes = `
    @keyframes csOrbit1 {
      0% {
        transform: rotateX(65deg) rotateY(20deg) rotateZ(0deg);
      }
      100% {
        transform: rotateX(65deg) rotateY(20deg) rotateZ(360deg);
      }
    }
    @keyframes csOrbit2 {
      0% {
        transform: rotateX(72deg) rotateY(-35deg) rotateZ(360deg);
      }
      100% {
        transform: rotateX(72deg) rotateY(-35deg) rotateZ(0deg);
      }
    }
    @keyframes csOrbit3 {
      0% {
        transform: rotateX(42deg) rotateY(65deg) rotateZ(0deg);
      }
      100% {
        transform: rotateX(42deg) rotateY(65deg) rotateZ(360deg);
      }
    }
    @keyframes csPulseCore {
      0%, 100% {
        transform: scale(1);
        box-shadow: 0 0 ${pixelSize * 0.22}px ${primaryColor}88, inset 0 0 12px ${secondaryColor}66;
      }
      50% {
        transform: scale(1.08);
        box-shadow: 0 0 ${pixelSize * 0.38}px ${primaryColor}cc, inset 0 0 18px ${secondaryColor}aa;
      }
    }
    @keyframes csShadowPulse {
      0%, 100% {
        transform: scale(1);
        opacity: 0.35;
      }
      50% {
        transform: scale(1.22);
        opacity: 0.7;
      }
    }
    @keyframes csTrackSlide {
      0% {
        transform: translateX(-100%);
      }
      100% {
        transform: translateX(100%);
      }
    }
    @keyframes csFloatDust {
      0%, 100% {
        transform: translateY(0px) rotate(0deg);
        opacity: 0.4;
      }
      50% {
        transform: translateY(-6px) rotate(180deg);
        opacity: 0.9;
      }
    }
  `;

  const renderedLoader = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        userSelect: 'none',
        ...sx,
      }}
    >
      <style>{keyframes}</style>

      {/* 3D Gyroscope Stage */}
      <Box
        sx={{
          position: 'relative',
          width: pixelSize,
          height: pixelSize,
          perspective: '1000px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Floor Ambient Glow Shadow */}
        <Box
          sx={{
            position: 'absolute',
            bottom: -pixelSize * 0.12,
            width: pixelSize * 0.75,
            height: pixelSize * 0.22,
            borderRadius: '50%',
            background: `radial-gradient(ellipse at center, ${primaryColor}66 0%, transparent 75%)`,
            animation: 'csShadowPulse 3.2s ease-in-out infinite',
            filter: 'blur(4px)',
            pointerEvents: 'none',
          }}
        />

        {/* Outer Orbit Ring 1 (Primary Cyan/Indigo) */}
        <Box
          sx={{
            position: 'absolute',
            width: pixelSize,
            height: pixelSize,
            borderRadius: '50%',
            border: `1.5px solid ${secondaryColor}55`,
            borderTopColor: secondaryColor,
            borderBottomColor: `${secondaryColor}88`,
            animation: 'csOrbit1 3.2s linear infinite',
            boxShadow: `0 0 10px ${secondaryColor}44`,
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
          }}
        >
          {/* Orbiting Satellite Node 1 */}
          <Box
            sx={{
              width: Math.max(5, Math.round(pixelSize * 0.055)),
              height: Math.max(5, Math.round(pixelSize * 0.055)),
              borderRadius: '50%',
              bgcolor: '#ffffff',
              boxShadow: `0 0 8px 2px ${secondaryColor}, 0 0 14px ${secondaryColor}`,
              transform: 'translateY(-50%)',
            }}
          />
        </Box>

        {/* Middle Orbit Ring 2 (Violet / Indigo) */}
        <Box
          sx={{
            position: 'absolute',
            width: pixelSize * 0.84,
            height: pixelSize * 0.84,
            borderRadius: '50%',
            border: `1.5px solid ${primaryColor}44`,
            borderLeftColor: primaryColor,
            borderRightColor: `${tertiaryColor}aa`,
            animation: 'csOrbit2 2.5s linear infinite',
            boxShadow: `0 0 8px ${primaryColor}33`,
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
          }}
        >
          {/* Orbiting Satellite Node 2 */}
          <Box
            sx={{
              width: Math.max(4, Math.round(pixelSize * 0.045)),
              height: Math.max(4, Math.round(pixelSize * 0.045)),
              borderRadius: '50%',
              bgcolor: '#ffffff',
              boxShadow: `0 0 8px 2px ${primaryColor}, 0 0 12px ${tertiaryColor}`,
              transform: 'translateX(50%)',
            }}
          />
        </Box>

        {/* Inner Orbit Ring 3 (Fast Precession) */}
        <Box
          sx={{
            position: 'absolute',
            width: pixelSize * 0.68,
            height: pixelSize * 0.68,
            borderRadius: '50%',
            border: `1.2px dashed ${tertiaryColor}77`,
            borderRightColor: '#ffffff',
            animation: 'csOrbit3 1.9s linear infinite',
            boxShadow: `0 0 6px ${tertiaryColor}33`,
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
          }}
        >
          {/* Orbiting Satellite Node 3 */}
          <Box
            sx={{
              width: Math.max(3, Math.round(pixelSize * 0.038)),
              height: Math.max(3, Math.round(pixelSize * 0.038)),
              borderRadius: '50%',
              bgcolor: '#ffffff',
              boxShadow: `0 0 6px 1.5px ${tertiaryColor}`,
              transform: 'translateY(50%)',
            }}
          />
        </Box>

        {/* Central Luminous Sphere Core */}
        <Box
          sx={{
            position: 'relative',
            width: coreSize,
            height: coreSize,
            borderRadius: '50%',
            background: `radial-gradient(circle at 35% 30%, ${primaryColor} 0%, #312e81 65%, #0f172a 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: 'csPulseCore 3.2s ease-in-out infinite',
            border: `1px solid ${primaryColor}99`,
            zIndex: 2,
          }}
        >
          {/* Subtle reflective glass highlight on top */}
          <Box
            sx={{
              position: 'absolute',
              top: '12%',
              left: '22%',
              width: '40%',
              height: '24%',
              borderRadius: '50%',
              background: 'linear-gradient(180deg, rgba(255,255,255,0.65) 0%, transparent 100%)',
              filter: 'blur(1px)',
              pointerEvents: 'none',
            }}
          />

          {/* Academic Crest Icon in Core */}
          <SchoolIcon
            sx={{
              fontSize: iconSize,
              color: '#ffffff',
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))',
            }}
          />
        </Box>
      </Box>

      {/* Branding & Status Info Section */}
      {showText && size !== 'sm' && (
        <Box sx={{ mt: Math.max(14, pixelSize * 0.18), textAlign: 'center' }}>
          {/* Brand Header */}
          <Typography
            variant="caption"
            sx={{
              display: 'block',
              fontWeight: 800,
              fontSize: pixelSize > 90 ? '0.72rem' : '0.62rem',
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              background: isDark
                ? 'linear-gradient(135deg, #e2e8f0 0%, #94a3b8 100%)'
                : 'linear-gradient(135deg, #334155 0%, #64748b 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 0.5,
            }}
          >
            Campus Sphere
          </Typography>

          {/* Dynamic Status / Custom Message */}
          <Typography
            variant="body2"
            sx={{
              fontWeight: 500,
              fontSize: pixelSize > 90 ? '0.85rem' : '0.75rem',
              color: isDark ? 'rgba(255, 255, 255, 0.75)' : 'rgba(15, 23, 42, 0.75)',
              minHeight: '1.4em',
              transition: 'opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              opacity: msgFade ? 1 : 0,
            }}
          >
            {message || DEFAULT_MESSAGES[msgIndex]}
          </Typography>

          {/* Sleek Neon Shimmer Progress Bar */}
          <Box
            sx={{
              width: Math.max(100, Math.round(pixelSize * 1.1)),
              height: 2.5,
              bgcolor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
              borderRadius: 2,
              overflow: 'hidden',
              mx: 'auto',
              mt: 1.2,
              position: 'relative',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                width: '60%',
                borderRadius: 2,
                background: `linear-gradient(90deg, transparent 0%, ${secondaryColor} 50%, ${primaryColor} 100%)`,
                animation: 'csTrackSlide 1.6s ease-in-out infinite',
              }}
            />
          </Box>
        </Box>
      )}
    </Box>
  );

  // Fullscreen layout with backdrop glassmorphism
  if (mode === 'fullscreen') {
    return (
      <Box
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backdropFilter: 'blur(16px)',
          backgroundColor: isDark ? 'rgba(10, 14, 26, 0.82)' : 'rgba(248, 250, 252, 0.85)',
          overflow: 'hidden',
        }}
      >
        {/* Soft atmospheric ambient glow lights in the corners */}
        <Box
          sx={{
            position: 'absolute',
            width: 420,
            height: 420,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${primaryColor}22 0%, transparent 70%)`,
            top: '15%',
            left: '20%',
            filter: 'blur(50px)',
            pointerEvents: 'none',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            width: 380,
            height: 380,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${secondaryColor}22 0%, transparent 70%)`,
            bottom: '15%',
            right: '20%',
            filter: 'blur(50px)',
            pointerEvents: 'none',
          }}
        />

        {renderedLoader}
      </Box>
    );
  }

  // Page container layout
  if (mode === 'page') {
    return (
      <Box
        sx={{
          display: 'flex',
          minHeight: '65vh',
          width: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          py: 6,
        }}
      >
        {renderedLoader}
      </Box>
    );
  }

  // Inline / Compact layout
  return renderedLoader;
}
