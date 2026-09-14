import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  CircularProgress,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  IconButton,
  Tooltip,
  useTheme,
  Avatar,
  InputAdornment,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Close as CloseIcon,
  OpenInNew as OpenInNewIcon,
  CheckCircleOutline as SavedIcon,
  Save as SaveIcon,
  Search as SearchIcon,
  AssignmentTurnedIn as SubmissionsIcon,
  NotificationsActiveOutlined as RemindIcon,
  PendingActionsOutlined as PendingIcon,
  CheckCircle as CheckIcon,
} from '@mui/icons-material';
import {
  useAssignmentSubmissionsQuery,
  useGradeSubmissionMutation,
  useSendAssignmentReminderMutation,
} from '../../../../queries/facultyQueries';
import { useToast } from '../../../../contexts/ToastContext';
import EmptyState from '../../../../components/common/EmptyState';

export const GradeSubmissionsDialog = ({ open, onClose, assignment }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState(0); // 0 = Submissions, 1 = Pending Submissions
  const [search, setSearch] = useState('');
  const [editingRows, setEditingRows] = useState({});
  const [remindedStudents, setRemindedStudents] = useState({}); // { [studentId]: boolean }

  const assignmentId = assignment?.id || assignment?._id;
  const { data, isLoading, refetch } = useAssignmentSubmissionsQuery(assignmentId);
  const gradeMutation = useGradeSubmissionMutation();
  const remindMutation = useSendAssignmentReminderMutation();

  const submissions = data?.submissions || [];
  const pendingStudents = data?.pendingStudents || [];
  const stats = data?.stats || {
    totalEligible: submissions.length + pendingStudents.length,
    submittedCount: submissions.length,
    pendingCount: pendingStudents.length,
    gradedCount: submissions.filter((s) => s.status === 'GRADED').length,
  };

  const maxMarks = assignment?.maxMarks || data?.assignment?.maxMarks || 100;

  // Filtered submissions
  const filteredSubmissions = submissions.filter((sub) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const name = sub.studentId?.name?.toLowerCase() || '';
    const email = sub.studentId?.email?.toLowerCase() || '';
    const roll = sub.studentId?.rollNumber?.toLowerCase() || '';
    return name.includes(q) || email.includes(q) || roll.includes(q);
  });

  // Filtered pending students
  const filteredPending = pendingStudents.filter((st) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const name = st.name?.toLowerCase() || '';
    const email = st.email?.toLowerCase() || '';
    const roll = st.rollNumber?.toLowerCase() || '';
    return name.includes(q) || email.includes(q) || roll.includes(q);
  });

  const handleMarksChange = (subId, val) => {
    setEditingRows((prev) => ({
      ...prev,
      [subId]: {
        ...prev[subId],
        marks: val,
      },
    }));
  };

  const handleFeedbackChange = (subId, val) => {
    setEditingRows((prev) => ({
      ...prev,
      [subId]: {
        ...prev[subId],
        feedback: val,
      },
    }));
  };

  const handleSaveGrade = (submission) => {
    const subId = submission._id;
    const draft = editingRows[subId] || {};
    const marksVal = draft.marks !== undefined ? draft.marks : submission.marksObtained;
    const feedbackVal = draft.feedback !== undefined ? draft.feedback : submission.feedback;

    if (marksVal === undefined || marksVal === null || marksVal === '') {
      showToast('Please specify the marks obtained.', { severity: 'warning' });
      return;
    }

    const numMarks = Number(marksVal);
    if (isNaN(numMarks) || numMarks < 0 || numMarks > maxMarks) {
      showToast(`Marks must be a number between 0 and ${maxMarks}.`, { severity: 'error' });
      return;
    }

    gradeMutation.mutate(
      {
        assignmentId,
        submissionId: subId,
        marksObtained: numMarks,
        feedback: feedbackVal,
      },
      {
        onSuccess: () => {
          showToast(`Grade recorded for ${submission.studentId?.name || 'Student'}!`);
          setEditingRows((prev) => {
            const copy = { ...prev };
            delete copy[subId];
            return copy;
          });
          refetch();
        },
        onError: (err) => {
          showToast(err.response?.data?.message || 'Failed to save grade', { severity: 'error' });
        },
      }
    );
  };

  // Remind a single pending student
  const handleRemindStudent = (student) => {
    remindMutation.mutate(
      {
        assignmentId,
        studentId: student._id,
      },
      {
        onSuccess: () => {
          showToast(`Due reminder sent to ${student.name}!`);
          setRemindedStudents((prev) => ({ ...prev, [student._id]: true }));
        },
        onError: (err) => {
          showToast(err.response?.data?.message || 'Failed to send reminder', { severity: 'error' });
        },
      }
    );
  };

  // Remind all pending students
  const handleRemindAll = () => {
    if (pendingStudents.length === 0) {
      showToast('No pending students left to remind.', { severity: 'info' });
      return;
    }

    remindMutation.mutate(
      {
        assignmentId,
      },
      {
        onSuccess: (res) => {
          showToast(res.message || `Reminders sent to all ${pendingStudents.length} pending students!`);
          const allMap = {};
          pendingStudents.forEach((st) => {
            allMap[st._id] = true;
          });
          setRemindedStudents((prev) => ({ ...prev, ...allMap }));
        },
        onError: (err) => {
          showToast(err.response?.data?.message || 'Failed to send batch reminders', { severity: 'error' });
        },
      }
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '20px',
          boxShadow: isDark ? '0 24px 60px rgba(0,0,0,0.7)' : '0 24px 60px rgba(0,0,0,0.15)',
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1, pr: 2 }}>
          <Avatar
            sx={{
              bgcolor: `${theme.palette.primary.main}15`,
              color: theme.palette.primary.main,
              width: 44,
              height: 44,
            }}
          >
            <SubmissionsIcon />
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                {assignment?.title || 'Assignment Submissions & Reminders'}
              </Typography>
              <Chip
                label={`Max: ${maxMarks} Marks`}
                size="small"
                color="primary"
                variant="outlined"
                sx={{ fontWeight: 700, fontSize: '0.7rem' }}
              />
              {assignment?.dueDate && (
                <Chip
                  label={`Due: ${new Date(assignment.dueDate).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                  })}`}
                  size="small"
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.7rem',
                    bgcolor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                  }}
                />
              )}
            </Box>
            <Typography variant="caption" color="text.secondary">
              Review student coursework solutions, record scores, or notify students with pending submissions.
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} size="small" sx={{ color: 'text.secondary' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      {/* ── KPI Metrics & Remind All Action Bar ── */}
      <Box
        sx={{
          px: 3,
          py: 1.8,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          bgcolor: isDark ? 'rgba(255,255,255,0.02)' : '#f8fafc',
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Chip
            label={`Total Cohort: ${stats.totalEligible}`}
            size="small"
            variant="outlined"
            sx={{ fontWeight: 700, fontSize: '0.72rem' }}
          />
          <Chip
            label={`Submitted: ${stats.submittedCount}`}
            size="small"
            color="primary"
            sx={{ fontWeight: 700, fontSize: '0.72rem' }}
          />
          <Chip
            label={`Pending: ${stats.pendingCount}`}
            size="small"
            color={stats.pendingCount > 0 ? 'warning' : 'default'}
            sx={{ fontWeight: 700, fontSize: '0.72rem' }}
          />
          <Chip
            label={`Graded: ${stats.gradedCount}`}
            size="small"
            color="success"
            variant="outlined"
            sx={{ fontWeight: 700, fontSize: '0.72rem' }}
          />
        </Box>

        {pendingStudents.length > 0 && (
          <Button
            variant="contained"
            color="warning"
            size="small"
            startIcon={<RemindIcon />}
            onClick={handleRemindAll}
            disabled={remindMutation.isPending}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.75rem',
              borderRadius: '8px',
              boxShadow: 'none',
            }}
          >
            {remindMutation.isPending ? 'Sending Reminders...' : `Remind All Pending (${pendingStudents.length})`}
          </Button>
        )}
      </Box>

      {/* ── Tabs Navigation ── */}
      <Box sx={{ borderBottom: `1px solid ${theme.palette.divider}`, px: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(_, newVal) => setActiveTab(newVal)}
          textColor="primary"
          indicatorColor="primary"
          sx={{ minHeight: 44 }}
        >
          <Tab
            icon={<SubmissionsIcon sx={{ fontSize: '1rem' }} />}
            iconPosition="start"
            label={`Submitted Solutions (${submissions.length})`}
            sx={{ textTransform: 'none', fontWeight: 700, minHeight: 44, fontSize: '0.82rem' }}
          />
          <Tab
            icon={<PendingIcon sx={{ fontSize: '1rem' }} />}
            iconPosition="start"
            label={`Pending Submissions (${pendingStudents.length})`}
            sx={{ textTransform: 'none', fontWeight: 700, minHeight: 44, fontSize: '0.82rem' }}
          />
        </Tabs>
      </Box>

      {/* ── Search Toolbar ── */}
      <Box sx={{ px: 3, py: 1.5, borderBottom: `1px solid ${theme.palette.divider}`, bgcolor: isDark ? 'background.default' : '#ffffff' }}>
        <TextField
          size="small"
          placeholder={
            activeTab === 0
              ? 'Search submitted students by name, email, or roll number...'
              : 'Search pending students by name, email, or roll number...'
          }
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          fullWidth
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {/* ── Content Area ── */}
      <DialogContent sx={{ p: 0 }}>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress size={36} />
          </Box>
        ) : activeTab === 0 ? (
          /* ─────────────────────────────────────────────────────────────
             TAB 0: SUBMITTED SOLUTIONS & GRADING TABLE
             ───────────────────────────────────────────────────────────── */
          filteredSubmissions.length === 0 ? (
            <Box sx={{ p: 4 }}>
              <EmptyState
                type="assignments"
                title="No Submissions Found"
                description={
                  search.trim()
                    ? 'No student submissions matched your search criteria.'
                    : 'No students have submitted coursework solutions for this assignment yet.'
                }
              />
            </Box>
          ) : (
            <TableContainer component={Paper} elevation={0} sx={{ maxHeight: 420 }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800, bgcolor: isDark ? '#1e293b' : '#f1f5f9' }}>Student</TableCell>
                    <TableCell sx={{ fontWeight: 800, bgcolor: isDark ? '#1e293b' : '#f1f5f9' }}>Submitted At</TableCell>
                    <TableCell sx={{ fontWeight: 800, bgcolor: isDark ? '#1e293b' : '#f1f5f9' }}>Solution Link</TableCell>
                    <TableCell sx={{ fontWeight: 800, bgcolor: isDark ? '#1e293b' : '#f1f5f9' }} width={110}>
                      Score (/{maxMarks})
                    </TableCell>
                    <TableCell sx={{ fontWeight: 800, bgcolor: isDark ? '#1e293b' : '#f1f5f9' }}>Feedback</TableCell>
                    <TableCell sx={{ fontWeight: 800, bgcolor: isDark ? '#1e293b' : '#f1f5f9' }} align="center">
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredSubmissions.map((sub) => {
                    const student = sub.studentId || {};
                    const isGraded = sub.status === 'GRADED';
                    const isLate = sub.status === 'LATE';
                    const draft = editingRows[sub._id] || {};
                    const currentMarks = draft.marks !== undefined ? draft.marks : (sub.marksObtained ?? '');
                    const currentFeedback = draft.feedback !== undefined ? draft.feedback : (sub.feedback ?? '');

                    return (
                      <TableRow key={sub._id} hover>
                        {/* Student Info */}
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {student.name || 'Student'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {student.rollNumber ? `Roll: ${student.rollNumber} • ` : ''}
                            {student.email}
                          </Typography>
                        </TableCell>

                        {/* Submitted At & Status */}
                        <TableCell>
                          <Typography variant="caption" sx={{ display: 'block', fontWeight: 600 }}>
                            {new Date(sub.submittedAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </Typography>
                          <Chip
                            label={sub.status}
                            size="small"
                            color={isGraded ? 'success' : isLate ? 'warning' : 'primary'}
                            sx={{ height: 18, fontSize: '0.62rem', fontWeight: 800, mt: 0.5 }}
                          />
                        </TableCell>

                        {/* Solution Link */}
                        <TableCell>
                          {sub.submissionUrl ? (
                            <Button
                              size="small"
                              variant="outlined"
                              endIcon={<OpenInNewIcon sx={{ fontSize: '0.85rem !important' }} />}
                              href={sub.submissionUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              sx={{ textTransform: 'none', py: 0.4, px: 1, fontSize: '0.72rem', fontWeight: 700 }}
                            >
                              View Solution
                            </Button>
                          ) : (
                            <Typography variant="caption" color="text.secondary">
                              Text / Notes only
                            </Typography>
                          )}
                          {sub.notes && (
                            <Typography variant="caption" sx={{ display: 'block', mt: 0.5, fontStyle: 'italic' }}>
                              &ldquo;{sub.notes}&rdquo;
                            </Typography>
                          )}
                        </TableCell>

                        {/* Marks Input */}
                        <TableCell>
                          <TextField
                            type="number"
                            size="small"
                            value={currentMarks}
                            onChange={(e) => handleMarksChange(sub._id, e.target.value)}
                            placeholder="Score"
                            inputProps={{ min: 0, max: maxMarks, step: 1 }}
                            sx={{ width: 85 }}
                          />
                        </TableCell>

                        {/* Feedback Input */}
                        <TableCell>
                          <TextField
                            size="small"
                            value={currentFeedback}
                            onChange={(e) => handleFeedbackChange(sub._id, e.target.value)}
                            placeholder="Feedback remarks..."
                            fullWidth
                          />
                        </TableCell>

                        {/* Action */}
                        <TableCell align="center">
                          <Tooltip title={isGraded ? 'Update Grade' : 'Save Grade'}>
                            <span>
                              <Button
                                variant="contained"
                                size="small"
                                color={isGraded ? 'success' : 'primary'}
                                startIcon={isGraded ? <SavedIcon /> : <SaveIcon />}
                                onClick={() => handleSaveGrade(sub)}
                                disabled={gradeMutation.isPending}
                                sx={{ textTransform: 'none', fontWeight: 700, minWidth: 78 }}
                              >
                                {isGraded ? 'Saved' : 'Grade'}
                              </Button>
                            </span>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )
        ) : (
          /* ─────────────────────────────────────────────────────────────
             TAB 1: PENDING SUBMISSIONS & DIRECT REMINDERS TABLE
             ───────────────────────────────────────────────────────────── */
          filteredPending.length === 0 ? (
            <Box sx={{ p: 4 }}>
              <EmptyState
                type="assignments"
                title={search.trim() ? 'No Pending Students Found' : 'All Students Have Submitted!'}
                description={
                  search.trim()
                    ? 'No pending students matched your search criteria.'
                    : 'Great news! Every enrolled student in this cohort has submitted their coursework.'
                }
              />
            </Box>
          ) : (
            <TableContainer component={Paper} elevation={0} sx={{ maxHeight: 420 }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800, bgcolor: isDark ? '#1e293b' : '#f1f5f9' }}>Student</TableCell>
                    <TableCell sx={{ fontWeight: 800, bgcolor: isDark ? '#1e293b' : '#f1f5f9' }}>Roll Number</TableCell>
                    <TableCell sx={{ fontWeight: 800, bgcolor: isDark ? '#1e293b' : '#f1f5f9' }}>Section / Group</TableCell>
                    <TableCell sx={{ fontWeight: 800, bgcolor: isDark ? '#1e293b' : '#f1f5f9' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 800, bgcolor: isDark ? '#1e293b' : '#f1f5f9' }} align="center">
                      Reminder Action
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredPending.map((student) => {
                    const isReminded = !!remindedStudents[student._id];

                    return (
                      <TableRow key={student._id} hover>
                        {/* Student Name & Email */}
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            {student.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {student.email}
                          </Typography>
                        </TableCell>

                        {/* Roll Number */}
                        <TableCell>
                          <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                            {student.rollNumber || '—'}
                          </Typography>
                        </TableCell>

                        {/* Section / Group */}
                        <TableCell>
                          <Chip
                            label={`Section ${student.group || 'A'}`}
                            size="small"
                            variant="outlined"
                            sx={{ height: 22, fontSize: '0.68rem', fontWeight: 600 }}
                          />
                        </TableCell>

                        {/* Status */}
                        <TableCell>
                          <Chip
                            label="Pending Submission"
                            size="small"
                            color="warning"
                            sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700 }}
                          />
                        </TableCell>

                        {/* Action */}
                        <TableCell align="center">
                          <Button
                            variant={isReminded ? 'outlined' : 'contained'}
                            color={isReminded ? 'success' : 'primary'}
                            size="small"
                            startIcon={isReminded ? <CheckIcon /> : <RemindIcon />}
                            onClick={() => handleRemindStudent(student)}
                            disabled={remindMutation.isPending || isReminded}
                            sx={{
                              textTransform: 'none',
                              fontWeight: 700,
                              fontSize: '0.72rem',
                              borderRadius: '7px',
                              minWidth: 120,
                            }}
                          >
                            {isReminded ? 'Reminded' : 'Send Reminder'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )
        )}
      </DialogContent>

      {/* ── Dialog Footer ── */}
      <DialogActions sx={{ p: 2.5, borderTop: `1px solid ${theme.palette.divider}` }}>
        <Typography variant="caption" color="text.secondary" sx={{ flexGrow: 1, pl: 1 }}>
          Cohort Status: <strong>{submissions.length}</strong> submitted /{' '}
          <strong>{pendingStudents.length}</strong> pending (Total: {stats.totalEligible})
        </Typography>
        <Button onClick={onClose} variant="outlined" sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '8px' }}>
          Done / Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default GradeSubmissionsDialog;
