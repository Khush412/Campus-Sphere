import React, { useState, useMemo } from 'react';
import {
  Box, Typography, Card, CardContent, FormControl, InputLabel, Select, MenuItem, Button, Grid, Alert, Snackbar, Switch, FormControlLabel, TextField, Divider, InputAdornment, useTheme,
  Dialog, DialogTitle, DialogContent, DialogActions, Chip, RadioGroup, Radio, CircularProgress, IconButton
} from '@mui/material';
import WalletIcon from '@mui/icons-material/AccountBalanceWallet';
import SettingsIcon from '@mui/icons-material/Settings';
import PaymentIcon from '@mui/icons-material/Payment';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PeopleIcon from '@mui/icons-material/People';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CampaignIcon from '@mui/icons-material/Campaign';
import SendIcon from '@mui/icons-material/Send';
import CloseIcon from '@mui/icons-material/Close';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import DownloadIcon from '@mui/icons-material/Download';
import { useDepartmentsQuery, useBranchesQuery } from '../../../queries/collegeQueries';
import { useGenerateBulkFeesMutation, useSendFeeRemindersMutation } from '../../../queries/feeQueries';
import { useUsersQuery } from '../../../queries/userQueries';

export const FeeManagementPage = () => {
  const theme = useTheme();
  const { data: departments } = useDepartmentsQuery();
  const { data: branches } = useBranchesQuery();
  
  // Use a query to fetch users for quick dashboard KPIs
  const { data: usersResponse } = useUsersQuery({ role: 'STUDENT', limit: 10000 });
  const generateBulkFees = useGenerateBulkFeesMutation();
  const sendFeeReminders = useSendFeeRemindersMutation();

  const students = useMemo(() => usersResponse?.data || [], [usersResponse?.data]);
  const totalStudents = students.length;
  const clearedStudents = students.filter(s => s.feeStatus === 'CLEARED').length;
  const defaulterStudents = students.filter(s => s.feeStatus === 'PENDING').length;
  const overdueStudents = students.filter(s => s.feeStatus === 'OVERDUE').length;
  const totalUnpaidStudents = defaulterStudents + overdueStudents;

  const [departmentId, setDepartmentId] = useState('');
  const [branchId, setBranchId] = useState('');
  const [semester, setSemester] = useState('');
  const [overrideFees, setOverrideFees] = useState(false);
  const [customFees, setCustomFees] = useState({
    tuition: 45000, lab: 8500, library: 3000, hostel: 6500, extracurricular: 2000, misc: 0, miscReason: '',
  });
  const [toast, setToast] = useState({ open: false, message: '', severity: 'info' });

  // Fee Reminder Broadcast State
  const [reminderDialogOpen, setReminderDialogOpen] = useState(false);
  const [reminderScope, setReminderScope] = useState('ALL'); // 'ALL' or 'COHORT'
  const [customReminderTitle, setCustomReminderTitle] = useState('⚠️ Urgent: Semester Fee Due Reminder');
  const [customReminderMsg, setCustomReminderMsg] = useState('');

  const handleCustomFeeChange = (field) => (e) => setCustomFees(prev => ({ ...prev, [field]: e.target.value }));

  const handleGenerate = () => {
    generateBulkFees.mutate({
      departmentId: departmentId || undefined,
      branchId: branchId || undefined,
      semester: semester ? parseInt(semester, 10) : undefined,
      customFees: overrideFees ? {
        tuition: Number(customFees.tuition), lab: Number(customFees.lab), library: Number(customFees.library),
        hostel: Number(customFees.hostel), extracurricular: Number(customFees.extracurricular),
        misc: Number(customFees.misc), miscReason: customFees.miscReason,
      } : undefined,
    }, {
      onSuccess: (res) => {
        setToast({ open: true, message: res.message || 'Fees successfully generated!', severity: 'success' });
        setDepartmentId(''); setBranchId(''); setSemester('');
      },
      onError: (err) => setToast({ open: true, message: err.response?.data?.message || 'Failed to generate fees.', severity: 'error' })
    });
  };

  const filteredBranches = (branches || []).filter((b) => {
    if (!departmentId) return true;
    const bDeptId =
      b.hostingDepartmentId?._id ||
      b.hostingDepartmentId ||
      b.departmentId?._id ||
      b.departmentId;
    return String(bDeptId) === String(departmentId);
  });

  const selectedBranch = (branches || []).find(
    (b) => String(b._id || b.id) === String(branchId)
  );

  const maxSemesters = useMemo(() => {
    if (selectedBranch?.courseId) {
      return (
        selectedBranch.courseId.semesters ||
        (selectedBranch.courseId.durationYears
          ? selectedBranch.courseId.durationYears * 2
          : 8)
      );
    }
    if (filteredBranches.length > 0 && departmentId) {
      const maxFromBranches = Math.max(
        ...filteredBranches.map(
          (b) =>
            b.courseId?.semesters ||
            (b.courseId?.durationYears ? b.courseId.durationYears * 2 : 8)
        )
      );
      return Math.max(maxFromBranches, 8);
    }
    return 8;
  }, [selectedBranch, filteredBranches, departmentId]);

  const handleDepartmentChange = (newDeptId) => {
    setDepartmentId(newDeptId);
    setBranchId('');
    setSemester('');
  };

  const handleBranchChange = (newBranchId) => {
    setBranchId(newBranchId);
    const nextBranch = (branches || []).find(
      (b) => String(b._id || b.id) === String(newBranchId)
    );
    const nextMax = nextBranch?.courseId
      ? nextBranch.courseId.semesters ||
        (nextBranch.courseId.durationYears
          ? nextBranch.courseId.durationYears * 2
          : 8)
      : 8;
    if (semester && parseInt(semester, 10) > nextMax) {
      setSemester('');
    }
  };

  // Calculate scoped defaulters based on active dropdown selection
  const scopedDefaulters = useMemo(() => {
    return students.filter((s) => {
      const isDefaulter = s.feeStatus === 'PENDING' || s.feeStatus === 'OVERDUE';
      if (!isDefaulter) return false;

      if (branchId) {
        const sBranchId = s.branchId?._id || s.branchId?.id || s.branchId;
        if (String(sBranchId) !== String(branchId)) return false;
      } else if (departmentId) {
        const sDeptId = s.departmentId?._id || s.departmentId?.id || s.departmentId;
        const sBranchDept =
          s.branchId?.hostingDepartmentId?._id ||
          s.branchId?.hostingDepartmentId ||
          s.branchId?.departmentId?._id ||
          s.branchId?.departmentId;
        if (String(sDeptId) !== String(departmentId) && String(sBranchDept) !== String(departmentId)) {
          return false;
        }
      }

      if (semester) {
        if (Number(s.semester) !== Number(semester)) return false;
      }

      return true;
    });
  }, [students, departmentId, branchId, semester]);

  const handleOpenReminderDialog = (scoped = false) => {
    setReminderScope(scoped && (departmentId || branchId || semester) ? 'COHORT' : 'ALL');
    setCustomReminderTitle('⚠️ Urgent: Semester Fee Due Reminder');
    setCustomReminderMsg('');
    setReminderDialogOpen(true);
  };

  const handleSendReminders = () => {
    const isScoped = reminderScope === 'COHORT';
    const payload = {
      title: customReminderTitle.trim() || undefined,
      customMessage: customReminderMsg.trim() || undefined,
      departmentId: isScoped && departmentId ? departmentId : undefined,
      branchId: isScoped && branchId ? branchId : undefined,
      semester: isScoped && semester ? parseInt(semester, 10) : undefined,
    };

    sendFeeReminders.mutate(payload, {
      onSuccess: (res) => {
        setToast({
          open: true,
          message: res.message || `Successfully sent fee due reminders to ${res.data?.remindedCount || 0} student(s)!`,
          severity: 'success',
        });
        setReminderDialogOpen(false);
      },
      onError: (err) => {
        setToast({
          open: true,
          message: err.response?.data?.message || 'Failed to dispatch fee due reminders.',
          severity: 'error',
        });
      },
    });
  };

  const handleExportDefaultersCSV = (scoped = false) => {
    const listToExport = scoped
      ? scopedDefaulters
      : students.filter((s) => s.feeStatus === 'PENDING' || s.feeStatus === 'OVERDUE');

    if (listToExport.length === 0) {
      setToast({ open: true, message: 'No student defaulters found to export.', severity: 'info' });
      return;
    }

    const headers = [
      'Student Name',
      'Roll Number',
      'Email',
      'Department',
      'Branch',
      'Semester',
      'Financial Status',
      'Tuition Due (INR)',
      'Lab Due (INR)',
      'Library Due (INR)',
      'Hostel Due (INR)',
      'Extracurricular Due (INR)',
      'Misc Due (INR)',
      'Misc Reason',
      'Total Due (INR)',
    ];

    const rows = listToExport.map((s) => {
      const dues = s.feeDues || {};
      const tuition = Number(dues.tuition || 0);
      const lab = Number(dues.lab || 0);
      const library = Number(dues.library || 0);
      const hostel = Number(dues.hostel || 0);
      const extracurricular = Number(dues.extracurricular || 0);
      const misc = Number(dues.misc || 0);
      const total = tuition + lab + library + hostel + extracurricular + misc;

      const deptName =
        s.departmentId?.name ||
        (departments || []).find((d) => String(d._id || d.id) === String(s.departmentId))?.name ||
        'N/A';
      const branchName =
        s.branchId?.name ||
        (branches || []).find((b) => String(b._id || b.id) === String(s.branchId))?.name ||
        'N/A';

      return [
        `"${(s.name || '').replace(/"/g, '""')}"`,
        `"${(s.rollNumber || '').replace(/"/g, '""')}"`,
        `"${(s.email || '').replace(/"/g, '""')}"`,
        `"${deptName.replace(/"/g, '""')}"`,
        `"${branchName.replace(/"/g, '""')}"`,
        s.semester || 1,
        s.feeStatus || 'PENDING',
        tuition,
        lab,
        library,
        hostel,
        extracurricular,
        misc,
        `"${(dues.miscReason || '').replace(/"/g, '""')}"`,
        total,
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    const dateStr = new Date().toISOString().split('T')[0];
    const fileSuffix = scoped && (departmentId || branchId || semester) ? '_cohort' : '_all';
    link.setAttribute('download', `Fee_Defaulters_Report${fileSuffix}_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setToast({
      open: true,
      message: `Successfully exported ${listToExport.length} defaulter record(s) to CSV.`,
      severity: 'success',
    });
  };

  return (
    <Box sx={{ width: '100%', p: { xs: 2, md: 4 } }}>
      
      {/* Top Banner */}
      <Box sx={{ bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)', p: { xs: 2, md: 3 }, borderRadius: 2, mb: 4, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' }, gap: 2 }}>
        <Box>
          <Typography variant="overline" color="primary" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <WalletIcon fontSize="small" /> BULK FEE OPERATIONS
          </Typography>
          <Typography variant="h4" fontWeight="bold" sx={{ mt: 1 }}>Bulk Fee Generation Desk</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Define custom dues, generate semester fees in bulk, broadcast fee alerts, or export defaulters reports.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<DownloadIcon />}
            onClick={() => handleExportDefaultersCSV(false)}
            disabled={totalUnpaidStudents === 0}
            sx={{
              fontWeight: 700,
              borderRadius: 2,
              px: 2.5,
              py: 1.2,
              textTransform: 'none',
              bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : '#ffffff',
            }}
          >
            Export Defaulters (CSV)
          </Button>
          <Button
            variant="contained"
            color="warning"
            startIcon={<CampaignIcon />}
            onClick={() => handleOpenReminderDialog(false)}
            disabled={totalUnpaidStudents === 0}
            sx={{
              fontWeight: 700,
              borderRadius: 2,
              px: 2.5,
              py: 1.2,
              textTransform: 'none',
              boxShadow: '0 4px 14px rgba(237, 108, 2, 0.3)',
            }}
          >
            Send Fee Due Reminders ({totalUnpaidStudents})
          </Button>
        </Box>
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card variant="outlined" sx={{ borderRadius: 2, borderTop: `4px solid ${theme.palette.primary.main}`, height: '100%' }}>
            <CardContent>
              <Typography color="text.secondary" variant="caption" fontWeight="bold" sx={{ textTransform: 'uppercase' }} gutterBottom>Enrolled Students</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="h4" fontWeight="700">{totalStudents}</Typography>
                <PeopleIcon color="primary" sx={{ opacity: 0.7 }} fontSize="large" />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Active student accounts</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card variant="outlined" sx={{ borderRadius: 2, borderTop: `4px solid ${theme.palette.success.main}`, height: '100%' }}>
            <CardContent>
              <Typography color="success.main" variant="caption" fontWeight="bold" sx={{ textTransform: 'uppercase' }} gutterBottom>100% Cleared Accounts</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="h4" fontWeight="700" sx={{ color: 'success.main' }}>{clearedStudents}</Typography>
                <CheckCircleOutlineIcon color="success" sx={{ opacity: 0.7 }} fontSize="large" />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>No outstanding dues</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card variant="outlined" sx={{ borderRadius: 2, borderTop: `4px solid ${theme.palette.warning.main}`, height: '100%' }}>
            <CardContent>
              <Typography color="warning.main" variant="caption" fontWeight="bold" sx={{ textTransform: 'uppercase' }} gutterBottom>Pending Dues Accounts</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="h4" fontWeight="700" sx={{ color: 'warning.main' }}>{defaulterStudents}</Typography>
                <WarningAmberIcon color="warning" sx={{ opacity: 0.7 }} fontSize="large" />
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="body2" color="text.secondary">Pending fee clearance</Typography>
                {defaulterStudents > 0 && (
                  <Button
                    size="small"
                    color="warning"
                    variant="text"
                    onClick={() => handleOpenReminderDialog(false)}
                    sx={{ textTransform: 'none', fontWeight: 700, p: 0, minWidth: 'auto', fontSize: '0.72rem' }}
                  >
                    Notify ({defaulterStudents})
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card variant="outlined" sx={{ borderRadius: 2, borderTop: `4px solid ${theme.palette.error.main}`, height: '100%' }}>
            <CardContent>
              <Typography color="error.main" variant="caption" fontWeight="bold" sx={{ textTransform: 'uppercase' }} gutterBottom>Overdue / Blocked Accounts</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="h4" fontWeight="700" sx={{ color: 'error.main' }}>{overdueStudents}</Typography>
                <WarningAmberIcon color="error" sx={{ opacity: 0.7 }} fontSize="large" />
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="body2" color="text.secondary">Blocked from certificates/exams</Typography>
                {overdueStudents > 0 && (
                  <Button
                    size="small"
                    color="error"
                    variant="text"
                    onClick={() => handleOpenReminderDialog(false)}
                    sx={{ textTransform: 'none', fontWeight: 700, p: 0, minWidth: 'auto', fontSize: '0.72rem' }}
                  >
                    Notify ({overdueStudents})
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Form & Policies Grid */}
      <Grid container spacing={4}>
        <Grid item xs={12} md={7}>
          <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[4] }}>
            <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                <AssignmentIcon color="primary" />
                <Typography variant="h6" fontWeight="600">Cohort Selection Criteria</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" paragraph sx={{ mb: 3 }}>
                Select the criteria below to generate fees for a specific cohort. Standard fees will be assigned unless overridden.
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Department (Optional)</InputLabel>
                    <Select value={departmentId} label="Department (Optional)" onChange={(e) => handleDepartmentChange(e.target.value)}>
                      <MenuItem value=""><em>All Departments</em></MenuItem>
                      {departments?.map((dept) => <MenuItem key={dept._id || dept.id} value={dept._id || dept.id}>{dept.name}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Branch (Optional)</InputLabel>
                    <Select value={branchId} label="Branch (Optional)" onChange={(e) => handleBranchChange(e.target.value)} disabled={!branches}>
                      <MenuItem value=""><em>{departmentId ? 'All Branches in Department' : 'All Branches'}</em></MenuItem>
                      {filteredBranches.map((branch) => <MenuItem key={branch._id || branch.id} value={branch._id || branch.id}>{branch.name} ({branch.code})</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Semester (Optional)</InputLabel>
                    <Select value={semester} label="Semester (Optional)" onChange={(e) => setSemester(e.target.value)}>
                      <MenuItem value=""><em>All Semesters</em></MenuItem>
                      {[...Array(Number.isInteger(maxSemesters) && maxSemesters > 0 ? maxSemesters : 8)].map((_, i) => <MenuItem key={i + 1} value={i + 1}>Semester {i + 1}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sx={{ mt: 1 }}>
                  <Divider sx={{ mb: 2 }} />
                  <FormControlLabel
                    control={<Switch checked={overrideFees} onChange={(e) => setOverrideFees(e.target.checked)} color="primary" />}
                    label={
                      <Typography variant="subtitle1" fontWeight="600" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <SettingsIcon fontSize="small" color={overrideFees ? 'primary' : 'action'} /> Override Default Fees
                      </Typography>
                    }
                  />
                </Grid>

                {overrideFees && (
                  <Grid item xs={12}>
                    <Box sx={{ p: 2, borderRadius: 2, bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)', border: '1px dashed', borderColor: 'divider' }}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <PaymentIcon fontSize="small" /> Custom Fee Structure Definition
                      </Typography>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <TextField fullWidth label="Tuition Fee" type="number" value={customFees.tuition} onChange={handleCustomFeeChange('tuition')} InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField fullWidth label="Lab & Facility Fee" type="number" value={customFees.lab} onChange={handleCustomFeeChange('lab')} InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField fullWidth label="Library Fee" type="number" value={customFees.library} onChange={handleCustomFeeChange('library')} InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField fullWidth label="Hostel Fee" type="number" value={customFees.hostel} onChange={handleCustomFeeChange('hostel')} InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField fullWidth label="Extracurricular Fee" type="number" value={customFees.extracurricular} onChange={handleCustomFeeChange('extracurricular')} InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField fullWidth label="Miscellaneous Fees" type="number" value={customFees.misc} onChange={handleCustomFeeChange('misc')} InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }} />
                        </Grid>
                        <Grid item xs={12} sm={12}>
                          <TextField fullWidth label="Miscellaneous Fee Reason" type="text" value={customFees.miscReason} onChange={handleCustomFeeChange('miscReason')} placeholder="e.g. Adobe License, Club Membership" />
                        </Grid>
                      </Grid>
                    </Box>
                  </Grid>
                )}

                <Grid item xs={12} sx={{ mt: 3 }}>
                  <Button
                    variant="contained" color="primary" fullWidth size="large" onClick={handleGenerate}
                    disabled={generateBulkFees.isPending} startIcon={<WalletIcon />}
                    sx={{ py: 1.5, borderRadius: 2, fontWeight: 'bold' }}
                  >
                    {generateBulkFees.isPending ? 'Generating...' : 'Generate Semester Fees'}
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card sx={{ borderRadius: 3, boxShadow: theme.shadows[2], height: '100%' }}>
            <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
              <Typography variant="h6" fontWeight="600" gutterBottom>Instructions & Policies</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box>
                  <Typography variant="subtitle2" fontWeight="600" color="text.primary">1. Automated Overwrites</Typography>
                  <Typography variant="body2" color="text.secondary">Generating bulk fees for a cohort will overwrite existing outstanding dues for all matching students. Use with caution.</Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" fontWeight="600" color="text.primary">2. Hall Ticket Locking</Typography>
                  <Typography variant="body2" color="text.secondary">Students marked as PENDING or OVERDUE will automatically have their hall tickets withheld by the system.</Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" fontWeight="600" color="text.primary">3. Notification Dispatch</Typography>
                  <Typography variant="body2" color="text.secondary">Upon generation, all targeted students receive an immediate portal notification with the custom breakdown.</Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" fontWeight="600" color="text.primary">4. Miscellaneous Fees</Typography>
                  <Typography variant="body2" color="text.secondary">Provide a clear &apos;Reason&apos; when charging miscellaneous fees to prevent student disputes.</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Broadcast Fee Due Reminder Dialog */}
      <Dialog
        open={reminderDialogOpen}
        onClose={() => !sendFeeReminders.isPending && setReminderDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: 1,
            boxShadow: theme.shadows[8],
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: 'warning.light',
                color: 'warning.dark',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CampaignIcon />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight="700">
                Broadcast Fee Due Reminder
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Dispatch official notifications to students with unpaid balances
              </Typography>
            </Box>
          </Box>
          <IconButton
            size="small"
            onClick={() => setReminderDialogOpen(false)}
            disabled={sendFeeReminders.isPending}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, py: 2.5 }}>
          {/* Target Scope Selection */}
          {(departmentId || branchId || semester) ? (
            <Box>
              <Typography variant="subtitle2" fontWeight="600" gutterBottom>
                Select Target Cohort:
              </Typography>
              <RadioGroup
                value={reminderScope}
                onChange={(e) => setReminderScope(e.target.value)}
                sx={{ gap: 1 }}
              >
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: reminderScope === 'ALL' ? 'warning.main' : 'divider',
                    bgcolor: reminderScope === 'ALL' ? `${theme.palette.warning.main}0D` : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <FormControlLabel
                    value="ALL"
                    control={<Radio color="warning" size="small" />}
                    label={
                      <Box>
                        <Typography variant="body2" fontWeight="600">
                          All Campus Defaulters
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          All students across all departments with pending or overdue fee status
                        </Typography>
                      </Box>
                    }
                  />
                  <Chip
                    label={`${totalUnpaidStudents} Students`}
                    color="warning"
                    size="small"
                    variant={reminderScope === 'ALL' ? 'filled' : 'outlined'}
                    sx={{ fontWeight: 700 }}
                  />
                </Box>

                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: reminderScope === 'COHORT' ? 'primary.main' : 'divider',
                    bgcolor: reminderScope === 'COHORT' ? `${theme.palette.primary.main}0D` : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <FormControlLabel
                    value="COHORT"
                    control={<Radio color="primary" size="small" />}
                    label={
                      <Box>
                        <Typography variant="body2" fontWeight="600">
                          Selected Filter Cohort
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {departmentId ? 'Filtered department/branch' : 'Filtered criteria'}
                          {semester ? ` • Semester ${semester}` : ''}
                        </Typography>
                      </Box>
                    }
                  />
                  <Chip
                    label={`${scopedDefaulters.length} Students`}
                    color="primary"
                    size="small"
                    variant={reminderScope === 'COHORT' ? 'filled' : 'outlined'}
                    sx={{ fontWeight: 700 }}
                  />
                </Box>
              </RadioGroup>
            </Box>
          ) : (
            <Alert severity="warning" sx={{ borderRadius: 2 }}>
              <Typography variant="body2" fontWeight="600">
                Targeting: All Campus Defaulters ({totalUnpaidStudents} student accounts)
              </Typography>
              <Typography variant="caption" color="text.secondary">
                To scope by department, branch, or semester, select them in the form behind this dialog.
              </Typography>
            </Alert>
          )}

          {/* Form Fields */}
          <TextField
            fullWidth
            label="Notification Title / Subject"
            value={customReminderTitle}
            onChange={(e) => setCustomReminderTitle(e.target.value)}
            inputProps={{ maxLength: 120 }}
            helperText={`${customReminderTitle.length}/120 characters`}
          />

          <TextField
            fullWidth
            multiline
            rows={3}
            label="Custom Message Note (Optional)"
            placeholder="e.g. Please clear all outstanding dues immediately to avoid exam hall ticket withholding."
            value={customReminderMsg}
            onChange={(e) => setCustomReminderMsg(e.target.value)}
            inputProps={{ maxLength: 500 }}
            helperText="If blank, an automated professional reminder with the student's exact balance will be delivered."
          />

          {/* Live Preview Box */}
          <Box sx={{ p: 2, borderRadius: 2, bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)', border: '1px dashed', borderColor: 'divider' }}>
            <Typography variant="caption" color="text.secondary" fontWeight="700" sx={{ textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 0.8, mb: 1.5 }}>
              <NotificationsActiveIcon fontSize="inherit" color="warning" /> Student In-App Notification Preview
            </Typography>
            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: theme.palette.background.paper, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="subtitle2" fontWeight="700" color="text.primary">
                {customReminderTitle || '⚠️ Urgent: Semester Fee Due Reminder'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {customReminderMsg || 'Dear [Student Name], you have an outstanding fee balance of ₹[Due Amount]. Please clear your dues on the student fees portal to ensure exam hall ticket clearance.'}
              </Typography>
              <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Chip size="small" label="Category: FEE_PAYMENT" variant="outlined" sx={{ fontSize: '0.68rem', height: 20 }} />
                <Typography variant="caption" color="primary" fontWeight="600">Action: View /student/fees →</Typography>
              </Box>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
          <Button
            onClick={() => setReminderDialogOpen(false)}
            disabled={sendFeeReminders.isPending}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="warning"
            startIcon={sendFeeReminders.isPending ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
            onClick={handleSendReminders}
            disabled={
              sendFeeReminders.isPending ||
              (reminderScope === 'COHORT' ? scopedDefaulters.length === 0 : totalUnpaidStudents === 0)
            }
            sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2, px: 2.5 }}
          >
            {sendFeeReminders.isPending
              ? 'Broadcasting Reminders...'
              : `Broadcast to ${reminderScope === 'COHORT' ? scopedDefaulters.length : totalUnpaidStudents} Student(s)`}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={toast.open} autoHideDuration={6000} onClose={() => setToast({ ...toast, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={toast.severity} sx={{ width: '100%' }}>{toast.message}</Alert>
      </Snackbar>
    </Box>
  );
};
