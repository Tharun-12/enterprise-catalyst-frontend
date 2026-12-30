import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { baseurl } from '@/Baseurl/baseurl';
import { ProductImage, buildImageUrl, extractImagePath, safeParse } from './quotationview-details';

const money = (n: unknown) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

export function OrderView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<{ order: any; items: any[] } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get(`${baseurl}/api/orders/${id}`)
      .then(res => setData(res.data))
      .catch(() => setError('Could not load this order.'));
  }, [id]);

  const back = (
    <Button variant="ghost" size="sm" onClick={() => navigate('/admin/orders')}>
      <ArrowLeft className="w-4 h-4 mr-2" /> Back
    </Button>
  );
  if (!data) return <div>{back}<p className="p-4">{error || 'Loading order...'}</p></div>;
  const { order, items } = data;

  return (
    <div className="container mx-auto py-6 space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">{back}<h1 className="text-2xl font-bold">Order {order.order_no}</h1></div>
        <Badge variant="outline">{order.status}</Badge>
      </div>

      <Card>
        <CardHeader><CardTitle>Customer Information</CardTitle></CardHeader>
        <CardContent className="text-sm space-y-1">
          <p className="font-semibold">{order.customer_name}</p>
          <p>{order.customer_email}</p>
          <p>{order.customer_mobile}</p>
          <p>Quotation {order.quotation_no}</p>
          <p>Ordered on {new Date(order.created_at).toLocaleString('en-IN')}</p>
          {order.remarks && <p>Remarks: {order.remarks}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Products</CardTitle></CardHeader>
        <CardContent className="divide-y">
          {items.map(item => {
            const details = safeParse<any>(item.variant_details, null);
            const variant = Array.isArray(details) ? details[0] : details;
            const image = extractImagePath(item.variant_image) ?? extractImagePath(variant?.image_url);
            return (
              <div key={item.id} className="py-4 flex flex-wrap items-start gap-4 text-sm">
                <div className="w-20 h-20 rounded-lg overflow-hidden border">
                  <ProductImage src={buildImageUrl(image)} alt={item.product_name} />
                </div>
                <div className="flex-1 min-w-[180px]">
                  <p className="font-semibold text-base">{item.product_name}</p>
                  <p>{item.brand}, code {item.product_code}</p>
                  <p>Quantity: {item.quantity} (quoted {item.quoted_quantity})</p>
                  {item.min_price && <p className="text-blue-700">Min {money(item.min_price)}</p>}
                  {item.max_price && <p className="text-purple-700">Max {money(item.max_price)}</p>}
                </div>
                <div className="text-right">
                  <p>Price per unit: {money(item.price)}</p>
                  <p className="font-semibold">Subtotal: {money(item.subtotal)}</p>
                </div>
              </div>
            );
          })}
          <p className="pt-4 text-right text-lg font-bold">Grand total: {money(order.grand_total)}</p>
        </CardContent>
      </Card>
    </div>
  );
}