export interface ProductConfig {
  id: string;
  name: string;
  size: '1 Litre';
  price: number;
  image: string;
  fallbackHeroImage: string;
  description: string;
  originNote: string;
  craftPoints: readonly string[];
}

/**
 * Central single-product configuration.
 * Keep `price` at 0 until the business configures the live INR unit price.
 * Only one size ("1 Litre") is offered across the storefront.
 */
export const product: ProductConfig = {
  id: 'desi-ghee-1l',
  name: 'Pure Desi Ghee',
  size: '1 Litre',
  price: 900,
  image: '/src/assets/images/ghee_product_jar_1796823635036.jpg',
  fallbackHeroImage: '/src/assets/images/farm_fallback_hero_1796823636339.jpg',
  description:
    'Small-batch Pure Desi Ghee crafted from whole milk of pasture-raised Gir cows and Murrah buffaloes. Overnight-set in handmade terracotta earthen pots, hand-churned with a traditional wooden Bilona, and slow-simmered over gentle embers until naturally granular and golden.',
  originNote: 'Single-farm harvest · Traditional wooden Bilona method',
  craftPoints: [
    'Single size: 1 Litre heavy clear glass jar with brass-finish lid',
    'Set overnight in porous terracotta handis for rich natural culture',
    'Bi-directional wooden Bilona churning preserves aroma and texture',
    'Slow-clarified in brass vessels and double-filtered through muslin',
  ],
};
