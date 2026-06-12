'use client';

import { useState, useRef } from 'react';
import { Palette, Pencil, X, Check, Upload, Loader2 } from 'lucide-react';
import { companyProfileService, BrandingSettings as BrandingSettingsType } from '@/services/companyProfile.service';

interface Props {
  data: BrandingSettingsType;
  onUpdate: (updated: BrandingSettingsType) => void;
}

export default function BrandingSettings({ data, onUpdate }: Props) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<BrandingSettingsType>({ ...data });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const faviconRef = useRef<HTMLInputElement>(null);

  const startEdit = () => {
    setForm({ ...data });
    setMessage(null);
    setEditing(true);
  };

  const cancel = () => setEditing(false);

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const updated = await companyProfileService.updateBrandingSettings(form);
      onUpdate(updated);
      setEditing(false);
      setMessage({ type: 'success', text: 'Branding settings updated successfully' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to save' });
    } finally {
      setSaving(false);
    }
  };

  const handleFaviconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setMessage({ type: 'error', text: 'Favicon must be under 1MB' });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setForm((p) => ({ ...p, favicon_url: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const ColorPicker = ({ label, field }: { label: string; field: 'primary_color' | 'secondary_color' }) => (
    <div>
      <label className="block text-sm font-medium text-gray-600 mb-2">{label}</label>
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-lg border border-gray-300 flex-shrink-0"
          style={{ backgroundColor: editing ? form[field] : data[field] }}
        />
        {editing ? (
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={form[field] || '#000000'}
              onChange={(e) => setForm((p) => ({ ...p, [field]: e.target.value }))}
              className="w-8 h-8 border-0 p-0 cursor-pointer"
            />
            <input
              type="text"
              value={form[field] || ''}
              onChange={(e) => setForm((p) => ({ ...p, [field]: e.target.value }))}
              className="w-28 border border-gray-300 rounded-lg px-3 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-black/10"
              placeholder="#000000"
            />
          </div>
        ) : (
          <span className="text-sm font-mono text-gray-700">{data[field] || 'N/A'}</span>
        )}
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <Palette className="w-5 h-5 text-gray-700" />
          <h3 className="text-lg font-semibold text-gray-900">Branding Settings</h3>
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <ColorPicker label="Primary Color" field="primary_color" />
          <ColorPicker label="Secondary Color" field="secondary_color" />

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">Favicon</label>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50 relative group">
                {(editing ? form.favicon_url : data.favicon_url) ? (
                  <img src={(editing ? form.favicon_url : data.favicon_url)!} alt="Favicon" className="w-full h-full object-contain" />
                ) : (
                  <Palette className="w-5 h-5 text-gray-300" />
                )}
                {editing && (
                  <button
                    onClick={() => faviconRef.current?.click()}
                    className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Upload className="w-4 h-4 text-white" />
                  </button>
                )}
              </div>
              {editing && (
                <button onClick={() => faviconRef.current?.click()} className="text-sm text-gray-600 hover:text-black underline">
                  Upload favicon
                </button>
              )}
            </div>
            <input ref={faviconRef} type="file" accept="image/*,.ico" onChange={handleFaviconUpload} className="hidden" />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-600 mb-2">Email Signature</label>
            {editing ? (
              <textarea
                value={form.email_signature || ''}
                onChange={(e) => setForm((p) => ({ ...p, email_signature: e.target.value }))}
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black/10 resize-none font-mono"
                placeholder="Enter your email signature..."
              />
            ) : (
              <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700 whitespace-pre-wrap min-h-[60px]">
                {data.email_signature || 'N/A'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
