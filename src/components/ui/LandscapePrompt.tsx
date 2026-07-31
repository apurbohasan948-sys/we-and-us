import React, { useState, useEffect } from 'react';
import { RotateCcw, X } from 'lucide-react';

export const LandscapePrompt: React.FC = () => {
  const [isPortrait, setIsPortrait] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const checkOrientation = () => {
      if (typeof window !== 'undefined') {
        const portrait = window.innerHeight > window.innerWidth && window.innerWidth < 768;
        setIsPortrait(portrait);
      }
    };

    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);

    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  if (!isPortrait || dismissed) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-lg flex flex-col items-center justify-center p-6 text-center select-none animate-fadeIn">
      <div className="w-16 h-16 rounded-3xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center mb-4 shadow-2xl">
        <RotateCcw className="w-8 h-8 text-amber-400 animate-spin-slow" />
      </div>
      <h2 className="text-xl font-serif font-bold text-amber-100 mb-2">
        Landscape Mode Recommended
      </h2>
      <p className="text-xs text-slate-300 max-w-xs leading-relaxed mb-6">
        Rotate your phone horizontally to experience our open-world memory landscape in full glory.
      </p>
      <div className="flex items-center space-x-3">
        <button
          onClick={() => setDismissed(true)}
          className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold rounded-2xl text-xs transition shadow-lg"
        >
          Continue in Portrait
        </button>
      </div>
    </div>
  );
};
