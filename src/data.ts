/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Category, Product } from "./types";

// Helper to map generated names to correct real-world brands
export function getCorrectBrand(productName: string, fallbackBrand: string): string {
  const nameLower = productName.toLowerCase();
  if (nameLower.includes("playstation") || nameLower.includes("sony") || nameLower.includes("wh-1000xm5")) return "Sony";
  if (nameLower.includes("iphone") || nameLower.includes("macbook") || nameLower.includes("ipad") || nameLower.includes("apple") || nameLower.includes("watch")) return "Apple";
  if (nameLower.includes("galaxy") || nameLower.includes("samsung")) return "Samsung";
  if (nameLower.includes("oneplus")) return "OnePlus";
  if (nameLower.includes("bose") || nameLower.includes("quietcomfort")) return "Bose";
  if (nameLower.includes("dyson")) return "Dyson";
  if (nameLower.includes("canon") || nameLower.includes("eos")) return "Canon";
  if (nameLower.includes("rog") || nameLower.includes("asus")) return "Asus";
  if (nameLower.includes("logitech") || nameLower.includes("mx master")) return "Logitech";
  if (nameLower.includes("razer") || nameLower.includes("blackwidow")) return "Razer";
  if (nameLower.includes("kindle")) return "Amazon";
  return fallbackBrand;
}

// Resilient fallback images when external CDNs fail (e.g. in sandboxed frames or with adblockers)
// This maps exact product search queries or titles directly to their true official product website images (e.g. from Amazon)
export function getFallbackImage(productName: string): string {
  const nameLower = productName.toLowerCase();
  
  if (nameLower.includes("iphone 16 pro") || nameLower.includes("iphone 16 pro max") || nameLower.includes("iphone 16") || nameLower.includes("iphone")) {
    return "https://m.media-amazon.com/images/I/61G7hXyEklL._SL1500_.jpg";
  }
  if (nameLower.includes("galaxy s25") || nameLower.includes("s25 ultra") || nameLower.includes("s25")) {
    return "https://m.media-amazon.com/images/I/71L-fS6X7WL._SL1500_.jpg";
  }
  if (nameLower.includes("oneplus 12") || nameLower.includes("oneplus")) {
    return "https://m.media-amazon.com/images/I/617S8YgG-FL._SL1500_.jpg";
  }
  if (nameLower.includes("playstation") || nameLower.includes("ps5") || nameLower.includes("console")) {
    return "https://m.media-amazon.com/images/I/51051FiD9UL._SL1500_.jpg";
  }
  if (nameLower.includes("macbook pro m4") || nameLower.includes("macbook pro")) {
    return "https://m.media-amazon.com/images/I/61Z65Z-EFTL._SL1500_.jpg";
  }
  if (nameLower.includes("macbook air m3") || nameLower.includes("macbook air") || nameLower.includes("macbook")) {
    return "https://m.media-amazon.com/images/I/71ItMToofdL._SL1500_.jpg";
  }
  if (nameLower.includes("ipad pro m4") || nameLower.includes("ipad pro") || nameLower.includes("ipad")) {
    return "https://m.media-amazon.com/images/I/61Yh94-MlhL._SL1500_.jpg";
  }
  if (nameLower.includes("wh-1000xm5") || nameLower.includes("sony headphones") || nameLower.includes("sony wh")) {
    return "https://m.media-amazon.com/images/I/51aXvjzcKLL._SL1500_.jpg";
  }
  if (nameLower.includes("apple watch series 10") || nameLower.includes("apple watch") || nameLower.includes("series 10")) {
    return "https://m.media-amazon.com/images/I/71e-YhA9S6L._SL1500_.jpg";
  }
  if (nameLower.includes("bose quietcomfort ultra") || nameLower.includes("bose earbuds") || nameLower.includes("quietcomfort ultra")) {
    return "https://m.media-amazon.com/images/I/51-mUo-A+FL._SL1500_.jpg";
  }
  if (nameLower.includes("quietcomfort wireless noise cancelling over-ear") || nameLower.includes("quietcomfort wireless over-ear")) {
    return "https://m.media-amazon.com/images/I/51KzL986vVL._SL1500_.jpg";
  }
  if (nameLower.includes("linkbuds")) {
    return "https://m.media-amazon.com/images/I/51bA7Y5N31L._SL1500_.jpg";
  }
  if (nameLower.includes("kindle paperwhite") || nameLower.includes("kindle")) {
    return "https://m.media-amazon.com/images/I/51U63+P7gFL._SL1500_.jpg";
  }
  if (nameLower.includes("rog ally") || nameLower.includes("handheld gaming")) {
    return "https://m.media-amazon.com/images/I/71PshA0TcoL._SL1500_.jpg";
  }
  if (nameLower.includes("mx master 3s") || nameLower.includes("mx master") || nameLower.includes("mouse")) {
    return "https://m.media-amazon.com/images/I/61I2H6-Y4kL._SL1500_.jpg";
  }
  if (nameLower.includes("blackwidow v4 pro") || nameLower.includes("blackwidow") || nameLower.includes("keyboard")) {
    return "https://m.media-amazon.com/images/I/71uV4lK3EAL._SL1500_.jpg";
  }
  if (nameLower.includes("canon eos r50") || nameLower.includes("canon") || nameLower.includes("eos") || nameLower.includes("camera")) {
    return "https://m.media-amazon.com/images/I/7178WfR69PL._SL1500_.jpg";
  }
  if (nameLower.includes("samsung 55-inch") || nameLower.includes("samsung tv") || nameLower.includes("neo qled") || nameLower.includes("smart tv") || nameLower.includes("television")) {
    return "https://m.media-amazon.com/images/I/81M1yZ+Q0yL._SL1500_.jpg";
  }
  if (nameLower.includes("dyson v15") || nameLower.includes("dyson") || nameLower.includes("vacuum") || nameLower.includes("cleaner")) {
    return "https://m.media-amazon.com/images/I/51wXU4pWk8L._SL1100_.jpg";
  }
  
  // High quality default Amazon hardware image if nothing else matches
  return "https://m.media-amazon.com/images/I/61G7hXyEklL._SL1500_.jpg";
}

// Find the comparison store/deal with the absolute lowest price for a product
export function getBestDeal(product: Product) {
  if (!product.comparisons || product.comparisons.length === 0) {
    return {
      website: product.website || "Amazon",
      price: product.currentPrice,
      buyUrl: "https://www.amazon.in",
      discount: `${product.discountPercentage}% Off`,
      offers: product.bankOffers?.[0] || ""
    };
  }
  return product.comparisons.reduce((best, current) => {
    return current.price < best.price ? current : best;
  }, product.comparisons[0]);
}

// Manual high-quality starter products with real Amazon CDN image URLs and 1-week performance metrics
const STARTER_PRODUCTS: Product[] = [
  {
    id: "prod-ps5",
    name: "Sony PlayStation 5 Console (CFI-2000 Slim)",
    image: "https://m.media-amazon.com/images/I/51051FiD9UL._SL1500_.jpg",
    category: Category.Electronics,
    currentPrice: 49990,
    originalPrice: 54990,
    discountPercentage: 9,
    rating: 4.8,
    reviewsCount: 1240,
    website: "Amazon",
    deliveryEstimate: "Tomorrow, Morning",
    lastUpdated: "5:00 PM",
    brand: "Sony",
    color: "White/Black",
    hasCashback: true,
    bankOffers: [
      "Flat ₹1,500 Instant Discount on SBI Credit Cards",
      "5% Cashback on Amazon Pay ICICI Card"
    ],
    emiOptions: [
      "No Cost EMI available up to 9 months",
      "Low Cost EMI starting from ₹2,420/month"
    ],
    isDeliveryAvailable: true,
    priceHistory: [
      { date: "Jul 1", price: 52990 },
      { date: "Jul 3", price: 51990 },
      { date: "Jul 5", price: 50990 },
      { date: "Jul 7", price: 49990 }
    ],
    comparisons: [
      {
        website: "Amazon",
        price: 49990,
        discount: "9% Off + Bank Discount",
        buyUrl: "https://www.amazon.in",
        offers: "Flat ₹1,500 SBI Off"
      },
      {
        website: "Flipkart",
        price: 48999,
        discount: "11% Off",
        buyUrl: "https://www.flipkart.com",
        offers: "Exchange Bonus up to ₹2,000"
      },
      {
        website: "Croma",
        price: 49490,
        discount: "10% Off",
        buyUrl: "https://www.croma.com",
        offers: "No Cost EMI up to 6 Months"
      }
    ],
    weeklyViews: 14500,
    weeklyPurchases: 3200,
    isTrending: true,
    trendIndicator: "+45% views this week"
  },
  {
    id: "prod-iphone16",
    name: "Apple iPhone 16 Pro (256GB, Desert Titanium)",
    image: "https://m.media-amazon.com/images/I/61G7hXyEklL._SL1500_.jpg",
    category: Category.Electronics,
    currentPrice: 119900,
    originalPrice: 129900,
    discountPercentage: 7,
    rating: 4.9,
    reviewsCount: 852,
    website: "Amazon",
    deliveryEstimate: "2 Days, Standard",
    lastUpdated: "5:00 PM",
    brand: "Apple",
    color: "Desert Titanium",
    hasCashback: true,
    bankOffers: [
      "₹5,000 Instant Discount on HDFC Credit Cards",
      "5% Cashback on Flipkart Axis Card"
    ],
    emiOptions: [
      "No Cost EMI available up to 12 months",
      "Standard EMI starting from ₹5,800/month"
    ],
    isDeliveryAvailable: true,
    priceHistory: [
      { date: "Jul 1", price: 124900 },
      { date: "Jul 3", price: 122900 },
      { date: "Jul 5", price: 120900 },
      { date: "Jul 7", price: 119900 }
    ],
    comparisons: [
      {
        website: "Amazon",
        price: 119900,
        discount: "7% Off + HDFC Deal",
        buyUrl: "https://www.amazon.in",
        offers: "₹5,000 HDFC Card Off"
      },
      {
        website: "Flipkart",
        price: 119900,
        discount: "7% Off + Bank Discount",
        buyUrl: "https://www.flipkart.com",
        offers: "₹5,000 HDFC Instant Off"
      },
      {
        website: "Reliance Digital",
        price: 120500,
        discount: "7% Off",
        buyUrl: "https://www.reliancedigital.in",
        offers: "OneCard 10% CashBack"
      }
    ],
    weeklyViews: 45200,
    weeklyPurchases: 4120,
    isHighestSearched: true,
    trendIndicator: "45K+ searches this week"
  },
  {
    id: "prod-s25",
    name: "Samsung Galaxy S25 Ultra 5G (512GB, Titanium Gray)",
    image: "https://m.media-amazon.com/images/I/71L-fS6X7WL._SL1500_.jpg",
    category: Category.Electronics,
    currentPrice: 134999,
    originalPrice: 144999,
    discountPercentage: 6,
    rating: 4.9,
    reviewsCount: 412,
    website: "Amazon",
    deliveryEstimate: "Tomorrow, Evening",
    lastUpdated: "5:00 PM",
    brand: "Samsung",
    color: "Titanium Gray",
    hasCashback: true,
    bankOffers: [
      "Flat ₹6,000 Instant Savings on ICICI Bank Cards",
      "₹3,000 bonus exchange offer"
    ],
    emiOptions: [
      "No Cost EMI for 18 months using Samsung Finance+",
      "Low Cost EMI from ₹6,500/month"
    ],
    isDeliveryAvailable: true,
    priceHistory: [
      { date: "Jul 1", price: 139999 },
      { date: "Jul 3", price: 137999 },
      { date: "Jul 5", price: 136999 },
      { date: "Jul 7", price: 134999 }
    ],
    comparisons: [
      {
        website: "Amazon",
        price: 134999,
        discount: "6% Off + Free Buds",
        buyUrl: "https://www.amazon.in",
        offers: "₹6,000 ICICI Discount"
      },
      {
        website: "Flipkart",
        price: 135999,
        discount: "6% Off",
        buyUrl: "https://www.flipkart.com",
        offers: "Exchange Bonus ₹5,000"
      },
      {
        website: "Croma",
        price: 134500,
        discount: "7% Off",
        buyUrl: "https://www.croma.com",
        offers: "10% Instant cashback"
      }
    ],
    weeklyViews: 31400,
    weeklyPurchases: 1850,
    isBestRated: true,
    trendIndicator: "Rated 4.9 by users"
  },
  {
    id: "prod-macbook",
    name: "Apple MacBook Pro 14-inch (M4 Chip, 16GB RAM, 512GB SSD)",
    image: "https://m.media-amazon.com/images/I/61Z65Z-EFTL._SL1500_.jpg",
    category: Category.Electronics,
    currentPrice: 154900,
    originalPrice: 169900,
    discountPercentage: 8,
    rating: 4.8,
    reviewsCount: 310,
    website: "Amazon",
    deliveryEstimate: "Tomorrow, Morning",
    lastUpdated: "5:00 PM",
    brand: "Apple",
    color: "Space Black",
    hasCashback: true,
    bankOffers: [
      "Flat ₹7,000 Instant Discount on SBI Cards",
      "No Cost EMI up to 12 months"
    ],
    emiOptions: [
      "No Cost EMI available up to 12 months",
      "Standard EMI starting from ₹7,450/month"
    ],
    isDeliveryAvailable: true,
    priceHistory: [
      { date: "Jul 1", price: 164900 },
      { date: "Jul 3", price: 159900 },
      { date: "Jul 5", price: 156900 },
      { date: "Jul 7", price: 154900 }
    ],
    comparisons: [
      {
        website: "Amazon",
        price: 154900,
        discount: "8% Off + Bank Deal",
        buyUrl: "https://www.amazon.in",
        offers: "₹7,000 Instant Off"
      },
      {
        website: "Reliance Digital",
        price: 156900,
        discount: "7% Off",
        buyUrl: "https://www.reliancedigital.in",
        offers: "Free Apple Gift Voucher"
      },
      {
        website: "Croma",
        price: 155500,
        discount: "8% Off",
        buyUrl: "https://www.croma.com",
        offers: "Exchange old laptop for up to ₹15,000"
      }
    ],
    weeklyViews: 21200,
    weeklyPurchases: 2150,
    isHighPurchase: true,
    trendIndicator: "2.1K+ bought this week"
  },
  {
    id: "prod-sonyheadphones",
    name: "Sony WH-1000XM5 Wireless Active Noise Cancelling Headphones",
    image: "https://m.media-amazon.com/images/I/51aXvjzcKLL._SL1500_.jpg",
    category: Category.Electronics,
    currentPrice: 26990,
    originalPrice: 34990,
    discountPercentage: 22,
    rating: 4.7,
    reviewsCount: 3410,
    website: "Amazon",
    deliveryEstimate: "Tomorrow, Afternoon",
    lastUpdated: "5:00 PM",
    brand: "Sony",
    color: "Stealth Black",
    hasCashback: true,
    bankOffers: [
      "Flat ₹2,000 Instant Discount on HDFC Credit Cards",
      "5% Cashback on Amazon Pay ICICI Card"
    ],
    emiOptions: [
      "No Cost EMI available up to 6 months",
      "EMI starts from ₹1,300/month"
    ],
    isDeliveryAvailable: true,
    priceHistory: [
      { date: "Jul 1", price: 29990 },
      { date: "Jul 3", price: 28990 },
      { date: "Jul 5", price: 27990 },
      { date: "Jul 7", price: 26990 }
    ],
    comparisons: [
      {
        website: "Amazon",
        price: 26990,
        discount: "22% Off",
        buyUrl: "https://www.amazon.in",
        offers: "₹2,000 HDFC Instant Off"
      },
      {
        website: "Croma",
        price: 27990,
        discount: "20% Off",
        buyUrl: "https://www.croma.com",
        offers: "Flat coupon of ₹1,000"
      },
      {
        website: "Reliance Digital",
        price: 27499,
        discount: "21% Off",
        buyUrl: "https://www.reliancedigital.in",
        offers: "SBI Credit card 10% off"
      }
    ],
    weeklyViews: 18400,
    weeklyPurchases: 1540,
    isTrending: true,
    trendIndicator: "+38% views this week"
  },
  {
    id: "prod-applewatch",
    name: "Apple Watch Series 10 GPS (46mm, Jet Black Aluminum)",
    image: "https://m.media-amazon.com/images/I/71e-YhA9S6L._SL1500_.jpg",
    category: Category.Electronics,
    currentPrice: 42900,
    originalPrice: 46900,
    discountPercentage: 8,
    rating: 4.8,
    reviewsCount: 450,
    website: "Amazon",
    deliveryEstimate: "Tomorrow, Evening",
    lastUpdated: "5:00 PM",
    brand: "Apple",
    color: "Jet Black",
    hasCashback: true,
    bankOffers: [
      "Flat ₹2,500 Instant Discount on ICICI Bank Cards"
    ],
    emiOptions: [
      "No Cost EMI available up to 9 months"
    ],
    isDeliveryAvailable: true,
    priceHistory: [
      { date: "Jul 1", price: 45900 },
      { date: "Jul 3", price: 44900 },
      { date: "Jul 5", price: 43900 },
      { date: "Jul 7", price: 42900 }
    ],
    comparisons: [
      {
        website: "Amazon",
        price: 42900,
        discount: "8% Off",
        buyUrl: "https://www.amazon.in",
        offers: "₹2,500 ICICI Savings"
      },
      {
        website: "Flipkart",
        price: 43500,
        discount: "7% Off",
        buyUrl: "https://www.flipkart.com",
        offers: "Flat ₹2,000 Off on Card"
      }
    ],
    weeklyViews: 28200,
    weeklyPurchases: 1980,
    isHighestSearched: true,
    trendIndicator: "28K+ searches this week"
  },
  {
    id: "prod-boseearbuds",
    name: "Bose QuietComfort Ultra Wireless Noise Cancelling Earbuds",
    image: "https://m.media-amazon.com/images/I/51-mUo-A+FL._SL1500_.jpg",
    category: Category.Electronics,
    currentPrice: 22900,
    originalPrice: 25900,
    discountPercentage: 11,
    rating: 4.8,
    reviewsCount: 154,
    website: "Amazon",
    deliveryEstimate: "2 Days, Fast",
    lastUpdated: "5:00 PM",
    brand: "Bose",
    color: "Triple Black",
    hasCashback: true,
    bankOffers: [
      "Flat ₹1,500 Discount on Amex Cards"
    ],
    emiOptions: [
      "No Cost EMI for 6 months"
    ],
    isDeliveryAvailable: true,
    priceHistory: [
      { date: "Jul 1", price: 24900 },
      { date: "Jul 3", price: 23900 },
      { date: "Jul 5", price: 23500 },
      { date: "Jul 7", price: 22900 }
    ],
    comparisons: [
      {
        website: "Amazon",
        price: 22900,
        discount: "11% Off",
        buyUrl: "https://www.amazon.in",
        offers: "Featured Amazon Choice"
      },
      {
        website: "Croma",
        price: 23400,
        discount: "9% Off",
        buyUrl: "https://www.croma.com",
        offers: "Flat card coupon"
      }
    ],
    weeklyViews: 14200,
    weeklyPurchases: 920,
    isBestRated: true,
    trendIndicator: "Top Rated Sound Quality"
  },
  {
    id: "prod-dyson",
    name: "Dyson V15 Detect Cordless Vacuum Cleaner",
    image: "https://m.media-amazon.com/images/I/51wXU4pWk8L._SL1100_.jpg",
    category: Category.Electronics,
    currentPrice: 59900,
    originalPrice: 65900,
    discountPercentage: 9,
    rating: 4.7,
    reviewsCount: 890,
    website: "Amazon",
    deliveryEstimate: "Tomorrow, Morning",
    lastUpdated: "5:00 PM",
    brand: "Dyson",
    color: "Nickel/Yellow",
    hasCashback: true,
    bankOffers: [
      "Flat ₹3,000 Instant Savings on HDFC Cards",
      "5% Cashback on Amazon Pay ICICI Card"
    ],
    emiOptions: [
      "No Cost EMI up to 12 months"
    ],
    isDeliveryAvailable: true,
    priceHistory: [
      { date: "Jul 1", price: 63900 },
      { date: "Jul 3", price: 61900 },
      { date: "Jul 5", price: 60900 },
      { date: "Jul 7", price: 59900 }
    ],
    comparisons: [
      {
        website: "Amazon",
        price: 59900,
        discount: "9% Off",
        buyUrl: "https://www.amazon.in",
        offers: "₹3,000 HDFC Card Off"
      },
      {
        website: "Croma",
        price: 59900,
        discount: "9% Off",
        buyUrl: "https://www.croma.com",
        offers: "Dyson Direct Warranty"
      }
    ],
    weeklyViews: 11200,
    weeklyPurchases: 1240,
    isHighPurchase: true,
    trendIndicator: "1.2K+ units this week"
  },
  {
    id: "prod-oneplus12",
    name: "OnePlus 12 5G (Flowy Emerald, 16GB RAM, 512GB Storage)",
    image: "https://m.media-amazon.com/images/I/617S8YgG-FL._SL1500_.jpg",
    category: Category.Electronics,
    currentPrice: 64999,
    originalPrice: 69999,
    discountPercentage: 7,
    rating: 4.7,
    reviewsCount: 1280,
    website: "Amazon",
    deliveryEstimate: "Tomorrow, Afternoon",
    lastUpdated: "5:00 PM",
    brand: "OnePlus",
    color: "Flowy Emerald",
    hasCashback: true,
    bankOffers: [
      "Flat ₹2,000 Savings on SBI Bank Cards"
    ],
    emiOptions: [
      "No Cost EMI available up to 9 months"
    ],
    isDeliveryAvailable: true,
    priceHistory: [
      { date: "Jul 1", price: 68999 },
      { date: "Jul 3", price: 66999 },
      { date: "Jul 5", price: 65999 },
      { date: "Jul 7", price: 64999 }
    ],
    comparisons: [
      {
        website: "Amazon",
        price: 64999,
        discount: "7% Off",
        buyUrl: "https://www.amazon.in",
        offers: "₹2,000 SBI Off"
      },
      {
        website: "Flipkart",
        price: 65499,
        discount: "6% Off",
        buyUrl: "https://www.flipkart.com",
        offers: "Exchange Bonus up to ₹4,000"
      },
      {
        website: "Reliance Digital",
        price: 64900,
        discount: "7% Off",
        buyUrl: "https://www.reliancedigital.in",
        offers: "Flat 10% CashBack"
      }
    ],
    weeklyViews: 19500,
    weeklyPurchases: 1320,
    isTrending: true,
    trendIndicator: "High Search Volume"
  },
  {
    id: "prod-canon",
    name: "Canon EOS R50 Mirrorless Camera with 15-45mm Lens",
    image: "https://m.media-amazon.com/images/I/7178WfR69PL._SL1500_.jpg",
    category: Category.Electronics,
    currentPrice: 54990,
    originalPrice: 64995,
    discountPercentage: 15,
    rating: 4.6,
    reviewsCount: 220,
    website: "Amazon",
    deliveryEstimate: "3 Days, Standard",
    lastUpdated: "5:00 PM",
    brand: "Canon",
    color: "Black",
    hasCashback: false,
    bankOffers: [
      "Flat ₹1,500 off on major debit cards"
    ],
    emiOptions: [
      "Low Cost EMI starting from ₹3,100/month"
    ],
    isDeliveryAvailable: true,
    priceHistory: [
      { date: "Jul 1", price: 59990 },
      { date: "Jul 3", price: 57990 },
      { date: "Jul 5", price: 55990 },
      { date: "Jul 7", price: 54990 }
    ],
    comparisons: [
      {
        website: "Amazon",
        price: 54990,
        discount: "15% Off",
        buyUrl: "https://www.amazon.in",
        offers: "Free Camera Bag Included"
      },
      {
        website: "Reliance Digital",
        price: 55490,
        discount: "14% Off",
        buyUrl: "https://www.reliancedigital.in",
        offers: "Free 16GB Memory Card"
      }
    ],
    weeklyViews: 15400,
    weeklyPurchases: 620,
    isHighestSearched: true,
    trendIndicator: "Searched 12K+ times"
  },
  {
    id: "prod-samsungtv",
    name: "Samsung 55-inch Neo QLED 4K Smart TV",
    image: "https://m.media-amazon.com/images/I/81M1yZ+Q0yL._SL1500_.jpg",
    category: Category.Electronics,
    currentPrice: 84990,
    originalPrice: 114900,
    discountPercentage: 26,
    rating: 4.8,
    reviewsCount: 450,
    website: "Amazon",
    deliveryEstimate: "2 Days, Fast Delivery",
    lastUpdated: "5:00 PM",
    brand: "Samsung",
    color: "Titan Steel",
    hasCashback: true,
    bankOffers: [
      "Flat ₹4,000 Instant Discount on ICICI bank cards"
    ],
    emiOptions: [
      "No Cost EMI up to 12 months"
    ],
    isDeliveryAvailable: true,
    priceHistory: [
      { date: "Jul 1", price: 92990 },
      { date: "Jul 3", price: 89990 },
      { date: "Jul 5", price: 86990 },
      { date: "Jul 7", price: 84990 }
    ],
    comparisons: [
      {
        website: "Amazon",
        price: 84990,
        discount: "26% Off",
        buyUrl: "https://www.amazon.in",
        offers: "Free installation & Wallmount"
      },
      {
        website: "Croma",
        price: 84500,
        discount: "26% Off",
        buyUrl: "https://www.croma.com",
        offers: "Croma Privilege Offer"
      },
      {
        website: "Reliance Digital",
        price: 85990,
        discount: "25% Off",
        buyUrl: "https://www.reliancedigital.in",
        offers: "Additional 2 year warranty"
      }
    ],
    weeklyViews: 9800,
    weeklyPurchases: 850,
    isHighPurchase: true,
    trendIndicator: "850+ bought this week"
  }
];

// Configuration templates for dynamic high-quality products per Category
const CATEGORY_TEMPLATES: Record<Category, {
  brands: string[];
  colors: string[];
  items: { name: string; basePrice: number; image: string }[];
}> = {
  [Category.Electronics]: {
    brands: ["Apple", "Samsung", "OnePlus", "Sony", "Bose", "Asus", "Logitech", "Razer", "Amazon"],
    colors: ["Space Grey", "Midnight Black", "Ceramic White", "Navy Blue", "Forest Green"],
    items: [
      { name: "MacBook Air M3 (13-inch, 16GB RAM, 256GB SSD)", basePrice: 104900, image: "https://m.media-amazon.com/images/I/71ItMToofdL._SL1500_.jpg" },
      { name: "iPad Pro M4 (11-inch, Ultra Retina XDR OLED)", basePrice: 89900, image: "https://m.media-amazon.com/images/I/61Yh94-MlhL._SL1500_.jpg" },
      { name: "LinkBuds S Ultra True Wireless Noise Cancelling Earbuds", basePrice: 12990, image: "https://m.media-amazon.com/images/I/51bA7Y5N31L._SL1500_.jpg" },
      { name: "Kindle Paperwhite (16GB, 6.8-inch display with Adjustable Warm Light)", basePrice: 14999, image: "https://m.media-amazon.com/images/I/51U63+P7gFL._SL1500_.jpg" },
      { name: "QuietComfort Wireless Noise Cancelling Over-Ear Headphones", basePrice: 22900, image: "https://m.media-amazon.com/images/I/51KzL986vVL._SL1500_.jpg" },
      { name: "ROG Ally Handheld Gaming Console (AMD Ryzen Z1 Extreme)", basePrice: 49990, image: "https://m.media-amazon.com/images/I/71PshA0TcoL._SL1500_.jpg" },
      { name: "MX Master 3S Wireless Performance Mouse", basePrice: 9495, image: "https://m.media-amazon.com/images/I/61I2H6-Y4kL._SL1500_.jpg" },
      { name: "BlackWidow V4 Pro Mechanical Gaming Keyboard", basePrice: 18999, image: "https://m.media-amazon.com/images/I/71uV4lK3EAL._SL1500_.jpg" },
      { name: "Galaxy Tab S10+ (12.4-inch, 256GB, Dynamic AMOLED 2X)", basePrice: 79999, image: "https://m.media-amazon.com/images/I/719F89N4I0L._SL1500_.jpg" },
      { name: "UltraGear OLED Curved Gaming Monitor (34-inch, 240Hz, 0.03ms)", basePrice: 84999, image: "https://m.media-amazon.com/images/I/71qS+RjL7kL._SL1500_.jpg" },
      { name: "Hero 12 Black Waterproof Action Camera with Bundle", basePrice: 38990, image: "https://m.media-amazon.com/images/I/61K-CmsA65L._SL1500_.jpg" },
      { name: "SoundLink Flex Bluetooth Portable Outdoor Speaker", basePrice: 15900, image: "https://m.media-amazon.com/images/I/71u9SreZg5L._SL1500_.jpg" },
      { name: "Instax Mini 12 Instant Analog Camera", basePrice: 5999, image: "https://m.media-amazon.com/images/I/61m-86m6WqL._SL1500_.jpg" },
      { name: "Smart Wi-Fi Air Purifier with True HEPA Filter", basePrice: 12490, image: "https://m.media-amazon.com/images/I/71G18CIn4AL._SL1500_.jpg" },
      { name: "Nest Learning Thermostat 4th Gen Smart Control", basePrice: 24900, image: "https://m.media-amazon.com/images/I/61S4V-K9vGL._SL1500_.jpg" },
      { name: "ProStreamer Professional USB Studio Condenser Microphone", basePrice: 9999, image: "https://m.media-amazon.com/images/I/61S6u2bAefL._SL1500_.jpg" },
      { name: "Apex Pro TKL Wireless Mechanical Keyboard", basePrice: 21999, image: "https://m.media-amazon.com/images/I/718yG7eS6LL._SL1500_.jpg" },
      { name: "Viper V3 Pro Ultra-lightweight Wireless Mouse", basePrice: 14999, image: "https://m.media-amazon.com/images/I/619yL4bAefL._SL1500_.jpg" }
    ]
  }
};

// Procedurally scales catalog to ensure exactly 80 high-quality products
function generateCatalog(): Product[] {
  const finalProducts: Product[] = [...STARTER_PRODUCTS];

  const targetPerCategory = 80;
  const websitesList = ["Amazon", "Flipkart", "Croma", "Reliance Digital"];
  const deliveryOptions = ["Tomorrow, Morning", "Tomorrow, Evening", "2 Days, Fast", "3 Days, Standard"];

  const cat = Category.Electronics;
  const existingCount = finalProducts.length;
  const needed = targetPerCategory - existingCount;

  if (needed > 0) {
    const template = CATEGORY_TEMPLATES[cat];
    if (template) {
      for (let i = 0; i < needed; i++) {
        const itemTemplate = template.items[i % template.items.length];
        const rawBrand = template.brands[i % template.brands.length];
        const brand = getCorrectBrand(itemTemplate.name, rawBrand);
        const color = template.colors[i % template.colors.length];
        
        const originalPrice = Math.round(itemTemplate.basePrice * (1 + (Math.random() * 0.15 + 0.05)));
        const discountPercentage = Math.round(10 + (Math.random() * 30)); // 10% - 40% discount
        const currentPrice = Math.round(originalPrice * (1 - discountPercentage / 100));
        
        const rating = parseFloat((4.4 + Math.random() * 0.5).toFixed(1));
        const reviewsCount = Math.floor(400 + Math.random() * 5200);
        const primaryWebsite = websitesList[i % websitesList.length];
        const deliveryEstimate = deliveryOptions[i % deliveryOptions.length];

        const id = `gen-${cat.toLowerCase().replace(/[^a-z]/g, "")}-${i}`;

        // Create 1-week dynamic metrics
        const weeklyViews = Math.floor(8000 + Math.random() * 25000);
        const weeklyPurchases = Math.floor(300 + Math.random() * 1500);
        
        // Evenly distribute calculation tags
        const isTrending = i % 4 === 0;
        const isHighestSearched = i % 4 === 1;
        const isBestRated = i % 4 === 2 || rating >= 4.8;
        const isHighPurchase = i % 4 === 3;

        let trendIndicator = "";
        if (isTrending) trendIndicator = `+${Math.floor(15 + Math.random() * 30)}% Views`;
        else if (isHighestSearched) trendIndicator = `${(weeklyViews / 1000).toFixed(1)}K+ Searches`;
        else if (isBestRated) trendIndicator = `Top Rated (${rating})`;
        else if (isHighPurchase) trendIndicator = `${weeklyPurchases} Bought`;

        const generatedProduct: Product = {
          id,
          name: `${brand} ${itemTemplate.name}`,
          image: itemTemplate.image,
          category: cat,
          currentPrice,
          originalPrice,
          discountPercentage,
          rating,
          reviewsCount,
          website: primaryWebsite,
          deliveryEstimate,
          lastUpdated: "5:00 PM",
          brand,
          color,
          hasCashback: i % 2 === 0,
          bankOffers: [
            `Flat ₹${Math.round(currentPrice * 0.05)} Instant Discount on SBI Credit Cards`,
            `5% Unlimited Cashback on ${primaryWebsite} Cards`
          ],
          emiOptions: [
            "No Cost EMI available up to 6 months",
            `Standard EMI starting from ₹${Math.round(currentPrice / 12)}/month`
          ],
          isDeliveryAvailable: true,
          priceHistory: [
            { date: "Jul 1", price: Math.round(originalPrice * 0.95) },
            { date: "Jul 3", price: Math.round(originalPrice * 0.92) },
            { date: "Jul 5", price: Math.round(originalPrice * 0.88) },
            { date: "Jul 7", price: currentPrice }
          ],
          comparisons: [
            {
              website: primaryWebsite,
              price: currentPrice,
              discount: `${discountPercentage}% Off`,
              buyUrl: `https://www.${primaryWebsite.toLowerCase().replace(" ", "")}.com`,
              offers: "Featured Offer"
            },
            {
              website: websitesList[(i + 1) % websitesList.length],
              price: Math.round(currentPrice * 1.02),
              discount: `${discountPercentage - 2}% Off`,
              buyUrl: `https://www.${websitesList[(i + 1) % websitesList.length].toLowerCase().replace(" ", "")}.com`,
              offers: "Card Savings"
            },
            {
              website: websitesList[(i + 2) % websitesList.length],
              price: Math.round(currentPrice * 0.98),
              discount: `${discountPercentage + 2}% Off`,
              buyUrl: `https://www.${websitesList[(i + 2) % websitesList.length].toLowerCase().replace(" ", "")}.com`,
              offers: "Coupon Applied"
            }
          ],
          weeklyViews,
          weeklyPurchases,
          isTrending,
          isHighestSearched,
          isBestRated,
          isHighPurchase,
          trendIndicator
        };

        finalProducts.push(generatedProduct);
      }
    }
  }

  return finalProducts;
}

export const INITIAL_PRODUCTS = generateCatalog();

export const TRENDING_SEARCHES = [
  "PlayStation 5 Slim",
  "iPhone 16 Pro Max",
  "Samsung Galaxy S25 Ultra",
  "Sony WH-1000XM5",
  "MacBook Pro M4",
  "Bose QuietComfort Ultra",
  "OnePlus 12 5G",
  "Apple Watch Series 10"
];
