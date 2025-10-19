export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          fid: number;
          username: string;
          points: number;
          total_taps: number;
          points_per_tap: number;
          onchain_points: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          fid: number;
          username: string;
          points?: number;
          total_taps?: number;
          points_per_tap?: number;
          onchain_points?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          fid?: number;
          username?: string;
          points?: number;
          total_taps?: number;
          points_per_tap?: number;
          onchain_points?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      upgrades: {
        Row: {
          id: string;
          name: string;
          description: string;
          cost: number;
          points_per_tap_bonus: number;
          icon: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string;
          cost: number;
          points_per_tap_bonus: number;
          icon?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string;
          cost?: number;
          points_per_tap_bonus?: number;
          icon?: string;
          created_at?: string;
        };
      };
      user_upgrades: {
        Row: {
          id: string;
          user_id: string;
          upgrade_id: string;
          purchased_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          upgrade_id: string;
          purchased_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          upgrade_id?: string;
          purchased_at?: string;
        };
      };
      onchain_conversions: {
        Row: {
          id: string;
          user_id: string;
          points_converted: number;
          tx_hash: string | null;
          chain: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          points_converted: number;
          tx_hash?: string | null;
          chain?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          points_converted?: number;
          tx_hash?: string | null;
          chain?: string;
          created_at?: string;
        };
      };
    };
  };
};
