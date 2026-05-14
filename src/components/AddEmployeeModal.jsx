import { useState } from 'react'
import Modal, { FormField, FormInput, FormSelect, FormRow, ModalActions } from './Modal'

const EMPTY = { name:'', email:'', dept:'', role:'', manager:'', level:'L4', location:'', type:'Full-time', salary:'', startDate:'' }

export default function AddEmployeeModal({ open, onClose, onAdd }) {
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  const set = (k, v) => setForm(p => ({ ...p, [k]:v }))

  const handleSave = async () => {
    if (!form.name || !form.email || !form.dept || !form.role) return
    setSaving(true)
    await new Promise(r => setTimeout(r, 600))
    onAdd?.({ ...form, id: Date.now(), initials: form.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase(), status:'Active', tenure:'0d', risk:'Low' })
    setForm(EMPTY)
    setSaving(false)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Add New Employee" width={540}>
      <FormRow>
        <FormField label="Full Name" required>
          <FormInput placeholder="Priya Sharma" value={form.name} onChange={e=>set('name',e.target.value)}/>
        </FormField>
        <FormField label="Work Email" required>
          <FormInput type="email" placeholder="priya@company.com" value={form.email} onChange={e=>set('email',e.target.value)}/>
        </FormField>
      </FormRow>
      <FormRow>
        <FormField label="Department" required>
          <FormSelect value={form.dept} onChange={e=>set('dept',e.target.value)}>
            <option value="">Select department</option>
            {['Engineering','Product','Sales','HR','Finance','Operations','Design','Data'].map(d=><option key={d}>{d}</option>)}
          </FormSelect>
        </FormField>
        <FormField label="Job Title" required>
          <FormInput placeholder="Software Engineer" value={form.role} onChange={e=>set('role',e.target.value)}/>
        </FormField>
      </FormRow>
      <FormRow>
        <FormField label="Manager">
          <FormInput placeholder="Ankit R" value={form.manager} onChange={e=>set('manager',e.target.value)}/>
        </FormField>
        <FormField label="Level">
          <FormSelect value={form.level} onChange={e=>set('level',e.target.value)}>
            {['L1','L2','L3','L4','L5','L6','L7','L8'].map(l=><option key={l}>{l}</option>)}
          </FormSelect>
        </FormField>
      </FormRow>
      <FormRow>
        <FormField label="Employment Type">
          <FormSelect value={form.type} onChange={e=>set('type',e.target.value)}>
            {['Full-time','Part-time','Contract','Intern'].map(t=><option key={t}>{t}</option>)}
          </FormSelect>
        </FormField>
        <FormField label="Location">
          <FormInput placeholder="Bengaluru / Remote" value={form.location} onChange={e=>set('location',e.target.value)}/>
        </FormField>
      </FormRow>
      <FormRow>
        <FormField label="Annual CTC (₹)">
          <FormInput placeholder="2800000" type="number" value={form.salary} onChange={e=>set('salary',e.target.value)}/>
        </FormField>
        <FormField label="Start Date">
          <FormInput type="date" value={form.startDate} onChange={e=>set('startDate',e.target.value)}/>
        </FormField>
      </FormRow>
      <ModalActions onCancel={onClose} onConfirm={handleSave} confirmLabel="Add Employee" loading={saving}/>
    </Modal>
  )
}
