import { useState } from 'react'

export default function FamilyTree({ t }) {
  const [members, setMembers] = useState([
    {
      id: 'MEM-1',
      name: 'Rameshwar Padwal',
      relation: 'Primary Account Holder',
      allocation: '100% Original',
      status: 'Verified (Death Cert On Record)',
      isPrimary: true,
      parentId: null,
    },
    {
      id: 'MEM-2',
      name: 'Sunita Padwal',
      relation: 'Spouse / Class-I Legal Heir',
      allocation: '50% Claim Share',
      status: 'Verified (PAN + Aadhaar)',
      isPrimary: false,
      parentId: 'MEM-1',
    },
    {
      id: 'MEM-3',
      name: 'Pratyusha Padwal',
      relation: 'Daughter / Registered Nominee',
      allocation: '50% Claim Share',
      status: 'Verified (DocLocker Linked)',
      isPrimary: false,
      parentId: 'MEM-1',
    },
  ])

  const [addModalOpen, setAddModalOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newRelation, setNewRelation] = useState('Spouse / Class-I Legal Heir')
  const [newAllocation, setNewAllocation] = useState('25%')
  const [parentId, setParentId] = useState('MEM-1')

  const openAddMember = (parent) => {
    setParentId(parent.id)
    setNewRelation('Son / Class-I Legal Heir')
    setAddModalOpen(true)
  }

  const handleAddMember = (e) => {
    e.preventDefault()
    if (!newName.trim()) return
    const newM = {
      id: `MEM-${Date.now()}`,
      name: newName,
      relation: newRelation,
      allocation: newAllocation,
      status: 'Pending Document Verification',
      isPrimary: false,
      parentId,
    }
    setMembers((prev) => [...prev, newM])
    setNewName('')
    setAddModalOpen(false)
  }

  const handleDeleteMember = (id, memberName) => {
    if (
      window.confirm(t.treeDeleteConfirm(memberName))
    ) {
      setMembers((prev) => {
        const removed = new Set([id])
        let changed = true
        while (changed) {
          changed = false
          prev.forEach((member) => {
            if (removed.has(member.parentId) && !removed.has(member.id)) {
              removed.add(member.id)
              changed = true
            }
          })
        }
        return prev.filter((member) => !removed.has(member.id))
      })
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.headerBox}>
        <div>
          <h2 style={styles.title}>{t.familyTreeTitle}</h2>
          <p style={styles.sub}>{t.familyTreeSub}</p>
        </div>
        <button style={styles.addBtn} onClick={() => openAddMember(members.find((m) => m.isPrimary))}>
          + {t.addFamilyMember}
        </button>
      </div>

      {/* Visual Family Graph Hierarchy */}
      <div style={styles.treeSection}>
        <h3 style={styles.sectionHeader}>🌳 {t.familyTreeSection}</h3>

        <div style={styles.treeGraph}>
          <FamilyBranch
            member={members.find((m) => m.isPrimary)}
            members={members}
            depth={0}
            onAdd={openAddMember}
            onDelete={handleDeleteMember}
            t={t}
          />
        </div>
      </div>

      {/* AI Investment Advice for Heirs */}
      <div style={styles.aiAdviceBox}>
        <div style={styles.aiAdviceHeader}>
          <span style={{ fontSize: '1.5rem' }}>🤖</span>
          <div>
            <h3 style={{ margin: 0, color: 'var(--heading)' }}>
              {t.heirAdviceTitle}
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: '0.85rem', color: 'var(--ink-soft)' }}>
              {t.investmentAdvice}
            </p>
          </div>
        </div>

        <div style={styles.adviceGrid}>
          <div style={styles.adviceCard}>
            <h4 style={styles.adviceTitle}>{t.sgb}</h4>
            <p style={styles.adviceDesc}>
              {t.adviceSgb}
            </p>
          </div>
          <div style={styles.adviceCard}>
            <h4 style={styles.adviceTitle}>{t.scss}</h4>
            <p style={styles.adviceDesc}>
              {t.adviceScss}
            </p>
          </div>
          <div style={styles.adviceCard}>
            <h4 style={styles.adviceTitle}>{t.indexFunds}</h4>
            <p style={styles.adviceDesc}>
              {t.adviceIndex}
            </p>
          </div>
        </div>
      </div>

      {/* Add Member Modal */}
      {addModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3>{t.registerHeir || 'Register Legal Heir / Nominee'}</h3>
            <form onSubmit={handleAddMember}>
              <div style={{ marginBottom: 14 }}>
                <label style={styles.label}>{t.addAsChildOf}</label>
                <select value={parentId} onChange={(e) => setParentId(e.target.value)} style={styles.input}>
                  {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
                </select>
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={styles.label}>{t.memberName}</label>
                <input
                  type="text"
                  required
                  placeholder={t.namePlaceholder}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  style={styles.input}
                />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={styles.label}>{t.relationToHolder}</label>
                <select
                  value={newRelation}
                  onChange={(e) => setNewRelation(e.target.value)}
                  style={styles.input}
                >
                  <option value="Spouse / Class-I Legal Heir">{t.spouse}</option>
                  <option value="Son / Class-I Legal Heir">{t.son}</option>
                  <option value="Daughter / Registered Nominee">{t.daughter}</option>
                  <option value="Grandchild / Legal Heir">{t.grandchild}</option>
                  <option value="Other Family Member">{t.otherFamilyMember}</option>
                  <option value="Legal Nominee">{t.nominee}</option>
                </select>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={styles.label}>{t.allocationShare}</label>
                <input
                  type="text"
                  placeholder={t.allocationPlaceholder}
                  value={newAllocation}
                  onChange={(e) => setNewAllocation(e.target.value)}
                  style={styles.input}
                />
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  style={styles.cancelBtn}
                >
                  {t.cancel}
                </button>
                <button type="submit" style={styles.addBtn}>
                  {t.registerHeir}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function FamilyBranch({ member, members, depth, onAdd, onDelete, t }) {
  if (!member) return null
  const children = members.filter((candidate) => candidate.parentId === member.id)
  const isRoot = depth === 0
  const relationLabel = {
    'Spouse / Class-I Legal Heir': t.spouse,
    'Son / Class-I Legal Heir': t.son,
    'Daughter / Registered Nominee': t.daughter,
    'Grandchild / Legal Heir': t.grandchild,
    'Other Family Member': t.otherFamilyMember,
    'Legal Nominee': t.nominee,
    'Primary Account Holder': t.primaryHolder,
  }[member.relation] || member.relation
  const statusLabel = {
    'Verified (Death Cert On Record)': t.primaryDeceased,
    'Verified (PAN + Aadhaar)': t.verifiedIdentity,
    'Verified (DocLocker Linked)': t.verifiedLocker,
    'Pending Document Verification': t.pendingVerification,
  }[member.status] || member.status
  const allocation = member.allocation === '100% Original' ? t.originalAllocation : member.allocation === '50% Claim Share' ? t.claimShare : member.allocation

  return (
    <div style={styles.branch}>
      <div style={isRoot ? styles.primaryNode : styles.heirCard}>
        <div style={styles.cardTop}>
          <div style={isRoot ? styles.nodeBadge : styles.heirBadge}>
            {isRoot ? t.primaryHolder : `${relationLabel} · ${t.level} ${depth}`}
          </div>
          {!isRoot && (
            <button onClick={() => onDelete(member.id, member.name)} style={styles.deleteNomineeBtn} title={t.delete}>
              🗑️ {t.delete}
            </button>
          )}
        </div>
        <h4 style={styles.nodeName}>{member.name}{isRoot ? ` ${t.deceasedHolder}` : ''}</h4>
        {!isRoot && <p style={styles.allocationText}>{t.entitlement}: {allocation}</p>}
        <p style={styles.nodeSub}>{statusLabel}</p>
        <button onClick={() => onAdd(member)} style={styles.addChildBtn}>+ {t.addChild || 'Add child'}</button>
      </div>
      {children.length > 0 && (
        <>
          <div style={styles.branchConnector} />
          <div style={styles.childrenRow}>
            {children.map((child) => (
              <FamilyBranch key={child.id} member={child} members={members} depth={depth + 1} onAdd={onAdd} onDelete={onDelete} t={t} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

const styles = {
  container: {
    padding: '32px clamp(20px, 5vw, 64px)',
    maxWidth: 1200,
    margin: '0 auto',
  },
  headerBox: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 16,
    marginBottom: 28,
    flexWrap: 'wrap',
  },
  title: { margin: 0, fontSize: '1.6rem', color: 'var(--heading)' },
  sub: { margin: '4px 0 0', color: 'var(--ink-soft)', fontSize: '0.92rem' },
  addBtn: {
    background: 'var(--teal-mid)',
    color: '#fff',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    padding: '10px 18px',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  treeSection: {
    background: 'var(--paper-raised)',
    border: '1px solid var(--line)',
    borderRadius: 'var(--radius-md)',
    padding: 28,
    marginBottom: 32,
  },
  sectionHeader: { margin: '0 0 20px', fontSize: '1.2rem', color: 'var(--heading)' },
  treeGraph: { display: 'flex', flexDirection: 'column', alignItems: 'center', overflowX: 'auto', padding: '4px 0 12px' },
  branch: { display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' },
  primaryNode: {
    background: 'var(--teal-pale)',
    border: '2px solid var(--teal-mid)',
    borderRadius: 'var(--radius-md)',
    padding: '16px 24px',
    textAlign: 'center',
    minWidth: 260,
  },
  nodeBadge: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    fontWeight: 700,
    color: 'var(--teal-deep)',
    marginBottom: 4,
  },
  nodeName: { margin: '0 0 4px', fontSize: '1.05rem', color: 'var(--heading)' },
  nodeSub: { margin: 0, fontSize: '0.8rem', color: 'var(--ink-soft)' },
  connectorLine: {
    width: 2,
    height: 32,
    background: 'var(--teal-mid)',
    margin: '8px 0',
  },
  childrenRow: {
    display: 'flex',
    gap: 24,
    flexWrap: 'wrap',
    justifyContent: 'center',
    width: '100%',
    alignItems: 'flex-start',
  },
  branchConnector: { width: 2, height: 24, background: 'var(--teal-mid)' },
  heirCard: {
    background: 'var(--paper)',
    border: '1px solid var(--line)',
    borderRadius: 'var(--radius-md)',
    padding: '16px 20px',
    minWidth: 240,
    flex: 1,
    maxWidth: 320,
    boxSizing: 'border-box',
  },
  heirBadge: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--gold)',
    marginBottom: 6,
  },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  addChildBtn: { marginTop: 12, background: 'var(--teal-pale)', color: 'var(--teal-deep)', border: '1px solid var(--teal-mid)', borderRadius: 'var(--radius-sm)', padding: '6px 10px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' },
  deleteNomineeBtn: {
    background: '#fff5f5',
    color: '#c5221f',
    border: '1px solid #f87171',
    borderRadius: 'var(--radius-sm)',
    padding: '2px 6px',
    fontSize: '0.72rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  allocationText: {
    margin: '6px 0',
    fontSize: '0.88rem',
    fontWeight: 600,
    color: 'var(--teal-deep)',
  },
  aiAdviceBox: {
    background: 'var(--paper-raised)',
    border: '1px solid var(--line)',
    borderRadius: 'var(--radius-md)',
    padding: 24,
  },
  aiAdviceHeader: { display: 'flex', gap: 14, alignItems: 'center', marginBottom: 20 },
  adviceGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: 16,
  },
  adviceCard: {
    background: 'var(--paper)',
    border: '1px solid var(--line)',
    borderRadius: 'var(--radius-sm)',
    padding: 16,
  },
  adviceTitle: { margin: '0 0 8px', fontSize: '0.98rem', color: 'var(--teal-deep)' },
  adviceDesc: { margin: 0, fontSize: '0.85rem', color: 'var(--ink-soft)', lineHeight: 1.4 },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    background: 'var(--paper-raised)',
    padding: 28,
    borderRadius: 'var(--radius-md)',
    width: '90%',
    maxWidth: 480,
  },
  label: { display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 },
  input: {
    width: '100%',
    padding: '9px 12px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--line)',
    background: 'var(--paper)',
    boxSizing: 'border-box',
  },
  cancelBtn: {
    background: 'transparent',
    border: '1px solid var(--line)',
    padding: '8px 16px',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
  },
}
