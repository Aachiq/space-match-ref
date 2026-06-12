'use client';

import { useState, useRef } from 'react';
import { Building2, Pencil, X, Check, Upload, Loader2, Globe, Phone, Mail, MapPin } from 'lucide-react';
import { companyProfileService, CompanyProfile } from '@/services/companyProfile.service';

const SIZE_OPTIONS = ['1-10', '11-50', '51-200', '201-500', '500+'];

interface Props {
  data: CompanyProfile;
  onUpdate: (updated: CompanyProfile) => void;
}

export default function CompanyOverview({ data, onUpdate }: Props) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<CompanyProfile>({ ...data });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const startEdit = () => {
    setForm({ ...data });
    setErrors({});
    setMessage(null);
    setEditing(true);
  };

  const cancel = () => {
    setEditing(false);
    setErrors({});
  };

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Company name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email format';
    if (form.website && !/^https?:\/\/.+/.test(form.website)) e.website = 'URL must start with http:// or https://';
    if (form.phone && !/^[+\d\s()-]{7,20}$/.test(form.phone)) e.phone = 'Invalid phone number';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = async () => {
    if (!validate()) return;
    setSaving(true);
    setMessage(null);
    try {
      const updated = await companyProfileService.updateCompanyProfile(form);
      onUpdate(updated);
      setEditing(false);
      setMessage({ type: 'success', text: 'Company profile updated successfully' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to save' });
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setErrors((p) => ({ ...p, logo: 'File must be under 2MB' }));
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((p) => ({ ...p, logo_url: reader.result as string }));
      setErrors((p) => { const { logo, ...rest } = p; return rest; });
    };
    reader.readAsDataURL(file);
  };

  const set = (field: keyof CompanyProfile, value: string) => {
    setForm((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => { const { [field]: _, ...rest } = p; return rest; });
  };

  const Field = ({ label, field, type = 'text', icon: Icon }: { label: string; field: keyof CompanyProfile; type?: string; icon?: any }) => (
    <div>
      <label className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
      {editing ? (
        <div>
          <input
            type={type}
            value={(form[field] as string) || ''}
            onChange={(e) => set(field, e.target.value)}
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black/10 ${errors[field] ? 'border-red-400' : 'border-gray-300'}`}
          />
          {errors[field] && <p className="text-red-500 text-xs mt-1">{errors[field]}</p>}
        </div>
      ) : (
        <div className="flex items-center gap-2 text-sm text-gray-900">
          {Icon && <Icon className="w-4 h-4 text-gray-400" />}
          <span>{(data[field] as string) || 'N/A'}</span>
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <Building2 className="w-5 h-5 text-gray-700" />
          <h3 className="text-lg font-semibold text-gray-900">Company Overview</h3>
        </div>
        {!editing ? (
          <button onClick={startEdit} className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-black transition-colors">
            <Pencil className="w-4 h-4" /> Edit
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button onClick={cancel} disabled={saving} className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:text-black border border-gray-300 rounded-lg transition-colors">
              <X className="w-4 h-4" /> Cancel
            </button>
            <button onClick={save} disabled={saving} className="flex items-center gap-1 px-3 py-1.5 text-sm text-white bg-black hover:bg-gray-800 rounded-lg transition-colors disabled:opacity-50">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        )}
      </div>

      {message && (
        <div className={`mx-6 mt-4 px-4 py-2 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <div className="p-6">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex-shrink-0">
            <label className="block text-sm font-medium text-gray-600 mb-2">Logo</label>
            <div className="w-28 h-28 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50 relative group">
              {(editing ? form.logo_url : data.logo_url) ? (
                <img src={(editing ? form.logo_url : data.logo_url)!} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <Building2 className="w-10 h-10 text-gray-300" />
              )}
              {editing && (
                <button
                  onClick={() => fileRef.current?.click()}
                  className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Upload className="w-5 h-5 text-white" />
                </button>
              )}
            </div>
            {errors.logo && <p className="text-red-500 text-xs mt-1">{errors.logo}</p>}
            <input ref={fileRef} type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
          </div>

          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-5">
            <Field label="Company Name" field="name" />
            <Field label="Industry" field="industry" />
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Company Size</label>
              {editing ? (
                <select
                  value={form.size || ''}
                  onChange={(e) => set('size', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black/10"
                >
                  <option value="">Select size</option>
                  {SIZE_OPTIONS.map((s) => <option key={s} value={s}>{s} employees</option>)}
                </select>
              ) : (
                <p className="text-sm text-gray-900">{data.size ? `${data.size} employees` : 'N/A'}</p>
              )}
            </div>
            <Field label="Website" field="website" type="url" icon={Globe} />
            <Field label="Phone" field="phone" type="tel" icon={Phone} />
            <Field label="Email" field="email" type="email" icon={Mail} />
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Address</label>
              {editing ? (
                <input
                  value={form.address || ''}
                  onChange={(e) => set('address', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black/10"
                />
              ) : (
                <div className="flex items-center gap-2 text-sm text-gray-900">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span>{data.address || 'N/A'}</span>
                </div>
              )}
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Description</label>
              {editing ? (
                <textarea
                  value={form.description || ''}
                  onChange={(e) => set('description', e.target.value)}
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black/10 resize-none"
                />
              ) : (
                <p className="text-sm text-gray-900">{data.description || 'N/A'}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
