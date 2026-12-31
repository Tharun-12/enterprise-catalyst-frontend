import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { baseurl } from '@/Baseurl/baseurl';
import { cn } from '@/lib/utils';
import { useLiveRefresh } from '@/pages/admin/adminLive';

const brandOutline =
  'border-orange-200 text-orange-600 hover:text-white hover:border-transparent hover:bg-gradient-to-r hover:from-pink-500 hover:via-orange-500 hover:to-yellow-500 transition-all duration-300 disabled:opacity-40';

const th = 'p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider';

type OrderStatus = 'Partial Order' | 'Complete Order';

const statusColors: Record<OrderStatus, string> = {
  'Partial Order': 'bg-yellow-100 text-yellow-800 border-yellow-200',
  'Complete Order': 'bg-green-100 text-green-700 border-green-200',
};

// "Partially Ordered" -> "Partial Order", "Fully Ordered" -> "Complete Order"
const mapStatus = (status: unknown): OrderStatus | null => {
  const value = String(status ?? '').toLowerCase();
  if (value.includes('partial')) return 'Partial Order';
  if (value.includes('full') || value.includes('complete')) return 'Complete Order';
  return null;
};

const getInitials = (name: string) =>
  name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?';

export function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // silent = true: background (live) refresh, no spinner
  const fetchOrders = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError('');

      const [ordersRes, quotationsRes] = await Promise.all([
        axios.get(`${baseurl}/api/orders`),
        // If this fails, the orders still load
        axios.get(`${baseurl}/api/quotations`).catch(() => null),
      ]);

      const quotationStatus = new Map<string, string>(
        (quotationsRes?.data?.data || []).map((q: any) => [q.quotation_no, q.status])
      );

      setOrders(
        (ordersRes.data.orders || []).map((o: any) => ({
          ...o,
          displayStatus: mapStatus(quotationStatus.get(o.quotation_no)) ?? mapStatus(o.status),
        }))
      );
    } catch (err) {
      console.error('Error fetching orders:', err);
      if (!silent) setError('Could not load orders. Check that the server is running, then refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Reload when a quotation is changed
  useLiveRefresh(['quotation'], () => fetchOrders(true));

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return orders.filter(o =>
      (statusFilter === 'all' || o.displayStatus === statusFilter) &&
      [o.order_no, o.quotation_no, o.customer_name, o.customer_mobile]
        .some(v => String(v ?? '').toLowerCase().includes(term))
    );
  }, [orders, search, statusFilter]);

  const totalPages = Math.ceil(filtered.length / pageSize);
  const currentPage = Math.min(page, totalPages || 1);
  const shown = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Orders</h2>
        <p className="text-sm text-muted-foreground">
          Manage customer orders
          {orders.length > 0 && ` (${orders.length} orders)`}
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-wrap gap-2 flex-1">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search order, quotation, name..."
              className="pl-9 h-9 focus-visible:ring-orange-400 focus-visible:border-orange-400"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
            <SelectTrigger className="w-[170px] h-9 focus:ring-orange-400">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {(Object.keys(statusColors) as OrderStatus[]).map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="text-sm text-muted-foreground whitespace-nowrap">
          <span className="font-semibold text-orange-600">{filtered.length}</span> orders found
        </div>
      </div>

      {/* Table */}
      <Card className="overflow-hidden border-orange-100">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-pink-50 via-orange-50 to-yellow-50 border-b border-orange-100">
              <tr>
                <th className={th}>#</th>
                <th className={th}>Order No</th>
                <th className={`${th} hidden md:table-cell`}>Quotation No</th>
                <th className={th}>Customer</th>
                <th className={`${th} hidden lg:table-cell`}>Phone</th>
                <th className={th}>Total</th>
                <th className={th}>Status</th>
                <th className={`${th} hidden lg:table-cell`}>Date</th>
                <th className={`${th} !text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-muted-foreground">
                    {error || (orders.length ? 'No orders found' : 'No orders yet. Place one from a quotation.')}
                  </td>
                </tr>
              ) : (
                shown.map((o, index) => (
                  <tr key={o.id} className="border-b hover:bg-orange-50/50 transition-colors">
                    <td className="p-3 text-sm">{(currentPage - 1) * pageSize + index + 1}</td>
                    <td className="p-3 text-sm font-medium">{o.order_no}</td>
                    <td className="p-3 text-sm hidden md:table-cell">{o.quotation_no}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-gradient-to-br from-pink-500 via-orange-500 to-yellow-500 text-white text-xs font-semibold">
                            {getInitials(o.customer_name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="text-sm font-medium">{o.customer_name}</div>
                          <div className="text-xs text-muted-foreground">{o.total_items} items</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-sm hidden lg:table-cell">{o.customer_mobile || '—'}</td>
                    <td className="p-3 text-sm font-medium whitespace-nowrap">
                      ₹{Number(o.grand_total).toLocaleString('en-IN')}
                    </td>
                    <td className="p-3">
                      {o.displayStatus ? (
                        <Badge className={cn('text-xs font-medium border whitespace-nowrap hover:opacity-90', statusColors[o.displayStatus as OrderStatus])}>
                          {o.displayStatus}
                        </Badge>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="p-3 text-sm text-muted-foreground hidden lg:table-cell">
                      {new Date(o.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td className="p-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-orange-600 hover:text-white hover:bg-gradient-to-r hover:from-pink-500 hover:via-orange-500 hover:to-yellow-500 transition-all duration-300"
                        onClick={() => navigate(`/admin/orders/${o.id}`)}
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t border-orange-100">
            <div className="flex items-center gap-4">
              <div className="text-sm text-muted-foreground">
                Showing {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length} orders
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Show</span>
                <Select value={String(pageSize)} onValueChange={v => { setPageSize(Number(v)); setPage(1); }}>
                  <SelectTrigger className="w-[70px] h-8 focus:ring-orange-400">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="15">15</SelectItem>
                  </SelectContent>
                </Select>
                <span className="text-sm text-muted-foreground">entries</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className={brandOutline}
                disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm">
                Page <span className="font-semibold text-orange-600">{currentPage}</span> of {totalPages || 1}
              </span>
              <Button variant="outline" size="sm" className={brandOutline}
                disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}