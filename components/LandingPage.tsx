"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { 
  TrendingUp, TrendingDown, Shield, Smartphone, Globe, 
  Cpu, Users, Award, BookOpen, Star, HelpCircle, 
  ChevronRight, ArrowUpRight, Zap, Layers, RefreshCw
} from "lucide-react";
import { Asset } from "../types/trading";

interface LandingPageProps {
  assets: Asset[];
  onEnterTerminal: (demoMode: boolean) => void;
  onTradeAsset: (symbol: string) => void;
}

export default function LandingPage({ assets, onEnterTerminal, onTradeAsset }: LandingPageProps) {
  const [tickerOffset, setTickerOffset] = useState(0);

  // Auto-scroll the ticker
  useEffect(() => {
    const interval = setInterval(() => {
      setTickerOffset((prev) => (prev + 1) % 1000);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#070B14] text-white overflow-hidden grid-background">
      {/* Glow Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[#00E38C]/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-[#00F0FF]/10 blur-[180px] pointer-events-none" />

      {/* --- HEADER --- */}
      <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 px-6 py-4 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Animated CSS 3D Logo */}
            <div className="relative w-10 h-10 flex items-center justify-center">
              <motion.div 
                className="absolute w-8 h-8 rounded-lg border-2 border-[#00E38C]"
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              />
              <motion.div 
                className="absolute w-6 h-6 rounded-md border-2 border-[#00F0FF]/70"
                animate={{ rotate: -360 }}
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              />
              <span className="text-[#00E38C] font-mono text-xs font-bold z-10">S</span>
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-wider font-mono bg-gradient-to-r from-white via-white to-[#00E38C] bg-clip-text text-transparent">
                SireidX
              </span>
              <p className="text-[9px] text-[#00E38C] tracking-[0.2em] font-mono leading-none">TERMINAL</p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-gray-400">
            <a href="#markets" className="hover:text-[#00E38C] transition-colors">Markets</a>
            <button onClick={() => onEnterTerminal(false)} className="hover:text-[#00E38C] transition-colors cursor-pointer">Trading</button>
            <button onClick={() => onEnterTerminal(false)} className="hover:text-[#00E38C] transition-colors cursor-pointer">Copy Trading</button>
            <button onClick={() => onEnterTerminal(false)} className="hover:text-[#00E38C] transition-colors cursor-pointer">Prop Firm</button>
            <button onClick={() => onEnterTerminal(false)} className="hover:text-[#00E38C] transition-colors cursor-pointer">Wallet</button>
            <button onClick={() => onEnterTerminal(false)} className="hover:text-[#00E38C] transition-colors cursor-pointer">Academy</button>
            <a href="#security" className="hover:text-[#00E38C] transition-colors">Security</a>
          </nav>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => onEnterTerminal(true)}
              className="px-4 py-2 text-xs font-medium text-[#00F0FF] border border-[#00F0FF]/30 hover:border-[#00F0FF] rounded-lg transition-all hover:bg-[#00F0FF]/5"
            >
              Try Demo
            </button>
            <button 
              onClick={() => onEnterTerminal(false)}
              className="px-5 py-2 text-xs font-semibold bg-[#00E38C] text-[#070B14] hover:bg-white hover:text-[#070B14] rounded-lg transition-all shadow-lg shadow-[#00E38C]/20 hover:shadow-[#00E38C]/40"
            >
              Start Trading
            </button>
          </div>
        </div>
      </header>

      {/* --- LIVE TICKER --- */}
      <div className="w-full bg-[#0a0f1d] border-y border-white/5 py-2.5 overflow-hidden relative">
        <div className="flex whitespace-nowrap gap-8 animate-marquee">
          {Array(4).fill(assets).flat().map((asset, idx) => (
            <div key={idx} className="inline-flex items-center gap-2 px-3 text-xs border-r border-white/5 font-mono">
              <span className="text-gray-400">{asset.symbol}</span>
              <span className="text-white font-semibold">${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</span>
              <span className={`inline-flex items-center text-[10px] ${asset.change >= 0 ? "text-[#00E38C]" : "text-red-500"}`}>
                {asset.change >= 0 ? "+" : ""}{asset.change.toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* --- HERO SECTION --- */}
      <section className="max-w-7xl mx-auto px-6 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00E38C]/10 border border-[#00E38C]/20 text-xs text-[#00E38C] font-mono">
            <span className="w-2 h-2 rounded-full bg-[#00E38C] animate-pulse" />
            Empowering Over 140K+ Global Traders
          </div>

          <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight leading-[1.1]">
            <span className="bg-gradient-to-r from-white via-slate-100 to-[#00E38C] bg-clip-text text-transparent">
              Trade Smarter.
            </span>
            <br />
            <span className="bg-gradient-to-r from-[#00E38C] via-[#00F0FF] to-white bg-clip-text text-transparent">
              Grow Faster.
            </span>
          </h1>

          <p className="text-lg text-slate-400 max-w-xl leading-relaxed">
            The next-generation multi-asset trading platform built for institutional execution speed, 
            backed by premium copy trading, smart AI analytics, $200K prop firm funding, 
            and seamless local M-Pesa deposits and withdrawals.
          </p>

          {/* Trust indicators */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-4">
            <div className="border-l-2 border-[#00E38C]/30 pl-4">
              <h4 className="text-2xl font-bold font-mono">1.2ms</h4>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Execution Speed</p>
            </div>
            <div className="border-l-2 border-[#00F0FF]/30 pl-4">
              <h4 className="text-2xl font-bold font-mono">1:1000</h4>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Max Leverage</p>
            </div>
            <div className="border-l-2 border-[#00E38C]/30 pl-4">
              <h4 className="text-2xl font-bold font-mono">$4.2B+</h4>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Trading Volume</p>
            </div>
            <div className="border-l-2 border-[#00F0FF]/30 pl-4">
              <h4 className="text-2xl font-bold font-mono">0.0 pips</h4>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Raw Spreads</p>
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4">
            <button 
              onClick={() => onEnterTerminal(false)}
              className="px-8 py-4 bg-gradient-to-r from-[#00E38C] to-[#00E38C]/80 text-[#070B14] font-bold text-sm rounded-xl transition-all shadow-xl shadow-[#00E38C]/20 hover:shadow-[#00E38C]/40 hover:-translate-y-0.5 flex items-center justify-center gap-2 group cursor-pointer"
            >
              Start Trading Now
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={() => onEnterTerminal(true)}
              className="px-8 py-4 bg-[#0a1020] hover:bg-[#0f1930] text-white border border-white/10 rounded-xl transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
            >
              Try Demo Platform
              <Zap className="w-4 h-4 text-[#00F0FF]" />
            </button>
          </div>
        </div>

        {/* --- MOBILE PHONE MOCKUP (LIVE TRADING) --- */}
        <div className="lg:col-span-5 flex justify-center items-center">
          <div className="relative w-[310px] h-[620px] rounded-[48px] border-8 border-slate-800 bg-slate-950 p-3 shadow-2xl shadow-[#00E38C]/10 flex flex-col justify-between overflow-hidden">
            {/* Phone notch */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-6 bg-slate-800 rounded-b-2xl z-30 flex items-center justify-around px-4">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-900" />
              <div className="w-16 h-1 bg-slate-900 rounded-full" />
            </div>

            {/* Simulated Live App Screen */}
            <div className="relative flex-1 rounded-[38px] bg-[#070B14] p-4 flex flex-col overflow-hidden text-white font-mono text-[10px] z-20 pt-8">
              {/* Top micro-bar */}
              <div className="flex justify-between items-center text-slate-500 mb-4 text-[9px]">
                <span>SireidX Mobile</span>
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-[#00E38C] rounded-full animate-ping" />
                  Live KES
                </span>
              </div>

              {/* Wallet overview inside mockup */}
              <div className="rounded-xl bg-slate-900/50 border border-white/5 p-3 mb-4 space-y-1">
                <span className="text-[8px] text-slate-500 uppercase tracking-widest">Account Balance</span>
                <div className="flex justify-between items-baseline">
                  <h5 className="text-sm font-bold text-[#00E38C]">KES 250,000.00</h5>
                  <span className="text-[8px] text-slate-400">≈ $1,923.00</span>
                </div>
              </div>

              {/* Chart mockup inside phone */}
              <div className="flex-1 border border-white/5 rounded-xl p-2.5 flex flex-col justify-between mb-4 bg-slate-950/40 relative">
                <div className="flex justify-between text-[8px] text-slate-400">
                  <span className="font-bold text-white">BTC/USDT</span>
                  <span className="text-[#00E38C]">+2.42%</span>
                </div>
                {/* SVG Live sparkline */}
                <div className="h-28 w-full flex items-end">
                  <svg className="w-full h-full" viewBox="0 0 100 50">
                    <defs>
                      <linearGradient id="phoneGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#00E38C" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#00E38C" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 0 45 Q 15 35 30 40 T 60 15 T 80 20 T 100 5"
                      fill="none"
                      stroke="#00E38C"
                      strokeWidth="2"
                    />
                    <path
                      d="M 0 45 Q 15 35 30 40 T 60 15 T 80 20 T 100 5 L 100 50 L 0 50 Z"
                      fill="url(#phoneGlow)"
                    />
                    {/* Pulsing dot at end */}
                    <circle cx="100" cy="5" r="3" fill="#00E38C" />
                  </svg>
                </div>
                <div className="flex justify-between text-[8px] text-slate-500 pt-1">
                  <span>10:30 AM</span>
                  <span>10:45 AM</span>
                </div>
              </div>

              {/* Order buttons inside mockup */}
              <div className="grid grid-cols-2 gap-2 text-center text-[9px]">
                <button onClick={() => onEnterTerminal(false)} className="py-2.5 bg-red-500/20 text-red-400 rounded-lg border border-red-500/30 font-bold">SELL</button>
                <button onClick={() => onEnterTerminal(false)} className="py-2.5 bg-[#00E38C]/20 text-[#00E38C] rounded-lg border border-[#00E38C]/30 font-bold">BUY</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- MARKETS SECTION --- */}
      <section id="markets" className="max-w-7xl mx-auto px-6 py-20 relative">
        <div className="text-center space-y-4 mb-16">
          <div className="text-xs font-bold text-[#00E38C] uppercase tracking-[0.2em] font-mono">
            Diverse Execution
          </div>
          <h2 className="text-3xl lg:text-5xl font-extrabold tracking-tight">
            Trade Over 500+ Assets Globally
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Experience ultra-low spreads, high leverage, and instant execution on a multi-asset trading engine.
          </p>
        </div>

        {/* Custom Category Cards */}
        <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-6">
          {[
            { cat: "Crypto", desc: "BTC, ETH, Altcoins", spread: "Zero raw spreads", lev: "Up to 1:100", icon: "🪙" },
            { cat: "Forex", desc: "EUR/USD, GBP/USD", spread: "From 0.1 pips", lev: "Up to 1:1000", icon: "💵" },
            { cat: "Stocks", desc: "Apple, Tesla, NVIDIA", spread: "Commission-free", lev: "Up to 1:20", icon: "📈" },
            { cat: "Commodities", desc: "Gold, Silver, Oil", spread: "Low holding cost", lev: "Up to 1:200", icon: "🔱" },
            { cat: "Indices", desc: "NASDAQ, S&P500", spread: "Superb execution", lev: "Up to 1:500", icon: "📊" },
          ].map((m, index) => (
            <div 
              key={index}
              className="glass-panel hover:neon-border-emerald rounded-2xl p-6 transition-all duration-300 group hover:-translate-y-1 relative overflow-hidden"
            >
              <div className="text-3xl mb-4">{m.icon}</div>
              <h3 className="text-lg font-bold mb-1 font-mono">{m.cat}</h3>
              <p className="text-xs text-slate-400 mb-6">{m.desc}</p>
              
              <div className="space-y-2 pt-4 border-t border-white/5 font-mono text-[10px] text-slate-400">
                <div className="flex justify-between">
                  <span>Spread:</span>
                  <span className="text-white font-medium">{m.spread}</span>
                </div>
                <div className="flex justify-between">
                  <span>Max Leverage:</span>
                  <span className="text-[#00E38C] font-semibold">{m.lev}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* --- LIVE MARKET PANEL --- */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="glass-panel rounded-3xl border border-white/5 p-6 lg:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h3 className="text-2xl font-bold font-mono tracking-tight text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00E38C] animate-pulse" />
                Live Market Ticker
              </h3>
              <p className="text-xs text-slate-400">Prices are synchronized and update dynamically every 1.5s.</p>
            </div>
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-[#00E38C]/10 border border-[#00E38C]/25 text-[10px] font-mono rounded text-[#00E38C]">
                STABLE CONNECTION
              </span>
              <span className="px-3 py-1 bg-white/5 border border-white/10 text-[10px] font-mono rounded text-slate-400">
                PING: 4ms
              </span>
            </div>
          </div>

          {/* Table list */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-mono text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-4">Asset Name</th>
                  <th className="py-4 text-right">Price</th>
                  <th className="py-4 text-right">Spread</th>
                  <th className="py-4 text-right">24h Change</th>
                  <th className="py-4 text-center">Trend (Sparkline)</th>
                  <th className="py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((asset) => (
                  <tr key={asset.symbol} className="border-b border-white/5 hover:bg-white/[0.02] transition-all">
                    <td className="py-4 font-sans font-semibold flex items-center gap-3">
                      <span className="text-xl">{asset.logo}</span>
                      <div>
                        <div className="text-sm font-bold text-white">{asset.symbol}</div>
                        <div className="text-[10px] text-slate-400">{asset.name}</div>
                      </div>
                    </td>
                    <td className="py-4 text-right font-semibold text-white">
                      ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                    </td>
                    <td className="py-4 text-right text-slate-400">{asset.spread} pips</td>
                    <td className={`py-4 text-right font-bold ${asset.change >= 0 ? "text-[#00E38C]" : "text-red-500"}`}>
                      {asset.change >= 0 ? "+" : ""}{asset.change.toFixed(2)}%
                    </td>
                    <td className="py-4">
                      <div className="h-6 w-28 mx-auto flex items-end">
                        <svg className="w-full h-full" viewBox="0 0 100 30">
                          <path
                            d={`M 0 ${30 - asset.sparkline[0]} L ${asset.sparkline.map((val, idx) => `${(idx / (asset.sparkline.length - 1)) * 100} ${30 - val}`).join(" L ")}`}
                            fill="none"
                            stroke={asset.change >= 0 ? "#00E38C" : "#ef4444"}
                            strokeWidth="1.5"
                          />
                        </svg>
                      </div>
                    </td>
                    <td className="py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => onTradeAsset(asset.symbol)}
                          className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20 hover:border-red-500 rounded text-[10px] font-bold transition-all"
                        >
                          SELL
                        </button>
                        <button 
                          onClick={() => onTradeAsset(asset.symbol)}
                          className="px-3 py-1.5 bg-[#00E38C]/10 hover:bg-[#00E38C] text-[#00E38C] hover:text-[#070B14] border border-[#00E38C]/20 hover:border-[#00E38C] rounded text-[10px] font-bold transition-all"
                        >
                          BUY
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* --- SECURITY & STRENGTHS SECTION --- */}
      <section id="security" className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="text-xs font-bold text-[#00F0FF] uppercase tracking-[0.2em] font-mono">
              Institutional Security
            </div>
            <h2 className="text-3xl lg:text-5xl font-extrabold tracking-tight">
              Billion-Dollar Tier Security Standards
            </h2>
            <p className="text-slate-400">
              SireidX adheres to strictly regulated, bank-grade encryption protocols and compliance. 
              Your assets are protected under modern security standards.
            </p>

            <div className="space-y-4 font-sans">
              {[
                { title: "256-Bit Military Encryption", desc: "All client transactions, passwords, and sessions are encrypted end-to-end.", icon: Shield },
                { title: "Cold Storage Protection", desc: "98% of crypto-assets are held in offline multi-signature institutional cold wallets.", icon: Layers },
                { title: "Immediate M-Pesa Integration", desc: "Direct payment verification with Safaricom secure endpoints ensures no fraud risks.", icon: Zap },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="flex gap-4 p-4 rounded-xl border border-white/5 bg-slate-900/30">
                    <div className="w-10 h-10 rounded-lg bg-[#00E38C]/10 border border-[#00E38C]/25 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-[#00E38C]" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm">{item.title}</h4>
                      <p className="text-xs text-slate-400">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative flex justify-center items-center">
            {/* Holographic glowing abstract visual representing security shield */}
            <div className="relative w-72 h-72 lg:w-96 lg:h-96 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-[#00E38C]/10 animate-spin" style={{ animationDuration: "15s" }} />
              <div className="absolute inset-4 rounded-full border border-dashed border-[#00F0FF]/20 animate-spin" style={{ animationDuration: "12s" }} />
              <div className="absolute inset-12 rounded-full border border-[#00E38C]/30 animate-pulse" />
              <div className="z-10 p-8 rounded-3xl glass-panel-heavy border border-[#00E38C]/20 shadow-2xl text-center flex flex-col items-center">
                <Shield className="w-16 h-16 text-[#00E38C] mb-4 drop-shadow-[0_0_15px_rgba(0,227,140,0.5)]" />
                <span className="text-xs font-mono tracking-widest text-[#00E38C] uppercase font-bold">SireidX Guardian</span>
                <h4 className="text-xl font-bold font-sans mt-2">Active Security Shield</h4>
                <p className="text-[10px] text-slate-400 font-mono mt-2">SECURE ENDPOINT OK // LATENCY: 3.2ms</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="border-t border-white/5 bg-[#03060a] py-16 px-6 relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-8 h-8 rounded-lg border border-[#00E38C] flex items-center justify-center">
                <span className="text-[#00E38C] font-mono font-bold text-xs">S</span>
              </div>
              <span className="text-lg font-bold tracking-wider font-mono">SireidX</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Trade Smarter. Grow Faster. SireidX is the ultimate multi-asset institutional gateway providing robust execution speeds, deep liquidity pools, and proprietary funding.
            </p>
            <div className="flex gap-4 pt-2">
              {/* Fake social icon buttons */}
              {["𝕏", "💬", "💼", "📺"].map((s, i) => (
                <span key={i} className="w-8 h-8 rounded-lg border border-white/10 hover:border-[#00E38C] text-sm flex items-center justify-center cursor-pointer hover:text-[#00E38C] transition-all bg-white/[0.02]">{s}</span>
              ))}
            </div>
          </div>

          <div>
            <h5 className="text-xs font-bold font-mono tracking-widest text-white uppercase mb-4">Quick Links</h5>
            <ul className="space-y-2 text-xs text-slate-400 font-sans">
              <li><button onClick={() => onEnterTerminal(false)} className="hover:text-white transition-colors">Client Terminal</button></li>
              <li><button onClick={() => onEnterTerminal(true)} className="hover:text-white transition-colors">Interactive Demo</button></li>
              <li><button onClick={() => onEnterTerminal(false)} className="hover:text-white transition-colors">Copy Trading Elite</button></li>
              <li><button onClick={() => onEnterTerminal(false)} className="hover:text-white transition-colors">Prop Challenge Portals</button></li>
            </ul>
          </div>

          <div>
            <h5 className="text-xs font-bold font-mono tracking-widest text-white uppercase mb-4">Legal & Regulatory</h5>
            <ul className="space-y-2 text-xs text-slate-400 font-sans">
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Use</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Risk Disclosure Statements Statement</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Anti-Money Laundering Compliances</a></li>
            </ul>
          </div>

          <div>
            <h5 className="text-xs font-bold font-mono tracking-widest text-white uppercase mb-4">Newsletter</h5>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">Stay updated with the latest market intelligence and elite strategies.</p>
            <div className="flex gap-2">
              <input 
                type="email" 
                placeholder="Enter email" 
                className="flex-1 bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00E38C]"
              />
              <button className="px-3 bg-[#00E38C] text-[#070B14] font-bold rounded-lg text-xs hover:bg-white transition-all cursor-pointer">
                Join
              </button>
            </div>
          </div>
        </div>

        {/* Risk Warning Disclaimer */}
        <div className="max-w-7xl mx-auto border-t border-white/5 pt-8 text-center text-[10px] text-slate-500 leading-relaxed font-sans space-y-4">
          <p>
            <strong>Risk Warning:</strong> Multi-asset trading, derivative contract execution, and foreign exchange trading on leverage involve an exceptionally high degree of risk and are not suitable for all investors. Before engaging with SireidX products, carefully evaluate your financial capacity, experience tier, and appetite for asset loss. You may lose entire deposited capital in volatile conditions.
          </p>
          <p className="font-mono">
            © {new Date().getFullYear()} SireidX Global Group Limited. All rights reserved. Powered by the Antigravity system.
          </p>
        </div>
      </footer>
    </div>
  );
}
