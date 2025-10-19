import { Trophy, Medal, Award } from 'lucide-react';
import type { Database } from '../lib/database.types';

type User = Database['public']['Tables']['users']['Row'];

interface LeaderboardProps {
  users: User[];
  currentUserFid?: number;
}

export function Leaderboard({ users, currentUserFid }: LeaderboardProps) {
  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Award className="w-6 h-6 text-amber-700" />;
      default:
        return <span className="text-lg font-bold text-gray-600">{rank}</span>;
    }
  };

  return (
    <div className="w-full max-w-lg">
      <div className="flex items-center gap-3 mb-4">
        <Trophy className="w-6 h-6 text-yellow-500" />
        <h2 className="text-2xl font-bold text-gray-800">Leaderboard</h2>
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="max-h-96 overflow-y-auto">
          {users.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No onchain conversions yet. Be the first!
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {users.map((user, index) => {
                const isCurrentUser = user.fid === currentUserFid;
                return (
                  <div
                    key={user.id}
                    className={`flex items-center gap-4 p-4 transition-colors ${
                      isCurrentUser ? 'bg-blue-50' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="w-8 flex items-center justify-center">
                      {getRankIcon(index + 1)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`font-semibold truncate ${
                        isCurrentUser ? 'text-blue-700' : 'text-gray-800'
                      }`}>
                        {user.username}
                        {isCurrentUser && <span className="ml-2 text-xs">(You)</span>}
                      </p>
                      <p className="text-xs text-gray-500">
                        {user.total_taps.toLocaleString()} taps
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-800">
                        {user.onchain_points.toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500">onchain</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
