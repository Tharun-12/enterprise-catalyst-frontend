// hooks/use-variants-wishlist.ts
import { useState } from 'react';
import { toast } from 'sonner';
import { useApp } from '@/hooks/use-app';
import { baseurl } from '@/Baseurl/baseurl';

type Id = string | number;

const sameId = (a?: Id | null, b?: Id | null) => String(a ?? '') === String(b ?? '');

export function useVariantWishlist() {
  const { wishlistProducts, fetchWishlist, isLoggedIn } = useApp();
  const [busy, setBusy] = useState(false);

  // One wishlist row per product + variant
  const find = (productId: Id, variantId?: Id) =>
    ((wishlistProducts || []) as any[]).find(
      p =>
        sameId(p.product_id ?? p.id, productId) &&
        sameId(p.selected_variant_id ?? p.variant_id, variantId));

  const isSaved = (productId: Id, variantId?: Id) => Boolean(find(productId, variantId));

  const toggle = async (productId: Id, variantId?: Id) => {
    let userId: number | undefined;
    try { userId = JSON.parse(localStorage.getItem('userSession') || 'null')?.userId; } catch { userId = undefined; }
    if (!isLoggedIn || !userId) {
      toast.error('Please login to use the wishlist');
      setTimeout(() => (window.location.href = '/login'), 1500);
      return;
    }
    if (busy) return;
    setBusy(true);

    const saved = find(productId, variantId);
    try {
      if (saved && !saved.wishlist_id) throw new Error('Wishlist row ID is missing from the API');

      // Removing uses the wishlist row id, so other variants stay saved
      const response = saved
        ? await fetch(`${baseurl}/api/wishlist/${saved.wishlist_id}`, { method: 'DELETE' })
        : await fetch(`${baseurl}/api/wishlist`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              user_id: userId,
              product_id: Number(productId),
              variant_id: variantId != null ? Number(variantId) : null,
            }),
          });
      const result = await response.json();
      if (!result.success) throw new Error(result.message);
      await fetchWishlist(userId);
      toast.success(saved ? 'Removed from wishlist' : 'Added to wishlist');
    } catch (e: any) {
      toast.error(e.message || 'Failed to update wishlist');
    } finally {
      setBusy(false);
    }
  };

  return { isSaved, toggle, busy };
}