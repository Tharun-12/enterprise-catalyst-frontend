import { useState, useEffect, useRef } from 'react';
import { Upload, Save, Loader2, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { baseurl } from '@/Baseurl/baseurl';

const empty = {
  name: '', short_name: '', gstin: '', working_hours: '', address: '',
  phone: '', whatsapp: '', email: '', logo_url: '',
};
type Settings = typeof empty;

const fields: { key: keyof Settings; label: string; type?: string }[] = [
  { key: 'name', label: 'Company Name *' },
  { key: 'short_name', label: 'Short Name' },
  { key: 'phone', label: 'Phone', type: 'tel' },
  { key: 'whatsapp', label: 'WhatsApp', type: 'tel' },
  { key: 'email', label: 'Email', type: 'email' },
  { key: 'gstin', label: 'GSTIN' },
  { key: 'working_hours', label: 'Working Hours' },
];

export function AdminSettings() {
  const [settings, setSettings] = useState<Settings>(empty);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    try {
      const res = await fetch(`${baseurl}/api/settings/`, { cache: 'no-store' });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      const next = { ...empty };
      (Object.keys(empty) as (keyof Settings)[]).forEach((k) => {
        next[k] = json.data[k] ?? '';
      });
      setSettings(next);
    } catch {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const set = (key: keyof Settings, value: string) =>
    setSettings((prev) => ({ ...prev, [key]: value }));

  // One helper for save, logo upload and logo delete
  const send = async (url: string, options: RequestInit, success: string) => {
    try {
      setBusy(true);
      const res = await fetch(`${baseurl}/api/settings/${url}`, options);
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message);
      toast.success(success);
      return true;
    } catch (err) {
      toast.error((err as Error).message || 'Request failed');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async () => {
    if (!settings.name.trim()) return toast.error('Company name is required');
    const { logo_url, ...body } = settings;
    const ok = await send('company', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }, 'Company details saved');
    if (ok) load();
  };

  // Logo changes only update logo_url, so unsaved typing is not lost
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      input.value = '';
      return toast.error('Logo must be less than 2MB');
    }
    const form = new FormData();
    form.append('logo', file);
    try {
      setBusy(true);
      const res = await fetch(`${baseurl}/api/settings/logo`, { method: 'PUT', body: form });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message);
      set('logo_url', json.data.logo_url);
      toast.success('Logo uploaded');
    } catch (err) {
      toast.error((err as Error).message || 'Failed to upload logo');
    } finally {
      setBusy(false);
      input.value = '';
    }
  };

  const handleDeleteLogo = async () => {
    if (await send('logo', { method: 'DELETE' }, 'Logo deleted')) set('logo_url', '');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Settings</h2>
        <p className="text-sm text-muted-foreground">Manage company and contact details</p>
      </div>

      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-4 pb-4 border-b">
          {settings.logo_url ? (
            <img src={`${baseurl}${settings.logo_url}`} alt="Company Logo"
              className="w-16 h-16 rounded-2xl object-cover border" />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl">
              {settings.short_name.charAt(0).toUpperCase() || 'C'}
            </div>
          )}
          <div>
            <h3 className="font-semibold">Company Logo</h3>
            <p className="text-xs text-muted-foreground mb-2">PNG, JPG, WEBP or SVG, max 2MB</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" type="button" disabled={busy}
                onClick={() => fileRef.current?.click()}>
                <Upload className="w-3.5 h-3.5 mr-1.5" /> Upload Logo
              </Button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
              {settings.logo_url && (
                <Button variant="outline" size="sm" type="button" disabled={busy}
                  onClick={handleDeleteLogo} className="text-destructive hover:text-destructive">
                  <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Remove Logo
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fields.map(({ key, label, type }) => (
            <div key={key} className="space-y-1.5">
              <Label htmlFor={key} className="text-xs">{label}</Label>
              <Input id={key} type={type || 'text'} value={settings[key]}
                onChange={(e) => set(key, e.target.value)} />
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="address" className="text-xs">Address</Label>
          <Textarea id="address" rows={3} className="resize-none" value={settings.address}
            onChange={(e) => set('address', e.target.value)} />
        </div>

        <Button onClick={handleSave} disabled={busy}>
          {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Save className="w-4 h-4 mr-1.5" />}
          Save Changes
        </Button>
      </Card>
    </div>
  );
}