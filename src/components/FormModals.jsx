import { useState } from 'react'
import Modal, { FormField, FormInput, FormSelect, FormRow, ModalActions } from './Modal'

// ── Add Task Modal ─────────────────────────────────────────────
export function AddTaskModal({ open, onClose, onAdd }) {
  const [form, setForm] = useState({ title:'', assignee:'', due:'', priority:'medium', stage:'todo', description:'' })
  const [saving, setSaving] = useState(false)
  const set = (k,v) => setForm(p=>({...p,[k]:v}))

  const handleSave = async () => {
    if (!form.title || !form.assignee) return
    setSaving(true)
    await new Promise(r=>setTimeout(r,500))
    onAdd?.({ ...form, id: Date.now() })
    setForm({ title:'', assignee:'', due:'', priority:'medium', stage:'todo', description:'' })
    setSaving(false)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Create New Task" width={480}>
      <FormField label="Task Title" required>
        <FormInput placeholder="e.g. Prepare Q2 payroll report" value={form.title} onChange={e=>set('title',e.target.value)}/>
      </FormField>
      <FormField label="Description">
        <textarea
          className="input-field"
          rows={3}
          placeholder="Add details about this task…"
          style={{ resize:'vertical', minHeight:80 }}
          value={form.description}
          onChange={e=>set('description',e.target.value)}
        />
      </FormField>
      <FormRow>
        <FormField label="Assigned To" required>
          <FormInput placeholder="Priya S / HR Team" value={form.assignee} onChange={e=>set('assignee',e.target.value)}/>
        </FormField>
        <FormField label="Due Date">
          <FormInput type="date" value={form.due} onChange={e=>set('due',e.target.value)}/>
        </FormField>
      </FormRow>
      <FormRow>
        <FormField label="Priority">
          <FormSelect value={form.priority} onChange={e=>set('priority',e.target.value)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </FormSelect>
        </FormField>
        <FormField label="Stage">
          <FormSelect value={form.stage} onChange={e=>set('stage',e.target.value)}>
            <option value="todo">To Do</option>
            <option value="inprogress">In Progress</option>
            <option value="review">In Review</option>
            <option value="done">Done</option>
          </FormSelect>
        </FormField>
      </FormRow>
      <ModalActions onCancel={onClose} onConfirm={handleSave} confirmLabel="Create Task" loading={saving}/>
    </Modal>
  )
}

// ── Add Job Modal ──────────────────────────────────────────────
export function AddJobModal({ open, onClose, onAdd }) {
  const [form, setForm] = useState({ title:'', dept:'', location:'', type:'Full-time', salary:'', description:'', openings:1, remote:false })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const set = (k,v) => setForm(p=>({...p,[k]:v}))

  const handleSave = async () => {
    if (!form.title || !form.dept) {
      setError('Job title and department are required.')
      return
    }

    setSaving(true)
    setError('')

    try {
      await onAdd?.(form)
      setForm({ title:'', dept:'', location:'', type:'Full-time', salary:'', description:'', openings:1, remote:false })
      onClose()
    } catch (err) {
      setError(err?.message || 'Could not post this job right now.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Post New Job" width={500}>
      <FormField label="Job Title" required>
        <FormInput placeholder="Senior Software Engineer" value={form.title} onChange={e=>set('title',e.target.value)}/>
      </FormField>
      <FormRow>
        <FormField label="Department" required>
          <FormSelect value={form.dept} onChange={e=>set('dept',e.target.value)}>
            <option value="">Select department</option>
            {['Engineering','Product','Sales','HR','Finance','Operations','Design','Data'].map(d=><option key={d}>{d}</option>)}
          </FormSelect>
        </FormField>
        <FormField label="Employment Type">
          <FormSelect value={form.type} onChange={e=>set('type',e.target.value)}>
            {['Full-time','Part-time','Contract','Intern'].map(t=><option key={t}>{t}</option>)}
          </FormSelect>
        </FormField>
      </FormRow>
      <FormRow>
        <FormField label="Location">
          <FormInput placeholder="Bengaluru / Remote" value={form.location} onChange={e=>set('location',e.target.value)}/>
        </FormField>
        <FormField label="Salary / CTC Range">
          <FormInput placeholder="₹28–40 LPA" value={form.salary} onChange={e=>set('salary',e.target.value)}/>
        </FormField>
      </FormRow>
      <FormRow>
        <FormField label="Number of Openings">
          <FormInput type="number" min="1" value={form.openings} onChange={e=>set('openings',parseInt(e.target.value)||1)}/>
        </FormField>
        <FormField label="Remote Eligible?">
          <FormSelect value={form.remote.toString()} onChange={e=>set('remote',e.target.value==='true')}>
            <option value="false">No</option>
            <option value="true">Yes</option>
          </FormSelect>
        </FormField>
      </FormRow>
      <FormField label="Job Description">
        <textarea
          className="input-field"
          rows={4}
          placeholder="Describe the role, responsibilities, and requirements…"
          style={{ resize:'vertical', minHeight:90 }}
          value={form.description}
          onChange={e=>set('description',e.target.value)}
        />
      </FormField>
      {error && (
        <div style={{marginTop:2,fontSize:12,color:'var(--danger)'}}>{error}</div>
      )}
      <ModalActions onCancel={onClose} onConfirm={handleSave} confirmLabel="Post Job" loading={saving}/>
    </Modal>
  )
}

// ── Submit Work Modal ──────────────────────────────────────────
export function AddSubmissionModal({ open, onClose, onAdd }) {
  const [form, setForm] = useState({ title:'', type:'Document', reviewer:'', notes:'' })
  const [saving, setSaving] = useState(false)
  const set = (k,v) => setForm(p=>({...p,[k]:v}))

  const handleSave = async () => {
    if (!form.title || !form.reviewer) return
    setSaving(true)
    await new Promise(r=>setTimeout(r,500))
    onAdd?.({ ...form, id: Date.now(), employee:'Me', submitted:'Today', status:'Pending', aiScore: Math.floor(Math.random()*20)+78 })
    setForm({ title:'', type:'Document', reviewer:'', notes:'' })
    setSaving(false)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="New Submission" width={460}>
      <FormField label="Title" required>
        <FormInput placeholder="e.g. Q2 Strategy Document" value={form.title} onChange={e=>set('title',e.target.value)}/>
      </FormField>
      <FormRow>
        <FormField label="Type">
          <FormSelect value={form.type} onChange={e=>set('type',e.target.value)}>
            {['Document','Report','Code Review','Design','Presentation'].map(t=><option key={t}>{t}</option>)}
          </FormSelect>
        </FormField>
        <FormField label="Reviewer" required>
          <FormInput placeholder="Manager name" value={form.reviewer} onChange={e=>set('reviewer',e.target.value)}/>
        </FormField>
      </FormRow>
      <FormField label="Notes">
        <textarea
          className="input-field"
          rows={3}
          style={{ resize:'vertical' }}
          placeholder="Add context for your reviewer…"
          value={form.notes}
          onChange={e=>set('notes',e.target.value)}
        />
      </FormField>
      <ModalActions onCancel={onClose} onConfirm={handleSave} confirmLabel="Submit" loading={saving}/>
    </Modal>
  )
}
