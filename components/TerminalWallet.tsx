"use client";

import React, { useState } from "react";
import { 
  DollarSign, ArrowUpRight, ArrowDownRight, RefreshCw, 
  CheckCircle, AlertCircle, Phone, CreditCard, ShieldCheck, Info, Search, ShieldAlert
} from "lucide-react";
import { Transaction } from "../types/trading";

interface TerminalWalletProps {
  balances: {
    USD: number;
    EUR: number;
    BTC: number;
    ETH: number;
    USDT: number;
    KES: number;
  };
  onCreditWallet: (currency: "USD" | "EUR" | "BTC" | "ETH" | "USDT" | "KES", amount: number) => void;
  transactions: Transaction[];
  onAddTransaction: (txn: Transaction) => void;
}

export default function TerminalWallet({
  balances,
  onCreditWallet,
  transactions,
  onAddTransaction,
}: TerminalWalletProps) {
  const [activeTab, setActiveTab] = useState<"Deposit" | "Withdraw" | "Convert" | "History">("Deposit");
  
  // Deposit state
  const [depositMethod, setDepositMethod] = useState<"M-Pesa" | "Bank" | "Crypto">("M-Pesa");
  const [depositAmount, setDepositAmount] = useState<number>(10000);
  const [phoneNo, setPhoneNo] = useState<string>("0712345678");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [stkPushStep, setStkPushStep] = useState<"none" | "sending" | "pin" | "confirming" | "success">("none");

  // Withdrawal state
  const [withdrawAmount, setWithdrawAmount] = useState<number>(5000);
  const [withdrawPhone, setWithdrawPhone] = useState<string>("0712345678");
  const [withdrawStatusMsg, setWithdrawStatusMsg] = useState("");

  // Convert state
  const [convertFrom, setConvertFrom] = useState<"KES" | "USD" | "USDT">("KES");
  const [convertTo, setConvertTo] = useState<"USD" | "USDT" | "BTC">("USD");
  const [convertAmount, setConvertAmount] = useState<number>(5000);

  // History Filter state
  const [historyFilter, setHistoryFilter] = useState<"All" | "Deposit" | "Withdrawal" | "Conversion">("All");

  // Exchange rates relative to 1 USD
  const rates = {
    KES: 130, // 1 USD = 130 KES
    USD: 1,
    USDT: 1,
    BTC: 60000, // 1 BTC = 60000 USD
  };

  // Trigger M-Pesa STK Push
  const handleInitiateMpesaDeposit = () => {
    if (!phoneNo.trim() || depositAmount <= 0) return;
    setShowConfirmModal(true);
  };

  const handleConfirmStkPush = () => {
    setShowConfirmModal(false);
    setStkPushStep("sending");

    // Stage 1: Initiating Push
    setTimeout(() => {
      setStkPushStep("pin");
      
      // Stage 2: Awaiting User PIN
      setTimeout(() => {
        setStkPushStep("confirming");
        
        // Stage 3: Awaiting gateway check
        setTimeout(() => {
          setStkPushStep("success");
          
          // Credit the wallet with KES!
          onCreditWallet("KES", depositAmount);

          // Insert transaction history record
          const date = new Date();
          const newTxn: Transaction = {
            id: "MPX-STK-" + Math.floor(Math.random() * 90000 + 10000),
            type: "Deposit",
            method: "M-Pesa Push",
            amount: depositAmount,
            currency: "KES",
            status: "Completed",
            date: date.toISOString().split("T")[0],
            time: date.toTimeString().split(" ")[0].substring(0, 5)
          };
          onAddTransaction(newTxn);

        }, 2000);
      }, 3000);
    }, 1500);
  };

  // Withdraw KES to M-Pesa
  const handleInitiateWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    if (withdrawAmount <= 0 || withdrawAmount > balances.KES) {
      setWithdrawStatusMsg("Insufficient KES wallet balance.");
      return;
    }

    // Deduct from balance
    onCreditWallet("KES", -withdrawAmount);
    setWithdrawStatusMsg("Withdrawal initiated. Safaricom B2C queue processing...");

    const date = new Date();
    const newTxn: Transaction = {
      id: "MPX-OUT-" + Math.floor(Math.random() * 90000 + 10000),
      type: "Withdrawal",
      method: "M-Pesa B2C",
      amount: withdrawAmount,
      currency: "KES",
      status: "Processing",
      date: date.toISOString().split("T")[0],
      time: date.toTimeString().split(" ")[0].substring(0, 5)
    };
    onAddTransaction(newTxn);

    // Simulate completion in background in 8 seconds
    setTimeout(() => {
      newTxn.status = "Completed";
      setWithdrawStatusMsg("Withdrawal complete. KES credited to M-Pesa registered number.");
    }, 8000);
  };

  // Perform conversions
  const handleConvert = (e: React.FormEvent) => {
    e.preventDefault();
    if (convertAmount <= 0 || balances[convertFrom] < convertAmount) {
      alert("Insufficient balance for conversion.");
      return;
    }

    // Convert values
    const amountInUSD = convertFrom === "KES" ? convertAmount / rates.KES : convertAmount;
    const convertedAmount = convertTo === "BTC" ? amountInUSD / rates.BTC : amountInUSD * rates[convertTo];

    // Deduct from source, add to target
    onCreditWallet(convertFrom, -convertAmount);
    onCreditWallet(convertTo as any, convertedAmount);

    const date = new Date();
    const newTxn: Transaction = {
      id: "CONV-" + Math.floor(Math.random() * 90000 + 10000),
      type: "Conversion",
      method: `${convertFrom} → ${convertTo}`,
      amount: convertAmount,
      currency: convertFrom,
      status: "Completed",
      date: date.toISOString().split("T")[0],
      time: date.toTimeString().split(" ")[0].substring(0, 5)
    };
    onAddTransaction(newTxn);
    alert(`Converted ${convertAmount} ${convertFrom} to ${convertedAmount.toFixed(convertTo === "BTC" ? 5 : 2)} ${convertTo} successfully!`);
  };

  const filteredTransactions = transactions.filter(t => {
    if (historyFilter === "All") return true;
    return t.type === historyFilter;
  });

  return (
    <div className="grid lg:grid-cols-12 gap-8">
      {/* --- COLUMN 1: BALANCES OVERVIEW (lg:col-span-4) --- */}
      <div className="lg:col-span-4 space-y-6">
        <div className="glass-panel rounded-3xl border border-white/5 p-6 space-y-6">
          <div>
            <h3 className="text-sm font-bold font-mono tracking-widest text-white uppercase mb-1">Your Wallet Balances</h3>
            <p className="text-[10px] text-slate-500 font-mono">Live multi-asset holdings & valuations</p>
          </div>

          <div className="space-y-4 font-mono">
            {[
              { label: "USD Holdings", val: balances.USD, cur: "USD", icon: "$", color: "border-l-4 border-emerald-500" },
              { label: "EUR Holdings", val: balances.EUR, cur: "EUR", icon: "€", color: "border-l-4 border-blue-500" },
              { label: "BTC Balance", val: balances.BTC, cur: "BTC", icon: "₿", color: "border-l-4 border-amber-500", fraction: 5 },
              { label: "ETH Balance", val: balances.ETH, cur: "ETH", icon: "Ξ", color: "border-l-4 border-indigo-500", fraction: 4 },
              { label: "USDT Holdings", val: balances.USDT, cur: "USDT", icon: "₮", color: "border-l-4 border-cyan-500" },
              { label: "KES (M-Pesa Wallet)", val: balances.KES, cur: "KES", icon: "K", color: "border-l-4 border-[#00E38C]" },
            ].map((bal, idx) => (
              <div key={idx} className={`p-4 rounded-2xl bg-slate-900/40 border border-white/5 flex justify-between items-center ${bal.color}`}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold text-white">
                    {bal.icon}
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-mono">{bal.label}</span>
                    <h5 className="text-xs text-white font-medium">{bal.cur} System</h5>
                  </div>
                </div>
                <div className="text-right">
                  <h4 className="text-sm font-extrabold text-white">
                    {bal.val.toLocaleString(undefined, { minimumFractionDigits: bal.fraction !== undefined ? bal.fraction : 2, maximumFractionDigits: bal.fraction !== undefined ? bal.fraction : 2 })}
                  </h4>
                  <span className="text-[9px] text-slate-500">
                    {bal.cur === "KES" ? `≈ $${(bal.val / rates.KES).toFixed(2)}` : bal.cur === "BTC" ? `≈ $${(bal.val * rates.BTC).toFixed(2)}` : ""}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* --- COLUMN 2: OPERATIONS DESK (lg:col-span-8) --- */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* TAB NAVIGATION FOR OPERATIONS */}
        <div className="flex border-b border-white/10 font-mono text-xs">
          {["Deposit", "Withdraw", "Convert", "History"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-6 py-4.5 font-bold tracking-wider relative cursor-pointer uppercase ${activeTab === tab ? "text-[#00E38C]" : "text-slate-400 hover:text-white"}`}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00E38C]" />
              )}
            </button>
          ))}
        </div>

        {/* --- DEPOSIT TAB --- */}
        {activeTab === "Deposit" && (
          <div className="glass-panel rounded-3xl border border-white/5 p-6 lg:p-8 space-y-6">
            <div>
              <h3 className="text-base font-bold font-sans">Credit Your SireidX Trading Account</h3>
              <p className="text-xs text-slate-400 font-mono">Immediate clearing via Safaricom STK Push, crypto, or banking networks.</p>
            </div>

            {/* Methods Switcher */}
            <div className="grid grid-cols-3 gap-2 p-1 bg-slate-900/60 rounded-xl border border-white/5 text-center text-xs font-mono">
              {(["M-Pesa", "Crypto", "Bank"] as const).map((method) => (
                <button
                  key={method}
                  onClick={() => setDepositMethod(method)}
                  className={`py-2.5 rounded-lg font-bold transition-all cursor-pointer ${depositMethod === method ? "bg-[#00E38C] text-[#070B14]" : "text-slate-400 hover:text-white"}`}
                >
                  {method === "M-Pesa" ? "💚 M-Pesa (Till)" : method === "Crypto" ? "🪙 Crypto" : "🏦 Bank"}
                </button>
              ))}
            </div>

            {/* M-Pesa Flow */}
            {depositMethod === "M-Pesa" && (
              <div className="space-y-5">
                {/* Prominent Business Till */}
                <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900/50 to-emerald-950/40 border border-[#00E38C]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-[#00E38C] uppercase font-mono tracking-widest font-extrabold block">Official Safaricom Merchant Till</span>
                    <h4 className="text-2xl font-black font-mono tracking-wider text-white">6614393</h4>
                    <p className="text-[10px] text-slate-400 font-sans">SireidX Global Payments. Always double-check this till number before payment.</p>
                  </div>
                  <div className="px-4 py-2 bg-[#00E38C]/15 rounded-xl border border-[#00E38C]/35 text-center shrink-0">
                    <span className="text-[9px] text-[#00E38C] font-mono uppercase block font-bold">STK PUSH</span>
                    <span className="text-xs text-white font-mono font-bold">INSTANT DEPOSIT</span>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 font-mono text-xs">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500 uppercase tracking-widest">Deposit Amount (KES)</label>
                    <input
                      type="number"
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900/40 border border-white/10 rounded-xl px-4 py-3 text-white font-bold focus:outline-none focus:border-[#00E38C]"
                    />
                    <span className="text-[10px] text-slate-400">≈ ${(depositAmount / rates.KES).toFixed(2)} USD</span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500 uppercase tracking-widest">M-Pesa Registered Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        value={phoneNo}
                        onChange={(e) => setPhoneNo(e.target.value)}
                        placeholder="e.g. 0712345678"
                        className="w-full bg-slate-900/40 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white font-bold focus:outline-none focus:border-[#00E38C]"
                      />
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleInitiateMpesaDeposit}
                  className="w-full py-4 bg-[#00E38C] text-[#070B14] hover:bg-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-[#00E38C]/10 cursor-pointer"
                >
                  Initiate Secure KES Deposit Now
                </button>
              </div>
            )}

            {/* Crypto Deposit Flow */}
            {depositMethod === "Crypto" && (
              <div className="space-y-5 font-mono text-xs">
                <div className="p-4 rounded-xl border border-white/5 bg-slate-900/30 space-y-2">
                  <div className="flex justify-between font-bold text-white">
                    <span>USDT Wallet Address (TRC20)</span>
                    <span className="text-[#00E38C]">99.9% Reliable</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value="TYXsh7129uUIsadhfKJSHDFY723491823H"
                      className="flex-1 bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-[10px] text-slate-400 focus:outline-none"
                    />
                    <button onClick={() => alert("Copied address!")} className="px-3 bg-white/10 hover:bg-[#00E38C] text-white hover:text-[#070B14] rounded-lg text-[10px] font-bold transition-all cursor-pointer">COPY</button>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-white/5 bg-slate-900/30 space-y-2">
                  <div className="flex justify-between font-bold text-white">
                    <span>BTC Wallet Address (Native Segwit)</span>
                    <span className="text-[#00E38C]">Mainnet BTC</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value="bc1qsdhfkjsdhf92347u132y4178yuhasdfkj"
                      className="flex-1 bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-[10px] text-slate-400 focus:outline-none"
                    />
                    <button onClick={() => alert("Copied address!")} className="px-3 bg-white/10 hover:bg-[#00E38C] text-white hover:text-[#070B14] rounded-lg text-[10px] font-bold transition-all cursor-pointer">COPY</button>
                  </div>
                </div>

                <div className="p-3 bg-cyan-950/20 border border-cyan-500/10 rounded-xl text-cyan-400 text-[10px] flex gap-2">
                  <Info className="w-4 h-4 shrink-0" />
                  <span>Always ensure you transfer the correct matching asset class to the specified chain. Mismatched transactions cannot be recovered.</span>
                </div>
              </div>
            )}

            {/* Bank Deposit Flow */}
            {depositMethod === "Bank" && (
              <div className="space-y-4 font-mono text-xs">
                <div className="grid sm:grid-cols-3 gap-4">
                  {[
                    { label: "Bank Institution", value: "Equity Bank Kenya" },
                    { label: "Account Name", value: "SireidX Global Ltd" },
                    { label: "Account Number", value: "1102930912389" }
                  ].map((bk, i) => (
                    <div key={i} className="p-4 rounded-xl border border-white/5 bg-slate-900/30">
                      <span className="text-[9px] text-slate-500 uppercase block mb-1">{bk.label}</span>
                      <span className="text-white font-bold">{bk.value}</span>
                    </div>
                  ))}
                </div>
                <div className="p-3.5 bg-[#00E38C]/5 border border-[#00E38C]/15 rounded-xl text-slate-400 text-[10px]">
                  Please attach your ticket ID or username as payment reference. Wire clearances take up to 24 hours.
                </div>
              </div>
            )}
          </div>
        )}

        {/* --- WITHDRAW TAB --- */}
        {activeTab === "Withdraw" && (
          <div className="glass-panel rounded-3xl border border-white/5 p-6 lg:p-8 space-y-6">
            <div>
              <h3 className="text-base font-bold font-sans">Withdraw Funds to Your M-Pesa</h3>
              <p className="text-xs text-slate-400 font-mono">Immediate B2C mobile payouts. Funds are credited within 10 minutes.</p>
            </div>

            <form onSubmit={handleInitiateWithdraw} className="space-y-5 font-mono text-xs">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500 uppercase tracking-widest">Withdrawal KES Amount</label>
                  <input
                    type="number"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-900/40 border border-white/10 rounded-xl px-4 py-3 text-white font-bold focus:outline-none focus:border-[#00E38C]"
                  />
                  <span className="text-[10px] text-slate-400 block mt-1">Available: KES {balances.KES.toLocaleString()}</span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500 uppercase tracking-widest">Target Phone Number</label>
                  <input
                    type="text"
                    value={withdrawPhone}
                    onChange={(e) => setWithdrawPhone(e.target.value)}
                    className="w-full bg-slate-900/40 border border-white/10 rounded-xl px-4 py-3 text-white font-bold focus:outline-none focus:border-[#00E38C]"
                  />
                </div>
              </div>

              {withdrawStatusMsg && (
                <div className="p-3 bg-white/5 border border-[#00E38C]/20 text-[#00E38C] rounded-xl flex gap-2 items-center text-[10px]">
                  <CheckCircle className="w-4 h-4 text-[#00E38C]" />
                  <span>{withdrawStatusMsg}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-4 bg-red-500 text-white hover:bg-white hover:text-red-500 font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
              >
                Execute Direct M-Pesa Withdrawal
              </button>
            </form>
          </div>
        )}

        {/* --- CONVERT TAB --- */}
        {activeTab === "Convert" && (
          <div className="glass-panel rounded-3xl border border-white/5 p-6 lg:p-8 space-y-6">
            <div>
              <h3 className="text-base font-bold font-sans">Instant Multi-Asset Converter</h3>
              <p className="text-xs text-slate-400 font-mono">Convert your cash balances or crypto instantly with zero slippage fees.</p>
            </div>

            <form onSubmit={handleConvert} className="space-y-5 font-mono text-xs">
              <div className="grid sm:grid-cols-3 gap-4 items-center">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500 uppercase tracking-widest">From</label>
                  <select
                    value={convertFrom}
                    onChange={(e) => setConvertFrom(e.target.value as any)}
                    className="w-full bg-slate-900/40 border border-white/10 rounded-xl px-4 py-3 font-bold text-white focus:outline-none"
                  >
                    <option value="KES">KES (M-Pesa)</option>
                    <option value="USD">USD (System)</option>
                    <option value="USDT">USDT (Stable)</option>
                  </select>
                </div>

                <div className="text-center pt-4">
                  <span className="inline-flex w-8 h-8 rounded-full bg-[#00E38C]/10 border border-[#00E38C]/30 items-center justify-center text-white">→</span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500 uppercase tracking-widest">To</label>
                  <select
                    value={convertTo}
                    onChange={(e) => setConvertTo(e.target.value as any)}
                    className="w-full bg-slate-900/40 border border-white/10 rounded-xl px-4 py-3 font-bold text-white focus:outline-none"
                  >
                    <option value="USD">USD (System)</option>
                    <option value="USDT">USDT (Stable)</option>
                    <option value="BTC">BTC (Crypto)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-500 uppercase tracking-widest">Conversion Amount</label>
                <input
                  type="number"
                  value={convertAmount}
                  onChange={(e) => setConvertAmount(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-900/40 border border-white/10 rounded-xl px-4 py-3 text-white font-bold focus:outline-none"
                />
                <span className="text-[10px] text-slate-400 block mt-1">Available in {convertFrom}: {balances[convertFrom]}</span>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-[#00E38C] text-[#070B14] hover:bg-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
              >
                Perform Conversion Now
              </button>
            </form>
          </div>
        )}

        {/* --- TRANSACTION HISTORY TAB --- */}
        {activeTab === "History" && (
          <div className="glass-panel rounded-3xl border border-white/5 p-6 lg:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold font-sans">Transaction Log</h3>
                <p className="text-xs text-slate-400 font-mono">Live auditing trail of your financial operations.</p>
              </div>

              {/* Filters */}
              <div className="flex gap-1.5 bg-slate-900/60 p-1 rounded-lg border border-white/5 font-mono text-[10px]">
                {["All", "Deposit", "Withdrawal", "Conversion"].map((fl) => (
                  <button
                    key={fl}
                    onClick={() => setHistoryFilter(fl as any)}
                    className={`px-3 py-1.5 rounded font-semibold cursor-pointer transition-all ${historyFilter === fl ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"}`}
                  >
                    {fl}
                  </button>
                ))}
              </div>
            </div>

            {filteredTransactions.length === 0 ? (
              <div className="text-center py-10 text-slate-500 font-mono">
                No transaction matching search criteria.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse font-mono text-xs">
                  <thead>
                    <tr className="border-b border-white/5 text-slate-500">
                      <th className="pb-3 uppercase">Transaction ID</th>
                      <th className="pb-3 uppercase">Type</th>
                      <th className="pb-3 uppercase">Method</th>
                      <th className="pb-3 uppercase text-right">Value</th>
                      <th className="pb-3 uppercase text-center">Status</th>
                      <th className="pb-3 uppercase text-right">Date / Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.map((txn) => (
                      <tr key={txn.id} className="border-b border-white/5 hover:bg-white/[0.01] transition-all">
                        <td className="py-3.5 text-slate-400">#{txn.id}</td>
                        <td className="py-3.5 font-sans font-bold text-white">{txn.type}</td>
                        <td className="py-3.5 text-slate-400">{txn.method || "System Ledger"}</td>
                        <td className="py-3.5 text-right font-bold text-white">
                          {txn.currency} {txn.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                        </td>
                        <td className="py-3.5 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${txn.status === "Completed" ? "bg-[#00E38C]/10 text-[#00E38C]" : txn.status === "Processing" ? "bg-cyan-500/10 text-cyan-500" : "bg-red-500/10 text-red-500"}`}>
                            {txn.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-right text-slate-500 text-[10px]">
                          {txn.date} @ {txn.time}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* --- M-PESA CONFIRMATION & STK PUSH PROCESS MODALS --- */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-[#070B14]/80 backdrop-blur-md flex items-center justify-center z-[100] p-4">
          <div className="w-full max-w-md bg-slate-900 border border-white/10 rounded-3xl p-6 space-y-6 shadow-2xl">
            <div className="text-center space-y-1">
              <ShieldCheck className="w-12 h-12 text-[#00E38C] mx-auto animate-pulse" />
              <h3 className="text-lg font-bold">Secure M-Pesa Transaction</h3>
              <p className="text-xs text-slate-400 font-mono">Confirm parameters before Safaricom STK Push dispatch</p>
            </div>

            <div className="space-y-3.5 rounded-2xl bg-slate-950 p-4 border border-white/5 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Business Till:</span>
                <span className="text-white font-bold">6614393</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Safaricom Recipient:</span>
                <span className="text-white font-bold">SireidX Global Payments</span>
              </div>
              <div className="flex justify-between border-t border-white/5 pt-2">
                <span className="text-slate-500">M-Pesa Number:</span>
                <span className="text-white font-bold">{phoneNo}</span>
              </div>
              <div className="flex justify-between font-extrabold text-sm border-t border-white/5 pt-2 text-[#00E38C]">
                <span>Total Amount:</span>
                <span>KES {depositAmount.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold transition-all cursor-pointer text-slate-300"
              >
                Abort
              </button>
              <button
                onClick={handleConfirmStkPush}
                className="flex-1 py-3 bg-[#00E38C] text-[#070B14] hover:bg-white font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Confirm Push
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STK Push Loading Steps Overlay */}
      {stkPushStep !== "none" && (
        <div className="fixed inset-0 bg-[#070B14]/90 backdrop-blur-md flex items-center justify-center z-[100] p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-white/10 rounded-3xl p-6 text-center space-y-6">
            {stkPushStep === "sending" && (
              <>
                <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                  <div className="absolute inset-0 border-2 border-[#00E38C] rounded-full animate-ping opacity-75" />
                  <div className="w-12 h-12 bg-[#00E38C]/15 text-[#00E38C] rounded-full flex items-center justify-center">
                    <Phone className="w-6 h-6 animate-bounce" />
                  </div>
                </div>
                <h4 className="font-bold">Dispatching Push Request</h4>
                <p className="text-xs text-slate-400 leading-relaxed font-mono">Connecting with Safaricom Daraja REST APIs to trigger hand-set prompt on phone ({phoneNo})...</p>
              </>
            )}

            {stkPushStep === "pin" && (
              <>
                <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                  <div className="absolute inset-0 border-4 border-slate-700 rounded-full" />
                  <div className="absolute inset-0 border-4 border-[#00E38C] rounded-full border-t-transparent animate-spin" />
                  <span className="text-[#00E38C] font-mono text-sm font-bold">PIN</span>
                </div>
                <h4 className="font-bold">Awaiting User M-Pesa PIN</h4>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">A popup has been dispatched to {phoneNo}. Enter your 4-digit Safaricom PIN to authorize payment of KES {depositAmount.toLocaleString()}.</p>
              </>
            )}

            {stkPushStep === "confirming" && (
              <>
                <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                  <div className="absolute inset-0 border-2 border-cyan-400 rounded-full animate-pulse" />
                  <div className="w-12 h-12 bg-cyan-400/15 text-cyan-400 rounded-full flex items-center justify-center">
                    <ShieldCheck className="w-6 h-6 animate-pulse" />
                  </div>
                </div>
                <h4 className="font-bold">Verifying Receipt</h4>
                <p className="text-xs text-slate-400 leading-relaxed font-mono">Authorized. Checking transaction hashes with Safaricom payment ledgers...</p>
              </>
            )}

            {stkPushStep === "success" && (
              <>
                <div className="w-16 h-16 mx-auto bg-[#00E38C]/15 text-[#00E38C] rounded-full flex items-center justify-center">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h4 className="font-bold text-[#00E38C]">Deposit Successful!</h4>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">Your wallet has been credited with KES {depositAmount.toLocaleString()}. Welcome to SireidX elite liquidity pools.</p>
                <button
                  onClick={() => setStkPushStep("none")}
                  className="px-6 py-2.5 bg-[#00E38C] text-[#070B14] hover:bg-white rounded-xl text-xs font-bold transition-all cursor-pointer font-mono"
                >
                  Return to Wallet
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
