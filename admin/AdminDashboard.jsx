import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Box, Text, Button, Loader, Badge,
  Table, TableHead, TableBody, TableCell, TableRow,
  Icon, H2, H4,
} from '@adminjs/design-system';

// ─── Stat Card ───────────────────────────────────────────────────────────────
const StatCard = ({ label, value, icon, color = 'primary100', accent }) => (
  <Box
    variant="card"
    p="xl"
    flex
    alignItems="center"
    gap="lg"
    flexBasis="220px"
    flexGrow={1}
    style={{
      borderLeft: `3px solid var(--${color})`,
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
    }}
  >
    <Box
      style={{
        width: 44, height: 44, borderRadius: 10,
        background: `rgba(103, 58, 183, 0.08)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <Icon icon={icon} size={22} color={color} />
    </Box>
    <Box>
      <Text variant="sm" color="grey60" style={{ fontSize: 12, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        {label}
      </Text>
      <Text variant="xxl" fontWeight="bold" mt="xs" style={{ fontSize: 26, lineHeight: 1.1 }}>
        {value ?? '—'}
      </Text>
    </Box>
  </Box>
);

// ─── Status helpers ──────────────────────────────────────────────────────────
const statusVariant = (status) => {
  switch (status) {
    case 'completed': return 'success';
    case 'running': return 'primary';
    case 'failed': return 'danger';
    default: return 'default';
  }
};

const statusLabel = (status) => {
  switch (status) {
    case 'completed': return 'Completed';
    case 'running': return 'Running';
    case 'failed': return 'Failed';
    default: return 'Unknown';
  }
};

const statusColor = (status) => {
  switch (status) {
    case 'completed': return '#3fb950';
    case 'running': return '#58a6ff';
    case 'failed': return '#f85149';
    default: return '#8b949e';
  }
};

// ─── Terminal-style log viewer ───────────────────────────────────────────────
const terminalStyles = {
  container: {
    background: '#0d1117',
    border: '1px solid #30363d',
    borderRadius: '8px',
    fontFamily: "'SF Mono', 'Fira Code', 'Consolas', monospace",
    fontSize: '13px',
    lineHeight: 1.6,
    overflow: 'hidden',
  },
  header: {
    background: '#161b22',
    borderBottom: '1px solid #30363d',
    padding: '10px 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  body: {
    padding: '4px 0',
    maxHeight: '420px',
    overflowY: 'auto',
  },
  line: {
    display: 'flex',
    padding: '0 16px',
    minHeight: '22px',
    alignItems: 'flex-start',
  },
  lineNum: {
    color: '#484f58',
    minWidth: '32px',
    textAlign: 'right',
    paddingRight: '12px',
    userSelect: 'none',
    flexShrink: 0,
  },
};

const logColor = (text) => {
  if (/✅/.test(text)) return '#3fb950';
  if (/❌/.test(text)) return '#f85149';
  if (/⚠/.test(text)) return '#d29922';
  if (/FATAL|error|Error/.test(text)) return '#f85149';
  if (/🔍|📦|🐙|🤖|📊|🎯|🖼/.test(text)) return '#58a6ff';
  if (/→/.test(text)) return '#8b949e';
  if (/##SUMMARY##/.test(text)) return '#d2a8ff';
  return '#c9d1d9';
};

const LogLine = ({ index, text }) => {
  const color = useMemo(() => logColor(text), [text]);
  return (
    <div style={{ ...terminalStyles.line, background: index % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)' }}>
      <span style={terminalStyles.lineNum}>{index + 1}</span>
      <span style={{ color, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{text}</span>
    </div>
  );
};

const TerminalLog = ({ logs, isRunning }) => {
  const endRef = useRef(null);

  useEffect(() => {
    if (endRef.current) endRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const elapsed = useMemo(() => {
    if (!isRunning) return null;
    const s = Math.floor((Date.now() - window._syncStart) / 1000);
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }, [logs, isRunning]);

  return (
    <Box mt="xl">
      <H4 mb="md" style={{ color: '#e6edf3' }}>Pipeline Logs</H4>
      <div style={terminalStyles.container}>
        <div style={terminalStyles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
                background: isRunning ? '#58a6ff' : '#3fb950',
                boxShadow: isRunning ? '0 0 6px rgba(88,166,255,0.5)' : '0 0 6px rgba(63,185,80,0.3)',
              }}
            />
            <span style={{ color: '#e6edf3', fontSize: 12, fontWeight: 600 }}>
              {isRunning ? 'RUNNING' : 'COMPLETED'}
            </span>
            {isRunning && (
              <span style={{ color: '#8b949e', fontSize: 11 }}>
                Elapsed: {elapsed || '0:00'}
              </span>
            )}
          </div>
          <span style={{ color: '#8b949e', fontSize: 11 }}>
            {logs.length} line{logs.length !== 1 ? 's' : ''}
          </span>
        </div>
        <div style={terminalStyles.body}>
          {logs.length === 0 && isRunning && (
            <div style={{ ...terminalStyles.line, color: '#484f58' }}>
              <span style={terminalStyles.lineNum}>1</span>
              <span>Waiting for output...</span>
            </div>
          )}
          {logs.map((entry, i) => (
            <LogLine key={i} index={i} text={entry} />
          ))}
          <div ref={endRef} />
        </div>
      </div>
    </Box>
  );
};

// ─── Main Dashboard ──────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState(null);
  const [syncSuccess, setSyncSuccess] = useState(null);
  const [history, setHistory] = useState([]);
  const [logs, setLogs] = useState([]);
  const [stopping, setStopping] = useState(false);

  const fetchDashboard = async () => {
    try {
      const res = await fetch('/admin/api/dashboard');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStats(await res.json());
    } catch (err) {
      console.error('AdminDashboard: failed to load dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch('/admin/api/discovery/history');
      if (!res.ok) return;
      const data = await res.json();
      if (data.history) setHistory(data.history);
    } catch (_) { /* non-critical */ }
  };

  useEffect(() => {
    fetchDashboard();
    fetchHistory();
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    setSyncError(null);
    setSyncSuccess(null);
    setLogs([]);
    setStopping(false);
    window._syncStart = Date.now();

    const pollInterval = setInterval(async () => {
      try {
        const res = await fetch('/admin/api/discovery/logs');
        if (res.ok) { const data = await res.json(); if (data.logs) setLogs(data.logs); }
      } catch (_) {}
    }, 2000);

    try {
      const res = await fetch('/admin/api/discovery/start');
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Sync failed');
      setSyncSuccess('Discovery sync completed successfully!');
      await Promise.all([fetchDashboard(), fetchHistory()]);
    } catch (err) {
      setSyncError(err.message);
    } finally {
      clearInterval(pollInterval);
      setSyncing(false);
      try {
        const res = await fetch('/admin/api/discovery/logs');
        if (res.ok) { const data = await res.json(); if (data.logs) setLogs(data.logs); }
      } catch (_) {}
    }
  };

  const handleStop = async () => {
    setStopping(true);
    try {
      const res = await fetch('/admin/api/discovery/stop');
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to stop');
    } catch (err) {
      setSyncError(err.message);
    } finally {
      setStopping(false);
    }
  };

  if (loading) {
    return (
      <Box p="xxl" flex justifyContent="center" alignItems="center" style={{ minHeight: 300 }}>
        <Loader />
      </Box>
    );
  }

  const isRunning = stats?.discovery?.isRunning;
  const lastRun = stats?.discovery?.lastRun;

  const fmtDate = (d) => {
    if (!d) return '—';
    const date = new Date(d);
    return date.toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <Box p="xl" style={{ maxWidth: 1200 }}>
      {/* ── Header ─────────────────────────────────────────── */}
      <Box mb="xl" pb="lg" style={{ borderBottom: '1px solid #e5e7eb' }}>
        <Box flex alignItems="center" gap="md">
          <Box
            style={{
              width: 36, height: 36, borderRadius: 8,
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16, fontWeight: 700, color: '#fff',
            }}
          >
            C
          </Box>
          <Box>
            <H2 style={{ margin: 0, fontSize: 22 }}>CLI Hub Dashboard</H2>
            <Text color="grey60" style={{ fontSize: 13, marginTop: 2 }}>
              System overview and discovery pipeline management
            </Text>
          </Box>
        </Box>
      </Box>

      {/* ── Stats Grid ──────────────────────────────────────── */}
      <Box flex flexWrap="wrap" gap="lg" mb="xxl">
        <StatCard label="Total Tools" value={stats?.totalTools ?? 0} icon="Terminal" color="primary100" />
        <StatCard label="Active Tools" value={stats?.activeTools ?? 0} icon="Check" color="success" />
        <StatCard label="Registered Users" value={stats?.totalUsers ?? 0} icon="User" color="info" />
        <StatCard label="Categories" value={stats?.totalCategories ?? 0} icon="Folder" color="warning" />
      </Box>

      {/* ── Discovery Sync ──────────────────────────────────── */}
      <Box mb="xxl">
        <H4 mb="lg" style={{ color: '#1a1a2e' }}>Discovery Pipeline</H4>
        <Box
          variant="card"
          p="xl"
          style={{ borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
        >
          {/* Last run summary */}
          {lastRun && !syncing && !isRunning ? (
            <Box mb="xl" pb="lg" style={{ borderBottom: '1px solid #f0f0f0' }}>
              <Text fontWeight="bold" style={{ fontSize: 14, color: '#374151', marginBottom: 12 }}>
                Last Run
              </Text>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <span
                  style={{
                    display: 'inline-block', width: 10, height: 10, borderRadius: '50%',
                    background: statusColor(lastRun.status),
                  }}
                />
                <Badge variant={statusVariant(lastRun.status)}>
                  {statusLabel(lastRun.status)}
                </Badge>
                <span style={{ color: '#6b7280', fontSize: 13 }}>
                  {fmtDate(lastRun.startedAt)}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 24, color: '#6b7280', fontSize: 13 }}>
                <span>Duration: <strong style={{ color: '#374151' }}>{lastRun.duration ?? '—'}ms</strong></span>
                <span>Candidates: <strong style={{ color: '#374151' }}>{lastRun.candidates ?? 0}</strong></span>
                <span>Inserted: <strong style={{ color: '#374151' }}>{lastRun.inserted ?? 0}</strong></span>
                <span>Errors: <strong style={{ color: lastRun.errors > 0 ? '#dc2626' : '#374151' }}>{lastRun.errors ?? 0}</strong></span>
              </div>
            </Box>
          ) : null}

          {!lastRun && !syncing && !isRunning && (
            <Text mb="xl" color="grey60" style={{ fontSize: 13 }}>
              No discovery runs have been executed yet.
            </Text>
          )}

          {/* Status messages */}
          {syncError && (
            <Box mb="md" p="md" style={{ background: '#fef2f2', borderRadius: 6, border: '1px solid #fecaca' }}>
              <Text color="danger" style={{ fontSize: 13 }}>{syncError}</Text>
            </Box>
          )}
          {syncSuccess && (
            <Box mb="md" p="md" style={{ background: '#f0fdf4', borderRadius: 6, border: '1px solid #bbf7d0' }}>
              <Text color="success" style={{ fontSize: 13 }}>{syncSuccess}</Text>
            </Box>
          )}

          {/* Action buttons */}
          <Box flex gap="md" alignItems="center">
            <Button
              variant="primary"
              onClick={handleSync}
              disabled={syncing || isRunning}
              style={{ borderRadius: 6 }}
            >
              {syncing ? 'Syncing...' : isRunning ? 'Sync in Progress...' : 'Run Discovery'}
            </Button>
            {(syncing || isRunning) && (
              <Button
                variant="danger"
                onClick={handleStop}
                disabled={stopping}
                style={{ borderRadius: 6 }}
              >
                {stopping ? 'Stopping...' : 'Stop Pipeline'}
              </Button>
            )}
          </Box>

          {/* Terminal logs */}
          {(syncing || isRunning || logs.length > 0) && (
            <TerminalLog logs={logs} isRunning={syncing || isRunning} />
          )}
        </Box>
      </Box>

      {/* ── History Table ───────────────────────────────────── */}
      {history.length > 0 && !syncing && !isRunning && (
        <Box>
          <H4 mb="lg" style={{ color: '#1a1a2e' }}>Run History</H4>
          <Box
            style={{ borderRadius: 8, overflow: 'hidden', border: '1px solid #e5e7eb' }}
          >
            <Table>
              <TableHead>
                <TableRow style={{ background: '#f9fafb' }}>
                  <TableCell><Text fontWeight="bold" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#6b7280' }}>Date</Text></TableCell>
                  <TableCell><Text fontWeight="bold" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#6b7280' }}>Status</Text></TableCell>
                  <TableCell><Text fontWeight="bold" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#6b7280' }}>Candidates</Text></TableCell>
                  <TableCell><Text fontWeight="bold" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#6b7280' }}>Inserted</Text></TableCell>
                  <TableCell><Text fontWeight="bold" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#6b7280' }}>Errors</Text></TableCell>
                  <TableCell><Text fontWeight="bold" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#6b7280' }}>Duration</Text></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {history.map((run, idx) => (
                  <TableRow
                    key={run._id}
                    style={{ background: idx % 2 === 0 ? '#fff' : '#f9fafb' }}
                  >
                    <TableCell style={{ fontSize: 13, color: '#374151' }}>{fmtDate(run.startedAt)}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(run.status)}>{statusLabel(run.status)}</Badge>
                    </TableCell>
                    <TableCell style={{ fontSize: 13, color: '#374151' }}>{run.candidates ?? 0}</TableCell>
                    <TableCell style={{ fontSize: 13, color: '#374151' }}>{run.inserted ?? 0}</TableCell>
                    <TableCell>
                      <span style={{ color: run.errors > 0 ? '#dc2626' : '#374151', fontSize: 13 }}>
                        {run.errors ?? 0}
                      </span>
                    </TableCell>
                    <TableCell style={{ fontSize: 13, color: '#374151' }}>{run.duration ? `${run.duration}ms` : '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default AdminDashboard;
