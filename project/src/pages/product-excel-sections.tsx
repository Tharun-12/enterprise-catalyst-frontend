// product-excel-sections.tsx - ProductSelector (top) and ProductSheet (bottom)
import { useState, type ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

// ================= ProductSelector =================
type Key = 'spec_type' | 'color' | 'brand' | 'size';

// "1 Mtr", "1 Mtrs " and "1mtrs" all match
const norm = (key: Key, v?: string) =>
  key === 'size' ? String(parseFloat(v || '')) : (v || '').replace(/\s+/g, '').toLowerCase(); // "Cat 6A" matches "CAT6A"

interface SelectorProps {
  variants: any[];
  selected: any;
  onSelect: (id: number) => void;
  price: string;
  category: string;
  brandName: string;
  discount: number;
}

const DOTS: Record<string, string> = {
  black: '#000000', white: '#FFFFFF', blue: '#2563EB', red: '#DC2626', yellow: '#EAB308', green: '#16A34A',
};

export function ProductSelector({ variants, selected, onSelect, price, category, brandName, discount }: SelectorProps) {
  if (!selected) return <p className="text-3xl font-bold text-primary mb-6">{price}</p>;

  const rows = variants.map(v => ({ ...v, brand: v.brand || brandName }));
  const current = rows.find(v => v.id === selected.id) || rows[0];

  // Pick the variant with the clicked value that keeps most of the other choices
  const choose = (key: Key, value: string) => {
    const weights: Record<Key, number> = { spec_type: 8, brand: 4, color: 2, size: 1 };
    const score = (v: any) =>
      (Object.keys(weights) as Key[]).reduce(
        (sum, k) => sum + (norm(k, v[k]) === norm(k, current[k]) ? weights[k] : 0), 0);
    const matches = rows.filter(v => norm(key, v[key]) === norm(key, value));
    matches.sort((a, b) => score(b) - score(a));
    if (matches[0]) onSelect(matches[0].id);
  };

  // Only the values saved on this product's variants
  const group = (title: string, key: Key) => {
    const options: string[] = rows
      .map(v => String(v[key] || '').trim())
      .filter((x, i, all) => x && all.findIndex(y => norm(key, y) === norm(key, x)) === i);
    if (!options.length) return null;

    return (
      <div className="grid sm:grid-cols-[110px_1fr] gap-2 sm:items-center">
        <span className="text-sm font-semibold">{title}</span>
        <div className="flex flex-wrap gap-2">
          {options.map(option => {
            const active = norm(key, current[key]) === norm(key, option);
            return (
              <label
                key={option}
                className={cn(
                  'flex items-center gap-2 h-9 border rounded-full px-4 text-sm cursor-pointer transition-colors',
                  'focus-within:ring-2 focus-within:ring-primary/40',
                  active ? 'border-primary bg-primary/10 text-primary font-semibold' : 'hover:border-primary/50'
                )}
              >
                <input
                  type="checkbox"
                  className={key === 'size' ? 'accent-primary' : 'sr-only'}
                  checked={active}
                  onChange={() => choose(key, option)}
                />
                {key === 'color' && (
                  <span className="w-3.5 h-3.5 rounded-full border"
                    style={{ backgroundColor: DOTS[option.toLowerCase()] || '#CCCCCC' }} />
                )}
                {option}
              </label>
            );
          })}
        </div>
      </div>
    );
  };

  const details: [string, ReactNode][] = [
    ['Part Code', current.part_code],
    ['Category', current.category || category],
    ['Description', current.description],
    ['Availability', current.availability],
    ['Price', (
      <>
        <span className="text-2xl font-bold text-primary">{price}</span>
        {discount > 0 && <span className="ml-2 text-xs font-semibold text-red-600">{discount}% OFF</span>}
        <span className="block text-xs text-muted-foreground mt-1">
          Indicative price that may vary with the market. Contact sales for an accurate price and validity.
        </span>
      </>
    )],
    ['Data Sheet', current.datasheet_url ? (
      <a href={current.datasheet_url} target="_blank" rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
        <ExternalLink className="w-4 h-4" />Open datasheet
      </a>
    ) : 'Not available'],
  ];

  return (
    <div className="space-y-5 mb-6">
      <dl className="border rounded-xl overflow-hidden text-sm divide-y bg-background">
        {details.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[110px_1fr]">
            <dt className="bg-[#1F4E79] text-white font-semibold px-3 py-2.5 flex items-center">{label}</dt>
            <dd className="px-3 py-2.5 min-w-0 break-words">{value || '-'}</dd>
          </div>
        ))}
      </dl>

      {group('Specs', 'spec_type')}
      {group('Color', 'color')}
      {group('Brand', 'brand')}
      {group('Size', 'size')}

      <label className="grid sm:grid-cols-[110px_1fr] gap-2 sm:items-center text-sm font-semibold">
        Part Code
        <select
          className="w-full h-9 border rounded-md bg-background px-2 font-normal"
          value={current.id}
          onChange={e => onSelect(Number(e.target.value))}
        >
          {rows.map(v => (
            <option key={v.id} value={v.id}>{v.part_code || `Variant ${v.id}`}</option>
          ))}
        </select>
      </label>
    </div>
  );
}

// ================= ProductSheet =================
const MAX_COLUMNS = 4;

const text = (v: unknown) => String(v ?? '').trim();

// "Cat 6A", "CAT6 A", "Category 6" -> CAT6A / CAT6
const cableType = (...sources: unknown[]) =>
  sources.map(text).join(' | ')
    .match(/cat(?:egory)?\s*-?\s*\d\s*[ae]?(?![a-z0-9])/i)?.[0]
    .replace(/egory|\s|-/gi, '').toUpperCase() || '';

const specsOf = (raw: unknown): Record<string, string> => {
  let value: any = raw;
  if (typeof raw === 'string') {
    try { value = JSON.parse(raw); } catch { return {}; }
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).map(([k, v]) => [k.trim(), text(v)]).filter(([k, v]) => k && v));
};

const productType = (p: any) => cableType(p.product_name, p.product_description);
const variantType = (v: any) => cableType(v.spec_type, v.variant_name, v.description);

// Variant specifications win. Product specifications apply only to the same cable type,
// so CAT6 values are never shown against a CAT6A part.
const variantSpecs = (p: any, v: any) => {
  const base = productType(p);
  const own = variantType(v);
  return { ...(!base || !own || base === own ? specsOf(p.specifications) : {}), ...specsOf(v.specifications) };
};

const unique = (list: string[]) =>
  list.filter((x, i) => list.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i);

const lookup = (specs: Record<string, string>, label: string) =>
  Object.entries(specs).find(([k]) => k.toLowerCase() === label.toLowerCase())?.[1];

const money = (v: any) => {
  const min = Number(v.min_price || v.price);
  const max = Number(v.max_price || v.price);
  const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
  if (!min && !max) return '';
  return min && max && min !== max ? `${inr(min)} - ${inr(max)}` : inr(min || max);
};

function Table({ head, rows }: { head: ReactNode[]; rows: [string, ReactNode[]][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-muted/40">
            {head.map((cell, i) => <th key={i} className="border px-3 py-2 text-left align-top">{cell}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, cells]) => (
            <tr key={label}>
              <th scope="row" className="border px-3 py-2 text-left">{label}</th>
              {cells.map((cell, i) => <td key={i} className="border px-3 py-2">{cell || '-'}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <Card className="p-6">
    <h2 className="text-xl font-bold mb-4">{title}</h2>
    {children}
  </Card>
);

interface Props {
  product: any;      // raw API product being viewed
  products: any[];   // all raw API products
  selected: any;     // selected variant
}

export function ProductSheet({ product, products, selected }: Props) {
  // Same subcategory, current product first
  const peers = [product, ...products.filter(p =>
    p.id !== product.id && p.sub_category_id != null && p.sub_category_id === product.sub_category_id)];

  // ---- Product Spec: one bullet per line of extra_information ----
  const bullets = text(selected?.features || product.extra_information)
    .split(/\r?\n|•/).map(s => s.trim()).filter(Boolean);
  const current = selected ? variantSpecs(product, selected) : specsOf(product.specifications);

  // ---- Comparison: by cable type (CAT6, CAT6A...), otherwise by product ----
  const groups = new Map<string, Record<string, string>>();
  const addGroup = (name: string, specs: Record<string, string>) => {
    if (!Object.keys(specs).length) return;
    groups.set(name, { ...specs, ...groups.get(name) });
  };
  const isCable = !!(productType(product) || (selected && variantType(selected)));
  peers.forEach(p => {
    if (isCable) {
      if (productType(p)) addGroup(productType(p), specsOf(p.specifications));
      (p.variants || []).forEach((v: any) => {
        if (variantType(v)) addGroup(variantType(v), specsOf(v.specifications));
      });
    } else {
      addGroup(text(p.product_name), specsOf(p.specifications));
    }
  });
  const columns = Array.from(groups.entries()).slice(0, MAX_COLUMNS);
  const comparisonRows: [string, ReactNode[]][] = unique(columns.flatMap(([, s]) => Object.keys(s)))
    .map(label => [label, columns.map(([, s]) => lookup(s, label))]);

  // ---- Add to compare: the user picks the models ----
  const models = peers.flatMap(p => (p.variants || []).map((v: any) => ({
    id: v.id as number,
    p,
    v,
    specs: variantSpecs(p, v),
    name: [text(v.brand || p.product_brand), text(v.part_code) || text(p.product_name)].join(' '),
  })));
  const [ids, _setIds] = useState<number[]>(() => models.slice(0, MAX_COLUMNS).map(m => m.id));
  const chosen = models.filter(m => ids.includes(m.id));

  const field = (label: string, get: (m: any) => ReactNode): [string, ReactNode[]] => [label, chosen.map(get)];
  const modelRows = [
    field('Brand', m => text(m.v.brand || m.p.product_brand)),
    field('Product Series', m => text(m.p.product_series)),
    field('Cable Category', m => variantType(m.v)),
    ...unique(chosen.flatMap(m => Object.keys(m.specs))).map(label => field(label, m => lookup(m.specs, label))),
    field('Color', m => text(m.v.color)),
    field('Size', m => text(m.v.size)),
    field('Availability', m => text(m.v.availability)),
    field('Price', m => money(m.v)),
    field('Warranty', m => text(m.p.warranty)),
    field('Data Sheet', m => /^https?:\/\//i.test(text(m.v.datasheet_url)) && (
      <a href={m.v.datasheet_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Open</a>
    )),
  ].filter(([, cells]) => cells.some(Boolean));

  return (
    <div className="space-y-6 mb-12">
      {(bullets.length > 0 || Object.keys(current).length > 0) && (
        <Section title="Product Spec">
          {bullets.length > 0 && (
            <ul className="list-disc pl-5 space-y-1 text-sm mb-4">
              {bullets.map((line, i) => <li key={i}>{line}</li>)}
            </ul>
          )}
          <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm">
            {Object.entries(current).map(([k, v]) => (
              <div key={k} className="flex gap-2"><dt className="font-semibold">{k}:</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </Section>
      )}

      {comparisonRows.length > 0 && (
        <Section title="Comparison">
          <Table head={['Particulars', ...columns.map(([name]) => name)]} rows={comparisonRows} />
        </Section>
      )}

      {models.length > 1 && (
        <Section title="Add to compare">
          {/* <select
            className="h-9 w-full sm:max-w-sm border rounded-md bg-background px-2 text-sm mb-4"
            value=""
            disabled={chosen.length >= MAX_COLUMNS}
            onChange={e => setIds([...ids, Number(e.target.value)])}
          >
            <option value="">
              {chosen.length >= MAX_COLUMNS ? `Remove one to add another (max ${MAX_COLUMNS})` : '+ Add a model'}
            </option>
            {models.filter(m => !ids.includes(m.id)).map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select> */}
          {chosen.length > 0 && (
            <Table
              head={['Particulars', ...chosen.map(m => (
                <span key={m.id}>
                  {m.name}
                  {/* <button type="button" onClick={() => setIds(ids.filter(id => id !== m.id))}
                    className="block text-xs font-normal text-muted-foreground hover:text-red-600">Remove</button> */}
                </span>
              ))]}
              rows={modelRows}
            />
          )}
        </Section>
      )}
    </div>
  );
}