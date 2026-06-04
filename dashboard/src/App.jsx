import { useState, useEffect } from 'react';
const styles = {
  root: {
    fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
    background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
    minHeight: '100vh',
    color: '#e2e8f0',
    padding: '0',
    margin: '0',
  },
  header: {
    background: 'rgba(255,255,255,0.04)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
    padding: '18px 32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  logoIcon: {
    width: 32,
    height: 32,
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
  },
  logoText: {
    fontSize: '20px',
    fontWeight: 700,
    background: 'linear-gradient(90deg, #a78bfa, #60a5fa)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '-0.5px',
  },
  badge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    background: 'rgba(74, 222, 128, 0.1)',
    border: '1px solid rgba(74, 222, 128, 0.25)',
    borderRadius: '20px',
    padding: '4px 12px',
    fontSize: '13px',
    color: '#4ade80',
  },
  pulse: {
    width: 8,
    height: 8,
    background: '#4ade80',
    borderRadius: '50%',
    animation: 'pulse 2s infinite',
  },
  main: {
    padding: '32px',
    maxWidth: '1400px',
    margin: '0 auto',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(580px, 1fr))',
    gap: '24px',
  },
  card: {
    background: 'rgba(255,255,255,0.04)',
    backdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '16px',
    padding: '24px',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '20px',
  },
  nodeId: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#c4b5fd',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  onlineDot: {
    width: 10,
    height: 10,
    background: '#4ade80',
    borderRadius: '50%',
    boxShadow: '0 0 8px #4ade80',
  },
  metricRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
    marginBottom: '16px',
  },
  metricBox: {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: '10px',
    padding: '12px 14px',
  },
  metricLabel: {
    fontSize: '11px',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: '#94a3b8',
    marginBottom: '4px',
  },
  metricValue: {
    fontSize: '22px',
    fontWeight: 700,
  },
  metricSub: {
    fontSize: '11px',
    color: '#64748b',
    marginTop: '2px',
  },
  barTrack: {
    background: 'rgba(255,255,255,0.06)',
    borderRadius: '4px',
    height: '6px',
    marginTop: '8px',
    overflow: 'hidden',
  },
  infoRow: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
    marginBottom: '16px',
  },
  infoPill: {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '8px',
    padding: '6px 12px',
    fontSize: '12px',
    color: '#94a3b8',
    display: 'flex',
    gap: '6px',
    alignItems: 'center',
  },
  infoPillKey: {
    color: '#64748b',
  },
  infoPillVal: {
    color: '#cbd5e1',
    fontWeight: 600,
  },
  tableSection: {
    marginTop: '16px',
  },
  tableTitle: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    marginBottom: '10px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '13px',
  },
  th: {
    textAlign: 'left',
    padding: '6px 8px',
    color: '#475569',
    fontWeight: 600,
    fontSize: '11px',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
  },
  td: {
    padding: '7px 8px',
    borderBottom: '1px solid rgba(255,255,255,0.03)',
    color: '#cbd5e1',
    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
    fontSize: '12px',
  },
  emptyState: {
    textAlign: 'center',
    padding: '80px 32px',
    color: '#334155',
  },
  emptyTitle: {
    fontSize: '24px',
    fontWeight: 700,
    color: '#475569',
    marginBottom: '8px',
  },
  emptyText: {
    fontSize: '14px',
    color: '#334155',
  },
};
function formatUptime(sec) {
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}
function cpuColor(pct) {
  if (pct > 80) return '#f87171';
  if (pct > 50) return '#fb923c';
  return '#4ade80';
}
function memColor(pct) {
  if (pct > 85) return '#f87171';
  if (pct > 60) return '#fbbf24';
  return '#60a5fa';
}
function Bar({ value, color }) {
  return (
    <div style={styles.barTrack}>
      <div style={{
        height: '100%',
        width: `${Math.min(value, 100)}%`,
        background: color,
        borderRadius: '4px',
        transition: 'width 0.6s ease',
      }} />
    </div>
  );
}
function NodeCard({ node }) {
  const cpu = typeof node.cpu_pct === 'number' ? node.cpu_pct : 0;
  const mem = node.memory || {};
  const memPct = typeof mem.percent === 'number' ? mem.percent : 0;
  const memUsedGB = mem.used_kb ? (mem.used_kb / 1024 / 1024).toFixed(1) : '?';
  const memTotalGB = mem.total_kb ? (mem.total_kb / 1024 / 1024).toFixed(1) : '?';
  const procs = Array.isArray(node.top_processes) ? node.top_processes : [];
  return (
    <div style={styles.card} id={`node-${node.node_id}`}>
      <div style={styles.cardHeader}>
        <div style={styles.nodeId}>
          <div style={styles.onlineDot} />
          {node.node_id}
        </div>
        <span style={{ fontSize: '12px', color: '#475569' }}>
          {node.total_processes} procs · {node.running_processes} running
        </span>
      </div>
      <div style={styles.metricRow}>
        <div style={styles.metricBox}>
          <div style={styles.metricLabel}>CPU Usage</div>
          <div style={{ ...styles.metricValue, color: cpuColor(cpu) }}>
            {cpu.toFixed(1)}%
          </div>
          <Bar value={cpu} color={cpuColor(cpu)} />
        </div>
        <div style={styles.metricBox}>
          <div style={styles.metricLabel}>Memory</div>
          <div style={{ ...styles.metricValue, color: memColor(memPct) }}>
            {memPct.toFixed(1)}%
          </div>
          <div style={styles.metricSub}>{memUsedGB} / {memTotalGB} GB</div>
          <Bar value={memPct} color={memColor(memPct)} />
        </div>
      </div>
      <div style={styles.infoRow}>
        <div style={styles.infoPill} id={`uptime-${node.node_id}`}>
          <span style={styles.infoPillKey}>Uptime</span>
          <span style={styles.infoPillVal}>{formatUptime(node.uptime_sec || 0)}</span>
        </div>
        <div style={styles.infoPill}>
          <span style={styles.infoPillKey}>Kernel</span>
          <span style={styles.infoPillVal}>{node.kernel || '—'}</span>
        </div>
        <div style={styles.infoPill}>
          <span style={styles.infoPillKey}>OS</span>
          <span style={styles.infoPillVal}>{node.os || '—'}</span>
        </div>
      </div>
      <div style={styles.tableSection}>
        <div style={styles.tableTitle}>Top Processes</div>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>PID</th>
              <th style={styles.th}>User</th>
              <th style={styles.th}>Command</th>
              <th style={styles.th}>CPU%</th>
              <th style={styles.th}>RAM</th>
            </tr>
          </thead>
          <tbody>
            {procs.map((p) => (
              <tr key={p.pid} id={`proc-${node.node_id}-${p.pid}`}>
                <td style={{ ...styles.td, color: '#a78bfa' }}>{p.pid}</td>
                <td style={styles.td}>{p.user}</td>
                <td style={{ ...styles.td, color: '#93c5fd' }}>{p.command}</td>
                <td style={{ ...styles.td, color: cpuColor(p.cpu_pct) }}>{(p.cpu_pct || 0).toFixed(1)}</td>
                <td style={styles.td}>{p.ram_kb ? (p.ram_kb / 1024).toFixed(0) + ' MB' : '0 MB'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export default function App() {
  const [nodes, setNodes] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  useEffect(() => {
    const fetchNodes = () => {
      fetch('http://localhost:8080/nodes')
        .then((r) => r.json())
        .then((data) => {
          setNodes(data);
          setLastUpdated(new Date().toLocaleTimeString());
        })
        .catch(() => {});
    };
    fetchNodes();
    const id = setInterval(fetchNodes, 3000);
    return () => clearInterval(id);
  }, []);
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0f0c29; }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        tr:hover td { background: rgba(255,255,255,0.02); }
      `}</style>
      <div style={styles.root}>
        <header style={styles.header}>
          <div style={styles.logo}>
            <div style={styles.logoIcon}>⬡</div>
            <span style={styles.logoText}>Fleet Monitor</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {lastUpdated && (
              <span style={{ fontSize: '12px', color: '#475569' }}>
                Updated {lastUpdated}
              </span>
            )}
            <div style={styles.badge}>
              <div style={styles.pulse} />
              {nodes.length} node{nodes.length !== 1 ? 's' : ''} online
            </div>
          </div>
        </header>
        <main style={styles.main}>
          {nodes.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyTitle}>No nodes reporting</div>
              <div style={styles.emptyText}>Start an agent to see live metrics here.</div>
            </div>
          ) : (
            <div style={styles.grid}>
              {nodes.map((n) => (
                <NodeCard key={n.node_id} node={n} />
              ))}
            </div>
          )}
        </main>
      </div>
    </>
  );
}
