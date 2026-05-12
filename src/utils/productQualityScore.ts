import { Product } from "@/types";

export function scoreProduct(product: Product): number {
  if (!product.inStock) return -Infinity;

  let score = 0;

  // ── Engagement signals (60%) ───────────────────────────────────────────────

  // Normalised bestseller rank / total orders (0.25)
  // Lower rank = better; we invert so rank 1 → 1.0, no rank → 0
  const totalOrders = product.totalOrders ?? 0;
  const bestsellerRank = product.bestsellerRank ?? 0;
  if (bestsellerRank > 0) {
    // Map rank to a 0-1 score: rank 1 → 1, rank 100 → ~0
    score += 0.25 * (1 / Math.log(bestsellerRank + Math.E));
  } else if (totalOrders > 0) {
    // No explicit rank but has order data: use a softer proxy
    const orderScore = Math.min(totalOrders / 500, 1);
    score += 0.25 * orderScore;
  }

  // Wilson-lower-bound–style rating × review confidence (0.25)
  const rating = product.rating ?? 0;
  const reviews = product.reviews ?? 0;
  if (rating > 0 && reviews > 0) {
    const z = 1.96; // 95% confidence
    const p = rating / 5; // normalise to 0-1
    const n = reviews;
    const wilson =
      (p + (z * z) / (2 * n) - z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n)) /
      (1 + (z * z) / n);
    score += 0.25 * Math.max(wilson, 0);
  }

  // Featured flag (0.10)
  if (product.featured) {
    score += 0.1;
  }

  // ── Content completeness signals (30%) ────────────────────────────────────

  // Image count — full credit at 5+ distinct images (0.12)
  const imageUrls = new Set<string>();
  if (product.front_png) imageUrls.add(product.front_png);
  if (product.side_png) imageUrls.add(product.side_png);
  if (product.detail_png) imageUrls.add(product.detail_png);
  if (product.lifestyle_png) imageUrls.add(product.lifestyle_png);
  if (product.additional_images) {
    product.additional_images.forEach((img) => {
      if (img) imageUrls.add(img);
    });
  }
  const imageCount = imageUrls.size;
  score += 0.12 * Math.min(imageCount / 5, 1);

  // Description length — no credit <50 chars, partial up to 300, full at 300+ (0.10)
  const descLen = (product.description ?? "").length;
  if (descLen >= 300) {
    score += 0.1;
  } else if (descLen >= 50) {
    score += 0.1 * ((descLen - 50) / 250);
  }

  // Detail richness — 1 pt each for: materials, dimensions (l/w/h), colors, brand, finish, warranty, care_instructions (0.08)
  let detailPoints = 0;
  if (product.materials && product.materials.trim()) detailPoints++;
  if (
    product.dimensions &&
    (product.dimensions.length > 0 || product.dimensions.width > 0 || product.dimensions.height > 0)
  )
    detailPoints++;
  if (product.colors && product.colors.length > 0) detailPoints++;
  if (product.brand && product.brand !== "Unknown Brand") detailPoints++;
  if (product.finish && product.finish.trim()) detailPoints++;
  if (product.warranty && product.warranty.trim()) detailPoints++;
  if (product.careInstructions && product.careInstructions.trim()) detailPoints++;
  score += 0.08 * (detailPoints / 7);

  // ── Freshness & availability signals (10%) ────────────────────────────────

  // isNew flag (0.05)
  if (product.isNew) {
    score += 0.05;
  }

  // Discount presence (0.03)
  if (product.discount && product.discount > 0) {
    score += 0.03;
  }

  // inStock bonus — already enforced above with -Infinity penalty (0.02)
  score += 0.02;

  return score;
}

export function sortByQuality(products: Product[]): Product[] {
  return [...products].sort((a, b) => {
    const scoreA = scoreProduct(a);
    const scoreB = scoreProduct(b);
    if (scoreA === -Infinity && scoreB === -Infinity) return 0;
    if (scoreA === -Infinity) return 1;
    if (scoreB === -Infinity) return -1;
    return scoreB - scoreA;
  });
}
