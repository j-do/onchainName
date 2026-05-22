import { useState } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { arcTestnet } from "./wagmi";

const ADDR = (import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`) || "0x0000000000000000000000000000000000000000";
const ABI = [
  { name: "register", type: "function", stateMutability: "nonpayable", inputs: [{ name: "name", type: "string" }, { name: "bio", type: "string" }, { name: "avatar", type: "string" }], outputs: [] },
  { name: "isNameAvailable", type: "function", stateMutability: "view", inputs: [{ name: "name", type: "string" }], outputs: [{ name: "", type: "bool" }] },
  { name: "profiles", type: "function", stateMutability: "view", inputs: [{ name: "", type: "address" }], outputs: [{ name: "owner", type: "address" }, { name: "name", type: "string" }, { name: "bio", type: "string" }, { name: "avatar", type: "string" }, { name: "registeredAt", type: "uint256" }, { name: "updatedAt", type: "uint256" }] },
  { name: "totalRegistered", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { name: "getRecentNames", type: "function", stateMutability: "view", inputs: [{ name: "count", type: "uint256" }], outputs: [{ name: "", type: "string[]" }] },
] as const;

export default function App() {
  const { isConnected, address } = useAccount();
  const [form, setForm] = useState({ name: "", bio: "" });
  const [sent, setSent] = useState(false);
  const { data: hash, isPending, writeContract, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });
  const { data: myProfile, refetch } = useReadContract({ address: ADDR, abi: ABI, functionName: "profiles", args: [address!], query: { enabled: !!address } });
  const { data: total } = useReadContract({ address: ADDR, abi: ABI, functionName: "totalRegistered" });
  const { data: recentNames } = useReadContract({ address: ADDR, abi: ABI, functionName: "getRecentNames", args: [BigInt(20)], query: { refetchInterval: 15000 } });
  const { data: isAvailable } = useReadContract({ address: ADDR, abi: ABI, functionName: "isNameAvailable", args: [form.name], query: { enabled: form.name.length >= 3 } });

  if (isSuccess && !sent) { setSent(true); refetch(); setTimeout(() => setSent(false), 3000); }
  const isLoading = isPending || isConfirming;
  const profile = myProfile as any;
  const isRegistered = profile && (profile.name as string)?.length > 0;
  const names = (recentNames as string[] | undefined)?.slice().reverse() ?? [];

  return (
    <div className="min-h-screen bg-[#080b14]">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-150px] left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-[#3b82f6]/6 blur-[120px]" />
      </div>
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/10 sticky top-0 z-50 bg-[#080b14]/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🪪</span>
          <span className="font-bold text-white text-lg">onchain<span className="text-[#3b82f6]">Name</span></span>
          <span className="hidden sm:block text-xs text-slate-500 bg-slate-800/60 px-2 py-0.5 rounded-full border border-slate-700">Arc Testnet</span>
        </div>
        <ConnectButton showBalance={false} chainStatus="icon" accountStatus="avatar" />
      </header>
      <main className="relative z-10 max-w-xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🪪</div>
          <h1 className="text-4xl font-black text-white mb-3">Claim Your <span className="text-[#3b82f6]">Name</span></h1>
          <p className="text-slate-400 text-sm max-w-sm mx-auto">Register your on-chain identity on Arc. First come, first served — forever yours.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {[{ label: "Registered", value: total?.toString() ?? "—", icon: "🪪" }, { label: "Your Name", value: isRegistered ? profile.name : "—", icon: "✨" }].map(s => (
            <div key={s.label} className="bg-slate-900/60 border border-white/8 rounded-xl px-4 py-3 text-center">
              <div className="text-lg mb-0.5">{s.icon}</div>
              <div className="text-white font-bold text-lg truncate">{s.value}</div>
              <div className="text-slate-500 text-xs mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
        {isRegistered ? (
          <div className="bg-gradient-to-br from-slate-900 to-slate-800/50 border border-[#3b82f6]/30 rounded-2xl p-6 mb-6 text-center">
            <div className="text-4xl mb-2">🎉</div>
            <h2 className="text-xl font-bold text-[#3b82f6] mb-1">{profile.name}</h2>
            <p className="text-slate-400 text-sm">{profile.bio || "No bio set"}</p>
            <p className="text-slate-600 text-xs mt-2 font-mono">{address?.slice(0,6)}…{address?.slice(-4)}</p>
          </div>
        ) : (
          <div className="bg-gradient-to-br from-slate-900 to-slate-800/50 border border-white/10 rounded-2xl p-6 mb-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-4">Register Your Name 🪪</h2>
            <div className="space-y-3 mb-4">
              <div>
                <input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value.toLowerCase().replace(/[^a-z0-9]/g,'')}))}
                  placeholder="yourname (letters & numbers only)" maxLength={32}
                  className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 text-sm outline-none focus:border-[#3b82f6]/60 transition-all" />
                {form.name.length >= 3 && (
                  <p className={`text-xs mt-1 ml-1 ${isAvailable ? "text-green-400" : "text-red-400"}`}>
                    {isAvailable === undefined ? "Checking…" : isAvailable ? "✓ Available!" : "✗ Already taken"}
                  </p>
                )}
              </div>
              <input value={form.bio} onChange={e => setForm(f => ({...f, bio: e.target.value}))} placeholder="Short bio (optional)" className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 text-sm outline-none focus:border-[#3b82f6]/60 transition-all" />
            </div>
            {!isConnected ? <p className="text-slate-500 text-sm text-center py-2">Connect wallet to register</p>
            : sent ? <div className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#3b82f6]/15 border border-[#3b82f6]/40 text-[#3b82f6] font-semibold">✅ Name registered!</div>
            : <button onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "register", args: [form.name, form.bio, ""] })}
                disabled={isLoading || !form.name || form.name.length < 3 || !isAvailable}
                className="w-full py-3 rounded-xl font-bold text-sm bg-[#3b82f6] text-white hover:bg-[#60a5fa] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2">
                {isLoading ? <><svg className="spinner w-4 h-4 border-2 border-current border-t-transparent rounded-full" viewBox="0 0 24 24" />{isPending ? "Confirm…" : "Registering…"}</> : "🪪 Register Name"}
              </button>}
            {error && <p className="mt-2 text-red-400 text-xs text-center">{error.message?.includes("User rejected") ? "Cancelled" : error.message?.slice(0, 80)}</p>}
          </div>
        )}
        <h2 className="text-lg font-bold text-white mb-4">Recent Registrations</h2>
        <div className="grid grid-cols-2 gap-2">
          {names.map((name, i) => (
            <div key={i} className="bg-slate-900/70 border border-white/8 rounded-xl px-4 py-3 flex items-center gap-2">
              <span>🪪</span><span className="text-[#3b82f6] font-mono font-bold text-sm">{name}</span>
            </div>
          ))}
          {names.length === 0 && <div className="col-span-2 text-center py-8 text-slate-500">No names registered yet</div>}
        </div>
        <footer className="mt-12 text-center text-xs text-slate-600">
          <p>Built on <a href="https://arc.network" className="hover:text-slate-400">Arc Network</a> · Chain ID {arcTestnet.id}</p>
        </footer>
      </main>
    </div>
  );
}
