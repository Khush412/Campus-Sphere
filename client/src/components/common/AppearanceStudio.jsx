import React, { useState } from 'react';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Divider,
  Button,
  Chip,
  LinearProgress,
  Switch,
  CircularProgress,
  useTheme,
} from '@mui/material';
import {
  CloseOutlined,
  PaletteOutlined,
  Brightness7Outlined,
  Brightness4Outlined,
  CheckCircle,
  RestartAltOutlined,
  AutoAwesomeOutlined,
} from '@mui/icons-material';
import { useThemeContext } from '../../contexts/ThemeContext';
import CampusSpinner from './CampusSpinner';

const PRESETS = [
  {
    id: 'indigo',
    name: 'Celestial Indigo',
    description: 'Deep Cosmic Navy & Electric Sky',
    primary: '#4338ca',
    secondary: '#0284c7',
    accent: '#6366f1',
    gradient: 'linear-gradient(135deg, #4338ca 0%, #0284c7 100%)',
    darkGradient: 'linear-gradient(135deg, #6366f1 0%, #38bdf8 100%)',
  },
  {
    id: 'emerald',
    name: 'Sovereign Emerald',
    description: 'Imperial Jade & Aurora Mint',
    primary: '#059669',
    secondary: '#0d9488',
    accent: '#10b981',
    gradient: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
    darkGradient: 'linear-gradient(135deg, #10b981 0%, #2dd4bf 100%)',
  },
  {
    id: 'rose',
    name: 'Crimson Velvet',
    description: 'Haute Rose & Radiant Amethyst',
    primary: '#e11d48',
    secondary: '#9333ea',
    accent: '#fb7185',
    gradient: 'linear-gradient(135deg, #e11d48 0%, #9333ea 100%)',
    darkGradient: 'linear-gradient(135deg, #fb7185 0%, #c084fc 100%)',
  },
  {
    id: 'amber',
    name: 'Imperial Amber',
    description: 'Obsidian Gold & Honey Brass',
    primary: '#d97706',
    secondary: '#4338ca',
    accent: '#fbbf24',
    gradient: 'linear-gradient(135deg, #d97706 0%, #4338ca 100%)',
    darkGradient: 'linear-gradient(135deg, #fbbf24 0%, #818cf8 100%)',
  },
  {
    id: 'violet',
    name: 'Royal Violet',
    description: 'Cyberpunk Violet & Electric Cyan',
    primary: '#7c3aed',
    secondary: '#0891b2',
    accent: '#a78bfa',
    gradient: 'linear-gradient(135deg, #7c3aed 0%, #0891b2 100%)',
    darkGradient: 'linear-gradient(135deg, #a78bfa 0%, #22d3ee 100%)',
  },
];

/**
 * AppearanceStudio - Luxury right-anchored drawer customizer for CampusSphere.
 */
export default function AppearanceStudio({ open, onClose }) {
  const theme = useTheme();
  const { mode, setMode, colorPreset, setColorPreset } = useThemeContext();
  const isDark = theme.palette.mode === 'dark';

  const [sampleSwitch, setSampleSwitch] = useState(true);

  const activePresetConfig = PRESETS.find((p) => p.id === colorPreset) || PRESETS[0];

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100vw', sm: 420 },
          background: isDark
            ? 'linear-gradient(180deg, rgba(15, 23, 42, 0.94) 0%, rgba(10, 14, 26, 0.96) 100%)'
            : 'linear-gradient(180deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 0.97) 100%)',
          backdropFilter: 'blur(25px)',
          borderLeft: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)'}`,
          boxShadow: isDark
            ? '-20px 0 60px rgba(0, 0, 0, 0.5)'
            : '-20px 0 60px rgba(79, 70, 229, 0.12)',
          p: 0,
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      {/* ── Studio Header ── */}
      <Box
        sx={{
          p: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: '12px',
              background: activePresetConfig.gradient,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 4px 14px ${activePresetConfig.primary}44`,
            }}
          >
            <PaletteOutlined sx={{ color: '#ffffff', fontSize: 22 }} />
          </Box>
          <Box>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 800,
                lineHeight: 1.2,
                letterSpacing: '-0.02em',
                color: 'text.primary',
              }}
            >
              Appearance Studio
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                fontSize: '0.72rem',
                fontWeight: 600,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              Custom Theme Experience
            </Typography>
          </Box>
        </Box>

        <IconButton
          onClick={onClose}
          sx={{
            color: 'text.secondary',
            bgcolor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
            '&:hover': {
              bgcolor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
            },
          }}
        >
          <CloseOutlined fontSize="small" />
        </IconButton>
      </Box>

      {/* ── Scrollable Body ── */}
      <Box sx={{ p: 3, flexGrow: 1, overflowY: 'auto' }}>
        {/* Section 1: Display Mode (Light / Dark) */}
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 800,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'text.secondary',
              display: 'block',
              mb: 1.5,
            }}
          >
            Display Theme
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 1.5,
              p: 0.5,
              borderRadius: '16px',
              bgcolor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.04)',
              border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
            }}
          >
            {/* Light Mode Option */}
            <Box
              onClick={() => setMode('light')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setMode('light');
              }}
              sx={{
                py: 1.5,
                px: 2,
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1.25,
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                bgcolor: mode === 'light' ? '#ffffff' : 'transparent',
                color: mode === 'light' ? '#0f172a' : 'text.secondary',
                boxShadow: mode === 'light' ? '0 4px 14px rgba(0, 0, 0, 0.08)' : 'none',
                fontWeight: mode === 'light' ? 800 : 600,
                fontSize: '0.85rem',
              }}
            >
              <Brightness7Outlined sx={{ fontSize: 18, color: mode === 'light' ? '#f59e0b' : 'inherit' }} />
              Light Mode
            </Box>

            {/* Dark Mode Option */}
            <Box
              onClick={() => setMode('dark')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setMode('dark');
              }}
              sx={{
                py: 1.5,
                px: 2,
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1.25,
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                bgcolor: mode === 'dark' ? 'rgba(30, 41, 59, 0.9)' : 'transparent',
                color: mode === 'dark' ? '#ffffff' : 'text.secondary',
                boxShadow: mode === 'dark' ? '0 4px 14px rgba(0, 0, 0, 0.3)' : 'none',
                border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.12)' : 'none',
                fontWeight: mode === 'dark' ? 800 : 600,
                fontSize: '0.85rem',
              }}
            >
              <Brightness4Outlined sx={{ fontSize: 18, color: mode === 'dark' ? '#818cf8' : 'inherit' }} />
              Dark Mode
            </Box>
          </Box>
        </Box>

        <Divider sx={{ mb: 4, borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)' }} />

        {/* Section 2: Color Presets */}
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 800,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'text.secondary',
              }}
            >
              Curated Color Presets
            </Typography>
            <Chip
              label="5 Luxury Palettes"
              size="small"
              sx={{
                fontSize: '0.68rem',
                fontWeight: 700,
                bgcolor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)',
              }}
            />
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
            {PRESETS.map((preset) => {
              const isSelected = colorPreset === preset.id;
              const activeGrad = isDark ? preset.darkGradient : preset.gradient;

              return (
                <Box
                  key={preset.id}
                  onClick={() => setColorPreset(preset.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setColorPreset(preset.id);
                  }}
                  sx={{
                    p: 2,
                    borderRadius: '16px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    border: `1.5px solid ${
                      isSelected
                        ? preset.primary
                        : isDark
                        ? 'rgba(255, 255, 255, 0.07)'
                        : 'rgba(0, 0, 0, 0.06)'
                    }`,
                    background: isSelected
                      ? isDark
                        ? `${preset.primary}18`
                        : `${preset.primary}0a`
                      : isDark
                      ? 'rgba(255, 255, 255, 0.02)'
                      : 'rgba(255, 255, 255, 0.6)',
                    backdropFilter: 'blur(8px)',
                    transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                    boxShadow: isSelected
                      ? `0 6px 20px ${preset.primary}25`
                      : 'none',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      borderColor: `${preset.primary}88`,
                      boxShadow: `0 6px 20px ${preset.primary}18`,
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    {/* Gradient Swatch Orb */}
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: '12px',
                        background: activeGrad,
                        boxShadow: `0 4px 14px ${preset.primary}44`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        position: 'relative',
                      }}
                    >
                      {isSelected && (
                        <CheckCircle sx={{ color: '#ffffff', fontSize: 20 }} />
                      )}
                    </Box>

                    {/* Preset Info */}
                    <Box>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 800,
                          fontSize: '0.92rem',
                          color: isSelected ? preset.primary : 'text.primary',
                        }}
                      >
                        {preset.name}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'text.secondary',
                          fontSize: '0.72rem',
                          fontWeight: 500,
                          display: 'block',
                        }}
                      >
                        {preset.description}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Color Swatch Dots */}
                  <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'center' }}>
                    <Box
                      sx={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        bgcolor: preset.primary,
                        boxShadow: `0 0 6px ${preset.primary}66`,
                      }}
                    />
                    <Box
                      sx={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        bgcolor: preset.secondary,
                        boxShadow: `0 0 6px ${preset.secondary}66`,
                      }}
                    />
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>

        <Divider sx={{ mb: 4, borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)' }} />

        {/* Section 3: Live Component Sandbox Playground */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <AutoAwesomeOutlined sx={{ fontSize: 16, color: theme.palette.primary.main }} />
            <Typography
              variant="caption"
              sx={{
                fontWeight: 800,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'text.secondary',
              }}
            >
              Real-Time UI Sandbox
            </Typography>
          </Box>

          <Box
            sx={{
              p: 2.5,
              borderRadius: '16px',
              bgcolor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#ffffff',
              border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
              boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.2)' : '0 8px 24px rgba(0,0,0,0.04)',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Chip
                label="Accent Badge"
                size="small"
                sx={{
                  bgcolor: `${theme.palette.primary.main}18`,
                  color: theme.palette.primary.main,
                  fontWeight: 800,
                  fontSize: '0.72rem',
                }}
              />
              <Switch
                checked={sampleSwitch}
                onChange={(e) => setSampleSwitch(e.target.checked)}
                size="small"
              />
            </Box>

            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.8 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                  Progress Indicator
                </Typography>
                <Typography variant="caption" sx={{ fontWeight: 800, color: 'primary.main' }}>
                  78%
                </Typography>
              </Box>
              <LinearProgress variant="determinate" value={78} sx={{ height: 7, borderRadius: 4 }} />
            </Box>

            {/* Micro Gyroscope Loader Preview */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                p: 1.5,
                mb: 2,
                borderRadius: '12px',
                bgcolor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.03)',
                border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)'}`,
              }}
            >
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.primary', display: 'block' }}>
                  Micro Gyro Loader
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem' }}>
                  Dual-ring comet physics
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <CampusSpinner size={24} />
                <CircularProgress size={24} />
              </Box>
            </Box>

            <Button
              fullWidth
              variant="contained"
              size="small"
              sx={{
                fontWeight: 800,
                borderRadius: '10px',
                textTransform: 'none',
                py: 1,
                boxShadow: `0 4px 14px ${theme.palette.primary.main}40`,
              }}
            >
              Primary Action Button
            </Button>
          </Box>
        </Box>
      </Box>

      {/* ── Studio Footer: Reset ── */}
      <Box
        sx={{
          p: 2.5,
          borderTop: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
          bgcolor: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(0, 0, 0, 0.02)',
        }}
      >
        <Button
          fullWidth
          variant="outlined"
          startIcon={<RestartAltOutlined />}
          onClick={() => {
            setColorPreset('indigo');
            setMode('light');
          }}
          sx={{
            fontWeight: 700,
            borderRadius: '12px',
            textTransform: 'none',
            color: 'text.secondary',
            borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.12)',
            '&:hover': {
              borderColor: 'text.primary',
              color: 'text.primary',
            },
          }}
        >
          Reset to Factory Defaults
        </Button>
      </Box>
    </Drawer>
  );
}
