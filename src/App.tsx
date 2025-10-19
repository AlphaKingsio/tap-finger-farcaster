import { useState, useEffect } from 'react';
import { initializeFarcasterSDK, getFarcasterUser, isFarcasterEnvironment } from './lib/farcaster';
import { useGameState } from './hooks/useGameState';
import { useLeaderboard } from './hooks/useLeaderboard';
import { TapButton } from './components/TapButton';
import { StatsDisplay } from './components/StatsDisplay';
import { UpgradeShop } from './components/UpgradeShop';
import { Leaderboard } from './components/Leaderboard';
import { ConversionModal } from './components/ConversionModal';
import { supabase } from './lib/supabase';
import { Coins, Users } from 'lucide-react';

function App() {
  const [farcasterUser, setFarcasterUser] = useState<{ fid: number; username: string } | null>(null);
  const [view, setView] = useState<'game' | 'leaderboard'>('game');
  const [isConversionModalOpen, setIsConversionModalOpen] = useState(false);
  const [sdkInitialized, setSdkInitialized] = useState(false);

  const { user, upgrades, purchasedUpgradeIds, loading, createUser, tap, purchaseUpgrade, refreshUser } = useGameState(farcasterUser?.fid || null);
  const { leaderboard, refresh: refreshLeaderboard } = useLeaderboard();

  useEffect(() => {
    const initializeFarcaster = async () => {
      if (isFarcasterEnvironment()) {
        const success = await initializeFarcasterSDK();
        if (success) {
          const fcUser = getFarcasterUser();
          if (fcUser) {
            setFarcasterUser({ fid: fcUser.fid, username: fcUser.username });
          }
        }
        setSdkInitialized(true);
      } else {
        setSdkInitialized(true);
      }
    };

    initializeFarcaster();
  }, []);

  useEffect(() => {
    if (farcasterUser && !loading && !user) {
      createUser(farcasterUser.username).catch(console.error);
    }
  }, [farcasterUser, loading, user, createUser]);

  const handleConvert = async (points: number): Promise<boolean> => {
    if (!user || points > user.points) return false;

    try {
      const newOffchainPoints = user.points - points;
      const newOnchainPoints = user.onchain_points + points;

      const { error: conversionError } = await supabase
        .from('onchain_conversions')
        .insert({
          user_id: user.id,
          points_converted: points,
          tx_hash: `0x${Math.random().toString(16).substr(2, 64)}`,
          chain: 'base',
        });

      if (conversionError) throw conversionError;

      const { error: updateError } = await supabase
        .from('users')
        .update({
          points: newOffchainPoints,
          onchain_points: newOnchainPoints,
        })
        .eq('id', user.id);

      if (updateError) throw updateError;

      await refreshUser();
      await refreshLeaderboard();

      return true;
    } catch (error) {
      console.error('Error converting points:', error);
      return false;
    }
  };

  if (!sdkInitialized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Initializing...</p>
        </div>
      </div>
    );
  }

  if (!farcasterUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Tap Finger
          </h1>
          <p className="text-gray-600 mb-4">Please open this app in Farcaster to start playing!</p>
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <p className="text-sm text-gray-500">This app requires Farcaster authentication to track your progress and compete on the leaderboard.</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading your game...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 pb-safe">

      <div className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Tap Finger
          </h1>
          <p className="text-gray-600">@{user.username}</p>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setView('game')}
            className={`flex-1 py-3 rounded-xl font-semibold transition-all ${
              view === 'game'
                ? 'bg-white text-blue-600 shadow-lg'
                : 'bg-white/50 text-gray-600 hover:bg-white/70'
            }`}
          >
            <Coins className="w-5 h-5 inline-block mr-2" />
            Game
          </button>
          <button
            onClick={() => setView('leaderboard')}
            className={`flex-1 py-3 rounded-xl font-semibold transition-all ${
              view === 'leaderboard'
                ? 'bg-white text-blue-600 shadow-lg'
                : 'bg-white/50 text-gray-600 hover:bg-white/70'
            }`}
          >
            <Users className="w-5 h-5 inline-block mr-2" />
            Leaderboard
          </button>
        </div>

        {view === 'game' ? (
          <div className="space-y-6 flex flex-col items-center">
            <StatsDisplay
              points={user.points}
              totalTaps={user.total_taps}
              pointsPerTap={user.points_per_tap}
            />

            <div className="py-8">
              <TapButton onTap={tap} pointsPerTap={user.points_per_tap} />
            </div>

            <button
              onClick={() => setIsConversionModalOpen(true)}
              disabled={user.points === 0}
              className="bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold py-3 px-8 rounded-xl
                shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed
                active:scale-95"
            >
              Convert to Onchain ({user.onchain_points.toLocaleString()} onchain)
            </button>

            <UpgradeShop
              upgrades={upgrades}
              userPoints={user.points}
              purchasedUpgradeIds={purchasedUpgradeIds}
              onPurchase={purchaseUpgrade}
            />
          </div>
        ) : (
          <Leaderboard users={leaderboard} currentUserFid={farcasterUser?.fid} />
        )}
      </div>

      <ConversionModal
        isOpen={isConversionModalOpen}
        onClose={() => setIsConversionModalOpen(false)}
        onConvert={handleConvert}
        availablePoints={user.points}
      />
    </div>
  );
}

export default App;
