import { TrendingUp, MousePointerClick, Zap } from 'lucide-react';

interface StatsDisplayProps {
  points: number;
  totalTaps: number;
  pointsPerTap: number;
}

export function StatsDisplay({ points, totalTaps, pointsPerTap }: StatsDisplayProps) {
  return (
    <div className="grid grid-cols-3 gap-3 w-full max-w-lg">
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg">
        <div className="flex items-center justify-center gap-2 mb-1">
          <TrendingUp className="w-5 h-5 text-green-600" />
        </div>
        <p className="text-2xl font-bold text-gray-800 text-center">
          {points.toLocaleString()}
        </p>
        <p className="text-xs text-gray-600 text-center font-medium">Points</p>
      </div>

      <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg">
        <div className="flex items-center justify-center gap-2 mb-1">
          <MousePointerClick className="w-5 h-5 text-blue-600" />
        </div>
        <p className="text-2xl font-bold text-gray-800 text-center">
          {totalTaps.toLocaleString()}
        </p>
        <p className="text-xs text-gray-600 text-center font-medium">Taps</p>
      </div>

      <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg">
        <div className="flex items-center justify-center gap-2 mb-1">
          <Zap className="w-5 h-5 text-yellow-600" />
        </div>
        <p className="text-2xl font-bold text-gray-800 text-center">
          {pointsPerTap}
        </p>
        <p className="text-xs text-gray-600 text-center font-medium">Per Tap</p>
      </div>
    </div>
  );
}
