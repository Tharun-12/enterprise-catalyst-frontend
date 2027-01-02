// src/pages/admin/quotationview-details.tsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Image as ImageIcon, ShoppingCart } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import axios from 'axios';
import { baseurl } from '@/Baseurl/baseurl';
import { cn } from '@/lib/utils';

const statusStyles: Record<string, string> = {
  Pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  Contacted: 'bg-blue-100 text-blue-700 border-blue-200',
  Approved: 'bg-green-100 text-green-700 border-green-200',
  Rejected: 'bg-red-100 text-red-700 border-red-200',
  'Partially Ordered': 'bg-orange-100 text-orange-700 border-orange-200',
  'Fully Ordered': 'bg-green-100 text-green-700 border-green-200',
};

/* ---------------------------- Helper functions ---------------------------- */

/** Safe JSON.parse that returns the fallback instead of throwing. */
export const safeParse = <T,>(value: unknown, fallback: T): T => {
  if (value === null || value === undefined || value === '') return fallback;
  if (typeof value !== 'string') return value as T;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

/** Normalizes any supported image format into a single path/URL string. */
export const extractImagePath = (raw: unknown, depth = 0): string | null => {
  if (raw === null || raw === undefined || depth > 3) return null;

  if (Array.isArray(raw)) {
    for (const entry of raw) {
      const found = extractImagePath(entry, depth + 1);
      if (found) return found;
    }
    return null;
  }

  if (typeof raw !== 'string') return null;
  const value = raw.trim();
  if (!value || value === '[]' || value === 'null') return null;

  if (value.startsWith('[') || value.startsWith('"')) {
    try {
      return extractImagePath(JSON.parse(value), depth + 1);
    } catch {
      return value.replace(/^[\[\s"']+|[\]\s"']+$/g, '').trim() || null;
    }
  }
  return value;
};

/** Builds a full image URL from a normalized path. */
export const buildImageUrl = (imagePath: string | null): string | null => {
  if (!imagePath) return null;
  if (/^https?:\/\//i.test(imagePath)) return imagePath;

  const base = String(baseurl).replace(/\/+$/, '');
  const path = imagePath.replace(/\\/g, '/');

  if (path.startsWith('/')) return `${base}${path}`;
  if (path.startsWith('uploads/')) return `${base}/${path}`;
  return `${base}/uploads/products/${path}`;
};

export function ProductImage({ src, alt }: { src: string | null; alt: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  if (!src || failed) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-200">
        <ImageIcon className="w-8 h-8 text-gray-400" />
      </div>
    );
  }
  return (
    <img src={src} alt={alt} className="w-full h-full object-cover" loading="lazy"
      onError={() => setFailed(true)} />
  );
}

const money = (n: unknown) =>
  `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/* -------------------------------- Component ------------------------------- */

export function QuotationView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<{ quotation: any; items: any[]; ordered: Record<number, number> } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get(`${baseurl}/api/quotations/${id}`),
      axios.get(`${baseurl}/api/orders/quotation/${id}/ordered`),
    ])
      .then(([q, o]) => setData({
        quotation: q.data.quotation,
        items: q.data.items || [],
        ordered: o.data.ordered || {},
      }))
      .catch(() => toast.error('Could not load quotation details'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-red-500 text-lg">Quotation not found</p>
        <Button onClick={() => navigate('/admin/quotations')}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Quotations
        </Button>
      </div>
    );
  }

  const { quotation, items, ordered } = data;
  const hasRemaining = items.some(i => (ordered[i.id] || 0) < i.quantity);
  const hasOrdered = items.some(i => (ordered[i.id] || 0) > 0);

  // The badge follows what was actually ordered
 const status: string =
  quotation.status === 'Rejected' ? 'Rejected'
    : hasOrdered ? (hasRemaining ? 'Partially Ordered' : 'Fully Ordered')
    : ['Approved', 'Contacted'].includes(quotation.status) ? quotation.status : 'Pending';
  const canOrder = status !== 'Rejected' && hasRemaining;

  const initials = String(quotation.customer_name || '?')
    .split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="container mx-auto py-6 space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/admin/quotations')}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
          <h1 className="text-2xl font-bold">Quotation Details</h1>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={cn('text-sm px-4 py-1 border-2 font-medium', statusStyles[status])}>
            {status}
          </Badge>
          {canOrder && (
            <Button onClick={() => navigate(`/admin/quotations/${quotation.id}/place-order`)}>
              <ShoppingCart className="w-4 h-4 mr-2" /> Push to Punch Out
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Customer Information</CardTitle>
          <CardDescription>Customer details for this quotation</CardDescription>
        </CardHeader>
        <CardContent className="flex items-start gap-4">
          <Avatar className="w-16 h-16">
            <AvatarFallback className="bg-primary text-primary-foreground font-semibold text-xl">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-2 text-sm">
            <p className="font-semibold">{quotation.customer_name}</p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-muted-foreground" />{quotation.customer_email}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-muted-foreground" />{quotation.customer_mobile}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Products</CardTitle>
          <CardDescription>Items included in this quotation</CardDescription>
        </CardHeader>
        <CardContent>
          {items.length === 0 && <p className="text-sm text-muted-foreground">No products available</p>}
          {items.map((item, index) => {
            const details = safeParse<any>(item.variant_details, null);
            const variant = Array.isArray(details) ? details[0] : details;
            const image = extractImagePath(item.variant_image) ?? extractImagePath(variant?.image_url);
            const done = ordered[item.id] || 0;

            return (
              <div key={item.id}>
                {index > 0 && <Separator className="my-4" />}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 border">
                      <ProductImage src={buildImageUrl(image)} alt={item.product_name} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold text-base">{item.product_name}</h4>
                        <Badge variant="outline" className="text-xs">{item.brand || 'N/A'}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground mt-1 space-y-1">
                        <p>Code: {item.product_code}</p>
                        <p>Quantity: {item.quantity}</p>
                        <p className={done > 0 ? 'text-green-700 font-medium' : ''}>Ordered: {done}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {item.min_price && (
                      <div className="bg-blue-50/50 rounded-lg px-3 py-5 text-center border border-blue-100">
                        <p className="text-xs text-muted-foreground">Min Price</p>
                        <p className="font-semibold text-blue-700 text-sm">{money(item.min_price)}</p>
                      </div>
                    )}
                    {item.max_price && (
                      <div className="bg-purple-50/50 rounded-lg px-3 py-5 text-center border border-purple-100">
                        <p className="text-xs text-muted-foreground">Max Price</p>
                        <p className="font-semibold text-purple-700 text-sm">{money(item.max_price)}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}