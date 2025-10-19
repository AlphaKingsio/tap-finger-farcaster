import sdk from '@farcaster/frame-sdk';

export interface FarcasterUser {
  fid: number;
  username: string;
  displayName: string;
  pfpUrl: string;
}

let isSDKLoaded = false;
let sdkContext: any = null;

export async function initializeFarcasterSDK(): Promise<boolean> {
  if (isSDKLoaded) return true;

  try {
    const context = await sdk.context;
    sdkContext = context;
    sdk.actions.ready();
    isSDKLoaded = true;
    return true;
  } catch (error) {
    console.error('Failed to initialize Farcaster SDK:', error);
    return false;
  }
}

export function getFarcasterUser(): FarcasterUser | null {
  try {
    const context = sdkContext || sdk.context;
    if (context && context.user) {
      return {
        fid: context.user.fid,
        username: context.user.username || context.user.displayName || `user_${context.user.fid}`,
        displayName: context.user.displayName || context.user.username || `user_${context.user.fid}`,
        pfpUrl: context.user.pfpUrl || '',
      };
    }
  } catch (error) {
    console.error('Failed to get Farcaster user:', error);
  }

  return null;
}

export function isFarcasterEnvironment(): boolean {
  try {
    return typeof window !== 'undefined' && typeof sdk !== 'undefined';
  } catch {
    return false;
  }
}
