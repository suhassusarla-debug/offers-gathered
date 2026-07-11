/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Search, SlidersHorizontal, Heart, Bell, User, LogOut, Sun, Moon, 
  Sparkles, Layers, Info, Filter, ArrowRight, Star, RefreshCw, X, HelpCircle, Check, Trash2, ChevronRight, Clock,
  ThumbsUp, Percent
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Category, ClothingSubcategory, Product, PriceAlert, UserProfile } from "./types";
import AuthModal from "./components/AuthModal";
import ProductDetailModal from "./components/ProductDetailModal";
import { ProductBrandCard } from "./components/ProductBrandCard";
import { TRENDING_SEARCHES, getFallbackImage, getBestDeal } from "./data";

export default function App() {
  // Global App States
  const [user, setUser] = useState<UserProfile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string>("5:00 PM");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [activeView, setActiveView] = useState<"catalog" | "wishlist" | "alerts">("catalog");
  const [notifications, setNotifications] = useState<string[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>(["PlayStation 5 Slim", "iPhone 16 Pro Max", "MacBook Pro M4"]);
  
  const [selectedCategory, setSelectedCategory] = useState<Category | "">(Category.Electronics);
  const [weeklyCriteria, setWeeklyCriteria] = useState<"all" | "trending" | "searched" | "rated" | "purchases" | "best_offered" | "liked_month">("all");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 200000]);
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [selectedBrand, setSelectedBrand] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedDiscount, setSelectedDiscount] = useState<number>(0);
  const [filterCashback, setFilterCashback] = useState(false);
  const [filterDelivery, setFilterDelivery] = useState(false);
  const [filterBankOffers, setFilterBankOffers] = useState(false);
  const [filterEmi, setFilterEmi] = useState(false);
  const [sortBy, setSortBy] = useState<string>("default");

  // UI Modals Trigger states
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateInfo, setUpdateInfo] = useState("");

  const searchRef = useRef<HTMLDivElement>(null);

  // Sync dark class on body
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  // Load Initial Products and active wishlist/alerts on startup
  useEffect(() => {
    fetchProducts();
    fetchWishlistAndAlerts();

    // Auto close suggestions when clicking outside
    const handleOutsideClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [selectedCategory, weeklyCriteria, priceRange, selectedRating, selectedBrand, selectedColor, selectedDiscount, filterCashback, filterDelivery, filterBankOffers, filterEmi, sortBy]);

  const fetchProducts = async () => {
    try {
      const queryParams = new URLSearchParams({
        category: selectedCategory,
        minPrice: String(priceRange[0]),
        maxPrice: String(priceRange[1]),
        rating: String(selectedRating),
        brand: selectedBrand,
        color: selectedColor,
        discount: String(selectedDiscount),
        hasCashback: String(filterCashback),
        isDeliveryAvailable: String(filterDelivery),
        hasBankOffers: String(filterBankOffers),
        hasEmi: String(filterEmi),
        sortBy,
        q: searchQuery
      });

      const res = await fetch(`/api/products?${queryParams.toString()}`);
      const data = await res.json();
      if (data.products) {
        setProducts(data.products);
        setLastUpdated(data.lastUpdated);
      }
    } catch (e) {
      console.error("Failed to fetch products:", e);
    }
  };

  const fetchWishlistAndAlerts = async () => {
    const activeUid = user ? user.uid : "demo-user-id";
    try {
      // Wishlist
      const wRes = await fetch(`/api/wishlist?uid=${activeUid}`);
      const wData = await wRes.json();
      setWishlist(wData.wishlist || []);

      // Alerts
      const aRes = await fetch("/api/alerts");
      const aData = await aRes.json();
      setAlerts(aData || []);
    } catch (e) {
      console.error(e);
    }
  };

  // Listen to profile adjustments
  useEffect(() => {
    if (user) {
      fetchWishlistAndAlerts();
    }
  }, [user]);

  const handleAuthSuccess = (loggedInUser: UserProfile) => {
    setUser(loggedInUser);
    setNotifications([`👋 Welcome back, ${loggedInUser.displayName}! Offers Gathered is active.`]);
  };

  const handleLogout = () => {
    setUser(null);
    setWishlist([]);
    setNotifications([]);
    setAlerts([]);
    setActiveView("catalog");
  };

  const handleToggleWishlist = async (productId: string) => {
    const activeUid = user ? user.uid : "demo-user-id";
    try {
      const res = await fetch("/api/wishlist/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: activeUid, productId })
      });
      const data = await res.json();
      setWishlist(data.wishlist);
      
      const prod = products.find(p => p.id === productId);
      if (prod) {
        setNotifications(prev => [
          `❤️ ${data.isAdded ? "Added to" : "Removed from"} Wishlist: ${prod.name}`,
          ...prev
        ]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteAlert = async (alertId: string) => {
    try {
      const res = await fetch(`/api/alerts/${alertId}`, { method: "DELETE" });
      if (res.ok) {
        setAlerts(prev => prev.filter(a => a.id !== alertId));
        setNotifications(prev => ["🗑️ Price alert deleted successfully", ...prev]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleTriggerUpdateSimulation = async () => {
    setIsUpdating(true);
    setUpdateInfo("");
    try {
      const res = await fetch("/api/products/simulate-update", { method: "POST" });
      const data = await res.json();
      
      if (data.success) {
        setLastUpdated(data.lastUpdated);
        // Refresh catalog feed
        fetchProducts();
        fetchWishlistAndAlerts();

        // Push triggered notifications
        if (data.triggeredAlerts && data.triggeredAlerts.length > 0) {
          setNotifications(prev => [...data.triggeredAlerts, ...prev]);
          setUpdateInfo(`Update engine triggered successfully! ${data.triggeredAlerts.length} price alert(s) fired.`);
        } else {
          setUpdateInfo("Prices checked around 5 PM catalog updates. No active price drops matched your alert thresholds.");
        }
      }
    } catch (e) {
      setUpdateInfo("Error executing server update simulation.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim() && !searchHistory.includes(searchQuery.trim())) {
      setSearchHistory(prev => [searchQuery.trim(), ...prev.slice(0, 4)]);
    }
    setShowSuggestions(false);
    fetchProducts();
    setActiveView("catalog");
  };

  const handleSuggestionClick = (val: string) => {
    setSearchQuery(val);
    setShowSuggestions(false);
    // Submit search instantly
    setTimeout(() => {
      fetchProducts();
      setActiveView("catalog");
    }, 50);
  };

  const handleResetFilters = () => {
    setSelectedCategory(Category.Electronics);
    setWeeklyCriteria("all");
    setPriceRange([0, 200000]);
    setSelectedRating(0);
    setSelectedBrand("");
    setSelectedColor("");
    setSelectedDiscount(0);
    setFilterCashback(false);
    setFilterDelivery(false);
    setFilterBankOffers(false);
    setFilterEmi(false);
    setSortBy("default");
    setSearchQuery("");
  };

  // Get active brands/colors from visible product feeds
  const uniqueBrands = Array.from(new Set(products.map(p => p.brand))).slice(0, 8);
  const uniqueColors = Array.from(new Set(products.map(p => p.color.split(" ")[0]))).slice(0, 6);

  // Filter products by 1-week performance metrics (Calculated from past 7 days)
  const displayedProducts = products.filter(p => {
    if (weeklyCriteria === "trending") return p.isTrending;
    if (weeklyCriteria === "searched") return p.isHighestSearched;
    if (weeklyCriteria === "rated") return p.isBestRated || p.rating >= 4.8;
    if (weeklyCriteria === "purchases") return p.isHighPurchase;
    if (weeklyCriteria === "best_offered") return p.discountPercentage >= 20;
    if (weeklyCriteria === "liked_month") return p.rating >= 4.7 && p.reviewsCount >= 800;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#050505] text-slate-900 dark:text-white font-sans transition duration-200 selection:bg-sky-500/20">
      {/* Navbar Container */}
      <nav className="sticky top-0 z-40 bg-white/80 dark:bg-[#050505]/85 backdrop-blur-md border-b border-black/5 dark:border-white/10 px-6 py-3.5 flex items-center justify-between gap-4">
        
        {/* Branding (OG icon) */}
        <div 
          onClick={() => { setActiveView("catalog"); handleResetFilters(); }}
          className="flex items-center gap-2.5 cursor-pointer select-none shrink-0"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-sky-600 font-display font-bold text-white shadow-lg shadow-sky-500/20 dark:shadow-[0_0_15px_rgba(56,189,248,0.3)] text-lg border border-white/20">
            OG
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-base lg:text-lg tracking-tight bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-sky-100 dark:to-white bg-clip-text text-transparent leading-tight">
              Offers <span className="font-light text-sky-500 dark:text-sky-400">Gathered</span>
            </span>
            <span className="text-[9px] font-mono tracking-widest text-slate-400 dark:text-white/40 uppercase -mt-0.5 font-medium">
              Smart Electronic Engine
            </span>
          </div>
        </div>

        {/* Smart Search Bar (Center) */}
        <div ref={searchRef} className="hidden md:flex flex-1 max-w-xl relative">
          <form onSubmit={handleSearchSubmit} className="w-full flex items-center relative">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-gray-400 dark:text-white/40" />
            <input
              type="text"
              placeholder="Smart Search: Type product name, category, or brand..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-100/60 dark:bg-white/5 border border-black/5 dark:border-white/10 focus:outline-none focus:ring-1 focus:ring-sky-500/50 focus:border-sky-500/50 text-xs text-slate-800 dark:text-white transition placeholder-slate-400 dark:placeholder-white/40"
            />
            {searchQuery && (
              <button 
                type="button" 
                onClick={() => { setSearchQuery(""); fetchProducts(); }} 
                className="absolute right-3.5 p-0.5 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-400 dark:text-white/60"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>

          {/* Suggestions Dropdown */}
          <AnimatePresence>
            {showSuggestions && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                className="absolute top-12 left-0 right-0 rounded-2xl bg-white dark:bg-[#0a0a0a] border border-black/5 dark:border-white/10 p-4 shadow-xl dark:shadow-[0_10px_45px_rgba(0,0,0,0.8)] z-50 text-xs"
              >
                {/* Suggestions List */}
                {searchQuery.trim().length > 0 ? (
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Suggestions</span>
                    {products
                      .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
                      .slice(0, 5)
                      .map((p) => (
                        <button
                          key={p.id}
                          onClick={() => handleSuggestionClick(p.name)}
                          className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-gray-50 dark:hover:bg-zinc-900/50 text-gray-700 dark:text-gray-300 flex items-center justify-between"
                        >
                          <span className="truncate pr-4">{p.name}</span>
                          <span className="font-mono text-[10px] text-sky-500 shrink-0">₹{p.currentPrice.toLocaleString()}</span>
                        </button>
                      ))}
                    {products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 && (
                      <span className="text-gray-400 text-[11px] block italic px-2">No product suggestions match your phrase.</span>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    {/* History */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Search History</span>
                      {searchHistory.map((hist, i) => (
                        <button
                          key={i}
                          onClick={() => handleSuggestionClick(hist)}
                          className="w-full text-left px-2 py-1 rounded-lg hover:bg-gray-50 dark:hover:bg-zinc-900/50 text-gray-600 dark:text-gray-400 block truncate"
                        >
                          {hist}
                        </button>
                      ))}
                    </div>
                    {/* Trending */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Trending</span>
                      <div className="space-y-1">
                        {TRENDING_SEARCHES.map((trend, i) => (
                          <button
                            key={i}
                            onClick={() => handleSuggestionClick(trend)}
                            className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-sky-500/5 dark:hover:bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center gap-2.5 font-medium transition duration-200"
                          >
                            <img
                              src={getFallbackImage(trend)}
                              alt={trend}
                              referrerPolicy="no-referrer"
                              className="h-6 w-6 object-contain rounded bg-white dark:bg-zinc-900 border border-black/5 dark:border-white/10 shrink-0"
                              onError={(e) => {
                                const target = e.currentTarget;
                                if (!target.dataset.triedFallback) {
                                  target.dataset.triedFallback = "true";
                                  target.src = getFallbackImage(trend);
                                }
                              }}
                            />
                            <span className="truncate">🔥 {trend}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Actions bar (RHS) */}
        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
          
          {/* Light/Dark Mode Switcher */}
          <button
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="p-2.5 rounded-xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-gray-50 dark:hover:bg-white/10 text-slate-500 dark:text-white/80 transition"
          >
            {theme === "light" ? <Moon className="h-4.5 w-4.5" /> : <Sun className="h-4.5 w-4.5" />}
          </button>

          {/* Navigation Links (Wishlist & Alerts) */}
          <button
            onClick={() => setActiveView(activeView === "wishlist" ? "catalog" : "wishlist")}
            className={`p-2.5 rounded-xl border transition relative ${
              activeView === "wishlist"
                ? "bg-red-500/10 border-red-500/30 text-red-500"
                : "border-black/5 dark:border-white/10 bg-white dark:bg-white/5 text-slate-500 dark:text-white/80 hover:bg-gray-50 dark:hover:bg-white/10"
            }`}
          >
            <Heart className="h-4.5 w-4.5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveView(activeView === "alerts" ? "catalog" : "alerts")}
            className={`p-2.5 rounded-xl border transition relative ${
              activeView === "alerts"
                ? "bg-sky-500/10 border-sky-500/30 text-sky-500"
                : "border-black/5 dark:border-white/10 bg-white dark:bg-white/5 text-slate-500 dark:text-white/80 hover:bg-gray-50 dark:hover:bg-white/10"
            }`}
          >
            <Bell className="h-4.5 w-4.5" />
            {alerts.filter(a => !a.isTriggered).length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-sky-500 text-[9px] font-bold text-white">
                {alerts.filter(a => !a.isTriggered).length}
              </span>
            )}
          </button>

          {/* Notifications feed list dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2.5 rounded-xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-gray-50 dark:hover:bg-white/10 text-slate-500 dark:text-white/80 transition relative"
            >
              <span className={`absolute top-2 right-2 h-2 w-2 rounded-full bg-emerald-500 ${notifications.length > 0 ? "animate-ping" : "hidden"}`}></span>
              <Info className="h-4.5 w-4.5" />
            </button>
            
            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2.5 w-80 rounded-2xl bg-white dark:bg-[#0a0a0a] border border-black/5 dark:border-white/10 p-4 shadow-xl dark:shadow-[0_10px_45px_rgba(0,0,0,0.8)] z-50 text-xs space-y-3"
                >
                  <div className="flex justify-between items-center pb-2 border-b border-black/5 dark:border-white/10">
                    <span className="font-bold uppercase tracking-wider text-slate-400 dark:text-white/40 text-[10px]">Alert Dispatch Log</span>
                    <button onClick={() => setNotifications([])} className="text-[10px] text-sky-500 hover:underline font-semibold">Clear All</button>
                  </div>
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map((n, i) => (
                        <div key={i} className="p-2 rounded-lg bg-gray-50 dark:bg-white/5 text-slate-600 dark:text-white/80 leading-normal border border-black/5 dark:border-white/5">
                          {n}
                        </div>
                      ))
                    ) : (
                      <span className="text-slate-400 dark:text-white/40 italic block text-center py-4">No active price drop alerts logged. Trigger 5 PM update.</span>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User Account Info */}
          {user ? (
            <div className="flex items-center gap-2">
              <img
                src={user.photoURL || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200"}
                alt={user.displayName}
                referrerPolicy="no-referrer"
                className="h-8.5 w-8.5 rounded-xl object-cover border border-gray-100 dark:border-zinc-800"
              />
              <button
                onClick={handleLogout}
                className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-900 text-gray-400 hover:text-red-500 transition"
                title="Log Out"
              >
                <LogOut className="h-4.5 w-4.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAuthOpen(true)}
              className="px-4 py-2 bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-600 hover:to-sky-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-sky-500/10 transition"
            >
              Sign In
            </button>
          )}

        </div>
      </nav>

      {/* Hero Banner & Live 5:00 PM Clock */}
      {activeView === "catalog" && (
        <div className="px-6 pt-6 shrink-0 max-w-7xl mx-auto">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-100 via-slate-50 to-white dark:from-[#0d0d0d] dark:via-[#070707] dark:to-black p-8 border border-black/5 dark:border-white/10 shadow-md dark:shadow-[0_12px_40px_rgba(0,0,0,0.5)] flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="absolute inset-0 bg-gradient-to-r from-sky-500/5 to-purple-500/5 pointer-events-none"></div>
            <div className="absolute -right-24 -bottom-24 w-80 h-80 bg-sky-500/10 dark:bg-sky-400/5 blur-[80px] rounded-full pointer-events-none"></div>
            
            <div className="space-y-2 max-w-xl relative z-10">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/10 text-sky-500 dark:text-sky-400 text-xs font-bold tracking-wide">
                <Sparkles className="h-3.5 w-3.5 fill-current" />
                <span>Offers Gathered Price Tracker Enabled</span>
              </div>
              <h1 className="text-2xl md:text-3.5xl font-display font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                Smartest Shopping Engine on the Web
              </h1>
              <p className="text-xs md:text-sm text-slate-500 dark:text-white/60 leading-normal">
                Compare actual dynamic catalogs across e-commerce channels. Recalibrate alerts, consult our **Gemini Buying Advisor**, and checkout with optimized bank discounts.
              </p>
            </div>

            {/* Scheduled updates panel */}
            <div className="p-5 rounded-2xl border border-black/5 dark:border-white/10 bg-white/50 dark:bg-white/5 relative z-10 shrink-0 flex flex-col gap-3 min-w-[280px]">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 dark:text-white/40 font-semibold uppercase tracking-wider">Scheduled Updates</span>
                <span className="font-mono font-bold text-emerald-500 dark:text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                  <Clock className="h-3.5 w-3.5" />
                  Saturdays at 5:00 PM
                </span>
              </div>
              
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 dark:text-white/40 uppercase tracking-widest font-bold block">Feed Sync Status</span>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-xs font-semibold text-slate-700 dark:text-white/80">
                    Automatic Feed Sync Active
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 dark:text-white/50 mt-1">
                  Last updated: <span className="font-mono font-bold text-slate-700 dark:text-white">{lastUpdated}</span>
                </div>
                <div className="text-[9px] text-slate-400 dark:text-white/30 italic pt-1 border-t border-black/5 dark:border-white/5 mt-2">
                  * Note: Manual user updates are disabled. Prices sync automatically on schedule.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Workspace Frame */}
      <main className="max-w-7xl mx-auto px-6 py-6">
        <AnimatePresence mode="wait">
          
          {/* CATALOG VIEW */}
          {activeView === "catalog" && (
            <motion.div
              key="catalog"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left Sidebar Filters (Desktop) */}
              <aside className="hidden lg:block lg:col-span-3 space-y-6">
                
                {/* 1-Week Recommendation Center */}
                <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-[#0a0a0a] p-4 space-y-4">
                  <div className="pb-2 border-b border-black/5 dark:border-white/10">
                    <span className="text-xs font-extrabold uppercase tracking-widest text-slate-400 dark:text-white/40">1-Week Deal Analytics</span>
                    <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                      Metrics calculated from actual user demand & purchases over the past 7 days.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    {[
                      { id: "all", label: "All Curated Electronics", subtitle: "Full monitored catalog", icon: Layers, color: "text-slate-500" },
                      { id: "searched", label: "Top Searches", subtitle: "Highest search frequencies", icon: Search, color: "text-sky-500" },
                      { id: "rated", label: "Top Rating", subtitle: "Score of 4.8+ Stars", icon: Star, color: "text-amber-500" },
                      { id: "best_offered", label: "Best Offered", subtitle: "20%+ Biggest price cuts", icon: Percent, color: "text-emerald-500" },
                      { id: "liked_month", label: "Likes of the Month", subtitle: "Top customer-liked picks", icon: ThumbsUp, color: "text-purple-500" },
                      { id: "trending", label: "Trending Index", subtitle: "+15% to +45% view spike", icon: Sparkles, color: "text-orange-500" }
                    ].map((item) => {
                      const Icon = item.icon;
                      const isActive = weeklyCriteria === item.id;
                      const count = products.filter(p => {
                        if (item.id === "trending") return p.isTrending;
                        if (item.id === "searched") return p.isHighestSearched;
                        if (item.id === "rated") return p.isBestRated || p.rating >= 4.8;
                        if (item.id === "best_offered") return p.discountPercentage >= 20;
                        if (item.id === "liked_month") return p.rating >= 4.7 && p.reviewsCount >= 800;
                        return true;
                      }).length;

                      return (
                        <button
                          key={item.id}
                          onClick={() => setWeeklyCriteria(item.id as any)}
                          className={`w-full text-left px-2.5 py-2.5 rounded-xl text-xs font-semibold transition flex items-start gap-2.5 cursor-pointer ${
                            isActive
                              ? "bg-sky-500/10 text-sky-500 border border-sky-500/20"
                              : "hover:bg-slate-50 dark:hover:bg-white/5 text-slate-600 dark:text-white/60"
                          }`}
                        >
                          <Icon className={`h-4 w-4 shrink-0 mt-0.5 ${item.color}`} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="font-bold truncate">{item.label}</span>
                              <span className="text-[10px] text-slate-400 dark:text-white/30 font-mono font-normal">({count})</span>
                            </div>
                            <span className="text-[9px] text-slate-400 dark:text-white/30 font-normal block truncate mt-0.5">{item.subtitle}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Value Filters */}
                <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-[#0a0a0a] p-4 space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-black/5 dark:border-white/10">
                    <span className="text-xs font-extrabold uppercase tracking-widest text-slate-400 dark:text-white/40">Refine Search</span>
                    <button onClick={handleResetFilters} className="text-[10px] text-sky-500 hover:underline cursor-pointer">Reset</button>
                  </div>

                  {/* Price range */}
                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">Price Threshold (₹)</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        placeholder="Min"
                        value={priceRange[0]}
                        onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                        className="w-full px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-white/10 bg-transparent text-slate-800 dark:text-white font-mono focus:outline-none focus:border-sky-500"
                      />
                      <input
                        type="number"
                        placeholder="Max"
                        value={priceRange[1]}
                        onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                        className="w-full px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-white/10 bg-transparent text-slate-800 dark:text-white font-mono focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>

                  {/* Rating selection */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">Minimum Rating</label>
                    {[4, 4.5, 4.8].map((rt) => (
                      <button
                        key={rt}
                        onClick={() => setSelectedRating(selectedRating === rt ? 0 : rt)}
                        className={`w-full flex items-center justify-between text-xs px-2 py-1.5 rounded-lg border transition cursor-pointer ${
                          selectedRating === rt
                            ? "bg-sky-500/5 border-sky-500 text-sky-500"
                            : "border-transparent text-slate-500 dark:text-white/60 hover:bg-slate-50 dark:hover:bg-white/5"
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <span>{rt} Stars & Up</span>
                        </div>
                        <span className="text-[10px] text-slate-400 dark:text-white/40">({products.filter(p => p.rating >= rt).length})</span>
                      </button>
                    ))}
                  </div>

                  {/* Dynamic Brand check */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">Top Brands</label>
                    <div className="flex flex-wrap gap-1">
                      {uniqueBrands.map((b) => (
                        <button
                          key={b}
                          onClick={() => setSelectedBrand(selectedBrand === b ? "" : b)}
                          className={`px-2 py-1 text-[10px] font-semibold rounded-lg border transition cursor-pointer ${
                            selectedBrand === b
                              ? "bg-sky-500/10 border-sky-500 text-sky-500"
                              : "border-slate-200 dark:border-white/10 text-slate-500 dark:text-white/40 hover:border-slate-300 dark:hover:border-white/20"
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Colors Check */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">Colors</label>
                    <div className="flex flex-wrap gap-1">
                      {uniqueColors.map((cl) => (
                        <button
                          key={cl}
                          onClick={() => setSelectedColor(selectedColor === cl ? "" : cl)}
                          className={`px-2 py-1 text-[10px] font-semibold rounded-lg border transition cursor-pointer ${
                            selectedColor === cl
                              ? "bg-sky-500/10 border-sky-500 text-sky-500"
                              : "border-slate-200 dark:border-white/10 text-slate-500 dark:text-white/40 hover:border-slate-300 dark:hover:border-white/20"
                          }`}
                        >
                          {cl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Special parameters (Cashback, EMI, Bank, Delivery) */}
                  <div className="space-y-2 pt-2 border-t border-black/5 dark:border-white/10">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-white/40 mb-1">Deal Criteria</label>
                    <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-white/60 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={filterCashback}
                        onChange={() => setFilterCashback(!filterCashback)}
                        className="rounded border-slate-300 dark:border-white/10 text-sky-500 focus:ring-sky-500"
                      />
                      <span>Cashback Available</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-white/60 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={filterDelivery}
                        onChange={() => setFilterDelivery(!filterDelivery)}
                        className="rounded border-slate-300 dark:border-white/10 text-sky-500 focus:ring-sky-500"
                      />
                      <span>In-Stock / Delivery</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-white/60 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={filterBankOffers}
                        onChange={() => setFilterBankOffers(!filterBankOffers)}
                        className="rounded border-slate-300 dark:border-white/10 text-sky-500 focus:ring-sky-500"
                      />
                      <span>Active Bank Offers</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-white/60 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={filterEmi}
                        onChange={() => setFilterEmi(!filterEmi)}
                        className="rounded border-slate-300 dark:border-white/10 text-sky-500 focus:ring-sky-500"
                      />
                      <span>No Cost EMI / Financing</span>
                    </label>
                  </div>
                </div>
              </aside>

              {/* Products Feed Section (RHS) */}
              <div className="lg:col-span-9 space-y-6">
                
                {/* Quick Discovery Showcase Hub */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { 
                      id: "searched", 
                      title: "Top Searches", 
                      metric: "Highest Searched", 
                      sub: "Trend spike hits +45%", 
                      bg: "from-sky-500/5 to-sky-600/10 hover:to-sky-600/20 text-sky-500", 
                      activeBg: "bg-sky-500/10 ring-2 ring-sky-500/30",
                      border: "border-sky-500/10",
                      icon: Search 
                    },
                    { 
                      id: "rated", 
                      title: "Top Rating", 
                      metric: "Score 4.8+ Stars", 
                      sub: "Pristine customer reviews", 
                      bg: "from-amber-500/5 to-amber-600/10 hover:to-amber-600/20 text-amber-500", 
                      activeBg: "bg-amber-500/10 ring-2 ring-amber-500/30",
                      border: "border-amber-500/10",
                      icon: Star 
                    },
                    { 
                      id: "best_offered", 
                      title: "Best Offered", 
                      metric: "20% - 40% Off", 
                      sub: "Biggest dynamic price cuts", 
                      bg: "from-emerald-500/5 to-emerald-600/10 hover:to-emerald-600/20 text-emerald-500", 
                      activeBg: "bg-emerald-500/10 ring-2 ring-emerald-500/30",
                      border: "border-emerald-500/10",
                      icon: Percent 
                    },
                    { 
                      id: "liked_month", 
                      title: "Likes of Month", 
                      metric: "Popular Favorites", 
                      sub: "Top monthly user likes", 
                      bg: "from-purple-500/5 to-purple-600/10 hover:to-purple-600/20 text-purple-500", 
                      activeBg: "bg-purple-500/10 ring-2 ring-purple-500/30",
                      border: "border-purple-500/10",
                      icon: ThumbsUp 
                    }
                  ].map((sec) => {
                    const Icon = sec.icon;
                    const isSelected = weeklyCriteria === sec.id;
                    return (
                       <button
                         key={sec.id}
                         onClick={() => setWeeklyCriteria(weeklyCriteria === sec.id ? "all" : (sec.id as any))}
                         className={`text-left p-4 rounded-2xl border ${sec.border} bg-gradient-to-br ${sec.bg} ${
                           isSelected ? sec.activeBg : ""
                         } transition cursor-pointer select-none relative overflow-hidden group`}
                       >
                         <div className="absolute -right-3 -bottom-3 w-12 h-12 opacity-10 group-hover:scale-125 transition-transform">
                           <Icon className="w-full h-full" />
                         </div>
                         <div className="flex items-center gap-2 mb-1">
                           <Icon className="h-4 w-4 shrink-0" />
                           <span className="text-[10px] font-mono tracking-wider uppercase font-semibold text-slate-400 dark:text-white/40">
                             {sec.title}
                           </span>
                         </div>
                         <h3 className="text-xs font-bold text-slate-800 dark:text-white truncate">
                           {sec.metric}
                         </h3>
                         <p className="text-[9px] text-slate-400 dark:text-white/40 truncate mt-0.5">
                           {sec.sub}
                         </p>
                       </button>
                    );
                  })}
                </div>

                 {/* Search query feedback and sort control */}
                 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                   <div>
                     <span className="text-xs text-slate-400 dark:text-white/40">
                       {weeklyCriteria === "all" && "Showing all curated electronics catalog"}
                       {weeklyCriteria === "searched" && "Showing Top Searches of the Month"}
                       {weeklyCriteria === "rated" && "Showing Top Rated Products with high reviews"}
                       {weeklyCriteria === "best_offered" && "Showing Best Offered products with high discounts"}
                       {weeklyCriteria === "liked_month" && "Showing Liked Products of the Month"}
                       {weeklyCriteria === "trending" && "Showing Trending Index Spikes"}
                     </span>
                     <h2 className="text-lg font-display font-bold">
                       {displayedProducts.length} Electronics Matching
                     </h2>
                   </div>

                  <div className="flex items-center gap-3">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="px-3 py-1.5 text-xs rounded-xl border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 text-slate-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-sky-500/50 cursor-pointer"
                    >
                      <option value="default" className="dark:bg-[#0a0a0a]">Sort by: Default</option>
                      <option value="price_asc" className="dark:bg-[#0a0a0a]">Price: Low to High</option>
                      <option value="price_desc" className="dark:bg-[#0a0a0a]">Price: High to Low</option>
                      <option value="discount_desc" className="dark:bg-[#0a0a0a]">Biggest Discount</option>
                      <option value="rating_desc" className="dark:bg-[#0a0a0a]">Best Customer Rating</option>
                    </select>

                    <button
                      onClick={() => setShowFiltersMobile(!showFiltersMobile)}
                      className="lg:hidden p-2 border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 text-slate-500 dark:text-white/80 rounded-xl cursor-pointer"
                    >
                      <SlidersHorizontal className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>

                {/* Mobile Filters drawer */}
                <AnimatePresence>
                  {showFiltersMobile && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="lg:hidden border border-black/5 dark:border-white/10 rounded-2xl p-4 bg-white dark:bg-[#0a0a0a] space-y-4"
                    >
                      <div className="flex justify-between items-center pb-2 border-b border-black/5 dark:border-white/10">
                        <span className="text-xs font-extrabold uppercase">Refine Catalog</span>
                        <button onClick={() => setShowFiltersMobile(false)} className="text-xs text-slate-400 dark:text-white/40 cursor-pointer">Close</button>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 dark:text-white/40 uppercase mb-1">1-Week Deal Analytics</label>
                          <select
                            value={weeklyCriteria}
                            onChange={(e) => setWeeklyCriteria(e.target.value as any)}
                            className="w-full text-xs px-2 py-2 border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 rounded-lg text-slate-800 dark:text-white"
                          >
                            <option value="all" className="dark:bg-[#0a0a0a]">All Curated Electronics</option>
                            <option value="searched" className="dark:bg-[#0a0a0a]">🔍 Top Searches</option>
                            <option value="rated" className="dark:bg-[#0a0a0a]">⭐ Top Rating</option>
                            <option value="best_offered" className="dark:bg-[#0a0a0a]">🏷️ Best Offered</option>
                            <option value="liked_month" className="dark:bg-[#0a0a0a]">👍 Likes of the Month</option>
                            <option value="trending" className="dark:bg-[#0a0a0a]">🔥 Trending Index</option>
                          </select>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Dynamic product catalog grid */}
                {displayedProducts.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {displayedProducts.map((prod) => (
                      <motion.div
                        key={prod.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="rounded-2xl glass-card border border-black/5 dark:border-white/10 overflow-hidden group flex flex-col justify-between hover:border-sky-500/30 transition duration-300"
                      >
                        {/* Image area - Branded logo card representation (No actual hardware or AI images) */}
                        <div 
                          onClick={() => {
                            const bestDeal = getBestDeal(prod);
                            window.open(bestDeal.buyUrl, "_blank", "noopener,noreferrer");
                          }}
                          className="aspect-[4/3] relative flex items-center justify-center border-b border-black/5 dark:border-white/5 overflow-hidden shrink-0 w-full h-full cursor-pointer group/image"
                          title={`Click to buy at lowest price: ₹${getBestDeal(prod).price.toLocaleString()} on ${getBestDeal(prod).website}`}
                        >
                          <ProductBrandCard brand={prod.brand} name={prod.name} />
                          
                          {/* Hover action overlay explaining the better cost redirect */}
                          <div className="absolute inset-x-0 bottom-0 bg-slate-900/90 dark:bg-zinc-950/90 text-white text-[10px] py-1.5 text-center font-bold tracking-wide transform translate-y-full group-hover/image:translate-y-0 transition duration-200 z-30 flex items-center justify-center gap-1">
                            <span>Direct Buy: ₹{getBestDeal(prod).price.toLocaleString()} on {getBestDeal(prod).website}</span>
                            <ArrowRight className="h-3 w-3" />
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation(); // Avoid triggering direct buy redirect
                              handleToggleWishlist(prod.id);
                            }}
                            className={`absolute top-3 right-3 p-2 rounded-xl backdrop-blur-md border shadow transition duration-200 cursor-pointer z-10 ${
                              wishlist.includes(prod.id)
                                ? "bg-red-500/10 border-red-500/30 text-red-500"
                                : "bg-white/70 hover:bg-white border-black/5 dark:bg-black/40 dark:border-white/10 text-slate-400 hover:text-red-500"
                            }`}
                          >
                            <Heart className="h-4 w-4 fill-current" />
                          </button>

                          {/* 1-Week Metric Badges (Calculated from past 7 days) */}
                          <div className="absolute top-3 left-3 flex flex-col gap-1 z-10 pointer-events-none">
                            {prod.isTrending && (
                              <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-1 rounded-lg bg-orange-500 text-white shadow-md flex items-center gap-1">
                                <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse"></span>
                                🔥 Trending {prod.trendIndicator ? `(${prod.trendIndicator})` : ""}
                              </span>
                            )}
                            {prod.isHighestSearched && (
                              <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-1 rounded-lg bg-sky-500 text-white shadow-md flex items-center gap-1">
                                🔍 Top Searched
                              </span>
                            )}
                            {prod.isHighPurchase && (
                              <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-1 rounded-lg bg-emerald-500 text-white shadow-md flex items-center gap-1">
                                🛒 {prod.weeklyPurchases}+ Bought This Week
                              </span>
                            )}
                          </div>
                          
                          <div className="absolute bottom-2.5 left-2.5 flex flex-wrap gap-1">
                            <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-500 text-white shadow-sm">
                              Best price: ₹{getBestDeal(prod).price.toLocaleString()}
                            </span>
                            {prod.discountPercentage >= 35 && (
                              <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500 text-white shadow-sm">
                                Best Deal
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Text area */}
                        <div className="p-4 flex-1 flex flex-col justify-between">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-sky-500 dark:text-sky-400 uppercase font-bold tracking-wider">{prod.brand}</span>
                              <div className="flex items-center gap-0.5 text-amber-400">
                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                <span className="text-[10px] font-bold text-slate-700 dark:text-white/80">{prod.rating}</span>
                              </div>
                            </div>

                            <h3 
                              className="font-display font-bold text-sm text-slate-900 dark:text-white line-clamp-2 h-10 hover:text-sky-500 dark:hover:text-sky-400 cursor-pointer transition" 
                              onClick={() => {
                                const bestDeal = getBestDeal(prod);
                                window.open(bestDeal.buyUrl, "_blank", "noopener,noreferrer");
                              }}
                              title={`Click to buy at lowest price: ₹${getBestDeal(prod).price.toLocaleString()} on ${getBestDeal(prod).website}`}
                            >
                              {prod.name}
                            </h3>
                          </div>

                          {/* Price block */}
                          <div className="mt-4 pt-3 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
                            <div>
                              <span className="text-xs text-slate-400 dark:text-white/40 line-through">₹{prod.originalPrice.toLocaleString()}</span>
                              <div className="font-mono font-extrabold text-base text-slate-900 dark:text-white">
                                ₹{prod.currentPrice.toLocaleString()}
                              </div>
                            </div>
                            
                            <div className="flex flex-col items-end">
                              <span className="text-[10px] font-bold text-red-500 bg-red-500/5 px-2 py-0.5 rounded border border-red-500/10">
                                {prod.discountPercentage}% OFF
                              </span>
                              <span className="text-[8px] text-slate-400 dark:text-white/40 mt-1">Delivery: {prod.deliveryEstimate.split(",")[0]}</span>
                            </div>
                          </div>

                          <div className="mt-4 flex items-center gap-2">
                            <button
                              onClick={() => { setSelectedProduct(prod); setIsDetailOpen(true); }}
                              className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer border border-black/5 dark:border-white/5"
                            >
                              <span>Compare & AI</span>
                            </button>
                            
                            <button
                              onClick={() => {
                                const bestDeal = getBestDeal(prod);
                                window.open(bestDeal.buyUrl, "_blank", "noopener,noreferrer");
                              }}
                              className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/5 hover:shadow-emerald-500/20 transition flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <span>Buy @ ₹{getBestDeal(prod).price.toLocaleString()}</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 border border-dashed border-black/5 dark:border-white/10 rounded-3xl text-slate-400 dark:text-white/40 space-y-3 bg-white/30 dark:bg-white/5">
                    <HelpCircle className="h-10 w-10 text-slate-300 dark:text-white/20" />
                    <span className="text-sm font-medium text-slate-600 dark:text-white/70">No results match your active search filter credentials.</span>
                    <button onClick={handleResetFilters} className="text-xs font-semibold text-sky-500 hover:underline cursor-pointer">Clear active parameters</button>
                  </div>
                )}

              </div>
            </motion.div>
          )}

          {/* WISHLIST VIEW */}
          {activeView === "wishlist" && (
            <motion.div
              key="wishlist"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="space-y-6 max-w-4xl mx-auto"
            >
              <div className="flex justify-between items-center pb-4 border-b border-black/5 dark:border-white/10">
                <div>
                  <h2 className="text-2xl font-display font-bold">Your Saved Wishlist</h2>
                  <p className="text-xs text-slate-500 dark:text-white/60 mt-0.5">Quick comparisons of items you're monitoring closely.</p>
                </div>
                <button onClick={() => setActiveView("catalog")} className="text-xs text-sky-500 hover:underline cursor-pointer">Back to Catalog</button>
              </div>

              {wishlist.length > 0 ? (
                <div className="space-y-3">
                  {products
                    .filter((p) => wishlist.includes(p.id))
                    .map((prod) => (
                      <div
                        key={prod.id}
                        className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-[#0a0a0a] shadow-sm hover:border-sky-500/20 transition"
                      >
                        {/* Thumbnail image representation */}
                        <div 
                          onClick={() => {
                            const bestDeal = getBestDeal(prod);
                            window.open(bestDeal.buyUrl, "_blank", "noopener,noreferrer");
                          }}
                          className="h-16 w-24 shrink-0 rounded-xl overflow-hidden border border-black/5 dark:border-white/5 bg-white dark:bg-[#121212] cursor-pointer"
                          title={`Click to buy at lowest price: ₹${getBestDeal(prod).price.toLocaleString()} on ${getBestDeal(prod).website}`}
                        >
                          <ProductBrandCard brand={prod.brand} name={prod.name} className="p-1 text-[8px]" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] text-sky-500 dark:text-sky-400 font-bold uppercase tracking-wider">{prod.brand}</span>
                          <h3 
                            onClick={() => {
                              const bestDeal = getBestDeal(prod);
                              window.open(bestDeal.buyUrl, "_blank", "noopener,noreferrer");
                            }}
                            className="font-display font-bold text-sm text-slate-900 dark:text-white truncate cursor-pointer hover:text-sky-500 transition"
                            title={`Click to buy at lowest price: ₹${getBestDeal(prod).price.toLocaleString()} on ${getBestDeal(prod).website}`}
                          >
                            {prod.name}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="font-mono font-bold text-xs text-slate-900 dark:text-white">Best Deal: ₹{getBestDeal(prod).price.toLocaleString()}</span>
                            <span className="text-[10px] text-slate-400 dark:text-white/40 line-through">₹{prod.originalPrice.toLocaleString()}</span>
                            <span className="text-[9px] font-bold text-emerald-500 bg-emerald-500/5 px-1.5 py-0.5 rounded">
                              ({getBestDeal(prod).website})
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                          <button
                            onClick={() => handleToggleWishlist(prod.id)}
                            className="p-2 border border-red-500/10 text-red-500 hover:bg-red-500/5 rounded-xl text-xs transition cursor-pointer"
                            title="Remove from saved wishlist"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                          
                          <button
                            onClick={() => { setSelectedProduct(prod); setIsDetailOpen(true); }}
                            className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-white rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                          >
                            Compare
                          </button>

                          <button
                            onClick={() => {
                              const bestDeal = getBestDeal(prod);
                              window.open(bestDeal.buyUrl, "_blank", "noopener,noreferrer");
                            }}
                            className="py-1.5 px-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition shadow"
                          >
                            Buy
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 border border-dashed border-black/5 dark:border-white/10 rounded-3xl text-slate-400 dark:text-white/40 space-y-3 bg-white/30 dark:bg-white/5">
                  <Heart className="h-10 w-10 text-slate-300 dark:text-white/20" />
                  <span className="text-sm font-semibold text-slate-600 dark:text-white/70">Your saved wishlist portfolio is empty.</span>
                  <button onClick={() => setActiveView("catalog")} className="text-xs font-semibold text-sky-500 hover:underline cursor-pointer">Discover Hot Deals</button>
                </div>
              )}
            </motion.div>
          )}

          {/* ACTIVE ALERTS VIEW */}
          {activeView === "alerts" && (
            <motion.div
              key="alerts"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="space-y-6 max-w-4xl mx-auto"
            >
              <div className="flex justify-between items-center pb-4 border-b border-black/5 dark:border-white/10">
                <div>
                  <h2 className="text-2xl font-display font-bold">Price Alerts Config</h2>
                  <p className="text-xs text-slate-500 dark:text-white/60 mt-0.5">Manage automated notification dispatches and cron triggers.</p>
                </div>
                <button onClick={() => setActiveView("catalog")} className="text-xs text-sky-500 hover:underline cursor-pointer">Back to Catalog</button>
              </div>

              {alerts.length > 0 ? (
                <div className="space-y-3">
                  {alerts.map((alert) => {
                    const matchedProd = products.find(p => p.id === alert.productId);
                    return (
                      <div
                        key={alert.id}
                        className={`flex items-center justify-between p-4 rounded-2xl border transition ${
                          alert.isTriggered
                            ? "bg-emerald-500/10 border-emerald-500/20"
                            : "bg-white dark:bg-[#0a0a0a] border-black/5 dark:border-white/10"
                        }`}
                      >
                        <div className="space-y-1 min-w-0 flex-1 pr-4">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-display font-bold text-sm text-slate-900 dark:text-white truncate max-w-xs sm:max-w-md block">
                              {alert.productName}
                            </span>
                            {alert.isTriggered ? (
                              <span className="px-2 py-0.5 rounded bg-emerald-500 text-white text-[9px] font-bold uppercase animate-pulse">
                                Fired
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-500 text-[9px] font-bold uppercase">
                                Monitoring
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-white/60 flex items-center gap-2 flex-wrap font-sans">
                            <span>Condition: <strong>
                              {alert.conditionType === "price_below" 
                                ? `Price < ₹${alert.thresholdValue.toLocaleString()}` 
                                : alert.conditionType === "discount_above" 
                                ? `Discount > ${alert.thresholdValue}%`
                                : "New bank promo available"}
                            </strong></span>
                            <span>•</span>
                            <span>Dispatch: <strong>{alert.channel.toUpperCase()}</strong></span>
                            {matchedProd && (
                              <>
                                <span>•</span>
                                <span>Active price: <strong>₹{matchedProd.currentPrice.toLocaleString()}</strong></span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          {matchedProd && (
                            <button
                              onClick={() => { setSelectedProduct(matchedProd); setIsDetailOpen(true); }}
                              className="px-2.5 py-1.5 border border-black/5 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 rounded-xl text-xs font-bold text-slate-600 dark:text-white/80 transition cursor-pointer"
                            >
                              Inspect
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteAlert(alert.id)}
                            className="p-2 border border-red-500/10 text-red-500 hover:bg-red-500/5 rounded-xl text-xs transition cursor-pointer"
                            title="Delete alert trigger"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 border border-dashed border-black/5 dark:border-white/10 rounded-3xl text-slate-400 dark:text-white/40 space-y-3 bg-white/30 dark:bg-white/5">
                  <Bell className="h-10 w-10 text-slate-300 dark:text-white/20" />
                  <span className="text-sm font-semibold text-slate-600 dark:text-white/70">No price alerts configured right now.</span>
                  <p className="text-xs text-slate-400 dark:text-white/40 text-center max-w-sm leading-normal">
                    Open any catalog product detail screen and click "Create Price Drop Alert" to start automated cron monitoring.
                  </p>
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Global Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <ProductDetailModal
        product={selectedProduct}
        isOpen={isDetailOpen}
        onClose={() => { setSelectedProduct(null); setIsDetailOpen(false); }}
        user={user}
        isWishlisted={selectedProduct ? wishlist.includes(selectedProduct.id) : false}
        onToggleWishlist={() => selectedProduct && handleToggleWishlist(selectedProduct.id)}
        onAlertCreated={(alert) => setAlerts(prev => [...prev, alert])}
        onLoginTrigger={() => { setIsDetailOpen(false); setIsAuthOpen(true); }}
      />
    </div>
  );
}
