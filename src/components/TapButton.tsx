import { useState } from 'react';
import { Zap } from 'lucide-react';

interface TapButtonProps {
  onTap: () => void;
  pointsPerTap: number;
}

export function TapButton({ onTap, pointsPerTap }: TapButtonProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [tapEffects, setTapEffects] = useState<{ id: number; x: number; y: number }[]>([]);

  const handleTap = (e: React.MouseEvent<HTMLButtonElement>) => {
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 100);

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newEffect = { id: Date.now(), x, y };
    setTapEffects(prev => [...prev, newEffect]);

    setTimeout(() => {
      setTapEffects(prev => prev.filter(effect => effect.id !== newEffect.id));
    }, 1000);

    onTap();
  };

  return (
    <div className="relative flex justify-center items-center">
      <button
        onClick={handleTap}
        className={`relative w-48 h-48 rounded-full bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700
          shadow-2xl transition-all duration-100 active:scale-95 hover:shadow-blue-500/50
          ${isAnimating ? 'scale-95' : 'scale-100'}`}
        style={{
          boxShadow: '0 0 40px rgba(59, 130, 246, 0.5), inset 0 0 20px rgba(255, 255, 255, 0.2)',
        }}
      >
        <div className="absolute inset-0 rounded-full bg-gradient-to-t from-transparent to-white/20" />
        <Zap className="w-24 h-24 text-white mx-auto drop-shadow-lg" strokeWidth={2.5} />

        {tapEffects.map(effect => (
          <span
            key={effect.id}
            className="absolute text-2xl font-bold text-yellow-300 animate-float pointer-events-none"
            style={{
              left: effect.x,
              top: effect.y,
              textShadow: '0 0 10px rgba(0,0,0,0.5)',
            }}
          >
            +{pointsPerTap}
          </span>
        ))}
      </button>
    </div>
  );
}
