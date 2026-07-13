"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  TrendingUp, TrendingDown, DollarSign, Wallet, Shield, 
  HelpCircle, ChevronDown, Plus, Minus, Send, Bot, 
  Calendar, Award, Compass, Copy, ArrowUpRight, ArrowDownRight,
  Info, Sparkles, Star, Users, CheckCircle, RefreshCw, X, Play, Clock, Search
} from "lucide-react";
import { Asset, Position, Transaction } from "../types/trading";

interface TerminalDashboardProps {
  assets: Asset[];
  selectedAsset: Asset;
  onSelectAsset: (symbol: string) => void;
  positions: Position[];
  onClosePosition: (id: string) => void;
  onExecuteTrade: (type: "BUY" | "SELL", orderType: string, lotSize: number, leverage: number, tp: number, sl: number) => void;
  transactions: Transaction[];
  portfolioStats: {
    balance: number;
    equity: number;
    margin: number;
    freeMargin: number;
    openPL: number;
  };
}

export default function TerminalDashboard({
  assets,
  selectedAsset,
  onSelectAsset,
  positions,
  onClosePosition,
  onExecuteTrade,
  transactions,
  portfolioStats,
}: TerminalDashboardProps) {
  // Trading Form state
  const [tradeType, setTradeType] = useState<"BUY" | "SELL">("BUY");
  const [orderType, setOrderType] = useState<string>("Market");
  const [lotSize, setLotSize] = useState<number>(0.1);
  const [leverage, setLeverage] = useState<number>(100);
  const [stopLoss, setStopLoss] = useState<number>(0);
  const [takeProfit, setTakeProfit] = useState<number>(0);
  const [oneClickTrading, setOneClickTrading] = useState<boolean>(true);

  // AI Assistant state
  const [aiInput, setAiInput] = useState("");
  const [aiMessages, setAiMessages] = useState<Array<{ role: "user" | "assistant"; content: string }>>([
    { role: "assistant", content: "Greetings. I am the SireidX Quantitative Market Analyst. Ask me anything about current asset movements, risk-to-reward parameters, or educational strategies." }
  ]);
  const [aiLoading, setAiLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Candlestick historical candles for current symbol
  const [candles, setCandles] = useState<Array<{ o: number; h: number; l: number; c: number }>>([]);
  const [timeframe, setTimeframe] = useState("5M");

  // State adjustment when asset symbol changes (React recommendation to avoid useEffect sync triggers)
  const [prevSymbol, setPrevSymbol] = useState(selectedAsset.symbol);
  if (selectedAsset.symbol !== prevSymbol) {
    setPrevSymbol(selectedAsset.symbol);
    const basePrice = selectedAsset.price;
    const count = 25;
    const generated: Array<{ o: number; h: number; l: number; c: number }> = [];
    let current = basePrice * 0.98;
    
    for (let i = 0; i < count; i++) {
      const step = basePrice * 0.005;
      const open = current;
      
      // Pure deterministic pseudorandom sequence using fractional sine waves (completely removes Math.random)
      const sinVal1 = Math.sin(i * 12.9898 + 4.312);
      const rand1 = Math.abs(sinVal1 * 43758.5453 % 1);
      
      const sinVal2 = Math.sin(i * 78.233 + 7.519);
      const rand2 = Math.abs(sinVal2 * 43758.5453 % 1);

      const sinVal3 = Math.sin(i * 37.719 + 2.128);
      const rand3 = Math.abs(sinVal3 * 43758.5453 % 1);

      const close = current + (rand1 - 0.48) * step;
      const high = Math.max(open, close) + rand2 * (step * 0.5);
      const low = Math.min(open, close) - rand3 * (step * 0.5);
      
      generated.push({ o: open, h: high, l: low, c: close });
      current = close;
    }
    setCandles(generated);
  }

  // Compute live candle values dynamically on-the-fly during render
  const displayCandles = [...candles];
  if (displayCandles.length > 0) {
    const lastIdx = displayCandles.length - 1;
    const last = displayCandles[lastIdx];
    const currentPrice = selectedAsset.price;
    displayCandles[lastIdx] = {
      ...last,
      c: currentPrice,
      h: Math.max(last.h, currentPrice),
      l: Math.min(last.l, currentPrice)
    };
  }

  // Scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aiMessages, aiLoading]);

  // Submit to Gemini API API Route
  const handleSendAiMessage = async () => {
    if (!aiInput.trim() || aiLoading) return;
    const prompt = aiInput.trim();
    setAiInput("");
    
    const newMessages = [...aiMessages, { role: "user" as const, content: prompt }];
    setAiMessages(newMessages);
    setAiLoading(true);

    try {
      const response = await fetch("/app/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          marketContext: `User is viewing ${selectedAsset.symbol} (${selectedAsset.name}) at price $${selectedAsset.price}. Volatility: high.`
        })
      });
      
      const data = await response.json();
      if (data.reply) {
        setAiMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
      } else {
        setAiMessages((prev) => [...prev, { role: "assistant", content: "I encountered an issue analyzing the markets. Please verify credentials or try again shortly." }]);
      }
    } catch (e) {
      console.error(e);
      setAiMessages((prev) => [...prev, { role: "assistant", content: "Connection to analytics cluster failed. Please verify API configuration in Settings." }]);
    } finally {
      setAiLoading(false);
    }
  };

  // Quick risk calculations
  const pipValue = selectedAsset.category === "forex" ? 10 : 1;
  const marginRequired = (selectedAsset.price * lotSize * 1000) / leverage;
  const riskValue = lotSize * 100 * (stopLoss > 0 ? Math.abs(selectedAsset.price - stopLoss) : 0);

  // Chart high & low bounds for SVG rendering
  const candlePrices = displayCandles.flatMap(c => [c.h, c.l]);
  const maxPrice = Math.max(...candlePrices, selectedAsset.price) * 1.002;
  const minPrice = Math.min(...candlePrices, selectedAsset.price) * 0.998;
  const priceRange = maxPrice - minPrice;

  return (
    <div className="grid xl:grid-cols-12 gap-6 items-start">
      {/* --- COLUMN 1: INTERACTIVE CHART & TERMINAL METRICS (xl:col-span-8) --- */}
      <div className="xl:col-span-8 space-y-6">
        
        {/* TOP MINI STATUS STATS */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: "Portfolio Balance", val: portfolioStats.balance, color: "text-white", prefix: "KES " },
            { label: "Account Equity", val: portfolioStats.equity, color: "text-white", prefix: "KES " },
            { label: "Used Margin", val: portfolioStats.margin, color: "text-[#00F0FF]", prefix: "KES " },
            { label: "Free Margin", val: portfolioStats.freeMargin, color: "text-slate-300", prefix: "KES " },
            { label: "Open P/L", val: portfolioStats.openPL, color: portfolioStats.openPL >= 0 ? "text-[#00E38C]" : "text-red-500", prefix: portfolioStats.openPL >= 0 ? "+ KES " : "- KES " }
          ].map((stat, i) => (
            <div key={i} className="glass-panel rounded-2xl p-4 space-y-1 relative overflow-hidden border border-white/5">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-mono">{stat.label}</span>
              <h4 className={`text-base font-extrabold font-mono ${stat.color}`}>
                {stat.prefix}{Math.abs(stat.val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h4>
              <div className="absolute top-0 right-0 w-2 h-2 rounded-full m-3 bg-[#00E38C]/5" />
            </div>
          ))}
        </div>

        {/* INTERACTIVE CANDLESTICK CHART */}
        <div className="glass-panel rounded-3xl border border-white/5 p-6 relative">
          
          {/* Chart Header Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-white/5 pb-4">
            <div className="flex items-center gap-4">
              <div className="text-3xl">{selectedAsset.logo}</div>
              <div>
                <h2 className="text-xl font-bold font-sans flex items-center gap-2">
                  {selectedAsset.symbol} 
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-mono font-bold ${selectedAsset.change >= 0 ? "bg-[#00E38C]/10 text-[#00E38C]" : "bg-red-500/10 text-red-500"}`}>
                    {selectedAsset.change >= 0 ? "+" : ""}{selectedAsset.change.toFixed(2)}%
                  </span>
                </h2>
                <p className="text-xs text-slate-400 font-mono">{selectedAsset.name} | Live Execution</p>
              </div>
            </div>

            {/* Timeframes */}
            <div className="flex items-center gap-1.5 bg-slate-900/60 p-1 rounded-lg border border-white/5 font-mono text-xs">
              {["1M", "5M", "15M", "1H", "1D", "4H"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeframe(t)}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer ${timeframe === t ? "bg-[#00E38C] text-[#070B14]" : "text-slate-400 hover:text-white"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* SVG Canvas Candlestick Plot */}
          <div className="h-[360px] w-full relative">
            
            {/* Legend indicators */}
            <div className="absolute top-2 left-2 z-10 flex gap-4 text-[10px] text-slate-400 font-mono">
              <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-[#00E38C] rounded-full" /> Bullish</span>
              <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-red-500 rounded-full" /> Bearish</span>
              <span className="text-[#00F0FF] font-semibold">EMA (14): ${ (selectedAsset.price * 0.999).toFixed(2) }</span>
            </div>

            <svg className="w-full h-full" viewBox="0 0 1000 360" preserveAspectRatio="none">
              {/* Horizontal Grid lines */}
              {[0.2, 0.4, 0.6, 0.8].map((ratio, index) => {
                const price = maxPrice - priceRange * ratio;
                return (
                  <g key={index}>
                    <line
                      x1="0"
                      y1={360 * ratio}
                      x2="940"
                      y2={360 * ratio}
                      stroke="rgba(255, 255, 255, 0.04)"
                      strokeWidth="1"
                      strokeDasharray="4"
                    />
                    <text
                      x="950"
                      y={360 * ratio + 4}
                      fill="rgba(255, 255, 255, 0.4)"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      ${price.toFixed(selectedAsset.category === "crypto" ? 2 : 4)}
                    </text>
                  </g>
                );
              })}

              {/* Candlesticks loop */}
              {displayCandles.map((candle, idx) => {
                const width = 18;
                const spacing = 36;
                const x = 50 + idx * spacing;
                
                // Convert prices to Y coordinates
                const yHigh = 360 - ((candle.h - minPrice) / priceRange) * 360;
                const yLow = 360 - ((candle.l - minPrice) / priceRange) * 360;
                const yOpen = 360 - ((candle.o - minPrice) / priceRange) * 360;
                const yClose = 360 - ((candle.c - minPrice) / priceRange) * 360;
                
                const isBullish = candle.c >= candle.o;
                const rectY = Math.min(yOpen, yClose);
                const rectHeight = Math.max(Math.abs(yOpen - yClose), 1.5); // Minimum 1.5px visible
                
                return (
                  <g key={idx}>
                    <line
                      x1={x + width / 2}
                      y1={yHigh}
                      x2={x + width / 2}
                      y2={yLow}
                      stroke={isBullish ? "#00E38C" : "#ef4444"}
                      strokeWidth="1.5"
                    />
                    <rect
                      x={x}
                      y={rectY}
                      width={width}
                      height={rectHeight}
                      fill={isBullish ? "#00E38C" : "#ef4444"}
                      rx="2"
                    />
                  </g>
                );
              })}

              <path
                d={`M 59 ${360 - ((displayCandles[0]?.o || selectedAsset.price * 0.99) - minPrice) / priceRange * 360} ` + displayCandles.map((c, idx) => {
                  const x = 59 + idx * 36;
                  const emaVal = c.o * 0.4 + c.c * 0.6; // Mock EMA
                  const y = 360 - ((emaVal - minPrice) / priceRange) * 360;
                  return `L ${x} ${y}`;
                }).join(" ")}
                fill="none"
                stroke="#00F0FF"
                strokeWidth="1.5"
                opacity="0.5"
              />

              {displayCandles.length > 0 && (
                <g>
                  <line
                    x1="0"
                    y1={360 - ((selectedAsset.price - minPrice) / priceRange) * 360}
                    x2="940"
                    y2={360 - ((selectedAsset.price - minPrice) / priceRange) * 360}
                    stroke="#00E38C"
                    strokeWidth="1.2"
                    strokeDasharray="2"
                  />
                  <circle
                    cx="940"
                    cy={360 - ((selectedAsset.price - minPrice) / priceRange) * 360}
                    r="4"
                    fill="#00E38C"
                    className="animate-ping"
                  />
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* OPEN POSITIONS & ORDERS PANEL */}
        <div className="glass-panel rounded-3xl border border-white/5 p-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
            <h3 className="text-sm font-extrabold font-mono text-white uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00E38C] animate-pulse" />
              Active Execution Book ({positions.length})
            </h3>
            <span className="text-[10px] text-slate-500 font-mono">1 Click Settle Enabled</span>
          </div>

          {positions.length === 0 ? (
            <div className="text-center py-10 text-slate-500 space-y-2 font-sans">
              <Info className="w-8 h-8 mx-auto opacity-30 text-slate-400" />
              <p className="text-xs font-semibold">No active trades running.</p>
              <p className="text-[10px] text-slate-600">Enter lot volume and tap Buy/Sell to open trades.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-mono text-[11px]">
                <thead>
                  <tr className="border-b border-white/5 text-slate-500 pb-2">
                    <th className="pb-3 uppercase">Ticket ID</th>
                    <th className="pb-3 uppercase">Symbol</th>
                    <th className="pb-3 uppercase">Action</th>
                    <th className="pb-3 uppercase text-right">Volume</th>
                    <th className="pb-3 uppercase text-right">Entry</th>
                    <th className="pb-3 uppercase text-right">Current</th>
                    <th className="pb-3 uppercase text-right">Profit / Loss (KES)</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {positions.map((pos) => (
                    <tr key={pos.id} className="border-b border-white/5 hover:bg-white/[0.01] transition-all">
                      <td className="py-3 text-slate-400">#ST-{pos.id}</td>
                      <td className="py-3 font-sans font-bold text-white">{pos.symbol}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${pos.type === "BUY" ? "bg-[#00E38C]/10 text-[#00E38C]" : "bg-red-500/10 text-red-500"}`}>
                          {pos.type}
                        </span>
                      </td>
                      <td className="py-3 text-right text-slate-300 font-bold">{pos.lotSize.toFixed(2)} Lot</td>
                      <td className="py-3 text-right">${pos.entryPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</td>
                      <td className="py-3 text-right">${pos.currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</td>
                      <td className={`py-3 text-right font-extrabold text-sm ${pos.profit >= 0 ? "text-[#00E38C]" : "text-red-500"}`}>
                        {pos.profit >= 0 ? "+" : ""}{pos.profit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} KES
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => onClosePosition(pos.id)}
                          className="px-2.5 py-1.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded border border-red-500/15 font-bold text-[9px] transition-all cursor-pointer"
                        >
                          CLOSE
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* --- COLUMN 2: ORDER EXECUTION PANEL & AI WIDGET (xl:col-span-4) --- */}
      <div className="xl:col-span-4 space-y-6">
        
        {/* ORDER FORM PANEL */}
        <div className="glass-panel rounded-3xl border border-white/5 p-6 space-y-5">
          <div className="flex justify-between items-center border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold font-mono tracking-widest uppercase">Execution Desk</h3>
            <span className="text-[10px] font-mono text-[#00E38C] bg-[#00E38C]/10 px-2 py-0.5 rounded">DIRECT FEED</span>
          </div>

          {/* Buy Sell Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-900/60 rounded-xl border border-white/5">
            <button
              onClick={() => setTradeType("BUY")}
              className={`py-3 text-xs font-bold rounded-lg transition-all cursor-pointer ${tradeType === "BUY" ? "bg-[#00E38C] text-[#070B14]" : "text-slate-400 hover:text-white"}`}
            >
              BUY / LONG
            </button>
            <button
              onClick={() => setTradeType("SELL")}
              className={`py-3 text-xs font-bold rounded-lg transition-all cursor-pointer ${tradeType === "SELL" ? "bg-red-500 text-white" : "text-slate-400 hover:text-white"}`}
            >
              SELL / SHORT
            </button>
          </div>

          {/* Order Type Selector */}
          <div className="space-y-1.5">
            <label className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Order Type</label>
            <div className="grid grid-cols-3 gap-1 bg-slate-900/40 p-1 rounded-lg border border-white/5 text-center text-xs font-mono">
              {["Market", "Limit", "Stop"].map((ot) => (
                <button
                  key={ot}
                  onClick={() => setOrderType(ot)}
                  className={`py-1.5 rounded transition-all cursor-pointer ${orderType === ot ? "bg-white/10 text-white font-bold" : "text-slate-400 hover:text-white"}`}
                >
                  {ot}
                </button>
              ))}
            </div>
          </div>

          {/* Lot Size */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Lot Size (Volume)</label>
              <div className="flex items-center justify-between bg-slate-900/40 border border-white/10 rounded-xl px-2.5 py-1.5 font-mono">
                <button onClick={() => setLotSize(prev => Math.max(0.01, parseFloat((prev - 0.05).toFixed(2))))} className="p-1 hover:text-[#00E38C] cursor-pointer"><Minus className="w-3.5 h-3.5" /></button>
                <span className="text-white font-bold">{lotSize.toFixed(2)}</span>
                <button onClick={() => setLotSize(prev => parseFloat((prev + 0.05).toFixed(2)))} className="p-1 hover:text-[#00E38C] cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Leverage Tier</label>
              <select
                value={leverage}
                onChange={(e) => setLeverage(parseInt(e.target.value))}
                className="w-full bg-slate-900/40 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-[#00E38C]"
              >
                <option value="50">1:50</option>
                <option value="100">1:100</option>
                <option value="200">1:200</option>
                <option value="500">1:500</option>
                <option value="1000">1:1000</option>
              </select>
            </div>
          </div>

          {/* TP & SL inputs */}
          <div className="grid grid-cols-2 gap-4 font-mono text-xs">
            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-500 uppercase tracking-widest">Stop Loss ($)</label>
              <input
                type="number"
                step="0.001"
                value={stopLoss}
                onChange={(e) => setStopLoss(parseFloat(e.target.value) || 0)}
                placeholder="None"
                className="w-full bg-slate-900/40 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-[#00E38C]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-500 uppercase tracking-widest">Take Profit ($)</label>
              <input
                type="number"
                step="0.001"
                value={takeProfit}
                onChange={(e) => setTakeProfit(parseFloat(e.target.value) || 0)}
                placeholder="None"
                className="w-full bg-slate-900/40 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-[#00E38C]"
              />
            </div>
          </div>

          {/* One-click trading toggle */}
          <div className="flex items-center justify-between py-1 border-t border-white/5">
            <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-sans">
              <Clock className="w-3.5 h-3.5 text-[#00E38C]" />
              <span>Instantly route orders without modal checks</span>
            </div>
            <button
              onClick={() => setOneClickTrading(!oneClickTrading)}
              className={`w-9 h-5 rounded-full p-0.5 transition-all cursor-pointer ${oneClickTrading ? "bg-[#00E38C]" : "bg-slate-800"}`}
            >
              <div className={`w-4 h-4 bg-[#070B14] rounded-full transition-all ${oneClickTrading ? "translate-x-4" : ""}`} />
            </button>
          </div>

          {/* Margin & Risk values summary */}
          <div className="rounded-2xl bg-slate-950/60 p-4 border border-white/5 space-y-2 font-mono text-[10px] text-slate-400">
            <div className="flex justify-between">
              <span>Required Margin:</span>
              <span className="text-white">KES {marginRequired.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between">
              <span>Spread Surcharge:</span>
              <span className="text-white">KES {(selectedAsset.spread * lotSize * 150).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Est. Risk Valuation:</span>
              <span className={riskValue > 0 ? "text-red-500 font-bold" : "text-[#00E38C]"}>
                {riskValue > 0 ? `$${riskValue.toFixed(2)}` : "No limit set"}
              </span>
            </div>
          </div>

          {/* SUBMIT BUTTON */}
          <button
            onClick={() => onExecuteTrade(tradeType, orderType, lotSize, leverage, takeProfit, stopLoss)}
            className={`w-full py-4 rounded-xl font-bold font-sans text-xs transition-all tracking-wider uppercase cursor-pointer flex items-center justify-center gap-2 ${tradeType === "BUY" ? "bg-[#00E38C] text-[#070B14] shadow-lg shadow-[#00E38C]/10 hover:bg-white" : "bg-red-500 text-white shadow-lg shadow-red-500/10 hover:bg-white hover:text-red-500"}`}
          >
            Execute {tradeType} {orderType} Order
          </button>
        </div>

        {/* AI TRADING ASSISTANT WIDGET */}
        <div className="glass-panel rounded-3xl border border-white/5 p-6 flex flex-col h-[400px]">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-[#00E38C] animate-pulse" />
              <div>
                <h4 className="text-xs font-bold font-mono tracking-widest uppercase text-white flex items-center gap-1.5">
                  AI Trading Assistant
                  <Sparkles className="w-3 h-3 text-[#00F0FF]" />
                </h4>
                <p className="text-[9px] text-slate-500 font-mono">Gemini 3.5 Strategy Agent</p>
              </div>
            </div>
            <span className="text-[9px] bg-[#00E38C]/10 border border-[#00E38C]/20 px-2 py-0.5 rounded text-[#00E38C] font-mono">
              ONLINE
            </span>
          </div>

          {/* Message List */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs mb-3 font-sans">
            {aiMessages.map((msg, i) => (
              <div 
                key={i} 
                className={`flex gap-2.5 max-w-[85%] ${msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] shrink-0 ${msg.role === "user" ? "bg-[#00F0FF]/15 text-[#00F0FF]" : "bg-[#00E38C]/15 text-[#00E38C]"}`}>
                  {msg.role === "user" ? "U" : "🤖"}
                </div>
                <div className={`p-3 rounded-2xl border ${msg.role === "user" ? "bg-[#00F0FF]/5 border-[#00F0FF]/10 text-slate-200" : "bg-slate-900/50 border-white/5 text-slate-300"} text-[11px] leading-relaxed whitespace-pre-line`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {aiLoading && (
              <div className="flex gap-2.5 max-w-[85%] mr-auto">
                <div className="w-6 h-6 rounded-lg bg-[#00E38C]/15 text-[#00E38C] flex items-center justify-center text-[10px] shrink-0 animate-bounce">
                  🤖
                </div>
                <div className="p-3 rounded-2xl bg-slate-900/50 border border-white/5 text-slate-400 text-[11px] flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-[#00E38C] rounded-full animate-ping" />
                  Analyzing order book indicators...
                </div>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* Quick Questions suggestion */}
          <div className="flex gap-1 overflow-x-auto pb-2 text-[10px] font-mono whitespace-nowrap">
            {[
              "Is EUR/USD bullish?",
              "What is risk-to-reward?",
              "BTC indicators summary"
            ].map((q, i) => (
              <button
                key={i}
                onClick={() => setAiInput(q)}
                className="px-2.5 py-1 bg-white/5 hover:bg-[#00E38C]/10 border border-white/5 hover:border-[#00E38C]/35 rounded-lg text-slate-400 hover:text-[#00E38C] transition-all cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Chat Form */}
          <div className="flex gap-2">
            <input
              type="text"
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendAiMessage()}
              placeholder="Ask for strategy suggestions..."
              className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#00E38C]"
            />
            <button
              onClick={handleSendAiMessage}
              className="w-10 h-10 bg-[#00E38C] text-[#070B14] rounded-xl flex items-center justify-center hover:bg-white transition-all cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* WATCHLIST & ECONOMIC CALENDAR */}
        <div className="glass-panel rounded-3xl border border-white/5 p-6 space-y-4">
          <h4 className="text-xs font-bold font-mono tracking-widest text-white uppercase flex items-center gap-1.5 border-b border-white/10 pb-3">
            <Calendar className="w-4 h-4 text-[#00E38C]" />
            Economic Indicator Calendar
          </h4>
          <div className="space-y-3 font-mono text-[10px]">
            {[
              { event: "CPI Volatility Index Report", time: "15:30 EAT", impact: "HIGH", impactColor: "text-red-500 bg-red-500/10" },
              { event: "Fed Chairman Speech", time: "19:00 EAT", impact: "HIGH", impactColor: "text-red-500 bg-red-500/10" },
              { event: "Safaricom Q2 Shareholder Audit", time: "09:00 EAT", impact: "MEDIUM", impactColor: "text-amber-500 bg-amber-500/10" }
            ].map((ev, index) => (
              <div key={index} className="flex justify-between items-center p-2.5 rounded-xl border border-white/5 bg-slate-900/30">
                <div>
                  <div className="text-white font-semibold">{ev.event}</div>
                  <div className="text-slate-500 text-[9px] mt-0.5">{ev.time}</div>
                </div>
                <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${ev.impactColor}`}>
                  {ev.impact}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
