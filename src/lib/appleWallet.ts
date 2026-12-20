const FUNCTION_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/apple-wallet-pass`;

/** Link Safari opens straight into the "Add to Apple Wallet" sheet. */
export const walletPassUrl = (token: string) => `${FUNCTION_URL}?token=${encodeURIComponent(token)}`;

/** Wallet passes only open on Apple devices (iPhone, iPad, Mac). */
export const isAppleDevice = (userAgent = typeof navigator === "undefined" ? "" : navigator.userAgent) =>
  /iPhone|iPad|iPod|Macintosh/.test(userAgent);

/** Whether the shop's Wallet certificate is installed, so the button never leads to an error. */
export async function fetchWalletAvailable(): Promise<boolean> {
  try {
    const res = await fetch(`${FUNCTION_URL}?check=1`);
    if (!res.ok) return false;
    return (await res.json())?.configured === true;
  } catch {
    return false;
  }
}
