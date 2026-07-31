import React, { useState, useRef, useEffect } from 'react';

interface MobileJoystickProps {
  onMove: (vector: { x: number; y: number } | null) => void;
}

export const MobileJoystick: React.FC<MobileJoystickProps> = ({ onMove }) => {
  const [active, setActive] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const maxRadius = 40; // Max joystick handle movement radius

  const handleTouchStart = (e: React.TouchEvent) => {
    setActive(true);
    updateJoystickPos(e.touches[0]);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!active) return;
    updateJoystickPos(e.touches[0]);
  };

  const handleTouchEnd = () => {
    setActive(false);
    setPos({ x: 0, y: 0 });
    onMove(null);
  };

  const updateJoystickPos = (touch: React.Touch) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let deltaX = touch.clientX - centerX;
    let deltaY = touch.clientY - centerY;

    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    if (distance > maxRadius) {
      deltaX = (deltaX / distance) * maxRadius;
      deltaY = (deltaY / distance) * maxRadius;
    }

    setPos({ x: deltaX, y: deltaY });

    // Normalized vector -1 to 1
    onMove({
      x: deltaX / maxRadius,
      y: -(deltaY / maxRadius),
    });
  };

  return (
    <div className="fixed bottom-6 left-6 z-40 sm:hidden select-none pointer-events-auto">
      <div
        ref={containerRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="w-28 h-28 rounded-full bg-slate-900/60 backdrop-blur-md border-2 border-white/20 flex items-center justify-center shadow-2xl relative"
      >
        {/* Joystick Handle */}
        <div
          className="w-12 h-12 rounded-full bg-amber-400/80 shadow-lg border-2 border-white transition-transform duration-75 flex items-center justify-center"
          style={{
            transform: `translate(${pos.x}px, ${pos.y}px)`,
          }}
        >
          <div className="w-4 h-4 rounded-full bg-amber-600/60" />
        </div>
      </div>
    </div>
  );
};
