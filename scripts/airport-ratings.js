import { readFileSync } from 'fs';

const audit = JSON.parse(readFileSync(new URL('../data/ratings.json', import.meta.url), 'utf8'));
export const ratingReviewDate = audit.reviewedAt;

export function ratingReview(airport) {
  return audit.airports[airport.name] || null;
}

export function recommendationRating(airport) {
  const review = ratingReview(airport);
  if (!review) return '待评（新收录）';
  if (review.stars === null && review.status === '待评') return '待评 · 证据低';
  if (!['高', '中', '低'].includes(review.confidence)) throw new Error(`Invalid confidence: ${airport.name}`);
  if (!Number.isInteger(review.stars) || review.stars < 1 || review.stars > 5
    || !review.reason || !review.sources?.length) {
    throw new Error(`Invalid rating review: ${airport.name}`);
  }
  const stars = airport.isUnderMaintenance ? Math.min(review.stars, 2) : review.stars;
  return `${'⭐'.repeat(stars)} · ${airport.isUnderMaintenance ? '维护观察' : review.status} · 证据${review.confidence}`;
}
