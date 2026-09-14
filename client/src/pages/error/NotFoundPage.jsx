import React, { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Chip,
  Container,
  Paper,
  Tooltip,
  useTheme,
  IconButton,
} from '@mui/material';
import {
  TurnLeftOutlined as UTurnIcon,
  ArrowBackOutlined as BackIcon,
  SearchOutlined as SearchIcon,
  SensorsOutlined as GpsIcon,
  VolumeUpOutlined as HornIcon,
  LightbulbOutlined as LightIcon,
  WarningAmberOutlined as CautionIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';

export const NotFoundPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  // Mouse Parallax Offset
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [isHeadlightsHigh, setIsHeadlightsHigh] = useState(true);
  const [isHonking, setIsHonking] = useState(false);
  const [isUturning, setIsUturning] = useState(false);

  // Parallax tracking
  const handleMouseMove = (e) => {
    const { innerWidth, innerHeight } = window;
    const x = (e.clientX / innerWidth - 0.5) * 20; // max 10px tilt
    const y = (e.clientY / innerHeight - 0.5) * 15;
    setMouseOffset({ x, y });
  };

  // Determine role-aware destination
  const homeDestination = useMemo(() => {
    if (!isAuthenticated || !user) return '/login';
    if (user.role === 'SUPER_ADMIN' || user.role === 'COLLEGE_ADMIN') return '/admin/dashboard';
    if (user.role === 'HOD') return '/hod/overview';
    if (user.role === 'FACULTY') return '/faculty';
    if (user.role === 'STUDENT') return '/student/dashboard';
    return '/';
  }, [isAuthenticated, user]);

  const handleUTurn = () => {
    setIsUturning(true);
    setTimeout(() => {
      navigate(homeDestination);
    }, 600);
  };

  const handleOpenCommandPalette = () => {
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true })
    );
  };

  const handleTriggerHorn = () => {
    setIsHonking(true);
    // Simple Web Audio API synthesized polite car horn beep
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc1.type = 'triangle';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(440, audioCtx.currentTime); // A4
      osc2.frequency.setValueAtTime(349.23, audioCtx.currentTime); // F4

      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(audioCtx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(audioCtx.currentTime + 0.35);
      osc2.stop(audioCtx.currentTime + 0.35);
    } catch (e) {
      // AudioContext unavailable or blocked by browser policy
    }
    setTimeout(() => setIsHonking(false), 400);
  };

  return (
    <Box
      onMouseMove={handleMouseMove}
      sx={{
        minHeight: '100vh',
        width: '100%',
        bgcolor: '#070b14',
        color: '#f8fafc',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        userSelect: 'none',
        fontFamily: theme.typography.fontFamily,
      }}
    >
      {/* ─── Sky & Atmosphere (Stars + Twilight Horizon) ────────────────── */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 30%, #151f38 0%, #080c16 70%, #03060c 100%)',
          zIndex: 1,
        }}
      />

      {/* Twinkling Stars Canvas Effect */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: 2,
          opacity: 0.8,
          backgroundImage: `
            radial-gradient(1px 1px at 25px 35px, #ffffff, rgba(0,0,0,0)),
            radial-gradient(1.5px 1.5px at 120px 80px, #93c5fd, rgba(0,0,0,0)),
            radial-gradient(1px 1px at 240px 180px, #ffffff, rgba(0,0,0,0)),
            radial-gradient(1.5px 1.5px at 380px 60px, #fef08a, rgba(0,0,0,0)),
            radial-gradient(1px 1px at 490px 140px, #ffffff, rgba(0,0,0,0)),
            radial-gradient(2px 2px at 620px 90px, #c7d2fe, rgba(0,0,0,0)),
            radial-gradient(1px 1px at 780px 210px, #ffffff, rgba(0,0,0,0)),
            radial-gradient(1.5px 1.5px at 940px 50px, #ffffff, rgba(0,0,0,0)),
            radial-gradient(1px 1px at 1120px 130px, #93c5fd, rgba(0,0,0,0)),
            radial-gradient(2px 2px at 1280px 75px, #fde68a, rgba(0,0,0,0))
          `,
          backgroundRepeat: 'repeat',
          backgroundSize: '800px 400px',
        }}
      />

      {/* Distant Mountain & Campus Silhouette */}
      <Box
        sx={{
          position: 'absolute',
          bottom: '36%',
          left: 0,
          right: 0,
          height: '140px',
          zIndex: 3,
          opacity: 0.35,
          background: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 120' preserveAspectRatio='none'%3E%3Cpath fill='%231e293b' d='M0,120 L0,90 L60,75 L140,95 L220,60 L320,85 L440,40 L560,90 L680,50 L800,80 L920,45 L1040,75 L1140,55 L1200,70 L1200,120 Z'/%3E%3C/svg%3E")`,
          backgroundSize: 'cover',
          transform: `translateX(${mouseOffset.x * 0.3}px)`,
          transition: 'transform 0.1s ease-out',
        }}
      />

      {/* ─── Top Brand Header ───────────────────────────────────────────── */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 10,
          p: { xs: 2.5, md: 4 },
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: '10px',
              bgcolor: 'rgba(99, 102, 241, 0.18)',
              border: '1px solid rgba(99, 102, 241, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 15px rgba(99, 102, 241, 0.25)',
            }}
          >
            <GpsIcon sx={{ color: '#818cf8', fontSize: 22 }} />
          </Box>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              CampusSphere
            </Typography>
            <Typography variant="caption" sx={{ color: '#94a3b8', fontSize: '0.72rem' }}>
              Institutional Navigation System
            </Typography>
          </Box>
        </Box>

        {/* GPS Lost Coordinates Badge */}
        <Chip
          icon={<CautionIcon sx={{ fontSize: 16, color: '#f59e0b !important' }} />}
          label={`LOST ROUTE: ${location.pathname || '/unknown'}`}
          sx={{
            bgcolor: 'rgba(245, 158, 11, 0.12)',
            color: '#fbbf24',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            fontFamily: 'monospace',
            fontWeight: 700,
            fontSize: '0.78rem',
            backdropFilter: 'blur(8px)',
          }}
        />
      </Box>

      {/* ─── Central Stage: The Neon Highway Sign & Scene ───────────────── */}
      <Container
        maxWidth="lg"
        sx={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          mt: { xs: 1, md: 2 },
          transform: `translate(${mouseOffset.x}px, ${mouseOffset.y * 0.7}px)`,
          transition: 'transform 0.12s ease-out',
        }}
      >
        {/* Overhead Hanging Neon Highway Gantry Sign */}
        <Box
          sx={{
            position: 'relative',
            mb: { xs: 3, md: 4 },
            filter: 'drop-shadow(0 15px 35px rgba(0, 0, 0, 0.6))',
          }}
        >
          {/* Dual Gantry Support Poles */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              width: '85%',
              mx: 'auto',
              height: '30px',
            }}
          >
            <Box sx={{ width: 6, bgcolor: '#334155', borderRadius: '2px' }} />
            <Box sx={{ width: 6, bgcolor: '#334155', borderRadius: '2px' }} />
          </Box>

          {/* Glowing Green Interstate / Highway Signboard */}
          <Paper
            elevation={0}
            sx={{
              bgcolor: '#042f2e',
              border: '3px solid #0f766e',
              borderRadius: '16px',
              p: { xs: 2.5, sm: 3.5 },
              minWidth: { xs: '300px', sm: '480px', md: '560px' },
              boxShadow: '0 0 30px rgba(13, 148, 136, 0.25), inset 0 0 20px rgba(20, 184, 166, 0.15)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Top Screws / Rivets */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5, opacity: 0.4 }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#99f6e4' }} />
              <Typography variant="caption" sx={{ color: '#5eead4', fontWeight: 800, letterSpacing: '0.15em' }}>
                CAMPUS TURNPIKE • SECTOR 404
              </Typography>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#99f6e4' }} />
            </Box>

            {/* EXIT 404 Big Glowing Luminous Letters */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, my: 0.5 }}>
              <Typography
                variant="h1"
                sx={{
                  fontWeight: 900,
                  fontSize: { xs: '4.5rem', sm: '6.5rem', md: '7.5rem' },
                  letterSpacing: '-0.03em',
                  lineHeight: 1,
                  color: '#ffffff',
                  textShadow: `
                    0 0 10px #38bdf8,
                    0 0 20px #0284c7,
                    0 0 40px rgba(2, 132, 199, 0.6)
                  `,
                  animation: 'flicker 4s infinite alternate',
                  '@keyframes flicker': {
                    '0%, 19%, 21%, 23%, 25%, 54%, 56%, 100%': {
                      opacity: 1,
                    },
                    '20%, 24%, 55%': {
                      opacity: 0.65,
                    },
                  },
                }}
              >
                404
              </Typography>
            </Box>

            {/* Road Warning Banner */}
            <Box
              sx={{
                mt: 1.5,
                py: 0.75,
                px: 2,
                borderRadius: '8px',
                bgcolor: '#dc2626',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                fontWeight: 900,
                fontSize: { xs: '0.85rem', sm: '1.05rem' },
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                border: '2px solid #ef4444',
                boxShadow: '0 0 18px rgba(239, 68, 68, 0.4)',
              }}
            >
              ⛔ WRONG WAY • ROAD ENDS HERE
            </Box>

            {/* Mileage Subtitle */}
            <Typography
              variant="body2"
              sx={{
                color: '#99f6e4',
                mt: 1.5,
                fontWeight: 600,
                fontSize: '0.85rem',
                letterSpacing: '0.02em',
              }}
            >
              The digital highway you are cruising down doesn&apos;t exist on this campus grid.
            </Typography>
          </Paper>
        </Box>

        {/* Action Button Cluster */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 2,
            mb: { xs: 2, md: 3 },
            zIndex: 20,
          }}
        >
          {/* Main Hero U-Turn Button */}
          <Button
            variant="contained"
            size="large"
            onClick={handleUTurn}
            disabled={isUturning}
            startIcon={<UTurnIcon sx={{ transform: 'rotate(180deg)' }} />}
            sx={{
              borderRadius: '14px',
              px: 4,
              py: 1.75,
              fontWeight: 800,
              fontSize: '1rem',
              textTransform: 'none',
              background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              boxShadow: '0 8px 25px rgba(99, 102, 241, 0.45)',
              border: '1px solid rgba(165, 180, 252, 0.3)',
              transition: 'all 0.25s ease',
              '&:hover': {
                background: 'linear-gradient(135deg, #818cf8 0%, #6366f1 100%)',
                transform: 'translateY(-2px)',
                boxShadow: '0 12px 30px rgba(99, 102, 241, 0.6)',
              },
            }}
          >
            {isUturning ? 'Steering back to campus...' : 'Make a U-Turn (Go to Dashboard)'}
          </Button>

          {/* Go Back Previous Mile */}
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate(-1)}
            startIcon={<BackIcon />}
            sx={{
              borderRadius: '14px',
              px: 3,
              py: 1.75,
              fontWeight: 700,
              fontSize: '0.95rem',
              textTransform: 'none',
              color: '#e2e8f0',
              borderColor: 'rgba(226, 232, 240, 0.25)',
              bgcolor: 'rgba(30, 41, 59, 0.45)',
              backdropFilter: 'blur(8px)',
              '&:hover': {
                borderColor: '#ffffff',
                bgcolor: 'rgba(51, 65, 85, 0.65)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            Go Back 1 Mile
          </Button>

          {/* Quick Compass Search */}
          <Button
            variant="outlined"
            size="large"
            onClick={handleOpenCommandPalette}
            startIcon={<SearchIcon />}
            sx={{
              borderRadius: '14px',
              px: 3,
              py: 1.75,
              fontWeight: 700,
              fontSize: '0.95rem',
              textTransform: 'none',
              color: '#facc15',
              borderColor: 'rgba(250, 204, 21, 0.35)',
              bgcolor: 'rgba(250, 204, 21, 0.06)',
              backdropFilter: 'blur(8px)',
              '&:hover': {
                borderColor: '#facc15',
                bgcolor: 'rgba(250, 204, 21, 0.15)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            Search GPS (Ctrl + K)
          </Button>
        </Box>
      </Container>

      {/* ─── Bottom Highway Stage: Road + Interactive Roadster ──────────── */}
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          height: { xs: '260px', sm: '320px', md: '360px' },
          zIndex: 5,
          overflow: 'hidden',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-end',
        }}
      >
        {/* Asphalt Road Surface with Perspective Trapezoid */}
        <Box
          sx={{
            position: 'absolute',
            bottom: 0,
            left: '-15%',
            right: '-15%',
            height: '100%',
            bgcolor: '#0f172a',
            clipPath: 'polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)',
            background: 'linear-gradient(180deg, #1e293b 0%, #0b0f19 90%)',
            borderTop: '2px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          {/* Animated Center Dashed Yellow Highway Dividers */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: '50%',
              width: '8px',
              transform: 'translateX(-50%)',
              background: 'repeating-linear-gradient(180deg, #eab308 0px, #eab308 40px, transparent 40px, transparent 85px)',
              backgroundSize: '100% 120px',
              animation: 'roadScroll 0.9s linear infinite',
              opacity: 0.85,
              filter: 'drop-shadow(0 0 6px rgba(234, 179, 8, 0.6))',
              '@keyframes roadScroll': {
                '0%': { backgroundPosition: '0 0' },
                '100%': { backgroundPosition: '0 120px' },
              },
            }}
          />

          {/* Highway Guardrails / White Shoulders */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              boxShadow: 'inset 40px 0 50px rgba(0,0,0,0.8), inset -40px 0 50px rgba(0,0,0,0.8)',
            }}
          />
        </Box>

        {/* ─── Interactive Authentic Front-Facing Sports Car ────────── */}
        <Box
          onClick={handleTriggerHorn}
          sx={{
            position: 'relative',
            zIndex: 15,
            mb: { xs: 1.5, md: 2 },
            cursor: 'pointer',
            transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
            transform: isHonking
              ? 'scale(1.03) translateY(-6px)'
              : isUturning
              ? 'scale(0.8) translateY(-40px) rotate(-12deg)'
              : 'translateY(0)',
          }}
        >
          {/* Realistic Forward Headlight Beam Cones on Asphalt */}
          <Box
            sx={{
              position: 'absolute',
              top: '-200px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '420px',
              height: '240px',
              pointerEvents: 'none',
              zIndex: 12,
              opacity: isHeadlightsHigh ? 0.95 : 0.4,
              transition: 'opacity 0.25s ease',
            }}
          >
            {/* Left Beam Cone */}
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: '20px',
                width: '150px',
                height: '220px',
                background: 'linear-gradient(0deg, rgba(254, 240, 138, 0.55) 0%, rgba(254, 240, 138, 0.1) 60%, transparent 100%)',
                clipPath: 'polygon(45% 100%, 55% 100%, 100% 0%, 0% 0%)',
                filter: 'blur(4px)',
              }}
            />
            {/* Right Beam Cone */}
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                right: '20px',
                width: '150px',
                height: '220px',
                background: 'linear-gradient(0deg, rgba(254, 240, 138, 0.55) 0%, rgba(254, 240, 138, 0.1) 60%, transparent 100%)',
                clipPath: 'polygon(45% 100%, 55% 100%, 100% 0%, 0% 0%)',
                filter: 'blur(4px)',
              }}
            />
          </Box>

          {/* High-Fidelity Supercar SVG */}
          <Tooltip title="Click car to honk & flash beams!" placement="top" arrow>
            <Box
              component="svg"
              viewBox="0 0 340 170"
              sx={{
                width: { xs: 260, sm: 340, md: 400 },
                height: 'auto',
                filter: 'drop-shadow(0 20px 30px rgba(0, 0, 0, 0.9))',
                display: 'block',
              }}
            >
              <defs>
                {/* Body Gradient */}
                <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="45%" stopColor="#4338ca" />
                  <stop offset="100%" stopColor="#312e81" />
                </linearGradient>

                {/* Windshield Glass Gradient */}
                <linearGradient id="glassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#0f172a" />
                  <stop offset="70%" stopColor="#1e293b" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.4" />
                </linearGradient>

                {/* Grille Mesh Pattern */}
                <linearGradient id="grilleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#090d16" />
                  <stop offset="100%" stopColor="#151e2e" />
                </linearGradient>

                {/* Headlight Lens Glow */}
                <radialGradient id="lightGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="40%" stopColor="#fef08a" />
                  <stop offset="100%" stopColor="#eab308" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Ground Shadow */}
              <ellipse cx="170" cy="155" rx="145" ry="12" fill="rgba(0, 0, 0, 0.75)" filter="blur(3px)" />

              {/* Front Tires (Rubber width with tread lines) */}
              <g id="tires">
                <rect x="34" y="102" width="34" height="48" rx="8" fill="#090d16" stroke="#1e293b" strokeWidth="2" />
                <line x1="42" y1="106" x2="42" y2="146" stroke="#1e293b" strokeWidth="2" strokeDasharray="3,3" />
                <line x1="50" y1="106" x2="50" y2="146" stroke="#334155" strokeWidth="1.5" />
                <line x1="58" y1="106" x2="58" y2="146" stroke="#1e293b" strokeWidth="2" strokeDasharray="3,3" />

                <rect x="272" y="102" width="34" height="48" rx="8" fill="#090d16" stroke="#1e293b" strokeWidth="2" />
                <line x1="280" y1="106" x2="280" y2="146" stroke="#1e293b" strokeWidth="2" strokeDasharray="3,3" />
                <line x1="288" y1="106" x2="288" y2="146" stroke="#334155" strokeWidth="1.5" />
                <line x1="296" y1="106" x2="296" y2="146" stroke="#1e293b" strokeWidth="2" strokeDasharray="3,3" />
              </g>

              {/* Side Mirrors */}
              <g id="mirrors">
                {/* Left Mirror */}
                <path d="M 68,66 C 48,60 38,62 36,68 C 36,74 52,78 68,74 Z" fill="#4338ca" stroke="#818cf8" strokeWidth="1.5" />
                <path d="M 38,66 L 56,66" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
                {/* Right Mirror */}
                <path d="M 272,66 C 292,60 302,62 304,68 C 304,74 288,78 272,74 Z" fill="#4338ca" stroke="#818cf8" strokeWidth="1.5" />
                <path d="M 284,66 L 302,66" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
              </g>

              {/* Greenhouse / Cabin Roof */}
              <path
                d="M 112,24 C 140,20 200,20 228,24 C 246,24 252,30 262,45 L 274,72 C 248,70 196,68 170,68 C 144,68 92,70 66,72 L 78,45 C 88,30 94,24 112,24 Z"
                fill="#312e81"
                stroke="#6366f1"
                strokeWidth="2"
              />

              {/* Front Windshield */}
              <path
                d="M 116,28 C 142,25 198,25 224,28 C 238,28 244,34 252,48 L 264,70 C 240,68 194,66 170,66 C 146,66 100,68 76,70 L 88,48 C 96,34 102,28 116,28 Z"
                fill="url(#glassGrad)"
                stroke="#1e293b"
                strokeWidth="1.5"
              />

              {/* Windshield Reflection Streak */}
              <polygon points="98,46 142,30 156,30 108,68" fill="rgba(255,255,255,0.12)" />
              <polygon points="160,30 178,30 134,68 120,68" fill="rgba(255,255,255,0.06)" />

              {/* Rear-view Mirror & Driver Silhouette */}
              <rect x="162" y="32" width="16" height="6" rx="2" fill="#0f172a" stroke="#475569" strokeWidth="0.8" />
              <circle cx="128" cy="50" r="7" fill="#1e293b" />
              <path d="M 118,57 C 122,53 134,53 138,57 Z" fill="#1e293b" />
              <circle cx="212" cy="52" r="6.5" fill="#1e293b" />
              <path d="M 203,58 C 206,55 218,55 221,58 Z" fill="#1e293b" />

              {/* Main Widebody Chassis */}
              <path
                d="M 44,118 C 42,94 66,88 88,86 L 112,82 L 145,78 L 170,77 L 195,78 L 228,82 L 252,86 C 274,88 298,94 296,118 C 296,140 278,148 260,148 L 80,148 C 62,148 44,140 44,118 Z"
                fill="url(#bodyGrad)"
                stroke="#818cf8"
                strokeWidth="2.5"
              />

              {/* Hood Character Creases */}
              <path d="M 114,80 L 126,104" stroke="rgba(255,255,255,0.25)" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M 226,80 L 214,104" stroke="rgba(255,255,255,0.25)" strokeWidth="1.8" strokeLinecap="round" />

              {/* Lower Carbon Front Splitter */}
              <path
                d="M 40,148 L 300,148 L 292,154 L 48,154 Z"
                fill="#090d16"
                stroke="#334155"
                strokeWidth="1.2"
              />
              <path d="M 40,148 L 40,142 L 48,144 Z" fill="#090d16" />
              <path d="M 300,148 L 300,142 L 292,144 Z" fill="#090d16" />

              {/* Central Hexagonal Sports Intake Grille */}
              <path
                d="M 120,104 L 220,104 L 212,142 L 128,142 Z"
                fill="url(#grilleGrad)"
                stroke="#475569"
                strokeWidth="1.5"
              />
              {/* Grille Internal Louvers */}
              <line x1="124" y1="114" x2="216" y2="114" stroke="#1e293b" strokeWidth="1.5" />
              <line x1="126" y1="124" x2="214" y2="124" stroke="#1e293b" strokeWidth="1.5" />
              <line x1="128" y1="134" x2="212" y2="134" stroke="#1e293b" strokeWidth="1.5" />

              {/* Left Brake Cooling Intake Duct */}
              <path d="M 60,118 L 98,122 L 95,142 L 64,140 Z" fill="#090d16" stroke="#334155" strokeWidth="1.2" />
              {/* Right Brake Cooling Intake Duct */}
              <path d="M 280,118 L 242,122 L 245,142 L 276,140 Z" fill="#090d16" stroke="#334155" strokeWidth="1.2" />

              {/* Left Aggressive Angular Projector Headlight */}
              <g id="left-headlight">
                {/* Housing */}
                <polygon points="56,92 108,98 98,114 54,105" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
                {/* DRL Daytime Running Light Eyebrow */}
                <path d="M 58,94 L 106,100" stroke={isHeadlightsHigh ? '#fef08a' : '#38bdf8'} strokeWidth="3" strokeLinecap="round" />
                {/* Dual Projector Lens Bulbs */}
                <circle cx="68" cy="101" r="5" fill={isHeadlightsHigh ? '#ffffff' : '#fef08a'} />
                <circle cx="68" cy="101" r="8" fill="url(#lightGlow)" opacity={isHeadlightsHigh ? 0.9 : 0.4} />
                <circle cx="86" cy="104" r="5" fill={isHeadlightsHigh ? '#ffffff' : '#fef08a'} />
                <circle cx="86" cy="104" r="8" fill="url(#lightGlow)" opacity={isHeadlightsHigh ? 0.9 : 0.4} />
              </g>

              {/* Right Aggressive Angular Projector Headlight */}
              <g id="right-headlight">
                {/* Housing */}
                <polygon points="284,92 232,98 242,114 286,105" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
                {/* DRL Daytime Running Light Eyebrow */}
                <path d="M 282,94 L 234,100" stroke={isHeadlightsHigh ? '#fef08a' : '#38bdf8'} strokeWidth="3" strokeLinecap="round" />
                {/* Dual Projector Lens Bulbs */}
                <circle cx="272" cy="101" r="5" fill={isHeadlightsHigh ? '#ffffff' : '#fef08a'} />
                <circle cx="272" cy="101" r="8" fill="url(#lightGlow)" opacity={isHeadlightsHigh ? 0.9 : 0.4} />
                <circle cx="254" cy="104" r="5" fill={isHeadlightsHigh ? '#ffffff' : '#fef08a'} />
                <circle cx="254" cy="104" r="8" fill="url(#lightGlow)" opacity={isHeadlightsHigh ? 0.9 : 0.4} />
              </g>

              {/* High-Contrast European/US Style Front License Plate */}
              <rect x="140" y="118" width="60" height="18" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
              {/* Blue EU/Campus Crest Strip on Left of Plate */}
              <rect x="140" y="118" width="9" height="18" rx="2" fill="#2563eb" />
              <circle cx="144.5" cy="127" r="2.2" fill="#fbbf24" />
              {/* License Plate Text */}
              <text x="174" y="131" fontSize="10.5" fontWeight="900" textAnchor="middle" fill="#0f172a" fontFamily="monospace" letterSpacing="1px">
                CS • 404
              </text>
            </Box>
          </Tooltip>

          {/* Quick Vehicle Controls Pill */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
              mt: 1,
            }}
          >
            <Tooltip title="Toggle Headlight Beams">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsHeadlightsHigh((prev) => !prev);
                }}
                sx={{
                  bgcolor: 'rgba(30, 41, 59, 0.8)',
                  color: isHeadlightsHigh ? '#fef08a' : '#64748b',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  '&:hover': { bgcolor: 'rgba(51, 65, 85, 0.9)' },
                }}
              >
                <LightIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Sound Vehicle Horn">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleTriggerHorn();
                }}
                sx={{
                  bgcolor: 'rgba(30, 41, 59, 0.8)',
                  color: isHonking ? '#f59e0b' : '#94a3b8',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  '&:hover': { bgcolor: 'rgba(51, 65, 85, 0.9)' },
                }}
              >
                <HornIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default NotFoundPage;
