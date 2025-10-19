import { ShoppingBag, Check } from 'lucide-react';
import * as Icons from 'lucide-react';
import type { Database } from '../lib/database.types';

type Upgrade = Database['public']['Tables']['upgrades']['Row'];

interface UpgradeShopProps {
  upgrades: Upgrade[];
  userPoints: number;
  purchasedUpgradeIds: Set<string>;
  onPurchase: (upgrade: Upgrade) => void;
}

export function UpgradeShop({ upgrades, userPoints, purchasedUpgradeIds, onPurchase }: UpgradeShopProps) {
  const getIcon = (iconName: string) => {
    const IconComponent = (Icons as any)[iconName.charAt(0).toUpperCase() + iconName.slice(1)] || Icons.Zap;
    return IconComponent;
  };

  return (
    <div className="w-full max-w-lg">
      <div className="flex items-center gap-3 mb-4">
        <ShoppingBag className="w-6 h-6 text-gray-700" />
        <h2 className="text-2xl font-bold text-gray-800">Upgrade Shop</h2>
      </div>

      <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
        {upgrades.map(upgrade => {
          const Icon = getIcon(upgrade.icon);
          const isPurchased = purchasedUpgradeIds.has(upgrade.id);
          const canAfford = userPoints >= upgrade.cost;

          return (
            <div
              key={upgrade.id}
              className={`bg-white rounded-xl p-4 shadow-md transition-all ${
                isPurchased
                  ? 'opacity-60'
                  : canAfford
                    ? 'hover:shadow-lg cursor-pointer'
                    : 'opacity-50'
              }`}
              onClick={() => !isPurchased && canAfford && onPurchase(upgrade)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    isPurchased ? 'bg-green-100' : 'bg-blue-100'
                  }`}>
                    {isPurchased ? (
                      <Check className="w-6 h-6 text-green-600" />
                    ) : (
                      <Icon className="w-6 h-6 text-blue-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800">{upgrade.name}</h3>
                    <p className="text-sm text-gray-600">{upgrade.description}</p>
                    <p className="text-xs text-blue-600 font-semibold mt-1">
                      +{upgrade.points_per_tap_bonus} points per tap
                    </p>
                  </div>
                </div>
                <div className="text-right ml-3">
                  {isPurchased ? (
                    <span className="text-sm font-semibold text-green-600">Owned</span>
                  ) : (
                    <span className={`text-lg font-bold ${
                      canAfford ? 'text-gray-800' : 'text-red-500'
                    }`}>
                      {upgrade.cost.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
