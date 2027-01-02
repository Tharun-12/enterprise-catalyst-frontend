import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { baseurl } from '@/Baseurl/baseurl';
import { ProductImage, buildImageUrl, extractImagePath, safeParse } from '@/pages/admin/quotationview-details';

interface Line { item: any; selected: boolean; quantity: string; price: string; }

const money = (n: number) => `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function PlaceOrder() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [quotation, setQuotation] = useState<any>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const back = () => navigate(`/admin/quotations/view/${id}`);

  useEffect(() => {
    Promise.all([
      axios.get(`${baseurl}/api/quotations/${id}`),
      axios.get(`${baseurl}/api/orders/quotation/${id}/ordered`),
    ])
      .then(([{ data }, { data: done }]) => {
        setQuotation(data.quotation);
        setRemarks(data.quotation.remarks || '');
        setLines((data.items || [])
          .map((item: any) => ({ ...item, ordered: done.ordered[item.id] || 0 }))
          .filter((item: any) => item.ordered < item.quantity)
          .map((item: any) => ({
            item, selected: true, quantity: String(item.quantity - item.ordered), price: '',
          })));
      })
      .catch(() => toast.error('Could not load the quotation. Refresh to try again.'))
      .finally(() => setLoading(false));
  }, [id]);

  const update = (index: number, change: Partial<Line>) =>
    setLines(prev => prev.map((l, i) => (i === index ? { ...l, ...change } : l)));

  const chosen = lines.filter(l => l.selected);
  const total = chosen.reduce((s, l) => s + (Number(l.quantity) || 0) * (Number(l.price) || 0), 0);
  const ready = chosen.length > 0 &&
    chosen.every(l => Number.isInteger(Number(l.quantity)) && Number(l.quantity) > 0 && Number(l.price) > 0);
  const closed = quotation?.status === 'Rejected' || lines.length === 0;

  const placeOrder = async () => {
    setSaving(true);
    try {
      const { data } = await axios.post(`${baseurl}/api/orders`, {
        quotationId: Number(id),
        remarks,
        items: chosen.map(l => ({ quotationItemId: l.item.id, quantity: Number(l.quantity), price: Number(l.price) })),
      });
      toast.success(`Order ${data.orderNo} placed`);
      navigate('/admin/orders');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not place the order');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="p-6">Loading quotation...</p>;
  if (!quotation) return <Button variant="ghost" onClick={back}>Back to quotation</Button>;

  return (
    <div className="container mx-auto py-6 space-y-6 max-w-5xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={back}><ArrowLeft className="w-4 h-4 mr-2" /> Back</Button>
        <h1 className="text-2xl font-bold">Place Order</h1>
      </div>

      <Card>
        <CardHeader><CardTitle>{quotation.customer_name}</CardTitle></CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <p>{quotation.customer_email}, {quotation.customer_mobile}</p>
          <p>Quotation {quotation.quotation_no}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Select products</CardTitle></CardHeader>
        <CardContent className="divide-y">
          {lines.length === 0 && <p>All products in this quotation have been ordered.</p>}
          {lines.map(({ item, selected, quantity, price }, i) => {
            const details = safeParse<any>(item.variant_details, null);
            const variant = Array.isArray(details) ? details[0] : details;
            const image = extractImagePath(item.variant_image) ?? extractImagePath(variant?.image_url);
            const min = Number(item.min_price), max = Number(item.max_price);
            const outside = price !== '' && ((min > 0 && Number(price) < min) || (max > 0 && Number(price) > max));
            return (
              <div key={item.id} className="py-4 flex flex-wrap items-start gap-4">
                <input type="checkbox" className="mt-7 h-5 w-5" checked={selected}
                  aria-label={`Order ${item.product_name}`}
                  onChange={e => update(i, { selected: e.target.checked })} />
                <div className="w-20 h-20 rounded-lg overflow-hidden border">
                  <ProductImage src={buildImageUrl(image)} alt={item.product_name} />
                </div>
                <div className="flex-1 min-w-[180px] text-sm">
                  <p className="font-semibold text-base">{item.product_name}</p>
                  <p>{item.brand}, code {item.product_code}</p>
                  <p className="text-muted-foreground">Quoted: {item.quantity}, already ordered: {item.ordered}</p>
                  {min > 0 && <p className="text-blue-700">Min {money(min)}</p>}
                  {max > 0 && <p className="text-purple-700">Max {money(max)}</p>}
                </div>
                <label className="text-sm w-24">Quantity
                  <Input type="number" min={1} step={1} value={quantity} disabled={!selected}
                    onChange={e => update(i, { quantity: e.target.value })} />
                </label>
                <label className="text-sm w-40">Price per unit (₹)
                  <Input type="number" min={0} step="0.01" value={price} disabled={!selected}
                    placeholder="Enter price" onChange={e => update(i, { price: e.target.value })} />
                  {selected && outside && <span className="text-xs text-amber-700">Outside min–max range</span>}
                </label>
                <p className="w-28 text-right font-semibold mt-6">
                  {selected ? money((Number(quantity) || 0) * (Number(price) || 0)) : 'Not ordered'}
                </p>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <label className="block text-sm">Remarks
            <Input value={remarks} onChange={e => setRemarks(e.target.value)} />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-lg font-bold">{chosen.length} selected, total {money(total)}</p>
            <Button onClick={placeOrder} disabled={!ready || saving || closed}>
              {saving ? 'Placing order...' : 'Push to Punch Out'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}