import React from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Chip,
  Divider,
  Button,
  useTheme,
} from '@mui/material';
import {
  People as PeopleIcon,
  School as SchoolIcon,
  CheckCircle as CheckCircleIcon,
  AttachMoney as AttachMoneyIcon,
  Campaign as CampaignIcon,
  ArrowForwardOutlined,
  AddOutlined,
} from '@mui/icons-material';
import CampusCommandBanner from '../components/common/CampusCommandBanner';
import GlassStatCard from '../components/common/GlassStatCard';

export const Home = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const handleNav = (url) => {
    if (typeof window !== 'undefined') {
      window.location.href = url;
    }
  };

  const stats = [
    { title: 'Total Students', value: '1,248', icon: <PeopleIcon sx={{ fontSize: 26 }} />, color: '#4f46e5', route: '/admin/users?role=STUDENT' },
    { title: 'Faculty Members', value: '84', icon: <SchoolIcon sx={{ fontSize: 26 }} />, color: '#06b6d4', route: '/admin/users?role=FACULTY' },
    { title: 'Avg Attendance', value: '92.4%', icon: <CheckCircleIcon sx={{ fontSize: 26 }} />, color: '#10b981', trend: '+2.1% this week' },
    { title: 'Fees Collected', value: '85%', icon: <AttachMoneyIcon sx={{ fontSize: 26 }} />, color: '#f59e0b', trend: 'Fiscal Q3 On Track' },
  ];

  const notices = [
    { id: 1, title: 'End Semester Examinations Schedule', date: 'July 10, 2026', category: 'Exam', priority: 'high' },
    { id: 2, title: 'Annual Cultural Fest - CampusSphere 2026 Registration', date: 'July 05, 2026', category: 'Event', priority: 'medium' },
    { id: 3, title: 'Placement Drive for Final Year B.Tech Students', date: 'July 01, 2026', category: 'Placement', priority: 'high' },
    { id: 4, title: 'Library Timings Revised for Exam Preparation', date: 'June 28, 2026', category: 'General', priority: 'low' },
  ];

  const quickActions = (
    <>
      <Button
        variant="contained"
        startIcon={<AddOutlined />}
        onClick={() => handleNav('/admin/users?register=true')}
        sx={{
          fontWeight: 800,
          px: 2.75,
          py: 1.15,
          borderRadius: '12px',
          textTransform: 'none',
          boxShadow: `0 4px 18px ${theme.palette.primary.main}40`,
        }}
      >
        Register User
      </Button>
      <Button
        variant="outlined"
        endIcon={<ArrowForwardOutlined sx={{ fontSize: 16 }} />}
        onClick={() => handleNav('/admin/dashboard')}
        sx={{
          fontWeight: 700,
          px: 2.25,
          py: 1.15,
          borderRadius: '12px',
          textTransform: 'none',
          bgcolor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(255, 255, 255, 0.6)',
          backdropFilter: 'blur(8px)',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.12)',
        }}
      >
        Admin Command Center
      </Button>
    </>
  );

  return (
    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 3.5 }}>
      {/* ── 1. Executive Aurora Hero Banner ── */}
      <CampusCommandBanner
        title="Welcome back, Admin"
        subtitle="Here is an overview of the campus status and updates."
        badgeText="CAMPUS COMMAND OVERVIEW"
        actions={quickActions}
        ratio="15 : 1"
      />

      {/* ── 2. 3D Glass Stat Cards Grid ── */}
      <Grid container spacing={3}>
        {stats.map((stat) => (
          <Grid item xs={12} sm={6} md={3} key={stat.title}>
            <GlassStatCard
              label={stat.title}
              value={stat.value}
              icon={stat.icon}
              color={stat.color}
              route={stat.route}
              trend={stat.trend}
            />
          </Grid>
        ))}
      </Grid>

      {/* ── 3. Main Grid: Department Attendance + Live Notice Board ── */}
      <Grid container spacing={3}>
        {/* Attendance Summary */}
        <Grid item xs={12} md={6}>
          <Paper
            elevation={0}
            sx={{
              p: 3.5,
              height: '100%',
              borderRadius: '22px',
              border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
              background: isDark
                ? 'linear-gradient(135deg, rgba(23, 30, 48, 0.7) 0%, rgba(15, 23, 42, 0.6) 100%)'
                : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.8) 100%)',
              backdropFilter: 'blur(16px)',
              boxShadow: isDark
                ? '0 10px 30px rgba(0, 0, 0, 0.3)'
                : '0 10px 30px rgba(0, 0, 0, 0.04)',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 3, color: 'text.primary', letterSpacing: '-0.01em' }}>
              Department-wise Attendance
            </Typography>

            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>Computer Science (CSE)</Typography>
                <Typography variant="body2" sx={{ fontWeight: 800, color: 'primary.main' }}>95%</Typography>
              </Box>
              <LinearProgress variant="determinate" value={95} sx={{ height: 9, borderRadius: 5, bgcolor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' }} />
            </Box>

            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>Electronics (ECE)</Typography>
                <Typography variant="body2" sx={{ fontWeight: 800, color: 'secondary.main' }}>91%</Typography>
              </Box>
              <LinearProgress variant="determinate" value={91} color="secondary" sx={{ height: 9, borderRadius: 5, bgcolor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' }} />
            </Box>

            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>Mechanical Engineering (ME)</Typography>
                <Typography variant="body2" sx={{ fontWeight: 800, color: '#10b981' }}>88%</Typography>
              </Box>
              <LinearProgress variant="determinate" value={88} color="success" sx={{ height: 9, borderRadius: 5, bgcolor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' }} />
            </Box>

            <Box sx={{ mb: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>Civil Engineering (CE)</Typography>
                <Typography variant="body2" sx={{ fontWeight: 800, color: '#f59e0b' }}>86%</Typography>
              </Box>
              <LinearProgress variant="determinate" value={86} color="warning" sx={{ height: 9, borderRadius: 5, bgcolor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' }} />
            </Box>
          </Paper>
        </Grid>

        {/* Notice Board Preview */}
        <Grid item xs={12} md={6}>
          <Paper
            elevation={0}
            sx={{
              p: 3.5,
              height: '100%',
              borderRadius: '22px',
              border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
              background: isDark
                ? 'linear-gradient(135deg, rgba(23, 30, 48, 0.7) 0%, rgba(15, 23, 42, 0.6) 100%)'
                : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.8) 100%)',
              backdropFilter: 'blur(16px)',
              boxShadow: isDark
                ? '0 10px 30px rgba(0, 0, 0, 0.3)'
                : '0 10px 30px rgba(0, 0, 0, 0.04)',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: '10px',
                    bgcolor: 'rgba(79, 70, 229, 0.12)',
                    color: 'primary.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <CampaignIcon fontSize="small" />
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary' }}>
                  Notice Board
                </Typography>
              </Box>

              <Chip
                label="Active Bulletins"
                size="small"
                sx={{
                  fontWeight: 700,
                  fontSize: '0.72rem',
                  bgcolor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
                }}
              />
            </Box>
            <Divider sx={{ mb: 2 }} />

            <List disablePadding>
              {notices.map((notice) => (
                <ListItem
                  key={notice.id}
                  disableGutters
                  secondaryAction={
                    <Chip
                      label={notice.category}
                      size="small"
                      sx={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        bgcolor: notice.priority === 'high' ? 'rgba(239, 68, 68, 0.12)' : 'rgba(79, 70, 229, 0.12)',
                        color: notice.priority === 'high' ? 'error.main' : 'primary.main',
                        borderRadius: '6px',
                      }}
                    />
                  }
                  sx={{
                    borderBottom: '1px solid',
                    borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
                    py: 1.5,
                    '&:last-child': { borderBottom: 'none' },
                  }}
                >
                  <ListItemText
                    primary={notice.title}
                    secondary={notice.date}
                    primaryTypographyProps={{
                      variant: 'body2',
                      fontWeight: 700,
                      color: 'text.primary',
                      sx: { mb: 0.35 },
                    }}
                    secondaryTypographyProps={{
                      variant: 'caption',
                      color: 'text.secondary',
                      fontWeight: 500,
                    }}
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Home;
