"use client";

import React, { useState, useEffect } from "react";
import { 
  TrendingUp, TrendingDown, DollarSign, Wallet, Shield, 
  HelpCircle, ChevronDown, Plus, Minus, Send, Bot, 
  Calendar, Award, Compass, Copy, ArrowUpRight, ArrowDownRight,
  Info, Sparkles, Star, Users, CheckCircle, RefreshCw, X, LogOut, Settings, ShieldCheck, Menu
} from "lucide-react";
import { Asset, Position, Transaction, Trader, Challenge } from "../types/trading";
import LandingPage from "../components/LandingPage";
import TerminalDashboard from "../components/TerminalDashboard";
import TerminalWallet from "../components/TerminalWallet";
import TerminalFeatures from "../components/TerminalFeatures";

// INITIAL MOCK ASSETS
const INITIAL_ASSETS: Asset[] = [
  { symbol: "EUR/USD", name: "Euro / US Dollar", category: "forex", price: 1.0924, change: 0.12, spread: 0.2, leverage: "1:1000", logo: "💵", sparkline: [10, 12, 11, 14, 13, 16, 15, 18, 17, 19] },
  { symbol: "GBP/USD", name: "Pound / US Dollar", category: "forex", price: 1.2845, change: -0.05, spread: 0.4, leverage: "1:1000", logo: "💷", sparkline: [18, 17, 19, 16, 15, 17, 14, 15, 13, 12] },
  { symbol: "BTC/USDT", name: "Bitcoin / Tether", category: "crypto", price: 61450.00, change: 2.45, spread: 1.5, leverage: "1:100", logo: "🪙", sparkline: [5, 8, 12, 10, 15, 14, 18, 22, 21, 25] },
  { symbol: "ETH/USDT", name: "Ethereum / Tether", category: "crypto", price: 3420.50, change: 1.88, spread: 0.8, leverage: "1:100", logo: "🔷", sparkline: [12, 11, 15, 13, 16, 18, 17, 21, 20, 24] },
  { symbol: "Gold", name: "XAU / USD (Gold Spot)", category: "commodities", price: 2340.80, change: 0.54, spread: 0.3, leverage: "1:200", logo: "🔱", sparkline: [14, 13, 15, 14, 16, 17, 16, 19, 18, 20] },
  { symbol: "Silver", name: "XAG / USD (Silver Spot)", category: "commodities", price: 28.55, change: -0.32, spread: 0.5, leverage: "1:200", logo: "💿", sparkline: [15, 14, 16, 15, 14, 13, 14, 12, 13, 11] },
  { symbol: "NASDAQ", name: "US Tech 100 Index", category: "indices", price: 18450.00, change: 0.82, spread: 1.0, leverage: "1:500", logo: "📈", sparkline: [10, 11, 13, 12, 14, 15, 14, 17, 16, 18] },
  { symbol: "US30", name: "Wall Street 30", category: "indices", price: 39120.00, change: 0.22, spread: 2.0, leverage: "1:500", logo: "📊", sparkline: [15, 14, 16, 15, 17, 16, 18, 17, 19, 18] },
  { symbol: "S&P500", name: "US 500 Index", category: "indices", price: 5310.00, change: 0.45, spread: 0.5, leverage: "1:500", logo: "🏛️", sparkline: [12, 13, 14, 13, 15, 16, 15, 17, 16, 18] },
  { symbol: "Apple", name: "Apple Inc. (AAPL)", category: "stocks", price: 189.20, change: 1.15, spread: 0.1, leverage: "1:20", logo: "", sparkline: [10, 11, 13, 12, 14, 13, 16, 15, 18, 17] },
  { symbol: "Tesla", name: "Tesla Inc. (TSLA)", category: "stocks", price: 174.50, change: -2.10, spread: 0.3, leverage: "1:20", logo: "⚡", sparkline: [22, 20, 21, 18, 17, 19, 16, 15, 14, 12] },
  { symbol: "Microsoft", name: "Microsoft Corp. (MSFT)", category: "stocks", price: 415.80, change: 0.65, spread: 0.2, leverage: "1:20", logo: "⊞", sparkline: [14, 13, 15, 14, 16, 15, 17, 16, 18, 17] },
];

// INITIAL TRANSACTIONS
const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: "MPX-STK-48192", type: "Deposit", method: "M-Pesa Push", amount: 50000, currency: "KES", status: "Completed", date: "2026-07-12", time: "14:24" },
  { id: "MPX-OUT-90234", type: "Withdrawal", method: "M-Pesa B2C", amount: 15000, currency: "KES", status: "Completed", date: "2026-07-11", time: "09:12" },
  { id: "CONV-10293", type: "Conversion", method: "KES → USD", amount: 20000, currency: "KES", status: "Completed", date: "2026-07-11", time: "11:45" },
];

// INITIAL ELITE TRADERS
const INITIAL_TRADERS: Trader[] = [
  { id: "trad-1", name: "Quantum Scalper", avatar: "🤖", roi: 342.1, winRate: 88, followers: 1420, aum: "$2.4M", risk: 3, chartData: [5, 8, 11, 15, 14, 18, 22, 21, 26, 30] },
  { id: "trad-2", name: "Kenyan Forex Hawk", avatar: "🦅", roi: 189.5, winRate: 76, followers: 980, aum: "$840K", risk: 5, chartData: [10, 12, 11, 14, 13, 16, 15, 18, 17, 21] },
  { id: "trad-3", name: "Crypto Whale Vanguard", avatar: "🐋", roi: 541.2, winRate: 81, followers: 3410, aum: "$8.9M", risk: 8, chartData: [5, 12, 10, 18, 15, 22, 20, 28, 25, 35] },
  { id: "trad-4", name: "Alpha Momentum Capital", avatar: "💼", roi: 124.8, winRate: 91, followers: 640, aum: "$1.8M", risk: 2, chartData: [15, 16, 17, 18, 19, 21, 20, 22, 23, 25] },
];

// INITIAL CHALLENGES
const INITIAL_CHALLENGES: Challenge[] = [
  { id: "chal-10k", size: "$10,000", fee: "KES 11,500", target: "1,000 USD (10%)", maxDailyDrawdown: "500 USD (5%)", maxTotalDrawdown: "1,000 USD (10%)", minDays: "4" },
  { id: "chal-25k", size: "$25,000", fee: "KES 24,000", target: "2,500 USD (10%)", maxDailyDrawdown: "1,250 USD (5%)", maxTotalDrawdown: "2,500 USD (10%)", minDays: "4" },
  { id: "chal-50k", size: "$50,000", fee: "KES 42,000", target: "5,000 USD (10%)", maxDailyDrawdown: "2,500 USD (5%)", maxTotalDrawdown: "5,000 USD (10%)", minDays: "4" },
  { id: "chal-100k", size: "$100,000", fee: "KES 78,000", target: "10,000 USD (10%)", maxDailyDrawdown: "5,000 USD (5%)", maxTotalDrawdown: "10,000 USD (10%)", minDays: "4" },
  { id: "chal-200k", size: "$200,000", fee: "KES 135,000", target: "20,000 USD (10%)", maxDailyDrawdown: "10,000 USD (5%)", maxTotalDrawdown: "20,000 USD (10%)", minDays: "4" },
];

export default function Home() {
  const [activeView, setActiveView] = useState<"portal" | "terminal">("portal");
  const [terminalSubView, setTerminalSubView] = useState<"Home" | "Wallet" | "Features">("Home");

  // State holdings
  const [assets, setAssets] = useState<Asset[]>(INITIAL_ASSETS);
  const [selectedSymbol, setSelectedSymbol] = useState("EUR/USD");
  const [positions, setPositions] = useState<Position[]>([
    { id: "1", symbol: "BTC/USDT", type: "BUY", entryPrice: 61400.00, currentPrice: 61450.00, lotSize: 0.1, leverage: 100, profit: 650 },
    { id: "2", symbol: "EUR/USD", type: "BUY", entryPrice: 1.0920, currentPrice: 1.0924, lotSize: 1.0, leverage: 1000, profit: 520 },
  ]);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [traders, setTraders] = useState<Trader[]>(INITIAL_TRADERS);
  const [activeChallengeId, setActiveChallengeId] = useState("chal-10k");
  const [kycVerified, setKycVerified] = useState(false);

  // WALLET HOLDINGS BALANCES
  const [balances, setBalances] = useState({
    USD: 12450.00,
    EUR: 8900.00,
    BTC: 0.142,
    ETH: 2.34,
    USDT: 5420.00,
    KES: 250000.00,
  });

  const selectedAsset = assets.find((a) => a.symbol === selectedSymbol) || assets[0];

  // Compute positions' live values on-the-fly during render
  const computedPositions = positions.map((pos) => {
    const liveAsset = assets.find((a) => a.symbol === pos.symbol);
    const currentPrice = liveAsset ? liveAsset.price : pos.entryPrice;
    const priceDiff = currentPrice - pos.entryPrice;
    const multiplier = pos.type === "BUY" ? 1 : -1;
    const lotFactor = pos.symbol.includes("BTC") ? 1000 : pos.symbol.includes("EUR") ? 130000 : 1500;
    const profitKES = priceDiff * pos.lotSize * multiplier * lotFactor;

    return {
      ...pos,
      currentPrice,
      profit: profitKES,
    };
  });

  // Compute portfolio stats on-the-fly during render
  const totalOpenPL = computedPositions.reduce((sum, pos) => sum + pos.profit, 0);
  const totalUsedMargin = computedPositions.length * 15000;
  const equity = balances.KES + totalOpenPL;
  const freeMargin = Math.max(0, equity - totalUsedMargin);

  const portfolioStats = {
    balance: balances.KES,
    equity,
    margin: totalUsedMargin,
    freeMargin,
    openPL: totalOpenPL,
  };

  // SIMULATED REAL-TIME PRICE TICKER & WALK
  useEffect(() => {
    const interval = setInterval(() => {
      // 1. Randomly walk assets prices
      setAssets((prevAssets) =>
        prevAssets.map((asset) => {
          const volatility = asset.category === "crypto" ? 0.0015 : asset.category === "stocks" ? 0.0008 : 0.0003;
          const drift = 0.00005; // slight positive drift
          const randomFactor = (Math.random() - 0.49) * 2; // scale between -1 and 1
          const changePercent = randomFactor * volatility + drift;
          
          const nextPrice = Math.max(0.0001, asset.price * (1 + changePercent));
          const updatedSparkline = [...asset.sparkline.slice(1), parseFloat((30 + randomFactor * 8).toFixed(1))];

          return {
            ...asset,
            price: nextPrice,
            change: asset.change + changePercent * 10,
            sparkline: updatedSparkline,
          };
        })
      );
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  // GLOBAL ACTIONS
  const handleCreditWallet = (currency: "USD" | "EUR" | "BTC" | "ETH" | "USDT" | "KES", amount: number) => {
    setBalances((prev) => ({
      ...prev,
      [currency]: parseFloat((prev[currency] + amount).toFixed(currency === "BTC" || currency === "ETH" ? 5 : 2)),
    }));
  };

  const handleAddTransaction = (txn: Transaction) => {
    setTransactions((prev) => [txn, ...prev]);
  };

  const handleExecuteTrade = (
    type: "BUY" | "SELL",
    orderType: string,
    lotSize: number,
    leverage: number,
    tp: number,
    sl: number
  ) => {
    // Deduct mock margin block check
    if (balances.KES < 15000) {
      alert("Insufficient KES cash wallet balance. Please top up using M-Pesa (Till 6614393) to satisfy used margin thresholds.");
      return;
    }

    const date = new Date();
    const newPos: Position = {
      id: Math.floor(Math.random() * 9000 + 1000).toString(),
      symbol: selectedAsset.symbol,
      type,
      entryPrice: selectedAsset.price,
      currentPrice: selectedAsset.price,
      lotSize,
      leverage,
      profit: 0,
    };

    setPositions((prev) => [newPos, ...prev]);

    // Add to transaction log as open
    const newTxn: Transaction = {
      id: "TXN-" + Math.floor(Math.random() * 90000 + 10000),
      type: "Trade",
      method: `${type} Opened`,
      amount: lotSize,
      currency: selectedAsset.symbol,
      status: "Completed",
      date: date.toISOString().split("T")[0],
      time: date.toTimeString().split(" ")[0].substring(0, 5),
    };
    handleAddTransaction(newTxn);
  };

  const handleClosePosition = (id: string) => {
    const closed = computedPositions.find((p) => p.id === id);
    if (!closed) return;

    // Credit/Debit the settled profit to KES wallet balance
    handleCreditWallet("KES", closed.profit);

    // Remove from active book
    setPositions((prev) => prev.filter((p) => p.id !== id));

    const date = new Date();
    const newTxn: Transaction = {
      id: "SETT-" + Math.floor(Math.random() * 90000 + 10000),
      type: "Trade",
      method: `${closed.type} Settled (${closed.symbol})`,
      amount: closed.profit,
      currency: "KES",
      status: "Completed",
      date: date.toISOString().split("T")[0],
      time: date.toTimeString().split(" ")[0].substring(0, 5),
    };
    handleAddTransaction(newTxn);
  };

  const handleToggleCopyTrader = (id: string) => {
    setTraders((prev) =>
      prev.map((trader) => {
        if (trader.id === id) {
          const nextState = !trader.isCopied;
          if (nextState) {
            alert(`Allocated capital pool. You are now copying ${trader.name}'s active contracts.`);
          }
          return {
            ...trader,
            isCopied: nextState,
            followers: nextState ? trader.followers + 1 : trader.followers - 1,
          };
        }
        return trader;
      })
    );
  };

  const handleVerifyKyc = (name: string, id: string) => {
    setKycVerified(true);
    alert(`Thank you, ${name}. Identity verification successfully authorized.`);
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-white font-sans selection:bg-[#00E38C] selection:text-[#070B14]">
      {activeView === "portal" ? (
        <LandingPage
          assets={assets}
          onEnterTerminal={(demo) => {
            if (demo) {
              setBalances((prev) => ({ ...prev, KES: 500000.00 })); // demo bonus!
            }
            setActiveView("terminal");
          }}
          onTradeAsset={(sym) => {
            setSelectedSymbol(sym);
            setActiveView("terminal");
            setTerminalSubView("Home");
          }}
        />
      ) : (
        // --- INSTITUTIONAL CLIENT TERMINAL VIEW ---
        <div className="flex h-screen overflow-hidden">
          {/* SIDEBAR NAVIGATION */}
          <aside className="w-64 bg-[#0a1020]/95 border-r border-white/5 flex flex-col justify-between p-4 shrink-0 hidden md:flex">
            <div className="space-y-6">
              {/* Brand Header */}
              <div className="flex items-center gap-3 px-2 py-1">
                <div className="relative w-8 h-8 rounded-lg border border-[#00E38C] flex items-center justify-center">
                  <span className="text-[#00E38C] font-mono font-bold text-xs">S</span>
                </div>
                <div>
                  <span className="text-sm font-extrabold tracking-wider font-mono bg-gradient-to-r from-white via-white to-[#00E38C] bg-clip-text text-transparent">
                    SireidX
                  </span>
                  <p className="text-[8px] text-[#00E38C] tracking-[0.2em] font-mono leading-none">TERMINAL</p>
                </div>
              </div>

              {/* Sidebar Tabs Switchers */}
              <nav className="space-y-1 font-mono text-xs">
                {[
                  { id: "Home", label: "TERMINAL DESK", icon: Compass, sub: "Home" },
                  { id: "Wallet", label: "WALLET & M-PESA", icon: Wallet, sub: "Wallet" },
                  { id: "Features", label: "ELITE SERVICES", icon: Award, sub: "Features" },
                ].map((tb) => {
                  const Icon = tb.icon;
                  return (
                    <button
                      key={tb.id}
                      onClick={() => {
                        setTerminalSubView(tb.id as any);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl font-bold transition-all text-left cursor-pointer ${
                        terminalSubView === tb.id
                          ? "bg-[#00E38C] text-[#070B14] shadow-lg shadow-[#00E38C]/10"
                          : "text-slate-400 hover:text-white hover:bg-white/[0.02]"
                      }`}
                    >
                      <Icon className="w-4.5 h-4.5" />
                      <span>{tb.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Interactive Watchlist side component inside Terminal sidebar */}
              <div className="space-y-3 pt-4 border-t border-white/5">
                <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest px-2 block font-bold">Watchlist Feed</span>
                <div className="space-y-1 font-mono text-[10px] max-h-48 overflow-y-auto">
                  {assets.slice(0, 5).map((a) => (
                    <button
                      key={a.symbol}
                      onClick={() => setSelectedSymbol(a.symbol)}
                      className={`w-full flex justify-between items-center px-2.5 py-2 rounded-lg text-left transition-all ${selectedSymbol === a.symbol ? "bg-white/5 border border-white/5" : "hover:bg-white/[0.01]"}`}
                    >
                      <span className="text-white font-medium">{a.symbol}</span>
                      <span className="text-slate-400 font-semibold">${a.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom System Controls */}
            <div className="space-y-4 pt-4 border-t border-white/5">
              <div className="flex gap-2.5 items-center p-2 rounded-xl bg-slate-900/30 border border-white/5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-xs text-[#00E38C]">
                  {kycVerified ? "✓" : "?"}
                </div>
                <div className="min-w-0">
                  <span className="text-[9px] text-slate-500 font-mono block">CLIENT PROFILE</span>
                  <h6 className="text-[10px] font-bold text-white truncate">{kycVerified ? "Audited Client" : "Standard Tier"}</h6>
                </div>
              </div>

              <button
                onClick={() => setActiveView("portal")}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold text-red-400 hover:text-white rounded-xl hover:bg-red-500/10 transition-all font-mono cursor-pointer"
              >
                <LogOut className="w-4.5 h-4.5" />
                <span>Exit Terminal</span>
              </button>
            </div>
          </aside>

          {/* MAIN TERMINAL BODY */}
          <main className="flex-1 flex flex-col bg-[#070B14] overflow-hidden">
            
            {/* TOP NAVIGATION */}
            <header className="sticky top-0 z-30 w-full bg-[#0a1020]/90 border-b border-white/5 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                {/* Mobile Hamburger to toggle view (for simplicity, switch tabs or views) */}
                <span className="text-sm font-extrabold tracking-wider font-mono bg-gradient-to-r from-white via-white to-[#00E38C] bg-clip-text text-transparent md:hidden">
                  SireidX
                </span>
                
                {/* Symbol selectors inside terminal */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-mono uppercase font-bold hidden sm:inline">Active feed:</span>
                  <select
                    value={selectedSymbol}
                    onChange={(e) => setSelectedSymbol(e.target.value)}
                    className="bg-slate-900/80 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-[#00E38C]"
                  >
                    {assets.map((a) => (
                      <option key={a.symbol} value={a.symbol}>
                        {a.logo} {a.symbol} (${a.price.toLocaleString(undefined, { minimumFractionDigits: 2 })})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Mobile Tab switchers */}
              <div className="flex md:hidden items-center gap-1.5 font-mono text-[10px]">
                {["Home", "Wallet", "Features"].map((sub) => (
                  <button
                    key={sub}
                    onClick={() => setTerminalSubView(sub as any)}
                    className={`px-2 py-1.5 rounded-md font-bold ${terminalSubView === sub ? "bg-[#00E38C] text-[#070B14]" : "text-slate-400"}`}
                  >
                    {sub}
                  </button>
                ))}
              </div>

              {/* Top balance / Profile metrics bar */}
              <div className="flex items-center gap-4">
                <div className="hidden lg:flex items-center gap-3 px-3 py-1.5 rounded-xl bg-slate-900/50 border border-white/5 font-mono text-xs">
                  <span className="text-slate-500">M-Pesa Wallet:</span>
                  <span className="text-[#00E38C] font-extrabold">KES {balances.KES.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>

                <div className="flex gap-2">
                  {kycVerified ? (
                    <span className="px-3 py-1.5 bg-[#00E38C]/10 border border-[#00E38C]/25 text-[10px] font-mono rounded-lg text-[#00E38C] font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> KYC VERIFIED
                    </span>
                  ) : (
                    <button 
                      onClick={() => setTerminalSubView("Features")}
                      className="px-3 py-1.5 bg-red-500/10 border border-red-500/25 text-[10px] font-mono rounded-lg text-red-400 font-bold hover:bg-red-500 hover:text-white transition-all cursor-pointer"
                    >
                      VERIFY KYC
                    </button>
                  )}
                  <button
                    onClick={() => setActiveView("portal")}
                    className="p-2 bg-white/5 hover:bg-red-500/15 border border-white/5 hover:border-red-500/25 rounded-xl transition-all text-slate-400 hover:text-red-400 cursor-pointer md:hidden"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </header>

            {/* TERMINAL CONTENT SECTION WITH SCROLL */}
            <div className="flex-1 overflow-y-auto p-6">
              {terminalSubView === "Home" && (
                <TerminalDashboard
                  assets={assets}
                  selectedAsset={selectedAsset}
                  onSelectAsset={setSelectedSymbol}
                  positions={computedPositions}
                  onClosePosition={handleClosePosition}
                  onExecuteTrade={handleExecuteTrade}
                  transactions={transactions}
                  portfolioStats={portfolioStats}
                />
              )}

              {terminalSubView === "Wallet" && (
                <TerminalWallet
                  balances={balances}
                  onCreditWallet={handleCreditWallet}
                  transactions={transactions}
                  onAddTransaction={handleAddTransaction}
                />
              )}

              {terminalSubView === "Features" && (
                <TerminalFeatures
                  traders={traders}
                  onToggleCopyTrader={handleToggleCopyTrader}
                  challenges={INITIAL_CHALLENGES}
                  activeChallengeId={activeChallengeId}
                  onSelectChallenge={setActiveChallengeId}
                  kycVerified={kycVerified}
                  onVerifyKyc={handleVerifyKyc}
                />
              )}
            </div>
          </main>
        </div>
      )}
    </div>
  );
}
