import React, { useState } from 'react';
import {
  Box, Typography, Card, CardContent, FormControl, InputLabel, Select, MenuItem, Button, Grid, Alert, Snackbar, Switch, FormControlLabel, TextField, Divider, InputAdornment, useTheme
} from '@mui/material';
import WalletIcon from '@mui/icons-material/AccountBalanceWallet';
import SettingsIcon from '@mui/icons-material/Settings';
import PaymentIcon from '@mui/icons-material/Payment';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PeopleIcon from '@mui/icons-material/People';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { useDepartmentsQuery, useBranchesQuery } from '../../../queries/collegeQueries';
import { useGenerateBulkFeesMutation } from '../../../queries/feeQueries';
import { useUsersQuery } from '../../../queries/userQueries';

export const FeeManagementPage = () => {
  const theme = useTheme();
  const { data: departments } = useDepartmentsQuery();
  const { data: branches } = useBranchesQuery();
  
  // Use a query to fetch users for quick dashboard KPIs
  const { data: usersResponse } = useUsersQuery({ role: 'STUDENT', limit: 10000 });
  const generateBulkFees = useGenerateBulkFeesMutation();

  const students = usersResponse?.data || [];
  const totalStudents = students.length;
  const clearedStudents = students.filter(s => s.feeStatus === 'CLEARED').length;
  const defaulterStudents = students.filter(s => s.feeStatus === 'PENDING').length;
  const overdueStudents = students.filter(s => s.feeStatus === 'OVERDUE').length;

  const [departmentId, setDepartmentId] = useState('');
  const [branchId, setBranchId] = useState('');
  const [semester, setSemester] = useState('');
  const [overrideFees, setOverrideFees] = useState(false);
  const [customFees, setCustomFees] = useState({
    tuition: 45000, lab: 8500, library: 3000, hostel: 6500, extracurricular: 2000, misc: 0, miscReason: '',
  });
  const [toast, setToast] = useState({ open: false, message: '', severity: 'info' });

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
            Define custom dues and generate semester fees in bulk across different departments and cohorts.
          </Typography>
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
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Pending fee clearance</Typography>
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
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Blocked from certificates/exams</Typography>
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
                    <Select value={departmentId} label="Department (Optional)" onChange={(e) => { setDepartmentId(e.target.value); setBranchId(''); }}>
                      <MenuItem value=""><em>All Departments</em></MenuItem>
                      {departments?.map((dept) => <MenuItem key={dept._id || dept.id} value={dept._id || dept.id}>{dept.name}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Branch (Optional)</InputLabel>
                    <Select value={branchId} label="Branch (Optional)" onChange={(e) => setBranchId(e.target.value)} disabled={!branches}>
                      <MenuItem value=""><em>All Branches</em></MenuItem>
                      {branches?.filter(b => !departmentId || b.hostingDepartmentId === departmentId || b.departmentId === departmentId).map((branch) => <MenuItem key={branch._id || branch.id} value={branch._id || branch.id}>{branch.name} ({branch.code})</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Semester (Optional)</InputLabel>
                    <Select value={semester} label="Semester (Optional)" onChange={(e) => setSemester(e.target.value)}>
                      <MenuItem value=""><em>All Semesters</em></MenuItem>
                      {[...Array(8)].map((_, i) => <MenuItem key={i + 1} value={i + 1}>Semester {i + 1}</MenuItem>)}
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

      <Snackbar open={toast.open} autoHideDuration={6000} onClose={() => setToast({ ...toast, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={toast.severity} sx={{ width: '100%' }}>{toast.message}</Alert>
      </Snackbar>
    </Box>
  );
};
