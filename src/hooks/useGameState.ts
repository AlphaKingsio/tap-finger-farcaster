import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type User = Database['public']['Tables']['users']['Row'];
type Upgrade = Database['public']['Tables']['upgrades']['Row'];

export function useGameState(fid: number | null) {
  const [user, setUser] = useState<User | null>(null);
  const [upgrades, setUpgrades] = useState<Upgrade[]>([]);
  const [purchasedUpgradeIds, setPurchasedUpgradeIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    if (!fid) {
      setLoading(false);
      return;
    }

    try {
      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('fid', fid)
        .maybeSingle();

      if (existingUser) {
        setUser(existingUser);
        setLoading(false);
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error('Error loading user:', error);
      setLoading(false);
    }
  }, [fid]);

  const createUser = useCallback(async (username: string) => {
    if (!fid) return;

    setLoading(true);
    try {
      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('fid', fid)
        .maybeSingle();

      if (existingUser) {
        setUser(existingUser);
        setLoading(false);
        return;
      }

      const { data: newUser, error } = await supabase
        .from('users')
        .insert({
          fid,
          username,
          points: 0,
          total_taps: 0,
          points_per_tap: 1,
          onchain_points: 0,
        })
        .select()
        .single();

      if (error) throw error;
      setUser(newUser);
      setLoading(false);
    } catch (error) {
      console.error('Error creating user:', error);
      setLoading(false);
    }
  }, [fid]);

  const loadUpgrades = useCallback(async () => {
    try {
      const { data } = await supabase
        .from('upgrades')
        .select('*')
        .order('cost', { ascending: true });

      if (data) setUpgrades(data);
    } catch (error) {
      console.error('Error loading upgrades:', error);
    }
  }, []);

  const loadPurchasedUpgrades = useCallback(async () => {
    if (!user?.id) return;

    try {
      const { data } = await supabase
        .from('user_upgrades')
        .select('upgrade_id')
        .eq('user_id', user.id);

      if (data) {
        setPurchasedUpgradeIds(new Set(data.map(u => u.upgrade_id)));
      }
    } catch (error) {
      console.error('Error loading purchased upgrades:', error);
    }
  }, [user?.id]);

  useEffect(() => {
    const initialize = async () => {
      setLoading(true);
      await loadUpgrades();
      if (fid) {
        await loadUser();
      } else {
        setLoading(false);
      }
    };

    initialize();
  }, [loadUser, loadUpgrades, fid]);

  useEffect(() => {
    if (user) {
      loadPurchasedUpgrades();
    }
  }, [user, loadPurchasedUpgrades]);

  const tap = useCallback(async () => {
    if (!user) return;

    const newPoints = user.points + user.points_per_tap;
    const newTaps = user.total_taps + 1;

    setUser({ ...user, points: newPoints, total_taps: newTaps });

    try {
      await supabase
        .from('users')
        .update({ points: newPoints, total_taps: newTaps })
        .eq('id', user.id);
    } catch (error) {
      console.error('Error updating points:', error);
    }
  }, [user]);

  const purchaseUpgrade = useCallback(async (upgrade: Upgrade) => {
    if (!user || user.points < upgrade.cost || purchasedUpgradeIds.has(upgrade.id)) {
      return false;
    }

    try {
      const newPoints = user.points - upgrade.cost;
      const newPointsPerTap = user.points_per_tap + upgrade.points_per_tap_bonus;

      const { error: upgradeError } = await supabase
        .from('user_upgrades')
        .insert({ user_id: user.id, upgrade_id: upgrade.id });

      if (upgradeError) throw upgradeError;

      const { error: updateError } = await supabase
        .from('users')
        .update({ points: newPoints, points_per_tap: newPointsPerTap })
        .eq('id', user.id);

      if (updateError) throw updateError;

      setUser({ ...user, points: newPoints, points_per_tap: newPointsPerTap });
      setPurchasedUpgradeIds(new Set([...purchasedUpgradeIds, upgrade.id]));

      return true;
    } catch (error) {
      console.error('Error purchasing upgrade:', error);
      return false;
    }
  }, [user, purchasedUpgradeIds]);

  return {
    user,
    upgrades,
    purchasedUpgradeIds,
    loading,
    createUser,
    tap,
    purchaseUpgrade,
    refreshUser: loadUser,
  };
}
