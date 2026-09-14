import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stepper,
  Step,
  StepLabel,
  Box,
  Typography,
  Button,
  Card,
  Grid,
  Chip,
  Alert,
  CircularProgress,
  useTheme,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import {
  Close as CloseIcon,
  CheckCircleOutlined,
  ArrowForward,
  ArrowBack,
  SchoolOutlined,
  CalendarMonthOutlined,
  WarningAmberOutlined,
  AutorenewOutlined,
  DoneAllOutlined,
  SyncAltOutlined,
} from '@mui/icons-material';
import { useActivateAcademicSessionMutation } from '../../../../queries/academicSessionQueries';
import { usePromotionPreviewMutation, useExecutePromotionMutation } from '../../../../queries/promotionQueries';
import { useToast } from '../../../../contexts/ToastContext';

const steps = ['Rollover Strategy', 'Progression Preview', 'Execution & Sync'];

export const SessionRolloverWizardDialog = ({
  open,
  onClose,
  targetSession,
  activeSession,
  onCompleted,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { showToast } = useToast();

  const [activeStep, setActiveStep] = useState(0);
  const [includePromotion, setIncludePromotion] = useState(true);
  const [previewData, setPreviewData] = useState(null);
  const [executionSummary, setExecutionSummary] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);

  const activateMutation = useActivateAcademicSessionMutation();
  const previewMutation = usePromotionPreviewMutation();
  const executePromotionMutation = useExecutePromotionMutation();

  // Reset state when dialog opens or session changes
  useEffect(() => {
    if (open) {
      setActiveStep(0);
      setIncludePromotion(true);
      setPreviewData(null);
      setExecutionSummary(null);
      setIsExecuting(false);
    }
  }, [open, targetSession]);

  // Format dates for display
  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Step 1 -> Step 2: load promotion preview if promotion enabled
  const handleProceedToPreview = async () => {
    if (!includePromotion) {
      setActiveStep(2);
      return;
    }

    try {
      const data = await previewMutation.mutateAsync({});
      setPreviewData(data);
      setActiveStep(1);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to calculate cohort progression preview.', {
        severity: 'error',
      });
    }
  };

  // Step 2 -> Step 3 or executing
  const handleProceedToExecution = () => {
    setActiveStep(2);
  };

  // Final execution of rollover (+ optional promotion)
  const handleExecuteRollover = async () => {
    if (!targetSession?._id) return;
    setIsExecuting(true);

    try {
      let promotionResult = null;
      if (includePromotion) {
        promotionResult = await executePromotionMutation.mutateAsync({});
      }

      await activateMutation.mutateAsync(targetSession._id);

      setExecutionSummary({
        activatedSession: targetSession,
        archivedSession: activeSession,
        promotedCount: promotionResult?.promotedCount ?? 0,
        graduatedCount: promotionResult?.graduatedCount ?? 0,
        totalAffected: promotionResult?.totalStudents ?? 0,
        includePromotion,
      });

      showToast(
        includePromotion
          ? `Term Rollover complete! Promoted ${promotionResult?.promotedCount || 0} students and activated ${targetSession.academicYear} ${targetSession.semesterType}.`
          : `Session ${targetSession.academicYear} ${targetSession.semesterType} activated successfully!`
      );

      if (onCompleted) {
        onCompleted();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Rollover execution encountered an error.', {
        severity: 'error',
      });
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={isExecuting ? undefined : onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '22px',
          boxShadow: isDark ? '0 28px 64px rgba(0,0,0,0.8)' : '0 28px 64px rgba(0,0,0,0.18)',
          overflow: 'hidden',
        },
      }}
    >
      {/* ── Dialog Header ── */}
      <DialogTitle
        sx={{
          p: 3,
          pb: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          borderBottom: `1px solid ${theme.palette.divider}`,
          bgcolor: isDark ? 'background.paper' : '#fcfcfd',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '12px',
              bgcolor: `${theme.palette.primary.main}15`,
              color: theme.palette.primary.main,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AutorenewOutlined />
          </Box>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                End-of-Term Academic Rollover Wizard
              </Typography>
              <Chip
                label="ADMINISTRATIVE"
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.65rem',
                  fontWeight: 800,
                  bgcolor: `${theme.palette.primary.main}15`,
                  color: theme.palette.primary.main,
                }}
              />
            </Box>
            <Typography variant="caption" color="text.secondary">
              Transition institutional calendars and seamlessly promote active student cohorts.
            </Typography>
          </Box>
        </Box>
        {!isExecuting && (
          <IconButton onClick={onClose} size="small" sx={{ color: 'text.secondary' }}>
            <CloseIcon />
          </IconButton>
        )}
      </DialogTitle>

      {/* ── Stepper ── */}
      <Box sx={{ px: 4, py: 2.5, bgcolor: isDark ? 'rgba(255,255,255,0.02)' : '#f8fafc', borderBottom: `1px solid ${theme.palette.divider}` }}>
        <Stepper activeStep={activeStep}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>
                <Typography variant="caption" sx={{ fontWeight: 700 }}>
                  {label}
                </Typography>
              </StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>

      {/* ── Dialog Content ── */}
      <DialogContent sx={{ p: 3.5 }}>
        {/* ─────────────────────────────────────────────────────────────
           STEP 0: ROLLOVER STRATEGY & SESSION TRANSITION
           ───────────────────────────────────────────────────────────── */}
        {activeStep === 0 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Session Transition Comparison Card */}
            <Card
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: '16px',
                border: `1px solid ${theme.palette.divider}`,
                bgcolor: isDark ? 'background.default' : '#f8fafc',
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 800, letterSpacing: '0.05em', color: 'text.secondary', display: 'block', mb: 2 }}>
                SESSION TRANSITION BOUNDARIES
              </Typography>
              <Grid container spacing={2} alignItems="center">
                {/* Active Session (Retiring) */}
                <Grid item xs={12} sm={5}>
                  <Box sx={{ p: 2, borderRadius: '12px', bgcolor: isDark ? 'rgba(255,255,255,0.04)' : '#ffffff', border: `1px solid ${theme.palette.divider}` }}>
                    <Chip label="CURRENT ACTIVE (ARCHIVING)" size="small" sx={{ height: 18, fontSize: '0.62rem', fontWeight: 800, mb: 1, bgcolor: 'rgba(107,114,128,0.15)', color: 'text.secondary' }} />
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      {activeSession?.academicYear || 'No Active Session'} • {activeSession?.semesterType || ''}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Term: {formatDate(activeSession?.termStartDate)} — {formatDate(activeSession?.termEndDate)}
                    </Typography>
                  </Box>
                </Grid>

                {/* Arrow */}
                <Grid item xs={12} sm={2} sx={{ textAlign: 'center' }}>
                  <Box sx={{ display: 'inline-flex', p: 1, borderRadius: '50%', bgcolor: `${theme.palette.primary.main}15`, color: theme.palette.primary.main }}>
                    <SyncAltOutlined />
                  </Box>
                </Grid>

                {/* Target Session (Activating) */}
                <Grid item xs={12} sm={5}>
                  <Box sx={{ p: 2, borderRadius: '12px', bgcolor: isDark ? 'rgba(16,185,129,0.06)' : 'rgba(16,185,129,0.04)', border: `1px solid ${theme.palette.signal?.success || '#10b981'}` }}>
                    <Chip label="TARGET TO ACTIVATE" size="small" color="success" sx={{ height: 18, fontSize: '0.62rem', fontWeight: 800, mb: 1 }} />
                    <Typography variant="h6" sx={{ fontWeight: 800, color: theme.palette.signal?.success || '#10b981' }}>
                      {targetSession?.academicYear} • {targetSession?.semesterType}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Term: {formatDate(targetSession?.termStartDate)} — {formatDate(targetSession?.termEndDate)}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Card>

            {/* Strategy Options */}
            <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
              Select Rollover Progression Mode:
            </Typography>

            <Grid container spacing={2}>
              {/* Option A: Complete Rollover with Promotion */}
              <Grid item xs={12} sm={6}>
                <Card
                  onClick={() => setIncludePromotion(true)}
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: '14px',
                    cursor: 'pointer',
                    height: '100%',
                    border: `2px solid ${includePromotion ? theme.palette.primary.main : theme.palette.divider}`,
                    bgcolor: includePromotion ? (isDark ? 'rgba(99,102,241,0.08)' : 'rgba(79,70,229,0.04)') : 'background.paper',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      borderColor: theme.palette.primary.main,
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                    <Box sx={{ p: 1, borderRadius: '8px', bgcolor: `${theme.palette.primary.main}15`, color: theme.palette.primary.main }}>
                      <SchoolOutlined />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                        Term Rollover + Promotion
                      </Typography>
                      <Chip label="RECOMMENDED" size="small" color="primary" sx={{ height: 16, fontSize: '0.58rem', fontWeight: 800 }} />
                    </Box>
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.5 }}>
                    Automatically shifts all ongoing student semesters (Sem N &rarr; Sem N+1), marks final-term students as graduated, and activates the new academic calendar.
                  </Typography>
                </Card>
              </Grid>

              {/* Option B: Calendar Only */}
              <Grid item xs={12} sm={6}>
                <Card
                  onClick={() => setIncludePromotion(false)}
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: '14px',
                    cursor: 'pointer',
                    height: '100%',
                    border: `2px solid ${!includePromotion ? theme.palette.primary.main : theme.palette.divider}`,
                    bgcolor: !includePromotion ? (isDark ? 'rgba(99,102,241,0.08)' : 'rgba(79,70,229,0.04)') : 'background.paper',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      borderColor: theme.palette.primary.main,
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                    <Box sx={{ p: 1, borderRadius: '8px', bgcolor: 'action.hover', color: 'text.secondary' }}>
                      <CalendarMonthOutlined />
                    </Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                      Calendar Activation Only
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.5 }}>
                    Activates the new session timeline for datesheet and attendance scheduling without modifying any student semester standings or academic records.
                  </Typography>
                </Card>
              </Grid>
            </Grid>
          </Box>
        )}

        {/* ─────────────────────────────────────────────────────────────
           STEP 1: COHORT PROGRESSION PREVIEW
           ───────────────────────────────────────────────────────────── */}
        {activeStep === 1 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {previewMutation.isPending ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8, gap: 2 }}>
                <CircularProgress size={40} />
                <Typography variant="body2" color="text.secondary">
                  Calculating progression across institutional departments...
                </Typography>
              </Box>
            ) : previewData ? (
              <>
                {/* Recent batch warning */}
                {previewData.recentWarning && (
                  <Alert severity="warning" icon={<WarningAmberOutlined />} sx={{ borderRadius: '12px' }}>
                    <strong>Caution:</strong> {previewData.recentWarning}
                  </Alert>
                )}

                {/* KPI Overview Grid */}
                <Grid container spacing={2}>
                  <Grid item xs={4}>
                    <Box sx={{ p: 2, borderRadius: '12px', bgcolor: isDark ? 'background.default' : '#f8fafc', border: `1px solid ${theme.palette.divider}`, textAlign: 'center' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                        TOTAL STUDENTS
                      </Typography>
                      <Typography variant="h5" sx={{ fontWeight: 800, mt: 0.5, fontFamily: 'monospace' }}>
                        {previewData.totalStudents}
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={4}>
                    <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(99,102,241,0.06)', border: `1px solid ${theme.palette.primary.main}`, textAlign: 'center' }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.main' }}>
                        ADVANCING SEMESTER
                      </Typography>
                      <Typography variant="h5" sx={{ fontWeight: 800, mt: 0.5, color: 'primary.main', fontFamily: 'monospace' }}>
                        {previewData.totalPromote}
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={4}>
                    <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'rgba(16,185,129,0.06)', border: `1px solid ${theme.palette.signal?.success || '#10b981'}`, textAlign: 'center' }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: theme.palette.signal?.success || '#10b981' }}>
                        GRADUATING SENIORS
                      </Typography>
                      <Typography variant="h5" sx={{ fontWeight: 800, mt: 0.5, color: theme.palette.signal?.success || '#10b981', fontFamily: 'monospace' }}>
                        {previewData.totalGraduate}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                {/* Branch Breakdown Table */}
                {previewData.grouped && Object.keys(previewData.grouped).length > 0 && (
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 800, letterSpacing: '0.05em', color: 'text.secondary', display: 'block', mb: 1 }}>
                      PROGRESSION BREAKDOWN BY DEPARTMENT / BRANCH
                    </Typography>
                    <TableContainer component={Paper} elevation={0} sx={{ maxHeight: 240, border: `1px solid ${theme.palette.divider}`, borderRadius: '12px' }}>
                      <Table size="small" stickyHeader>
                        <TableHead>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 800, bgcolor: isDark ? '#1e293b' : '#f1f5f9' }}>Branch / Department</TableCell>
                            <TableCell sx={{ fontWeight: 800, bgcolor: isDark ? '#1e293b' : '#f1f5f9' }} align="right">Promoting (Sem +1)</TableCell>
                            <TableCell sx={{ fontWeight: 800, bgcolor: isDark ? '#1e293b' : '#f1f5f9' }} align="right">Graduating</TableCell>
                            <TableCell sx={{ fontWeight: 800, bgcolor: isDark ? '#1e293b' : '#f1f5f9' }} align="right">Total</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {Object.entries(previewData.grouped).map(([branchName, stats]) => (
                            <TableRow key={branchName} hover>
                              <TableCell sx={{ fontWeight: 600 }}>{branchName}</TableCell>
                              <TableCell align="right">
                                <Chip label={stats.promote} size="small" color="primary" sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }} />
                              </TableCell>
                              <TableCell align="right">
                                <Chip label={stats.graduate} size="small" color="success" variant="outlined" sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }} />
                              </TableCell>
                              <TableCell align="right" sx={{ fontWeight: 700 }}>
                                {stats.promote + stats.graduate}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>
                )}
              </>
            ) : null}
          </Box>
        )}

        {/* ─────────────────────────────────────────────────────────────
           STEP 2: EXECUTION & CONFIRMATION
           ───────────────────────────────────────────────────────────── */}
        {activeStep === 2 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {executionSummary ? (
              /* Success Celebration View */
              <Box sx={{ textAlign: 'center', py: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: '50%',
                    bgcolor: 'rgba(16,185,129,0.12)',
                    color: theme.palette.signal?.success || '#10b981',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2rem',
                  }}
                >
                  <DoneAllOutlined fontSize="large" />
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  Rollover Executed Successfully!
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 500 }}>
                  Active academic session has been switched to{' '}
                  <strong>
                    {executionSummary.activatedSession?.academicYear} ({executionSummary.activatedSession?.semesterType})
                  </strong>
                  .
                  {executionSummary.includePromotion && (
                    <span>
                      {' '}
                      Promoted <strong>{executionSummary.promotedCount}</strong> students to their next semester and graduated{' '}
                      <strong>{executionSummary.graduatedCount}</strong> senior students.
                    </span>
                  )}
                </Typography>
                <Alert severity="success" sx={{ borderRadius: '12px', mt: 1, width: '100%', maxWidth: 500 }}>
                  Institutional records, timetable slots, student portals, and attendance logs are now aligned with the new term.
                </Alert>
              </Box>
            ) : (
              /* Pre-Execution Confirmation Checklist */
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Alert severity="info" sx={{ borderRadius: '12px' }}>
                  Please review the operations that will be executed synchronously upon clicking &ldquo;Execute Term Rollover&rdquo;.
                </Alert>

                <Card elevation={0} sx={{ p: 2.5, borderRadius: '14px', border: `1px solid ${theme.palette.divider}`, bgcolor: isDark ? 'background.default' : '#f8fafc' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5 }}>
                    Planned Atomic Operations:
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <CheckCircleOutlined sx={{ color: 'success.main', fontSize: 20 }} />
                      <Typography variant="body2">
                        Archive current active session: <strong>{activeSession?.academicYear} ({activeSession?.semesterType})</strong>
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <CheckCircleOutlined sx={{ color: 'success.main', fontSize: 20 }} />
                      <Typography variant="body2">
                        Activate new session timeline: <strong>{targetSession?.academicYear} ({targetSession?.semesterType})</strong>
                      </Typography>
                    </Box>
                    {includePromotion ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <CheckCircleOutlined sx={{ color: 'primary.main', fontSize: 20 }} />
                        <Typography variant="body2">
                          Execute bulk cohort promotion: Advance <strong>{previewData?.totalPromote ?? 'all eligible'}</strong> students &amp; graduate{' '}
                          <strong>{previewData?.totalGraduate ?? 'final-term'}</strong> seniors
                        </Typography>
                      </Box>
                    ) : (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <CheckCircleOutlined sx={{ color: 'text.secondary', fontSize: 20 }} />
                        <Typography variant="body2" color="text.secondary">
                          Student semester levels will remain unchanged (Calendar only)
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Card>
              </Box>
            )}
          </Box>
        )}
      </DialogContent>

      {/* ── Dialog Footer ── */}
      <DialogActions sx={{ p: 3, borderTop: `1px solid ${theme.palette.divider}`, justifyContent: 'space-between' }}>
        {executionSummary ? (
          <Button
            fullWidth
            variant="contained"
            onClick={onClose}
            sx={{
              py: 1.2,
              borderRadius: '8px',
              fontWeight: 700,
              textTransform: 'none',
              background: theme.palette.primary.gradient || theme.palette.primary.main,
              color: '#ffffff',
            }}
          >
            Finish &amp; Close Wizard
          </Button>
        ) : (
          <>
            <Button
              variant="outlined"
              onClick={activeStep === 0 ? onClose : () => setActiveStep((prev) => prev - 1)}
              disabled={isExecuting}
              startIcon={activeStep > 0 ? <ArrowBack /> : null}
              sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 700 }}
            >
              {activeStep === 0 ? 'Cancel' : 'Back'}
            </Button>

            {activeStep === 0 && (
              <Button
                variant="contained"
                onClick={handleProceedToPreview}
                disabled={previewMutation.isPending}
                endIcon={previewMutation.isPending ? <CircularProgress size={16} /> : <ArrowForward />}
                sx={{
                  borderRadius: '8px',
                  textTransform: 'none',
                  fontWeight: 700,
                  background: theme.palette.primary.gradient || theme.palette.primary.main,
                  color: '#ffffff',
                }}
              >
                {includePromotion ? 'Next: Preview Progression' : 'Next: Review & Execute'}
              </Button>
            )}

            {activeStep === 1 && (
              <Button
                variant="contained"
                onClick={handleProceedToExecution}
                endIcon={<ArrowForward />}
                sx={{
                  borderRadius: '8px',
                  textTransform: 'none',
                  fontWeight: 700,
                  background: theme.palette.primary.gradient || theme.palette.primary.main,
                  color: '#ffffff',
                }}
              >
                Next: Confirm Execution
              </Button>
            )}

            {activeStep === 2 && (
              <Button
                variant="contained"
                color="primary"
                onClick={handleExecuteRollover}
                disabled={isExecuting}
                startIcon={isExecuting ? <CircularProgress size={16} sx={{ color: '#ffffff' }} /> : <DoneAllOutlined />}
                sx={{
                  borderRadius: '8px',
                  textTransform: 'none',
                  fontWeight: 700,
                  background: theme.palette.primary.gradient || theme.palette.primary.main,
                  color: '#ffffff',
                  px: 3,
                }}
              >
                {isExecuting ? 'Executing Term Rollover...' : 'Execute Term Rollover'}
              </Button>
            )}
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default SessionRolloverWizardDialog;
