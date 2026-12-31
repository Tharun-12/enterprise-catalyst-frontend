// src/pages/admin/AdminQuotations.tsx
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import axios from 'axios';
import { baseurl } from '@/Baseurl/baseurl';
import { cn } from '@/lib/utils';
import { useLiveRefresh } from '@/pages/admin/adminLive';

// Outline-style buttons (pagination) that pick up the gradient on hover
const brandOutline =
  'border-orange-200 text-orange-600 hover:text-white hover:border-transparent hover:bg-gradient-to-r hover:from-pink-500 hover:via-orange-500 hover:to-yellow-500 transition-all duration-300 disabled:opacity-40';

type QuotationStatus = 'Pending' | 'Contacted' | 'Partially Ordered' | 'Fully Ordered' | 'Rejected';

const statusColors: Record<QuotationStatus, string> = {
  'Pending': 'bg-orange-100 text-orange-700 border-orange-200',
  'Contacted': 'bg-blue-100 text-blue-700 border-blue-200',
  'Partially Ordered': 'bg-yellow-100 text-yellow-800 border-yellow-200',
  'Fully Ordered': 'bg-green-100 text-green-700 border-green-200',
  'Rejected': 'bg-red-100 text-red-700 border-red-200',
};

// Only these can be picked by hand. The ordered statuses come from Place Order.
const manualStatuses: QuotationStatus[] = ['Pending', 'Contacted', 'Rejected'];

interface QuotationItem {
  id: number;
  productName: string;
  productCode: string;
  brand: string;
  quantity: number;
  price: number;
  minPrice: number | null;
  maxPrice: number | null;
  discount: number;
  finalPrice: number;
  subtotal: number;
  variantImage: string | null;
  variantDetails: any | null;
}

interface Quotation {
  id: string;
  quotationNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  status: QuotationStatus;
  items: QuotationItem[];
  totalItems: number;
  totalAmount: number;
  totalDiscount: number;
  grandTotal: number;
  createdAt: string;
  updatedAt: string;
  validUntil: string;
  notes: string;
}

interface ApiQuotationDetail {
  id: number;
  product_id: number;
  product_name: string;
  product_code: string;
  brand: string;
  quantity: number;
  price: string;
  min_price: string | null;
  max_price: string | null;
  discount: string;
  discount_amount: string;
  final_price: string;
  subtotal: string;
  variant_image: string | null;
  variant_details: string | null;
  created_at: string;
}

interface ApiQuotation {
  id: number;
  quotation_no: string;
  user_id: number;
  customer_name: string;
  customer_mobile: string;
  customer_email: string;
  total_items: number;
  total_amount: string;
  total_discount: string;
  grand_total: string;
  status: string;
  remarks: string;
  created_at: string;
  updated_at: string;
  details: ApiQuotationDetail[];
}

// One bad row must not break the whole list
const parseDetails = (value: string | null) => {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

const mapStatus = (apiStatus: string): QuotationStatus =>
  apiStatus in statusColors ? (apiStatus as QuotationStatus) : 'Pending';

const transformApiData = (apiData: ApiQuotation[]): Quotation[] =>
  apiData.map((item) => ({
    id: item.id.toString(),
    quotationNumber: item.quotation_no,
    customerName: item.customer_name,
    customerEmail: item.customer_email,
    customerPhone: item.customer_mobile,
    status: mapStatus(item.status),
    items: item.details?.map((detail) => ({
      id: detail.id,
      productName: detail.product_name,
      productCode: detail.product_code,
      brand: detail.brand || 'N/A',
      quantity: detail.quantity,
      price: parseFloat(detail.price) || 0,
      minPrice: detail.min_price ? parseFloat(detail.min_price) : null,
      maxPrice: detail.max_price ? parseFloat(detail.max_price) : null,
      discount: parseFloat(detail.discount) || 0,
      finalPrice: parseFloat(detail.final_price) || 0,
      subtotal: parseFloat(detail.subtotal) || 0,
      variantImage: detail.variant_image || null,
      variantDetails: parseDetails(detail.variant_details),
    })) || [],
    totalItems: item.total_items || item.details?.length || 0,
    totalAmount: parseFloat(item.total_amount) || 0,
    totalDiscount: parseFloat(item.total_discount) || 0,
    grandTotal: parseFloat(item.grand_total) || 0,
    createdAt: item.created_at,
    updatedAt: item.updated_at,
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    notes: item.remarks || '',
  }));

const getInitials = (name: string) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

const th = 'p-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider';

export function AdminQuotations() {
  const navigate = useNavigate();
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // silent = true: background (live) refresh, no spinner or popups
   // silent = true: background (live) refresh, no spinner or popups
  const fetchQuotations = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const response = await axios.get(`${baseurl}/api/quotations`);

      if (response.data.success && response.data.data) {
        setQuotations(transformApiData(response.data.data));
      } else if (!silent) {
        toast.error('Failed to load quotations', { id: 'quotations-load' });
        setQuotations([]);
      }
    } catch (error) {
      console.error('Error fetching quotations:', error);
      if (!silent) {
        toast.error('Failed to load quotations', { id: 'quotations-load' });
        setQuotations([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotations();
  }, []);

  // Reload when a quotation is created or changed
  useLiveRefresh(['quotation'], () => fetchQuotations(true));

  const handleStatusChange = async (id: string, status: QuotationStatus) => {
    try {
      await axios.put(`${baseurl}/api/quotations/${id}/status`, { status });
      setQuotations((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
      toast.success(`Status changed to ${status}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Could not update the status');
      fetchQuotations(true);
    }
  };

  const filtered = useMemo(() => {
    let result = [...quotations];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((item) =>
        [item.customerName, item.customerEmail, item.customerPhone, item.quotationNumber]
          .some((v) => String(v ?? '').toLowerCase().includes(q))
      );
    }
    if (statusFilter !== 'all') {
      result = result.filter((item) => item.status === statusFilter);
    }
    return result;
  }, [quotations, search, statusFilter]);

  const totalPages = Math.ceil(filtered.length / pageSize);
  // Stay on a real page if a status change removes the last row from a filtered page
  const currentPage = Math.min(page, totalPages || 1);
  const paginatedQuotations = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handlePageSizeChange = (value: string): void => {
    setPageSize(Number(value));
    setPage(1);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading quotations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Quotations</h2>
        <p className="text-sm text-muted-foreground">
          Manage customer quotations and pricing
          {quotations.length > 0 && ` (${quotations.length} quotations)`}
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-wrap gap-2 flex-1">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, phone..."
              className="pl-9 h-9 focus-visible:ring-orange-400 focus-visible:border-orange-400"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <Select value={statusFilter} onValueChange={(value) => {
            setStatusFilter(value);
            setPage(1);
          }}>
            <SelectTrigger className="w-[170px] h-9 focus:ring-orange-400">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {(Object.keys(statusColors) as QuotationStatus[]).map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="text-sm text-muted-foreground whitespace-nowrap">
          <span className="font-semibold text-orange-600">{filtered.length}</span> quotations found
        </div>
      </div>

      {/* Table */}
      <Card className="overflow-hidden border-orange-100">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-pink-50 via-orange-50 to-yellow-50 border-b border-orange-100">
              <tr>
                <th className={th}>#</th>
                <th className={th}>Customer</th>
                <th className={`${th} hidden md:table-cell`}>Email</th>
                <th className={`${th} hidden lg:table-cell`}>Phone</th>
                <th className={th}>Status</th>
                <th className={`${th} hidden lg:table-cell`}>Date</th>
                <th className={`${th} !text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedQuotations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground">
                    No quotations found
                  </td>
                </tr>
              ) : (
                paginatedQuotations.map((quotation, index) => (
                  <tr key={quotation.id} className="border-b hover:bg-orange-50/50 transition-colors">
                    <td className="p-3 text-sm">
                      {(currentPage - 1) * pageSize + index + 1}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-gradient-to-br from-pink-500 via-orange-500 to-yellow-500 text-white text-xs font-semibold">
                            {getInitials(quotation.customerName)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="text-sm font-medium">{quotation.customerName}</div>
                          <div className="text-xs text-muted-foreground">{quotation.totalItems} items</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 hidden md:table-cell">
                      <div className="text-sm">{quotation.customerEmail}</div>
                    </td>
                    <td className="p-3 hidden lg:table-cell">
                      <div className="text-sm">{quotation.customerPhone || '—'}</div>
                    </td>
                    <td className="p-3">
                      {manualStatuses.includes(quotation.status) ? (
                        <Select
                          value={quotation.status}
                          onValueChange={(value) => handleStatusChange(quotation.id, value as QuotationStatus)}
                        >
                          <SelectTrigger
                            aria-label={`Status for ${quotation.customerName}`}
                            className={cn('w-[140px] h-8 text-xs font-medium focus:ring-orange-400', statusColors[quotation.status])}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {manualStatuses.map((s) => (
                              <SelectItem key={s} value={s}>{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Badge className={cn('text-xs font-medium border whitespace-nowrap hover:opacity-90', statusColors[quotation.status])}>
                          {quotation.status}
                        </Badge>
                      )}
                    </td>
                    <td className="p-3 hidden lg:table-cell text-sm text-muted-foreground">
                      {new Date(quotation.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-orange-600 hover:text-white hover:bg-gradient-to-r hover:from-pink-500 hover:via-orange-500 hover:to-yellow-500 transition-all duration-300"
                          onClick={() => navigate(`/admin/quotations/view/${quotation.id}`)}
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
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
                Showing {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length} quotations
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Show</span>
                <Select value={String(pageSize)} onValueChange={handlePageSizeChange}>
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
              <Button
                variant="outline"
                size="sm"
                className={brandOutline}
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm">
                Page <span className="font-semibold text-orange-600">{currentPage}</span> of {totalPages || 1}
              </span>
              <Button
                variant="outline"
                size="sm"
                className={brandOutline}
                disabled={currentPage >= totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}