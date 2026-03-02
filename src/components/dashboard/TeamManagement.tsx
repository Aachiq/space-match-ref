'use client';

import { useState } from 'react';
import { Users, Plus, Pencil, Trash2, X, Check, Loader2, AlertTriangle } from 'lucide-react';
import { companyProfileService, TeamMember } from '@/services/companyProfile.service';

const ROLE_OPTIONS: TeamMember['role'][] = ['admin', 'manager', 'designer', 'vendor', 'customer'];

const ROLE_COLORS: Record<string, string> = {
  admin: 'bg-red-100 text-red-700',
  manager: 'bg-amber-100 text-amber-700',
  designer: 'bg-blue-100 text-blue-700',
  vendor: 'bg-green-100 text-green-700',
  customer: 'bg-gray-100 text-gray-700',
};

interface Props {
  members: TeamMember[];
  onUpdate: (members: TeamMember[]) => void;
}

const emptyMember = { name: '', email: '', role: 'customer' as TeamMember['role'] };

export default function TeamManagement({ members, onUpdate }: Props) {
  const [adding, setAdding] = useState(false);
  const [newMember, setNewMember] = useState(emptyMember);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(emptyMember);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const validate = (data: typeof emptyMember, prefix = ''): boolean => {
    const e: Record<string, string> = {};
    if (!data.name.trim()) e[prefix + 'name'] = 'Name is required';
    if (!data.email.trim()) e[prefix + 'email'] = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) e[prefix + 'email'] = 'Invalid email';
    if (!data.role) e[prefix + 'role'] = 'Role is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const addMember = async () => {
    if (!validate(newMember, 'new_')) return;
    setLoading('add');
    setMessage(null);
    try {
      const added = await companyProfileService.addTeamMember(newMember);
      onUpdate([...members, added]);
      setNewMember(emptyMember);
      setAdding(false);
      setMessage({ type: 'success', text: 'Team member added successfully' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to add member' });
    } finally {
      setLoading(null);
    }
  };

  const startEdit = (m: TeamMember) => {
    setEditingId(m.id);
    setEditForm({ name: m.name, email: m.email, role: m.role });
    setErrors({});
    setMessage(null);
  };

  const saveEdit = async () => {
    if (!editingId || !validate(editForm, 'edit_')) return;
    setLoading(editingId);
    setMessage(null);
    try {
      const updated = await companyProfileService.updateTeamMember(editingId, editForm);
      onUpdate(members.map((m) => (m.id === editingId ? { ...m, ...updated } : m)));
      setEditingId(null);
      setMessage({ type: 'success', text: 'Team member updated successfully' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to update member' });
    } finally {
      setLoading(null);
    }
  };

  const removeMember = async (id: string) => {
    setLoading(id);
    setMessage(null);
    try {
      await companyProfileService.removeTeamMember(id);
      onUpdate(members.filter((m) => m.id !== id));
      setDeleteConfirm(null);
      setMessage({ type: 'success', text: 'Team member removed' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to remove member' });
    } finally {
      setLoading(null);
    }
  };

  const InputCell = ({ value, field, prefix, onChange }: { value: string; field: string; prefix: string; onChange: (v: string) => void }) => (
    <div>
      <input
        type={field === 'email' ? 'email' : 'text'}
        value={value}
        onChange={(e) => { onChange(e.target.value); if (errors[prefix + field]) setErrors((p) => { const { [prefix + field]: _, ...rest } = p; return rest; }); }}
        placeholder={field === 'name' ? 'Full name' : 'email@example.com'}
        className={`w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-black/10 ${errors[prefix + field] ? 'border-red-400' : 'border-gray-300'}`}
      />
      {errors[prefix + field] && <p className="text-red-500 text-xs mt-0.5">{errors[prefix + field]}</p>}
    </div>
  );

  const RoleSelect = ({ value, onChange, error }: { value: string; onChange: (v: TeamMember['role']) => void; error?: string }) => (
    <div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as TeamMember['role'])}
        className={`w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-black/10 ${error ? 'border-red-400' : 'border-gray-300'}`}
      >
        {ROLE_OPTIONS.map((r) => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
      </select>
      {error && <p className="text-red-500 text-xs mt-0.5">{error}</p>}
    </div>
  );

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <Users className="w-5 h-5 text-gray-700" />
          <h3 className="text-lg font-semibold text-gray-900">Team Management</h3>
          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{members.length} members</span>
        </div>
        {!adding && (
          <button onClick={() => { setAdding(true); setErrors({}); setMessage(null); }} className="flex items-center gap-1.5 text-sm text-white bg-black hover:bg-gray-800 px-3 py-1.5 rounded-lg transition-colors">
            <Plus className="w-4 h-4" /> Add Member
          </button>
        )}
      </div>

      {message && (
        <div className={`mx-6 mt-4 px-4 py-2 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <div className="p-6">
        {adding && (
          <div className="mb-4 p-4 border border-gray-200 rounded-xl bg-gray-50">
            <p className="text-sm font-medium text-gray-700 mb-3">New Team Member</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <InputCell value={newMember.name} field="name" prefix="new_" onChange={(v) => setNewMember((p) => ({ ...p, name: v }))} />
              <InputCell value={newMember.email} field="email" prefix="new_" onChange={(v) => setNewMember((p) => ({ ...p, email: v }))} />
              <RoleSelect value={newMember.role} onChange={(v) => setNewMember((p) => ({ ...p, role: v }))} error={errors.new_role} />
            </div>
            <div className="flex justify-end gap-2 mt-3">
              <button onClick={() => { setAdding(false); setNewMember(emptyMember); setErrors({}); }} className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:text-black border border-gray-300 rounded-lg transition-colors">
                <X className="w-4 h-4" /> Cancel
              </button>
              <button onClick={addMember} disabled={loading === 'add'} className="flex items-center gap-1 px-3 py-1.5 text-sm text-white bg-black hover:bg-gray-800 rounded-lg transition-colors disabled:opacity-50">
                {loading === 'add' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {loading === 'add' ? 'Adding...' : 'Add'}
              </button>
            </div>
          </div>
        )}

        {members.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <Users className="w-10 h-10 mx-auto mb-2" />
            <p className="text-sm">No team members yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {members.map((m) => (
              <div key={m.id} className="py-3 first:pt-0 last:pb-0">
                {editingId === m.id ? (
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_140px_auto] gap-3 items-start">
                    <InputCell value={editForm.name} field="name" prefix="edit_" onChange={(v) => setEditForm((p) => ({ ...p, name: v }))} />
                    <InputCell value={editForm.email} field="email" prefix="edit_" onChange={(v) => setEditForm((p) => ({ ...p, email: v }))} />
                    <RoleSelect value={editForm.role} onChange={(v) => setEditForm((p) => ({ ...p, role: v }))} error={errors.edit_role} />
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => setEditingId(null)} className="p-1.5 text-gray-500 hover:text-black transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                      <button onClick={saveEdit} disabled={loading === m.id} className="p-1.5 text-green-600 hover:text-green-700 transition-colors disabled:opacity-50">
                        {loading === m.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-sm font-medium text-gray-600">
                        {m.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{m.name}</p>
                        <p className="text-xs text-gray-500">{m.email}</p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ROLE_COLORS[m.role] || ROLE_COLORS.customer}`}>
                        {m.role.charAt(0).toUpperCase() + m.role.slice(1)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {deleteConfirm === m.id ? (
                        <div className="flex items-center gap-2 bg-red-50 px-3 py-1.5 rounded-lg">
                          <AlertTriangle className="w-4 h-4 text-red-500" />
                          <span className="text-xs text-red-700">Remove?</span>
                          <button onClick={() => removeMember(m.id)} disabled={loading === m.id} className="text-xs text-red-600 font-medium hover:underline disabled:opacity-50">
                            {loading === m.id ? 'Removing...' : 'Yes'}
                          </button>
                          <button onClick={() => setDeleteConfirm(null)} className="text-xs text-gray-500 hover:underline">No</button>
                        </div>
                      ) : (
                        <>
                          <button onClick={() => startEdit(m)} className="p-1.5 text-gray-400 hover:text-black transition-colors">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button onClick={() => setDeleteConfirm(m.id)} className="p-1.5 text-gray-400 hover:text-red-500 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
