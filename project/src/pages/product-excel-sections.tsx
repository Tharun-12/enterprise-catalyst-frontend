// product-excel-sections.tsx
import { ExternalLink } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const SPECS = ['CAT6', 'CAT6A'];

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

  const details: [string, React.ReactNode][] = [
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

const PRODUCT_SPEC = [
  'Supports up to 500 MHz bandwidth for high-speed data transmission.',
  'Designed for 10 Gigabit Ethernet (10GBASE-T) applications up to 100 metres.',
  'Constructed with 24 AWG stranded copper conductors and RJ45 connectors.',
  'Compliant with ANSI/TIA-568.2-D, ISO/IEC 11801 Class EA, and IEEE 802.3bt PoE standards.',
];

const COMPARISON = [
  ['Particulars', 'CAT6', 'CAT6A'],
  ['Bandwidth', '250 MHz', '500 MHz'],
  ['Maximum Data Rate', '1 Gbps (100 m), 10 Gbps (up to 55 m)', '10 Gbps (100 m)'],
  ['Internal Design', 'Standard pair separation', 'Improved pair separation and crosstalk control'],
  ['Typical Applications', 'Offices, LAN, CCTV', 'Data Centers, High-Speed Networks, Enterprise Backbone'],
];

const MODELS = [
  ['Brand', 'CommScope CPCSSX2', 'CommScope NPC6ASZDB', 'Panduit UTP28X3BL', 'Panduit UTP6AX3BL'],
  ['Product Series', 'GigaSPEED X10D', 'NETCONNECT', 'TX6A-28', 'TX6A'],
  ['Conductor Type', '24 AWG Solid', '26 AWG Stranded', '28 AWG Stranded', '24 AWG Stranded'],
  ['Cable OD', '7.24 mm', '5.84 mm', '4.7 mm', '6.0 mm'],
  ['Jacket Material', 'PVC', 'LSZH', 'LSZH', 'LSZH'],
  ['Bandwidth', '500 MHz', '500 MHz', '500 MHz', '500 MHz'],
  ['Operating Temperature', '-10°C to +60°C', '-20°C to +60°C', '-10°C to +75°C', '-10°C to +75°C'],
  ['PoE Support', 'IEEE 802.3bt Type 4 (90W)', 'IEEE 802.3bt Type 4 (90W)', 'IEEE 802.3af/at/bt', 'IEEE 802.3af/at/bt'],
];

function SheetTable({ title, rows }: { title: string; rows: string[][] }) {
  return (
    <Card className="p-6">
      <h2 className="text-xl font-bold mb-4">{title}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <tbody>
            {rows.map((row, i) => (
              <tr key={row[0]} className={cn(i === 0 && 'font-semibold bg-muted/40')}>
                {row.map((cell, j) =>
                  j === 0
                    ? <th key={j} scope="row" className="border px-3 py-2 text-left">{cell}</th>
                    : <td key={j} className="border px-3 py-2">{cell}</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// Shown only for CAT6 / CAT6A products, so phones etc. are unaffected
export function ProductSheet({ spec }: { spec?: string }) {
  const type = (spec || '').replace(/\s+/g, '').toUpperCase();
  if (!SPECS.includes(type)) return null;

  return (
    <div className="space-y-6 mb-12">
      {type === 'CAT6A' && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Product Spec</h2>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            {PRODUCT_SPEC.map(line => <li key={line}>{line}</li>)}
          </ul>
        </Card>
      )}
      <SheetTable title="Comparison" rows={COMPARISON} />
      {type === 'CAT6A' && <SheetTable title="Add to compare" rows={MODELS} />}
    </div>
  );
}