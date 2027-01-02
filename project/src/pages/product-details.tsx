// product-details.tsx
import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronRight, ZoomIn, Package, ArrowLeft, BadgeCheck, Truck, Wrench, FileSpreadsheet, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ProductCard } from '@/components/product-card';
import { ProductSelector, ProductSheet, VariantList } from './product-excel-sections';
import { EmptyState } from '@/components/shared';
import { useApp } from '@/hooks/use-app';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { PageBreadcrumb } from '@/layouts/customer-layout-wrapper';
import { baseurl } from '@/Baseurl/baseurl';
import type { Product } from '@/types';

const NO_IMAGE = 'https://via.placeholder.com/400x400?text=No+Image';
const GRADIENT = 'bg-gradient-to-r from-pink-500 via-orange-500 to-yellow-500';

const SPEC_FIELDS = [
  ['product_series', 'Series'], ['product_type', 'Type'], ['conductor_type', 'Conductor Type'],
  ['cable_od', 'Cable OD'], ['jacket_material', 'Jacket Material'], ['bandwidth', 'Bandwidth'],
  ['operating_temperature', 'Operating Temperature'], ['poe_support', 'PoE Support'], ['warranty', 'Warranty'],
];

// Accepts a plain path, a full URL, a JSON array string or an array
const fileUrl = (raw: any): string => {
  let value = raw;
  if (typeof raw === 'string' && raw.trim().startsWith('[')) {
    try { value = JSON.parse(raw); } catch { value = raw; }
  }
  const path = String((Array.isArray(value) ? value[0] : value) || '').trim();
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${String(baseurl).replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
};

const num = (v: any): number | undefined =>
  v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? undefined : Number(v);

const slugify = (name: string) => name.toLowerCase().replace(/\s+/g, '-');

const notify = (type: 'success' | 'error', message: string) =>
  toast[type](message, {
    position: 'top-right',
    style: { background: type === 'success' ? '#10B981' : '#EF4444', color: 'white', border: 'none', marginTop: '70px' },
  });

const transformProduct = (p: any, categories: any[], brands: any[]): any => {
  const category = categories.find(c => c.id === p.product_category_id);
  const brand = brands.find(b => b.brand_name === p.product_brand);
  const variants = (p.variants || []).map((v: any) => ({
    ...v,
    color: v.color || v.color_name || 'Default',
    part_code: v.part_code?.trim(),
    // If Spec Type is empty, read CAT6 / CAT6A from the variant name or description
    spec_type: v.spec_type?.trim()
      || `${v.variant_name} ${v.description}`.match(/cat\s*6a?(?![a-z0-9])/i)?.[0].replace(/\s+/g, '').toUpperCase()
      || '',
    stock: v.stock || 0,
    full_image_url: fileUrl(v.image_url),
    datasheet_url: fileUrl(v.datasheet_url),
  }));
  const images: string[] = Array.from(new Set<string>(variants.map((v: any) => v.full_image_url).filter(Boolean)));
  const mins = variants.map((v: any) => num(v.min_price)).filter((n: any) => n !== undefined);
  const maxes = variants.map((v: any) => num(v.max_price)).filter((n: any) => n !== undefined);
  const minPrice = num(p.min_price) ?? (mins.length ? Math.min(...mins) : undefined);
  const maxPrice = num(p.max_price) ?? (maxes.length ? Math.max(...maxes) : undefined);
  const price = num(p.price) ?? minPrice ?? 0;
  const discount = parseFloat(p.discount || '0') || 0;
  const specs: Record<string, string> = p.specifications && typeof p.specifications === 'object' ? p.specifications : {};

  const fields = SPEC_FIELDS
    .filter(([key]) => String(p[key] || '').trim())
    .map(([key, label]) => ({ key, label, value: String(p[key]) }));
  Object.entries(specs).forEach(([label, value]) => {
    if (value && !fields.some(f => f.label.toLowerCase() === label.toLowerCase()))
      fields.push({ key: label, label, value: String(value) });
  });

  return {
    id: String(p.id),
    name: p.product_name,
    slug: slugify(p.product_name),
    sku: p.product_code,
    brandId: String(brand?.id ?? 'unknown'),
    brandName: brand?.brand_name || p.product_brand || 'Unknown',
    categoryId: String(p.product_category_id ?? ''),
    categoryName: category?.category_name || p.category_name || 'Uncategorized',
    subcategoryName: p.subcategory_name || '',
    shortDescription: p.product_description?.substring(0, 150) || '',
    description: p.product_description || '',
    gallery: images.length ? images : [NO_IMAGE],
    features: Object.entries(specs).map(([k, v]) => `${k}: ${v}`),
    specifications: specs,
    currency: 'INR',
    relatedProductIds: [],
    specGroups: [{ groupName: 'Specifications', fields }],
    price,
    minPrice,
    maxPrice,
    originalPrice: price * (1 + discount / 100),
    discountPercentage: discount,
    status: 'active',
    isPopular: false,
    isNew: false,
    rating: 0,
    reviewCount: 0,
    downloads: p.product_details_pdf ? [{ name: 'Product Details', type: 'pdf', size: 'PDF', url: fileUrl(p.product_details_pdf) }] : [],
    createdAt: p.created_at,
    warranty: p.warranty || 'Standard warranty',
    variants,
    hasVariants: variants.length > 0,
    stock: variants.reduce((sum: number, v: any) => sum + v.stock, 0),
    productType: p.product_type || '',
  };
};

export function ProductDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<{ products: any[]; categories: any[]; brands: any[] }>({ products: [], categories: [], brands: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [zoom, setZoom] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [variantId, setVariantId] = useState<number | null>(null);
  const { addToWishlist, removeFromWishlist, isInWishlist, isLoggedIn } = useApp();

  useEffect(() => {
    const get = (path: string) => fetch(`${baseurl}/api/${path}`).then(r => r.json());
    setLoading(true);
    setError('');
    setVariantId(null);
    setActiveImage(0);
    Promise.all([get('products/products-with-variants'), get('categories/'), get('brands/')])
      .then(([products, c, b]) => {
        if (!Array.isArray(products)) throw new Error('Invalid products data');
        setData({ products, categories: c.data || [], brands: b.data || [] });
      })
      .catch(() => setError('Failed to load product details. Please try again.'))
      .finally(() => setLoading(false));
  }, [slug]);

  const raw = useMemo(() => {
    const wanted = decodeURIComponent(slug || '');
    return data.products.find(p => slugify(p.product_name) === wanted)
      || data.products.find(p => String(p.id) === wanted.match(/^\d+/)?.[0]);
  }, [data, slug]);

  const product = useMemo(() => (raw ? transformProduct(raw, data.categories, data.brands) : null), [raw, data]);

  const related = useMemo(() => {
    if (!raw) return [];
    const others = data.products.filter(p => p.id !== raw.id);
    let list = others.filter(p => raw.subcategory_name && p.subcategory_name?.toLowerCase() === raw.subcategory_name.toLowerCase());
    if (!list.length) list = others.filter(p => raw.product_category_id !== null && p.product_category_id === raw.product_category_id);
    return list.slice(0, 4).map(p => transformProduct(p, data.categories, data.brands));
  }, [raw, data]);

  if (loading) return <div className="container mx-auto px-4 py-16 text-center text-muted-foreground animate-pulse">Loading product...</div>;

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-8">
        <EmptyState icon={<Package className="w-8 h-8" />} title="Product not found"
          description={error || "The product you're looking for doesn't exist or has been removed."}
          action={<Button asChild><Link to="/products">Browse Products</Link></Button>} />
      </div>
    );
  }

  const variants: any[] = product.variants;
  const selected = variants.find(v => v.id === variantId) || variants[0] || null;
  const discount = product.discountPercentage;
  // Checked per variant, so Black and Blue are saved separately
  const inWishlist = isInWishlist(product.id, selected?.id);
  const categoryLink = `/products?category=${slugify(product.categoryName).replace(/&/g, '')}`;

  const min = num(selected?.min_price) || product.minPrice;
  const max = num(selected?.max_price) || product.maxPrice;
  const single = num(selected?.price) || product.price;
  const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
  const priceText = min && max ? (min === max ? inr(min) : `${inr(min)} - ${inr(max)}`) : single ? inr(single) : 'Price on request';

  const selectVariant = (id: number) => {
    setVariantId(id);
    const url = variants.find(v => v.id === id)?.full_image_url;
    setActiveImage(Math.max(0, product.gallery.indexOf(url)));
  };

  const session = () => {
    try { return JSON.parse(localStorage.getItem('userSession') || 'null'); } catch { return null; }
  };

  const requireLogin = () => {
    if (isLoggedIn && session()?.userId) return true;
    notify('error', 'Please login to continue');
    setTimeout(() => (window.location.href = '/login'), 1500);
    return false;
  };

  const toggleWishlist = async () => {
    if (!requireLogin()) return;
    // Removes only the selected variant
    if (inWishlist) await removeFromWishlist(product.id, session().userId, selected?.id);
    else await addToWishlist(product.id, session().userId, selected?.id);
  };

  const requestQuote = async () => {
    if (!requireLogin()) return;
    const user = session();
    setSubmitting(true);
    try {
      const response = await fetch(`${baseurl}/api/quotations/single`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.userId,
          product_id: Number(product.id),
          product_name: product.name,
          product_code: selected?.part_code || product.sku,
          product_brand: selected?.brand || product.brandName,
          price: max || min || single,
          min_price: min,
          max_price: max,
          discount,
          quantity: 1,
          remarks: `Quotation requested for ${product.name} ${selected?.part_code || ''} (Qty: 1)`,
          customer_name: user.name || '',
          customer_mobile: user.mobile || '',
          customer_email: user.email || '',
          variant_image: selected?.full_image_url || null,
          // Selected part only, so the quotation is unambiguous
          variant_details: selected ? JSON.stringify([selected]) : null,
        }),
      });
      const result = await response.json();
      if (!result.success) throw new Error(result.message);
      notify('success', 'Quotation requested');
      navigate('/my-quotations');
    } catch (e: any) {
      notify('error', e.message || 'Failed to submit quotation request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <PageBreadcrumb items={[
        { label: 'Home', path: '/' },
        { label: 'Products', path: '/products' },
        { label: product.categoryName, path: categoryLink },
        { label: product.name },
      ]} />

      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 mb-12 items-start">
        <div className="lg:sticky lg:top-24">
          <div
            className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-white border cursor-zoom-in"
            onMouseMove={e => {
              const r = e.currentTarget.getBoundingClientRect();
              setZoom(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
            }}
            onMouseLeave={() => setZoom(null)}
          >
            <img src={product.gallery[activeImage] || NO_IMAGE} alt={product.name}
              className="w-full h-full object-contain p-4 transition-transform"
              style={zoom ? { transform: 'scale(2)', transformOrigin: zoom } : undefined} />
            {!zoom && <ZoomIn className="absolute top-4 right-4 w-5 h-5 text-muted-foreground" />}
            {discount > 0 && <Badge variant="destructive" className="absolute top-4 left-4">{discount}% OFF</Badge>}
          </div>
          <div className="grid grid-cols-4 gap-3 mt-4">
            {product.gallery.map((img: string, i: number) => (
              <button key={img} onClick={() => setActiveImage(i)}
                className={cn('aspect-square rounded-xl overflow-hidden border-2', activeImage === i ? 'border-primary' : 'border-border')}>
                <img src={img} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-3 text-sm">
            <BadgeCheck className="w-4 h-4 text-primary" />
            <span className="font-medium text-primary">{selected?.brand || product.brandName}</span>
            <span className="text-muted-foreground">· {product.categoryName}</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold mb-4">{product.name}</h1>
          <ProductSelector variants={variants} selected={selected} onSelect={selectVariant}
            price={priceText} category={product.categoryName} brandName={product.brandName} discount={discount} />

          <div className="flex flex-wrap gap-4 mb-5 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><Truck className="w-4 h-4 text-primary" />Pan-India delivery</span>
            <span className="flex items-center gap-1.5"><Wrench className="w-4 h-4" />Professional installation</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <Button size="lg" className={cn('w-full text-white', GRADIENT)}
              onClick={requestQuote} disabled={submitting || (variants.length > 0 && product.stock === 0)}>
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              {submitting ? 'Generating...' : 'Request for Quotation'}
            </Button>
            <Button size="lg" variant="outline" onClick={toggleWishlist}
              className={cn('w-full border-orange-400/60 text-orange-600', inWishlist && 'bg-red-500 text-white')}>
              <ShoppingCart className="w-4 h-4 mr-2" />
              {inWishlist ? 'Added' : 'Add to Cart'}
            </Button>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/products"><ArrowLeft className="w-4 h-4 mr-1.5" />Back to Products</Link>
          </Button>
        </div>
      </div>

      <ProductSheet key={raw.id} product={raw} products={data.products} selected={selected} />

      <VariantList variants={variants} selectedId={selected?.id} onSelect={selectVariant}
        category={product.categoryName} brandName={product.brandName} productName={product.name} />

      {related.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold">Related {raw.subcategory_name || 'Products'}</h2>
            <Button asChild variant="ghost" size="sm">
              <Link to={categoryLink}>View More<ChevronRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map(p => <ProductCard key={p.id} product={p as Product} />)}
          </div>
        </div>
      )}
    </div>
  );
}