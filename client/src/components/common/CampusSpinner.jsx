import React from 'react';
import { Box, useTheme } from '@mui/material';

/**
 * CampusSpinner - Quantum Constellation Matrix
 * A signature micro-loader for CampusSphere featuring an interconnected
 * triad of celestial nodes (Student, Faculty, Admin) orbiting around
 * a pulsating luminous knowledge core with elastic laser filaments.
 *
 * @param {number} size - Pixel size (default: 26)
 * @param {string} color - Optional color override
 */
export default function CampusSpinner({ size = 26, color, sx = {} }) {
  const theme = useTheme();
  const primaryColor = color || theme.palette.primary.main;
  const secondaryColor = theme.palette.secondary?.light || '#38bdf8';
  const tertiaryColor = '#a855f7';

  const pixelSize = typeof size === 'number' ? size : 26;

  // Responsive scale factors
  const coreRadius = Math.max(2, pixelSize * 0.1);
  const nodeRadius = Math.max(2.2, pixelSize * 0.08);

  const constellationStyles = `
    @keyframes csMatrixRotate {
      0% {
        transform: rotate(0deg);
      }
      100% {
        transform: rotate(360deg);
      }
    }
    @keyframes csMatrixCounter {
      0% {
        transform: rotate(360deg);
      }
      100% {
        transform: rotate(0deg);
      }
    }
    @keyframes csConstellationBreathe {
      0%, 100% {
        transform: scale(0.92);
        opacity: 0.85;
      }
      50% {
        transform: scale(1.08);
        opacity: 1;
      }
    }
    @keyframes csCoreRadiance {
      0%, 100% {
        transform: scale(0.85);
        filter: drop-shadow(0 0 2px ${primaryColor}) drop-shadow(0 0 5px ${primaryColor});
      }
      50% {
        transform: scale(1.2);
        filter: drop-shadow(0 0 4px ${secondaryColor}) drop-shadow(0 0 9px ${secondaryColor});
      }
    }
    @keyframes csLaserDash {
      0% {
        stroke-dashoffset: 0;
      }
      100% {
        stroke-dashoffset: 36;
      }
    }
  `;

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        width: pixelSize,
        height: pixelSize,
        verticalAlign: 'middle',
        userSelect: 'none',
        ...sx,
      }}
    >
      <style>{constellationStyles}</style>

      {/* Ambient background volumetric aura */}
      <Box
        sx={{
          position: 'absolute',
          inset: -2,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${primaryColor}28 0%, transparent 72%)`,
          filter: 'blur(3px)',
          pointerEvents: 'none',
        }}
      />

      {/* SVG Quantum Constellation Canvas */}
      <svg
        width={pixelSize}
        height={pixelSize}
        viewBox="0 0 44 44"
        style={{
          overflow: 'visible',
          display: 'block',
        }}
      >
        <defs>
          {/* Laser beam gradient */}
          <linearGradient id="csLaserGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.9" />
            <stop offset="50%" stopColor={secondaryColor} stopOpacity="1" />
            <stop offset="100%" stopColor={tertiaryColor} stopOpacity="0.9" />
          </linearGradient>

          {/* Core sphere gradient */}
          <radialGradient id="csCoreGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor={primaryColor} />
            <stop offset="100%" stopColor="#0f172a" />
          </radialGradient>
        </defs>

        {/* Outer Orbit Halo Track (Subtle guide wire) */}
        <circle
          cx="22"
          cy="22"
          r="15"
          fill="none"
          stroke={primaryColor}
          strokeWidth="0.75"
          strokeDasharray="2 3"
          strokeOpacity="0.3"
        />

        {/* Main Rotating Constellation Triad */}
        <g
          style={{
            transformOrigin: '22px 22px',
            animation: 'csMatrixRotate 2.4s cubic-bezier(0.4, 0, 0.2, 1) infinite',
          }}
        >
          {/* Group that breathes in and out */}
          <g
            style={{
              transformOrigin: '22px 22px',
              animation: 'csConstellationBreathe 2s ease-in-out infinite',
            }}
          >
            {/* Interconnecting Laser Filaments (Triangular Matrix) */}
            <polygon
              points="22,7 35,30 9,30"
              fill="none"
              stroke="url(#csLaserGrad)"
              strokeWidth="1.2"
              strokeLinejoin="round"
              strokeDasharray="6 3"
              style={{
                animation: 'csLaserDash 1.2s linear infinite',
                filter: `drop-shadow(0 0 3px ${primaryColor}88)`,
              }}
            />

            {/* Inner Refractive Prism Surface */}
            <polygon
              points="22,7 35,30 9,30"
              fill={primaryColor}
              fillOpacity="0.08"
            />

            {/* Celestial Node 1: Top (Student Node - Neon Cyan) */}
            <circle
              cx="22"
              cy="7"
              r={nodeRadius}
              fill="#ffffff"
              stroke={secondaryColor}
              strokeWidth="1.2"
              style={{
                filter: `drop-shadow(0 0 4px ${secondaryColor})`,
              }}
            />

            {/* Celestial Node 2: Bottom-Right (Faculty Node - Indigo) */}
            <circle
              cx="35"
              cy="30"
              r={nodeRadius}
              fill="#ffffff"
              stroke={primaryColor}
              strokeWidth="1.2"
              style={{
                filter: `drop-shadow(0 0 4px ${primaryColor})`,
              }}
            />

            {/* Celestial Node 3: Bottom-Left (Admin Node - Royal Amethyst) */}
            <circle
              cx="9"
              cy="30"
              r={nodeRadius}
              fill="#ffffff"
              stroke={tertiaryColor}
              strokeWidth="1.2"
              style={{
                filter: `drop-shadow(0 0 4px ${tertiaryColor})`,
              }}
            />
          </g>
        </g>

        {/* Counter-Spinning Inner Micro-Orbit Ring */}
        <g
          style={{
            transformOrigin: '22px 22px',
            animation: 'csMatrixCounter 3.6s linear infinite',
          }}
        >
          <ellipse
            cx="22"
            cy="22"
            rx="7"
            ry="4"
            fill="none"
            stroke="#ffffff"
            strokeWidth="0.8"
            strokeOpacity="0.6"
            strokeDasharray="3 2"
            transform="rotate(30 22 22)"
          />
        </g>

        {/* Central Luminous Knowledge Core (Pulsing Heartbeat) */}
        <circle
          cx="22"
          cy="22"
          r={coreRadius}
          fill="url(#csCoreGrad)"
          style={{
            transformOrigin: '22px 22px',
            animation: 'csCoreRadiance 1.8s ease-in-out infinite',
          }}
        />

        {/* Core Specular Micro-Highlight */}
        <circle
          cx="21"
          cy="21"
          r={coreRadius * 0.35}
          fill="#ffffff"
          fillOpacity="0.85"
        />
      </svg>
    </Box>
  );
}
