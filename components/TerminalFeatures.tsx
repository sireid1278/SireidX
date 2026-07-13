"use client";

import React, { useState } from "react";
import { 
  Users, Award, BookOpen, Share2, Shield, 
  CheckCircle, Star, ArrowUpRight, Copy, Info, 
  Play, ExternalLink, ShieldCheck, HelpCircle, FileText
} from "lucide-react";
import { Trader, Challenge } from "../types/trading";

interface TerminalFeaturesProps {
  traders: Trader[];
  onToggleCopyTrader: (id: string) => void;
  challenges: Challenge[];
  activeChallengeId: string;
  onSelectChallenge: (id: string) => void;
  kycVerified: boolean;
  onVerifyKyc: (fullName: string, idNo: string) => void;
}

export default function TerminalFeatures({
  traders,
  onToggleCopyTrader,
  challenges,
  activeChallengeId,
  onSelectChallenge,
  kycVerified,
  onVerifyKyc,
}: TerminalFeaturesProps) {
  const [activeSubTab, setActiveSubTab] = useState<"CopyTrading" | "PropFirm" | "Academy" | "Affiliate" | "Security">("CopyTrading");

  // KYC inputs state
  const [kycName, setKycName] = useState("");
  const [kycId, setKycId] = useState("");

  // Academy course progress state
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [activeVideo, setActiveVideo] = useState<string | null>(null);
  const [showExam, setShowExam] = useState(false);
  const [examScore, setExamScore] = useState<number | null>(null);
  const [claimedCertificate, setClaimedCertificate] = useState(false);

  const selectedChallenge = challenges.find(c => c.id === activeChallengeId) || challenges[0];

  const handleLessonComplete = (lessonId: string) => {
    if (!completedLessons.includes(lessonId)) {
      setCompletedLessons([...completedLessons, lessonId]);
    }
  };

  const handleClaimCertificate = () => {
    if (completedLessons.length >= 3) {
      setClaimedCertificate(true);
    } else {
      alert("Please complete at least 3 lessons before taking the final certification audit!");
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub Navigation */}
      <div className="flex border-b border-white/10 font-mono text-xs overflow-x-auto">
        {[
          { id: "CopyTrading", label: "Copy Trading", icon: Users },
          { id: "PropFirm", label: "Prop Funding", icon: Award },
          { id: "Academy", label: "Academy Portal", icon: BookOpen },
          { id: "Affiliate", label: "Affiliate", icon: Share2 },
          { id: "Security", label: "Security & KYC", icon: Shield },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveSubTab(item.id as any)}
              className={`px-5 py-4 font-bold tracking-wider relative flex items-center gap-2 cursor-pointer uppercase shrink-0 ${activeSubTab === item.id ? "text-[#00E38C]" : "text-slate-400 hover:text-white"}`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
              {activeSubTab === item.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00E38C]" />
              )}
            </button>
          );
        })}
      </div>

      {/* --- COPY TRADING VIEW --- */}
      {activeSubTab === "CopyTrading" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="text-lg font-bold font-sans">SireidX Copy Trading Master Board</h3>
              <p className="text-xs text-slate-400 font-mono">Replicate top multi-asset strategists automatically in real time.</p>
            </div>
            <div className="px-4 py-2 bg-slate-900 border border-white/5 rounded-xl font-mono text-[10px]">
              Copied Strategists: <span className="text-[#00E38C] font-bold">{traders.filter(t => t.isCopied).length}</span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {traders.map((trader) => (
              <div key={trader.id} className="glass-panel hover:neon-border-emerald rounded-2xl p-5 space-y-4 transition-all duration-300 relative overflow-hidden">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-xl shrink-0">
                    {trader.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-white truncate">{trader.name}</h4>
                    <span className="text-[9px] text-slate-500 font-mono">RISK SCORE: <span className={`font-extrabold ${trader.risk <= 3 ? "text-[#00E38C]" : trader.risk <= 6 ? "text-amber-500" : "text-red-500"}`}>{trader.risk}/10</span></span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 py-3 border-y border-white/5 text-center font-mono">
                  <div>
                    <span className="text-[9px] text-slate-500 block">ROI</span>
                    <h5 className="text-sm font-extrabold text-[#00E38C]">{trader.roi}%</h5>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 block">WIN RATE</span>
                    <h5 className="text-sm font-extrabold text-white">{trader.winRate}%</h5>
                  </div>
                </div>

                <div className="space-y-1 text-[10px] font-mono text-slate-400">
                  <div className="flex justify-between">
                    <span>Followers:</span>
                    <span className="text-white font-semibold">{trader.followers.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>AUM Assets:</span>
                    <span className="text-white font-semibold">{trader.aum}</span>
                  </div>
                </div>

                {/* Micro Sparkline representing performance */}
                <div className="h-8 w-full flex items-end">
                  <svg className="w-full h-full" viewBox="0 0 100 30">
                    <path
                      d={`M 0 ${30 - trader.chartData[0]} L ${trader.chartData.map((val, idx) => `${(idx / (trader.chartData.length - 1)) * 100} ${30 - val}`).join(" L ")}`}
                      fill="none"
                      stroke="#00E38C"
                      strokeWidth="1.5"
                    />
                  </svg>
                </div>

                <button
                  onClick={() => onToggleCopyTrader(trader.id)}
                  className={`w-full py-2.5 rounded-xl font-bold font-mono text-[10px] uppercase transition-all tracking-wider cursor-pointer ${trader.isCopied ? "bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white" : "bg-[#00E38C] text-[#070B14] hover:bg-white"}`}
                >
                  {trader.isCopied ? "Stop Copying" : "Copy Position Trades"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- PROP FIRM CHALLENGE VIEW --- */}
      {activeSubTab === "PropFirm" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="text-lg font-bold font-sans">SireidX Prop Firm Funding Challenges</h3>
              <p className="text-xs text-slate-400 font-mono">Unlock up to $200,000 in funded capital. Keep 85% of trading returns.</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Challenges Cards (lg:col-span-5) */}
            <div className="lg:col-span-5 space-y-4">
              {challenges.map((c) => (
                <div
                  key={c.id}
                  onClick={() => onSelectChallenge(c.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex justify-between items-center ${c.id === activeChallengeId ? "bg-slate-900/80 border-[#00E38C] neon-border-emerald" : "bg-slate-900/30 border-white/5 hover:border-white/10"}`}
                >
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-500 font-mono">FUNDED TIER</span>
                    <h4 className="text-lg font-black font-mono text-white">{c.size} Evaluation</h4>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-[#00E38C] font-bold font-mono block">Refundable Fee</span>
                    <span className="text-xs text-white font-mono font-bold">{c.fee}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Selected Challenge Details (lg:col-span-7) */}
            <div className="lg:col-span-7 glass-panel rounded-3xl border border-white/5 p-6 space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-base font-extrabold font-mono text-white">Challenge Metrics: {selectedChallenge.size} Account</h4>
                  <p className="text-xs text-slate-400 font-sans">Complete objectives to receive your active live funded login keys.</p>
                </div>
                <span className="px-3 py-1 bg-white/5 border border-white/10 text-[10px] font-mono text-slate-400 rounded">
                  STAGE 1 EVALUATION
                </span>
              </div>

              {/* Rules Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-xs text-center">
                <div className="p-3 bg-slate-950 rounded-xl border border-white/5">
                  <span className="text-[8px] text-slate-500 uppercase block mb-1">Profit Target</span>
                  <span className="text-[#00E38C] font-extrabold text-sm">{selectedChallenge.target}</span>
                </div>
                <div className="p-3 bg-slate-950 rounded-xl border border-white/5">
                  <span className="text-[8px] text-slate-500 uppercase block mb-1">Max Daily Risk</span>
                  <span className="text-red-400 font-extrabold text-sm">{selectedChallenge.maxDailyDrawdown}</span>
                </div>
                <div className="p-3 bg-slate-950 rounded-xl border border-white/5">
                  <span className="text-[8px] text-slate-500 uppercase block mb-1">Max Drawdown</span>
                  <span className="text-red-500 font-extrabold text-sm">{selectedChallenge.maxTotalDrawdown}</span>
                </div>
                <div className="p-3 bg-slate-950 rounded-xl border border-white/5">
                  <span className="text-[8px] text-slate-500 uppercase block mb-1">Min Days</span>
                  <span className="text-white font-extrabold text-sm">{selectedChallenge.minDays} Days</span>
                </div>
              </div>

              {/* Progress bars representation */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-slate-400">Target Phase Progress</span>
                    <span className="text-[#00E38C] font-bold">2,420 USD / {selectedChallenge.target}</span>
                  </div>
                  <div className="h-2 bg-slate-950 border border-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-[#00E38C] rounded-full" style={{ width: "24%" }} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-slate-400">Daily Drawdown Margin</span>
                    <span className="text-emerald-400 font-bold">Safe // Peak Loss: $0.00</span>
                  </div>
                  <div className="h-2 bg-slate-950 border border-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-400 rounded-full" style={{ width: "100%" }} />
                  </div>
                </div>
              </div>

              <button
                onClick={() => alert(`Registration initiated for the ${selectedChallenge.size} Challenge tier. Please settle the entry fee to obtain keys.`)}
                className="w-full py-4 bg-[#00E38C] text-[#070B14] hover:bg-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
              >
                Buy Evaluation Challenge & Settle Fee
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- ACADEMY VIEW --- */}
      {activeSubTab === "Academy" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="text-lg font-bold font-sans">SireidX Quantitative Trading Academy</h3>
              <p className="text-xs text-slate-400 font-mono">Master multi-asset concepts, risk algorithms, and high-frequency systems.</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-8">
            {/* Lessons list (lg:col-span-5) */}
            <div className="lg:col-span-5 space-y-4 font-mono text-xs">
              {[
                { id: "les1", title: "Institutional Order Flows & Liquidity Blocks", duration: "18 Mins", category: "Technical Analysis" },
                { id: "les2", title: "Risk-to-Reward Framework & Position Scaling", duration: "12 Mins", category: "Risk Management" },
                { id: "les3", title: "Traders Cognitive Biases & Mindset Discipline", duration: "15 Mins", category: "Psychology" },
              ].map((les) => (
                <div key={les.id} className="p-4 rounded-xl border border-white/5 bg-slate-900/30 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[#00E38C] text-[9px] font-bold">{les.category}</span>
                    <span className="text-slate-500 text-[10px]">{les.duration}</span>
                  </div>
                  <h4 className="text-sm font-bold text-white leading-relaxed">{les.title}</h4>
                  
                  <div className="flex justify-between items-center pt-2">
                    <button
                      onClick={() => setActiveVideo(les.id)}
                      className="px-3 py-1.5 bg-white/10 hover:bg-[#00E38C] text-white hover:text-[#070B14] rounded text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current" /> Play Video
                    </button>
                    {completedLessons.includes(les.id) ? (
                      <span className="text-[#00E38C] font-bold text-[10px] flex items-center gap-1">✓ Complete</span>
                    ) : (
                      <button
                        onClick={() => handleLessonComplete(les.id)}
                        className="text-slate-400 hover:text-white underline text-[10px] cursor-pointer"
                      >
                        Mark Finished
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Video Screen & Certification (lg:col-span-7) */}
            <div className="lg:col-span-7 glass-panel rounded-3xl border border-white/5 p-6 flex flex-col justify-between space-y-6">
              
              {/* Fake Interactive Video Player */}
              <div className="aspect-video bg-slate-950 rounded-2xl border border-white/5 relative flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60 z-10" />
                
                {activeVideo ? (
                  <div className="z-20 text-center space-y-4 px-6">
                    <Play className="w-12 h-12 text-[#00E38C] mx-auto animate-pulse" />
                    <h5 className="font-bold text-sm text-white">Streaming Video Lecture: Lecture Session Active</h5>
                    <p className="text-[10px] text-slate-400 max-w-sm">Enjoy absolute priority streaming with premium educational channels.</p>
                  </div>
                ) : (
                  <div className="z-20 text-center space-y-2 px-6">
                    <BookOpen className="w-12 h-12 text-slate-500 mx-auto opacity-30" />
                    <h5 className="font-bold text-sm text-slate-400">Select a course lecture from the list to begin streaming</h5>
                  </div>
                )}
              </div>

              {/* Claim Certificate segment */}
              <div className="p-4 rounded-2xl bg-[#00E38C]/5 border border-[#00E38C]/15 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold font-sans text-white">Certification Audit Gate</h4>
                  <p className="text-[10px] text-slate-400 leading-relaxed">Complete all 3 courses to claim your Certified SireidX Multi-Asset Professional badge.</p>
                </div>
                {claimedCertificate ? (
                  <span className="px-4 py-2 bg-[#00E38C]/15 text-[#00E38C] border border-[#00E38C]/25 text-xs font-bold rounded-lg font-mono">
                    ★ CERTIFICATE CLAIMED
                  </span>
                ) : (
                  <button
                    onClick={handleClaimCertificate}
                    className="px-4 py-2 bg-[#00E38C] text-[#070B14] hover:bg-white font-bold rounded-lg text-xs font-mono transition-all cursor-pointer"
                  >
                    Take Certification Audit
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- AFFILIATE VIEW --- */}
      {activeSubTab === "Affiliate" && (
        <div className="glass-panel rounded-3xl border border-white/5 p-6 lg:p-8 space-y-6">
          <div>
            <h3 className="text-base font-bold font-sans">SireidX Partner & Referral Portal</h3>
            <p className="text-xs text-slate-400 font-mono">Earn up to 40% recurring commissions on all trading volumes of your network.</p>
          </div>

          <div className="grid sm:grid-cols-4 gap-6 font-mono text-center">
            {[
              { label: "Commission Earned", value: "$1,240.00", color: "text-[#00E38C]" },
              { label: "Total Clicks", value: "4,120", color: "text-white" },
              { label: "Sign-Up Conversions", value: "148", color: "text-[#00F0FF]" },
              { label: "Commission Rate", value: "40.0%", color: "text-white" },
            ].map((st, i) => (
              <div key={i} className="p-4 rounded-xl bg-slate-900/30 border border-white/5">
                <span className="text-[9px] text-slate-500 uppercase block mb-1">{st.label}</span>
                <span className={`text-lg font-extrabold ${st.color}`}>{st.value}</span>
              </div>
            ))}
          </div>

          {/* Referral link container */}
          <div className="p-5 rounded-2xl bg-slate-950 border border-white/5 space-y-3 font-mono text-xs">
            <label className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Your Unique Invite Link</label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value="https://sireidx.com/ref/abdallah"
                className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none"
              />
              <button 
                onClick={() => alert("Referral link copied to clipboard!")}
                className="px-5 bg-[#00E38C] hover:bg-white text-[#070B14] hover:text-[#070B14] rounded-xl font-bold font-mono transition-all flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Copy className="w-4 h-4" /> Copy Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- SECURITY & KYC VIEW --- */}
      {activeSubTab === "Security" && (
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          
          {/* Institutional Info card */}
          <div className="glass-panel rounded-3xl border border-white/5 p-6 lg:p-8 space-y-5">
            <div>
              <h3 className="text-base font-bold font-sans">SireidX Guardian Shield Controls</h3>
              <p className="text-xs text-slate-400 font-mono">Verify and setup encryption and verification tiers.</p>
            </div>

            <div className="space-y-3.5 font-sans text-xs">
              <div className="flex gap-3 p-3.5 bg-slate-900/30 border border-white/5 rounded-xl">
                <ShieldCheck className="w-5 h-5 text-[#00E38C] shrink-0" />
                <div>
                  <h5 className="font-bold text-white text-sm">Hardware Multi-Signature Cold Storage</h5>
                  <p className="text-slate-400 text-xs">Cryptographic assets are split across offline physical HSM vaults across 4 global jurisdictions.</p>
                </div>
              </div>
              <div className="flex gap-3 p-3.5 bg-slate-900/30 border border-white/5 rounded-xl">
                <CheckCircle className="w-5 h-5 text-[#00E38C] shrink-0" />
                <div>
                  <h5 className="font-bold text-white text-sm">Regulatory License Approvals</h5>
                  <p className="text-slate-400 text-xs">SireidX is regulated by top-tier global financial authorities, with segregations of client capital accounts.</p>
                </div>
              </div>
            </div>
          </div>

          {/* KYC Verification Simulator */}
          <div className="glass-panel rounded-3xl border border-white/5 p-6 lg:p-8 space-y-5">
            <div>
              <h3 className="text-base font-bold font-sans">Identity Compliance Audit (KYC)</h3>
              <p className="text-xs text-slate-400 font-mono">Submit identity credentials to lift limits and unlock instant withdrawals.</p>
            </div>

            {kycVerified ? (
              <div className="p-6 rounded-2xl bg-[#00E38C]/10 border border-[#00E38C]/25 text-center space-y-2">
                <ShieldCheck className="w-12 h-12 text-[#00E38C] mx-auto animate-pulse" />
                <h4 className="font-bold text-white text-sm">Identity Audited & Verified</h4>
                <p className="text-xs text-slate-400 leading-relaxed font-mono">KYC COMPLETE // withdrawal limits unlocked completely.</p>
              </div>
            ) : (
              <div className="space-y-4 font-mono text-xs">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500 uppercase tracking-widest">Full Legal Name</label>
                  <input
                    type="text"
                    placeholder="Enter name"
                    value={kycName}
                    onChange={(e) => setKycName(e.target.value)}
                    className="w-full bg-slate-900/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500 uppercase tracking-widest">National ID / Passport Number</label>
                  <input
                    type="text"
                    placeholder="Enter ID / passport"
                    value={kycId}
                    onChange={(e) => setKycId(e.target.value)}
                    className="w-full bg-slate-900/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none"
                  />
                </div>

                <button
                  onClick={() => {
                    if (kycName && kycId) {
                      onVerifyKyc(kycName, kycId);
                    } else {
                      alert("Please specify name and ID reference.");
                    }
                  }}
                  className="w-full py-3.5 bg-[#00E38C] text-[#070B14] hover:bg-white font-bold rounded-xl transition-all cursor-pointer"
                >
                  Submit Verification Packet
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
