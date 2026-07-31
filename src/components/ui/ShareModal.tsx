import React, { useState } from 'react';
import { X, Copy, Check, Share2, QrCode } from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const appUrl = window.location.href;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
    appUrl
  )}&color=f4a261&bgcolor=0f172a`;

  const handleCopy = () => {
    navigator.clipboard.writeText(appUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xl animate-fade-in select-none">
      <div className="relative w-full max-w-sm bg-slate-900 border border-white/15 rounded-3xl shadow-2xl p-6 text-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-400/30 text-amber-400 flex items-center justify-center mx-auto mb-3">
          <Share2 className="w-6 h-6" />
        </div>

        <h3 className="text-xl font-serif font-bold text-white mb-1">Share Our Story</h3>
        <p className="text-xs text-slate-400 mb-6">
          Invite friends to explore our peaceful 3D memory world.
        </p>

        {/* QR Code */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-white/10 inline-block mb-6 shadow-inner">
          <img src={qrUrl} alt="QR Code" className="w-40 h-40 rounded-xl" />
        </div>

        {/* Link Copy Input */}
        <div className="flex items-center space-x-2 bg-slate-950 p-1.5 rounded-2xl border border-white/10">
          <input
            type="text"
            readOnly
            value={appUrl}
            className="flex-1 px-3 bg-transparent text-xs text-slate-300 focus:outline-none truncate"
          />
          <button
            onClick={handleCopy}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1 ${
              copied
                ? 'bg-emerald-500 text-white'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
