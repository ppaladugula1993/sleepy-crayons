// Secure-store storage split into chunks (secure-store values should stay under 2 KB).
import * as SecureStore from 'expo-secure-store';

const CHUNK = 1800;

export const secureSessionStorage = {
  // Reads a chunked value (null when missing or incomplete).
  async getItem(key: string): Promise<string | null> {
    const count = await SecureStore.getItemAsync(`${key}.n`);
    if (!count) return null;
    const parts: string[] = [];
    for (let i = 0; i < Number(count); i += 1) {
      const part = await SecureStore.getItemAsync(`${key}.${i}`);
      if (part === null) return null;
      parts.push(part);
    }
    return parts.join('');
  },
  // Writes a value in chunks.
  async setItem(key: string, value: string): Promise<void> {
    const n = Math.ceil(value.length / CHUNK);
    for (let i = 0; i < n; i += 1) await SecureStore.setItemAsync(`${key}.${i}`, value.slice(i * CHUNK, (i + 1) * CHUNK));
    await SecureStore.setItemAsync(`${key}.n`, String(n));
  },
  // Deletes every chunk.
  async removeItem(key: string): Promise<void> {
    const count = Number((await SecureStore.getItemAsync(`${key}.n`)) ?? 0);
    for (let i = 0; i < count; i += 1) await SecureStore.deleteItemAsync(`${key}.${i}`);
    await SecureStore.deleteItemAsync(`${key}.n`);
  },
};
