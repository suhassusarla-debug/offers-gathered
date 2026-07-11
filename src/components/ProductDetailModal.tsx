/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  X, Star, Heart, Share2, Bell, Sparkles, TrendingDown, Clock, 
  ChevronRight, ArrowRight, Wallet, Check, AlertCircle, RefreshCw, Send, Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid 
} from "recharts";
import { Product, UserProfile, PriceAlert } from "../types";
import { getFallbackImage, getBestDeal } from "../data";
import { ProductBrandCard } from "./ProductBrandCard";

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile | null;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
  onAlertCreated: (alert: PriceAlert) => void;
  onLoginTrigger: () => void;
}

type TabType = "compare" | "trends" | "savings" | "ai";

export default function ProductDetailModal({
  product,
  isOpen,
  onClose,
  user,
  isWishlisted,
  onToggleWishlist,
  onAlertCreated,
  onLoginTrigger
}: ProductDetailModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>("compare");
  
  // Alert setup state
  const [showAlertForm, setShowAlertForm] = useState(false);
  const [alertCondition, setAlertCondition] = useState<"price_below" | "discount_above" | "new_bank_offer">("price_below");
  const [alertValue, setAlertValue] = useState("");
  const [alertChannel, setAlertChannel] = useState<"email" | "push" | "both">("both");
  const [alertLoading, setAlertLoading] = useState(false);
  const [alertSuccess, setAlertSuccess] = useState(false);

  // AI Chat state
  const [chatMessage, setChatMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<{ sender: "user" | "ai"; text: string }[]>([]);
  const [chatLoading, setChatLoading] = useState(false);

  // AI Prediction state
  const [aiPrediction, setAiPrediction] = useState<{
    recommendation: string;
    confidenceScore: number;
    briefAdvice: string;
    longAnalysis: string;
    dealScore: number;
  } | null>(null);
  const [predictionLoading, setPredictionLoading] = useState(false);

  // AI Savings Strategy state
  const [aiSavings, setAiSavings] = useState<string>("");
  const [savingsLoading, setSavingsLoading] = useState(false);

  // Reset states when a new product is selected
  useEffect(() => {
    if (product) {
      setActiveTab("compare");
      setShowAlertForm(false);
      setAlertSuccess(false);
      setAlertValue(String(Math.round(product.currentPrice * 0.9)));
      setChatHistory([
        {
          sender: "ai",
          text: `Hi! I'm your Offers Gathered AI shopping assistant. I've analyzed the deal matrices for the **${product.name}**. I can tell you if you should buy now, explain active bank discounts, or compare competitor stores. What's on your mind?`
        }
      ]);
      setChatMessage("");
      setAiPrediction(null);
      setAiSavings("");
    }
  }, [product]);

  // Fetch AI Predictions & Savings once requested
  useEffect(() => {
    if (product && activeTab === "savings" && !aiSavings) {
      fetchSavingsStrategy();
    }
    if (product && activeTab === "ai" && !aiPrediction) {
      fetchAiPrediction();
    }
  }, [activeTab, product]);

  if (!isOpen || !product) return null;

  const fetchAiPrediction = async () => {
    setPredictionLoading(true);
    try {
      const res = await fetch("/api/ai/prediction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id })
      });
      const data = await res.json();
      setAiPrediction(data);
    } catch (e) {
      console.error(e);
    } finally {
      setPredictionLoading(false);
    }
  };

  const fetchSavingsStrategy = async () => {
    setSavingsLoading(true);
    try {
      const res = await fetch("/api/ai/analyze-offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id })
      });
      const data = await res.json();
      setAiSavings(data.analysis || "No advanced savings analysis available right now.");
    } catch (e) {
      console.error(e);
    } finally {
      setSavingsLoading(false);
    }
  };

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onLoginTrigger();
      return;
    }
    setAlertLoading(true);
    try {
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          productName: product.name,
          currentPrice: product.currentPrice,
          conditionType: alertCondition,
          thresholdValue: Number(alertValue),
          channel: alertChannel
        })
      });
      const alert = await res.json();
      onAlertCreated(alert);
      setAlertSuccess(true);
      setTimeout(() => {
        setShowAlertForm(false);
        setAlertSuccess(false);
      }, 2500);
    } catch (e) {
      console.error(e);
    } finally {
      setAlertLoading(false);
    }
  };

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const userMsg = chatMessage.trim();
    setChatMessage("");
    setChatHistory((prev) => [...prev, { sender: "user", text: userMsg }]);
    setChatLoading(true);

    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          productContext: product,
          chatHistory: chatHistory
        })
      });
      const data = await res.json();
      setChatHistory((prev) => [...prev, { sender: "ai", text: data.text }]);
    } catch (err) {
      setChatHistory((prev) => [
        ...prev,
        { sender: "ai", text: "I'm sorry, I encountered a connection issue fetching advice. Please ensure GEMINI_API_KEY is configured in your secrets." }
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md px-4 overflow-y-auto py-8">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        className="relative w-full max-w-5xl rounded-2xl bg-white dark:bg-[#0c0c0c] shadow-[0_24px_80px_rgba(0,0,0,0.7)] border border-black/5 dark:border-white/10 text-slate-800 dark:text-white/90 flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Header bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-black/5 dark:border-white/10 shrink-0 bg-slate-50/50 dark:bg-white/5">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-bold px-2 py-1 bg-sky-500/10 text-sky-500 rounded-lg">
              {product.category}
            </span>
            {product.subcategory && (
              <span className="text-xs uppercase font-bold px-2 py-1 bg-purple-500/10 text-purple-500 rounded-lg">
                {product.subcategory}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleWishlist}
              className={`p-2 rounded-xl border transition cursor-pointer ${
                isWishlisted
                  ? "bg-red-500/10 border-red-500/30 text-red-500 hover:bg-red-500/20"
                  : "bg-white/30 hover:bg-white/60 dark:bg-white/5 dark:hover:bg-white/10 border-black/5 dark:border-white/10 text-slate-400"
              }`}
            >
              <Heart className="h-5 w-5 fill-current" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/30 hover:bg-white/60 dark:bg-white/5 dark:hover:bg-white/10 border border-black/5 dark:border-white/10 text-slate-500 dark:text-white/60 transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal body */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left Hand: Product Imagery, Quick Details, Price Alert Trigger */}
          <div className="md:col-span-5 space-y-6">
            <div className="aspect-square relative rounded-2xl overflow-hidden border border-black/5 dark:border-white/5 bg-white dark:bg-[#121212] flex items-center justify-center w-full h-full">
              <ProductBrandCard brand={product.brand} name={product.name} />
              <div className="absolute top-3 left-3 flex gap-2">
                <span className="text-[11px] font-bold px-2.5 py-1 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-full shadow">
                  {product.discountPercentage}% OFF
                </span>
                <span className="text-[11px] font-bold px-2.5 py-1 bg-white dark:bg-[#0c0c0c] text-slate-700 dark:text-white/80 rounded-full border border-black/5 dark:border-white/10 shadow flex items-center gap-1">
                  <Clock className="h-3 w-3 text-sky-500" />
                  Updated: {product.lastUpdated}
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs text-sky-500 dark:text-sky-400 font-semibold mb-1 uppercase tracking-wide">{product.brand}</p>
              <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white leading-snug">
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-1.5 mt-2">
                <div className="flex text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < Math.floor(product.rating) ? "fill-amber-400" : "text-slate-200 dark:text-white/10"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-slate-700 dark:text-white/80">
                  {product.rating}
                </span>
                <span className="text-xs text-slate-400 dark:text-white/40">
                  ({product.reviewsCount.toLocaleString()} verified ratings)
                </span>
              </div>

              {/* Price row */}
              <div className="flex items-baseline gap-3 mt-4 p-4 rounded-2xl bg-sky-500/5 border border-sky-500/10">
                <div>
                  <span className="text-[10px] text-slate-400 dark:text-white/40 uppercase tracking-widest font-semibold block">Best Current Price</span>
                  <span className="text-2xl font-mono font-bold text-sky-600 dark:text-sky-400">
                    ₹{product.currentPrice.toLocaleString()}
                  </span>
                </div>
                <div className="text-sm">
                  <span className="text-slate-400 dark:text-white/40 line-through">
                    ₹{product.originalPrice.toLocaleString()}
                  </span>
                  <span className="text-xs font-bold text-emerald-500 ml-2">
                    Save ₹{(product.originalPrice - product.currentPrice).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Direct Buy at lowest price button */}
              <button
                onClick={() => {
                  const bestDeal = getBestDeal(product);
                  window.open(bestDeal.buyUrl, "_blank", "noopener,noreferrer");
                }}
                className="w-full mt-3 py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-2xl text-xs font-bold shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/25 transition flex items-center justify-center gap-1.5 cursor-pointer"
                title={`Click to buy at lowest price: ₹${getBestDeal(product).price.toLocaleString()} on ${getBestDeal(product).website}`}
              >
                <span>Buy at Lowest Price: ₹{getBestDeal(product).price.toLocaleString()} ({getBestDeal(product).website})</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* 1-Week Demand Indicators */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl border border-black/5 dark:border-white/10 bg-slate-50/50 dark:bg-white/5 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 dark:text-white/40 uppercase font-semibold block">Weekly Page Views</span>
                  <div className="text-sm font-mono font-bold mt-1 text-slate-800 dark:text-white flex items-center gap-1.5">
                    <span className="inline-block h-2 w-2 rounded-full bg-orange-500 animate-pulse shrink-0"></span>
                    {product.weeklyViews ? product.weeklyViews.toLocaleString() : "1,450"} Views
                  </div>
                </div>
                {product.isTrending && (
                  <span className="text-[8px] font-bold text-orange-500 mt-2 bg-orange-500/5 px-1.5 py-0.5 rounded border border-orange-500/10 w-fit">
                    🔥 {product.trendIndicator || "Spike Active"}
                  </span>
                )}
              </div>
              <div className="p-3 rounded-xl border border-black/5 dark:border-white/10 bg-slate-50/50 dark:bg-white/5 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 dark:text-white/40 uppercase font-semibold block">Checkout Volume</span>
                  <div className="text-sm font-mono font-bold mt-1 text-slate-800 dark:text-white flex items-center gap-1.5">
                    <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 shrink-0"></span>
                    {product.weeklyPurchases ? product.weeklyPurchases.toLocaleString() : "240"} Sold
                  </div>
                </div>
                {product.isHighPurchase && (
                  <span className="text-[8px] font-bold text-emerald-500 mt-2 bg-emerald-500/5 px-1.5 py-0.5 rounded border border-emerald-500/10 w-fit">
                    🛒 Top Checkout Rate
                  </span>
                )}
              </div>
            </div>

            {/* Price Alert Section */}
            <div className="border border-black/5 dark:border-white/10 rounded-2xl p-4 bg-slate-50/50 dark:bg-white/5">
              {!showAlertForm ? (
                <button
                  onClick={() => setShowAlertForm(true)}
                  className="w-full py-3 px-4 bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-sky-500/20 transition cursor-pointer"
                >
                  <Bell className="h-4 w-4 shrink-0" />
                  Create Price Drop Alert
                </button>
              ) : (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  onSubmit={handleCreateAlert}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-black/5 dark:border-white/10">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-white/40">Configure Price Alert</span>
                    <button
                      type="button"
                      onClick={() => setShowAlertForm(false)}
                      className="text-xs text-slate-400 dark:text-white/40 hover:text-slate-600 dark:hover:text-white/80 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>

                  {alertSuccess ? (
                    <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0" />
                      <span>Alert created successfully! We will monitor and notify.</span>
                    </div>
                  ) : (
                    <>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400 dark:text-white/40 uppercase mb-1">Trigger Condition</label>
                        <select
                          value={alertCondition}
                          onChange={(e: any) => {
                            setAlertCondition(e.target.value);
                            if (e.target.value === "price_below") {
                              setAlertValue(String(Math.round(product.currentPrice * 0.9)));
                            } else if (e.target.value === "discount_above") {
                              setAlertValue("15");
                            } else {
                              setAlertValue("0");
                            }
                          }}
                          className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0c0c] text-slate-800 dark:text-white focus:outline-none"
                        >
                          <option value="price_below" className="dark:bg-[#0c0c0c]">Price falls below...</option>
                          <option value="discount_above" className="dark:bg-[#0c0c0c]">Discount gets bigger than...</option>
                          <option value="new_bank_offer" className="dark:bg-[#0c0c0c]">New bank offer becomes available</option>
                        </select>
                      </div>

                      {alertCondition !== "new_bank_offer" && (
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-400 dark:text-white/40 uppercase mb-1">
                            {alertCondition === "price_below" ? "Threshold Price (₹)" : "Minimum Discount %"}
                          </label>
                          <input
                            type="number"
                            required
                            value={alertValue}
                            onChange={(e) => setAlertValue(e.target.value)}
                            className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0c0c] text-slate-800 dark:text-white font-mono focus:outline-none focus:border-sky-500"
                          />
                        </div>
                      )}

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-400 dark:text-white/40 uppercase mb-1">Delivery Channels</label>
                        <div className="grid grid-cols-3 gap-2">
                          {(["email", "push", "both"] as const).map((ch) => (
                            <button
                              key={ch}
                              type="button"
                              onClick={() => setAlertChannel(ch)}
                              className={`py-1 rounded-lg text-[10px] font-bold uppercase border transition cursor-pointer ${
                                alertChannel === ch
                                  ? "bg-sky-500/10 border-sky-500 text-sky-500"
                                  : "border-slate-200 dark:border-white/10 text-slate-400 dark:text-white/40"
                              }`}
                            >
                              {ch}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={alertLoading}
                        className="w-full py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-xl text-xs font-semibold shadow transition cursor-pointer"
                      >
                        {alertLoading ? "Creating alert..." : "Confirm & Monitor Deal"}
                      </button>
                    </>
                  )}
                </motion.form>
              )}
            </div>
          </div>

          {/* Right Hand: Tabs (Price comparison list, Recharts historical trends, AI prediction engine, AI Buying Advisor chat) */}
          <div className="md:col-span-7 flex flex-col h-full min-h-[450px]">
            {/* Tabs Row */}
            <div className="flex border-b border-black/5 dark:border-white/10 pb-3 shrink-0 gap-2">
              {[
                { id: "compare", label: "Store Deals" },
                { id: "trends", label: "Price Trends" },
                { id: "savings", label: "Bank Strategy" },
                { id: "ai", label: "AI Advisor" }
              ].map((tb) => (
                <button
                  key={tb.id}
                  onClick={() => setActiveTab(tb.id as TabType)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition cursor-pointer ${
                    activeTab === tb.id
                      ? "bg-sky-500 text-white shadow-md shadow-sky-500/10"
                      : "text-slate-400 dark:text-white/40 hover:text-slate-700 dark:hover:text-white/80"
                  }`}
                >
                  {tb.label}
                </button>
              ))}
            </div>

            {/* Tab Body */}
            <div className="flex-1 pt-4 overflow-y-auto flex flex-col">
              {activeTab === "compare" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-xs text-slate-400 dark:text-white/40 uppercase tracking-wider font-semibold px-2">
                    <span>E-Commerce Partner</span>
                    <div className="flex items-center gap-12 pr-4">
                      <span>Deal Details</span>
                      <span>Link</span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {product.comparisons.map((comp, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3.5 rounded-2xl bg-white dark:bg-[#121212] border border-black/5 dark:border-white/5 shadow-sm hover:border-sky-500/20 transition"
                      >
                        {/* Store Brand */}
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-xl bg-slate-50 dark:bg-white/5 flex items-center justify-center font-display font-bold text-xs border border-black/5 dark:border-white/5 text-slate-700 dark:text-white">
                            {comp.website.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-display font-bold text-sm block text-slate-900 dark:text-white">{comp.website}</span>
                            <span className="text-[10px] text-emerald-500 font-semibold">{comp.discount}</span>
                          </div>
                        </div>

                        {/* Offers and Pricing */}
                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <span className="font-mono font-bold text-sm block text-slate-900 dark:text-white">₹{comp.price.toLocaleString()}</span>
                            <span className="text-[9px] text-slate-400 dark:text-white/40">{comp.offers || "No code needed"}</span>
                          </div>

                          <a
                            href={comp.buyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-sky-500 hover:bg-sky-600 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition shadow cursor-pointer"
                          >
                            Buy
                            <ArrowRight className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Dynamic delivery estimate info */}
                  <div className="p-4 rounded-2xl bg-slate-50/50 dark:bg-white/5 border border-black/5 dark:border-white/10 text-xs text-slate-500 dark:text-white/60 leading-relaxed flex items-center gap-3">
                    <Clock className="h-5 w-5 text-slate-400 shrink-0" />
                    <div>
                      <strong>Shipping Logistics:</strong> Delivery estimated around <strong>{product.deliveryEstimate}</strong>. Standard return policies are respected by original partners.
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "trends" && (
                <div className="space-y-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display font-bold text-sm flex items-center gap-1.5">
                      <TrendingDown className="h-4 w-4 text-emerald-500" />
                      Price Fluctuation History
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-white/60 mt-1">
                      Dynamic tracker monitoring historic price drops for this specific catalog item.
                    </p>
                  </div>

                  {/* Recharts Area Chart */}
                  <div className="h-56 w-full pr-4 mt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={product.priceHistory}
                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.1} />
                        <XAxis 
                           dataKey="date" 
                           stroke="#64748b" 
                           fontSize={10} 
                           tickLine={false} 
                        />
                        <YAxis 
                           stroke="#64748b" 
                           fontSize={10} 
                           tickLine={false} 
                           domain={["dataMin - 1000", "dataMax + 1000"]}
                           tickFormatter={(v) => `₹${v.toLocaleString()}`}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "rgba(10, 10, 10, 0.9)",
                            border: "1px solid rgba(255,255,255,0.1)",
                            borderRadius: "12px",
                            color: "#fff",
                            fontFamily: "monospace",
                            fontSize: "11px"
                          }}
                          formatter={(value: any) => [`₹${value.toLocaleString()}`, "Price"]}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="price" 
                          stroke="#0ea5e9" 
                          strokeWidth={2}
                          fillOpacity={1} 
                          fill="url(#colorPrice)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-700 dark:text-emerald-400 leading-normal flex items-start gap-2">
                    <TrendingDown className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                    <span>
                      <strong>Price Analysis:</strong> This item is currently at its **lowest recorded price** this week. Savings of {product.discountPercentage}% represent an optimal entry threshold.
                    </span>
                  </div>
                </div>
              )}

              {activeTab === "savings" && (
                <div className="space-y-4">
                  <h3 className="font-display font-bold text-sm flex items-center gap-1.5">
                    <Wallet className="h-4 w-4 text-sky-500" />
                    Maximum Savings Strategy
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-white/60">
                    AI analyzes your local credit cards, bank ties, and EMI setups to outline the cheapest checkout method.
                  </p>

                  {savingsLoading ? (
                    <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-400">
                      <Loader2 className="h-8 w-8 animate-spin text-sky-500" />
                      <span className="text-xs animate-pulse">Gemini analyzing checkout formulas...</span>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="rounded-2xl border border-black/5 dark:border-white/10 p-5 bg-white dark:bg-[#121212] text-sm leading-relaxed prose dark:prose-invert">
                        <div className="whitespace-pre-wrap font-sans text-xs text-slate-700 dark:text-white/80">
                          {aiSavings}
                        </div>
                      </div>

                      {/* Display explicit bank offers listed for this item */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-white/40 block">Standard Bank Promos</span>
                        {product.bankOffers && product.bankOffers.length > 0 ? (
                          product.bankOffers.map((bo, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs text-slate-600 dark:text-white/60">
                              <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                              <span>{bo}</span>
                            </div>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-white/40">No major bank offers running for this item.</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "ai" && (
                <div className="space-y-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display font-bold text-sm flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-yellow-500" />
                      AI Prediction & Chat Assistant
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-white/60 mt-1">
                      Powered by **Gemini** analyzing market history, competitor metrics, and future sale timelines.
                    </p>
                  </div>

                  {/* AI Prediction results */}
                  {predictionLoading ? (
                    <div className="flex flex-col items-center justify-center py-12 gap-2 text-slate-400">
                      <Loader2 className="h-8 w-8 animate-spin text-sky-500" />
                      <span className="text-xs">Analyzing store trends...</span>
                    </div>
                  ) : aiPrediction ? (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 my-2">
                      <div className="md:col-span-4 p-4 rounded-2xl bg-gradient-to-br from-sky-500/10 to-purple-500/10 border border-sky-500/20 flex flex-col justify-between items-center text-center">
                        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 dark:text-white/40">Prediction</span>
                        <span className="text-sm font-display font-black text-purple-600 dark:text-purple-400 my-2">
                          {aiPrediction.recommendation}
                        </span>
                        <div className="w-full bg-slate-200 dark:bg-[#1a1a1a] h-1.5 rounded-full overflow-hidden mt-1">
                          <div 
                            className="bg-purple-500 h-full rounded-full" 
                            style={{ width: `${aiPrediction.confidenceScore}%` }}
                          ></div>
                        </div>
                        <span className="text-[10px] text-slate-400 dark:text-white/40 mt-1">
                          Confidence: {aiPrediction.confidenceScore}%
                        </span>
                      </div>

                      <div className="md:col-span-8 p-4 rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-[#121212] flex flex-col justify-center space-y-2">
                        <p className="text-xs font-bold text-slate-950 dark:text-white">
                          "{aiPrediction.briefAdvice}"
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-white/70 leading-normal">
                          {aiPrediction.longAnalysis}
                        </p>
                        <div className="flex items-center gap-2 pt-1 border-t border-black/5 dark:border-white/10">
                          <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-white/40">Deal Score:</span>
                          <span className="text-xs font-mono font-bold text-emerald-500">
                            {aiPrediction.dealScore}/10
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={fetchAiPrediction}
                      className="py-3 px-4 border border-purple-500/30 bg-purple-500/5 hover:bg-purple-500/10 text-purple-500 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition self-start my-2 cursor-pointer"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Compute Gemini Price Prediction
                    </button>
                  )}

                  {/* Chat interface */}
                  <div className="border border-black/5 dark:border-white/10 rounded-2xl flex flex-col overflow-hidden h-64 bg-slate-50/50 dark:bg-white/5">
                    <div className="flex-1 overflow-y-auto p-3.5 space-y-3 font-sans text-xs">
                      {chatHistory.map((ch, idx) => (
                        <div
                          key={idx}
                          className={`flex ${ch.sender === "user" ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl p-3 leading-relaxed shadow-sm ${
                              ch.sender === "user"
                                ? "bg-sky-500 text-white animate-fade-in"
                                : "bg-white dark:bg-[#121212] text-slate-700 dark:text-white/85 border border-black/5 dark:border-white/10"
                            }`}
                          >
                            {ch.sender === "ai" && (
                              <div className="flex items-center gap-1.5 font-display font-bold text-sky-500 mb-1">
                                <Sparkles className="h-3.5 w-3.5 fill-current text-amber-500" />
                                <span>AI Agent</span>
                              </div>
                            )}
                            <div className="whitespace-pre-line">{ch.text}</div>
                          </div>
                        </div>
                      ))}
                      {chatLoading && (
                        <div className="flex justify-start">
                          <div className="bg-white dark:bg-[#121212] text-slate-400 border border-black/5 dark:border-white/10 p-3 rounded-2xl text-[11px] flex items-center gap-2 shadow-sm">
                            <Loader2 className="h-4.5 w-4.5 animate-spin text-sky-500" />
                            <span>Gemini thinking...</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <form onSubmit={handleSendChatMessage} className="flex border-t border-black/5 dark:border-white/10 bg-white/80 dark:bg-[#121212] p-1.5">
                      <input
                        type="text"
                        placeholder="Ask: 'Is this the cheapest price?' or 'Compare Flipkart vs Croma'..."
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        disabled={chatLoading}
                        className="flex-1 px-3 py-1.5 text-xs bg-transparent focus:outline-none placeholder-slate-400 text-slate-800 dark:text-white"
                      />
                      <button
                        type="submit"
                        disabled={chatLoading || !chatMessage.trim()}
                        className="p-1.5 bg-sky-500 hover:bg-sky-600 text-white rounded-lg transition disabled:opacity-40 cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
