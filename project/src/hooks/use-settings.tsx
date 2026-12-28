import { useState, useEffect } from 'react';
import axios from 'axios';
import { baseurl } from '@/Baseurl/baseurl';

interface Settings {
  id: number;
  name: string;
  short_name: string;
  description: string;
  gstin: string;
  working_hours: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  linkedin: string;
  twitter: string;
  facebook: string;
  youtube: string;
  instagram: string;
  logo_url: string;
  created_at: string;
  updated_at: string;
}

const emptySettings: Settings = {
  id: 0, name: '', short_name: '', description: '', gstin: '', working_hours: '',
  address: '', phone: '', whatsapp: '', email: '', linkedin: '', twitter: '',
  facebook: '', youtube: '', instagram: '', logo_url: '', created_at: '', updated_at: '',
};

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(emptySettings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axios.get(`${baseurl}/api/settings/`);
        if (response.data.success) {
          // Drop null columns so the empty-string defaults apply
          const clean = Object.fromEntries(
            Object.entries(response.data.data).filter(([, value]) => value !== null)
          );
          setSettings({ ...emptySettings, ...clean });
        }
      } catch (err) {
        setError('Failed to fetch settings');
        console.error('Error fetching settings:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  return { settings, loading, error };
}

export const telLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

export const whatsappLink = (num: string) => {
  const digits = num.replace(/\D/g, '');
  return `https://wa.me/${digits.length === 10 ? '91' + digits : digits}`;
};