export default function SecurityAudit({ t }) {
  return (
    <div style={styles.container}>
      <div style={styles.headerBox}>
        <h2 style={styles.title}>{t.navSecurity}</h2>
        <p style={styles.sub}>
          Detailed architectural audit of data protection, DPDP compliance, and AI model optimization specs.
        </p>
      </div>

      {/* Model Benchmark Table (from Project Synopsis Page 4) */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>⚡ AI Model Environmental & Efficiency Specs (Page 4 Synopsis)</h3>
        <p style={{ margin: '0 0 16px', fontSize: '0.88rem', color: 'var(--ink-soft)' }}>
          ReClaim utilizes a domain-fine-tuned lightweight NLP model for regional language translation and claim rule extraction, reducing compute costs and energy consumption.
        </p>

        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Parameter</th>
                <th style={styles.th}>Existing Generic Legal LLM</th>
                <th style={styles.th}>Proposed ReClaim AI Model</th>
                <th style={styles.th}>Improvement Benchmark</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={styles.td}><strong>Model Size</strong></td>
                <td style={styles.td}>4.5 GB</td>
                <td style={styles.td}>850 MB</td>
                <td style={styles.tdGreen}>81% Reduction (Lightweight)</td>
              </tr>
              <tr>
                <td style={styles.td}><strong>Inference Time</strong></td>
                <td style={styles.td}>1200 ms</td>
                <td style={styles.td}>300 ms</td>
                <td style={styles.tdGreen}>4x Faster Response</td>
              </tr>
              <tr>
                <td style={styles.td}><strong>Memory Usage</strong></td>
                <td style={styles.td}>8.2 GB</td>
                <td style={styles.td}>1.5 GB</td>
                <td style={styles.tdGreen}>81% Memory Saved</td>
              </tr>
              <tr>
                <td style={styles.td}><strong>Translation & Legal Accuracy</strong></td>
                <td style={styles.td}>95%</td>
                <td style={styles.td}>93%</td>
                <td style={styles.td}>Comparable High Quality</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* DPDP Act Audit Grid */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>🔒 DPDP Act Data Privacy & Audit Trail</h3>
        <div style={styles.auditGrid}>
          <div style={styles.auditCard}>
            <div style={{ fontSize: '1.4rem', marginBottom: 8 }}>📜 Explicit Informed Consent</div>
            <p style={styles.auditText}>
              User consent is recorded before every query and document transfer. No automated submissions take place without explicit button click confirmation.
            </p>
          </div>
          <div style={styles.auditCard}>
            <div style={{ fontSize: '1.4rem', marginBottom: 8 }}>🔐 Client-Side AES-256 Encryption</div>
            <p style={styles.auditText}>
              Documents in DocLocker are encrypted using AES-256 before cloud storage, accessible exclusively with user keys.
            </p>
          </div>
          <div style={styles.auditCard}>
            <div style={{ fontSize: '1.4rem', marginBottom: 8 }}>❌ Right to Deletion & Erasure</div>
            <p style={styles.auditText}>
              Under DPDP Section 12, claimants can trigger full document vault purge at any time with one click.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: {
    padding: '32px clamp(20px, 5vw, 64px)',
    maxWidth: 1200,
    margin: '0 auto',
  },
  headerBox: { marginBottom: 28 },
  title: { margin: 0, fontSize: '1.6rem', color: 'var(--heading)' },
  sub: { margin: '4px 0 0', color: 'var(--ink-soft)', fontSize: '0.92rem' },
  section: {
    background: 'var(--paper-raised)',
    border: '1px solid var(--line)',
    borderRadius: 'var(--radius-md)',
    padding: 24,
    marginBottom: 28,
  },
  sectionTitle: { margin: '0 0 12px', fontSize: '1.15rem', color: 'var(--heading)' },
  tableWrap: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse', marginTop: 8 },
  th: {
    background: 'var(--paper)',
    borderBottom: '2px solid var(--line)',
    padding: '12px 14px',
    textAlign: 'left',
    fontSize: '0.85rem',
    color: 'var(--heading)',
  },
  td: {
    borderBottom: '1px solid var(--line)',
    padding: '12px 14px',
    fontSize: '0.88rem',
    color: 'var(--ink)',
  },
  tdGreen: {
    borderBottom: '1px solid var(--line)',
    padding: '12px 14px',
    fontSize: '0.88rem',
    color: 'var(--teal-deep)',
    fontWeight: 600,
  },
  auditGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: 16,
    marginTop: 16,
  },
  auditCard: {
    background: 'var(--paper)',
    border: '1px solid var(--line)',
    borderRadius: 'var(--radius-sm)',
    padding: 16,
  },
  auditText: { margin: 0, fontSize: '0.85rem', color: 'var(--ink-soft)', lineHeight: 1.4 },
}
