import { providers } from '../data/pulsa';

/**
 * Mendeteksi provider dari 4 digit awal nomor HP.
 * @param {string} phone nomor HP (hanya digit)
 * @returns {string|null} id provider, atau null jika tidak dikenali
 */
export function detectProvider(phone = '') {
  const prefix = String(phone).slice(0, 4);
  if (prefix.length < 4) return null;
  const found = providers.find((p) => p.prefixes.includes(prefix));
  return found ? found.id : null;
}

export const getProvider = (id) => providers.find((p) => p.id === id) ?? null;
