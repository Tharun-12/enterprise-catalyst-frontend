import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Clock, Send, MessageSquare, Building, ArrowRight, Sparkles, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { PageBreadcrumb as Breadcrumb } from '@/layouts/customer-layout-wrapper';
import { baseurl } from '@/Baseurl/baseurl';
import { useSettings, telLink, whatsappLink } from '@/hooks/use-settings';

interface Category {
  id: number;
  category_name: string;
}

const emptyForm = { full_name: '', phone_number: '', email: '', company_name: '', product_interest: '', message: '' };
const focus = 'focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all';
const gradientText = 'bg-gradient-to-r from-pink-500 via-orange-500 to-blue-600 bg-clip-text text-transparent';

const inputs = [
  { key: 'full_name', label: 'Full Name', placeholder: 'John Doe', type: 'text', required: true, wide: false },
  { key: 'phone_number', label: 'Phone Number', placeholder: '+91 98765 43210', type: 'tel', required: true, wide: false },
  { key: 'email', label: 'Email Address', placeholder: 'you@company.com', type: 'email', required: true, wide: true },
  { key: 'company_name', label: 'Company Name', placeholder: 'Your Company', type: 'text', required: false, wide: false },
] as const;

export function ContactPage() {
  const { settings } = useSettings();
  const [form, setForm] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${baseurl}/api/categories/`);
        const result = await response.json();
        if (result.success) setCategories(result.data);
        else toast.error('Failed to load categories');
      } catch (error) {
        console.error('Error fetching categories:', error);
        toast.error('Failed to load categories');
      } finally {
        setIsLoadingCategories(false);
      }
    };
    fetchCategories();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name || !form.phone_number || !form.email || !form.message) {
      toast.error('Please fill in all required fields');
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await fetch(`${baseurl}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, product_interest: form.product_interest || 'general' }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Failed to submit inquiry');
      toast.success('Your inquiry has been submitted! We will contact you soon.');
      setForm(emptyForm);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to submit inquiry');
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactCards = [
    { icon: Phone, title: 'Call Us', detail: settings.phone, sub: settings.working_hours, href: telLink(settings.phone),
      gradient: 'from-pink-500/20 to-orange-500/20', iconBg: 'from-pink-500 to-orange-500' },
    { icon: MessageSquare, title: 'WhatsApp', detail: settings.whatsapp, sub: 'Quick responses on WhatsApp', href: whatsappLink(settings.whatsapp),
      gradient: 'from-orange-500/20 to-yellow-400/20', iconBg: 'from-orange-500 to-yellow-400' },
    { icon: Mail, title: 'Email Us', detail: settings.email, sub: 'We reply within 24 hours', href: `mailto:${settings.email}`,
      gradient: 'from-yellow-400/20 to-blue-600/20', iconBg: 'from-yellow-400 to-blue-600' },
  ];

  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`;
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${settings.name}, ${settings.address}`)}`;

  const officeRows = [
    { icon: MapPin, label: 'Address', value: settings.address && `${settings.name}\n${settings.address}`, color: 'from-pink-500 to-orange-500' },
    { icon: Phone, label: 'Phone', value: settings.phone, href: telLink(settings.phone), color: 'from-orange-500 to-yellow-400' },
    { icon: Mail, label: 'Email', value: settings.email, href: `mailto:${settings.email}`, color: 'from-yellow-400 to-blue-600' },
    { icon: Clock, label: 'Working Hours', value: settings.working_hours, color: 'from-pink-500 to-blue-600' },
    { icon: Building, label: 'GSTIN', value: settings.gstin, color: 'from-orange-500 to-blue-600' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50/50 to-blue-50/30">
      <div className="container mx-auto px-4 py-8">
        <Breadcrumb items={[{ label: 'Home', path: '/' }, { label: 'Contact' }]} />

        <div className="relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-r from-pink-500 via-orange-500 to-blue-600 p-[1px]">
          <div className="relative rounded-3xl bg-white/95 px-8 py-12 md:py-16 flex flex-col items-center text-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="mb-4 p-1 rounded-full bg-gradient-to-r from-pink-500 via-orange-500 to-blue-600">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-white">
                <Sparkles className="w-5 h-5 text-orange-500" />
              </div>
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-bold mb-3">
              <span className={gradientText}>Get in Touch</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Have a question or need a quote? Our team is ready to help you find the right solutions for your business.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {contactCards.filter((c) => c.detail).map((card, index) => (
            <motion.div key={card.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
              <Card className={`p-6 text-center h-full hover:shadow-xl transition-all duration-300 group bg-gradient-to-br ${card.gradient} border-0`}>
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${card.iconBg} flex items-center justify-center mx-auto mb-4 text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <card.icon className="w-7 h-7" />
                </div>
                <h3 className="font-semibold text-lg mb-1">{card.title}</h3>
                <a href={card.href} target={card.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer"
                  className="text-sm font-medium text-primary hover:text-primary/80 block break-all">
                  {card.detail}
                </a>
                <p className="text-xs text-muted-foreground mt-1">{card.sub}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
            <Card className="p-8 shadow-xl border-0 bg-white/80 backdrop-blur-sm h-full">
              <div className="mb-6">
                <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                  <span className={gradientText}>Send Us an Inquiry</span>
                  <ArrowRight className="w-5 h-5 text-orange-500" />
                </h2>
                <p className="text-sm text-muted-foreground">Fill out the form below and we'll get back to you as soon as possible.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  {inputs.map((f) => (
                    <div key={f.key} className={`space-y-2 ${f.wide ? 'col-span-2' : ''}`}>
                      <Label htmlFor={f.key} className="text-sm font-medium">
                        {f.label} {f.required && <span className="text-red-500">*</span>}
                      </Label>
                      <Input id={f.key} type={f.type} required={f.required} placeholder={f.placeholder} className={focus}
                        value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                    </div>
                  ))}
                  <div className="space-y-2">
                    <Label htmlFor="product" className="text-sm font-medium">Product Interest</Label>
                    <Select value={form.product_interest} disabled={isLoadingCategories}
                      onValueChange={(v) => setForm({ ...form, product_interest: v })}>
                      <SelectTrigger id="product" className={focus}>
                        <SelectValue placeholder={isLoadingCategories ? 'Loading categories...' : 'Select category'} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">Select the Category Name</SelectItem>
                        {categories.map((c) => (
                          <SelectItem key={c.id} value={c.category_name}>{c.category_name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message" className="text-sm font-medium">
                    Your Message <span className="text-red-500">*</span>
                  </Label>
                  <Textarea id="message" required rows={5} placeholder="Tell us about your requirements..."
                    className={`resize-none ${focus}`} value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })} />
                </div>

                <Button type="submit" size="lg" disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-pink-500 via-orange-500 to-blue-600 hover:opacity-90 text-white shadow-lg shadow-orange-500/25">
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                      Submitting...
                    </>
                  ) : (
                    <><Send className="w-4 h-4 mr-2" /> Submit Inquiry</>
                  )}
                </Button>

                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>We respect your privacy. Your information is safe with us.</span>
                </div>
              </form>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
            <Card className="p-8 shadow-xl border-0 bg-white/80 backdrop-blur-sm h-full">
              <h2 className={`text-2xl font-bold mb-6 ${gradientText}`}>Our Office</h2>
              <div className="space-y-4">
                {officeRows.filter((r) => r.value).map((row) => (
                  <div key={row.label} className="flex items-start gap-4 p-3 rounded-lg hover:bg-gradient-to-r hover:from-pink-50 hover:to-blue-50 transition-colors group">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${row.color} flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform`}>
                      <row.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">{row.label}</div>
                      {row.href ? (
                        <a href={row.href} className="text-sm text-muted-foreground hover:text-primary break-all">{row.value}</a>
                      ) : (
                        <p className="text-sm text-muted-foreground whitespace-pre-line">{row.value}</p>
                      )}
                      {row.label === 'Address' && (
                        <a href={mapLink} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3" /> Open in Google Maps
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </div>

        {settings.address && (
          <Card className="overflow-hidden shadow-xl border-0">
            <div className="relative h-[300px] md:h-[350px] lg:h-[400px]">
              <iframe src={mapEmbedUrl} title="Office location" loading="lazy" allowFullScreen
                referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 w-full h-full border-0" />
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}