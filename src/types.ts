/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum Category {
  Electronics = "Electronics"
}

export enum ClothingSubcategory {
  Men = "Men",
  Women = "Women",
  Kids = "Kids",
  Unisex = "Unisex"
}

export interface ComparisonItem {
  website: string;
  price: number;
  discount: string;
  buyUrl: string;
  offers: string;
}

export interface PriceHistoryPoint {
  date: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  image: string;
  category: Category;
  subcategory?: ClothingSubcategory;
  currentPrice: number;
  originalPrice: number;
  discountPercentage: number;
  rating: number;
  reviewsCount: number;
  website: string;
  deliveryEstimate: string;
  lastUpdated: string; // ISO String or 5:00 PM format
  brand: string;
  color: string;
  hasCashback: boolean;
  bankOffers: string[];
  emiOptions: string[];
  isDeliveryAvailable: boolean;
  priceHistory: PriceHistoryPoint[];
  comparisons: ComparisonItem[];
  // 1-week performance metrics (Calculated from the past 7 days)
  weeklyViews?: number;        // Search/View volume
  weeklyPurchases?: number;    // Purchase count
  isTrending?: boolean;        // High trend index
  isHighestSearched?: boolean; // Highest searched product
  isBestRated?: boolean;       // Best rating products
  isHighPurchase?: boolean;    // High purchase products
  trendIndicator?: string;     // Trend percentage or label
}

export interface PriceAlert {
  id: string;
  productId: string;
  productName: string;
  currentPrice: number;
  conditionType: "price_below" | "discount_above" | "new_bank_offer";
  thresholdValue: number;
  channel: "email" | "push" | "both";
  isTriggered: boolean;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phoneNumber?: string;
  photoURL?: string;
  createdAt: string;
}

export interface AppState {
  user: UserProfile | null;
  wishlist: string[]; // Product IDs
  alerts: PriceAlert[];
  theme: "light" | "dark";
}

export interface AiMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}

export interface SearchState {
  history: string[];
  trending: string[];
  suggestions: string[];
}
