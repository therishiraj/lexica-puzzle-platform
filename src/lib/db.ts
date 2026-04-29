import { openDB, type IDBPDatabase } from 'idb';
import type { PuzzleResult, DailyActivity, User, Stats } from '../types';

const DB_NAME = 'lexica-db';
const DB_VERSION = 1;

let db: IDBPDatabase | null = null;

export async function getDB(): Promise<IDBPDatabase> {
  if (db) return db;
  db = await openDB(DB_NAME, DB_VERSION, {
    upgrade(database) {
      // Store puzzle results
      if (!database.objectStoreNames.contains('results')) {
        database.createObjectStore('results', { keyPath: 'date' });
      }
      // Store daily activity for heatmap
      if (!database.objectStoreNames.contains('activity')) {
        database.createObjectStore('activity', { keyPath: 'date' });
      }
      // Store user session
      if (!database.objectStoreNames.contains('user')) {
        database.createObjectStore('user', { keyPath: 'id' });
      }
      // Store sync queue (pending backend syncs)
      if (!database.objectStoreNames.contains('syncQueue')) {
        const syncStore = database.createObjectStore('syncQueue', {
          keyPath: 'id',
          autoIncrement: true,
        });
        syncStore.createIndex('synced', 'synced');
      }
    },
  });
  return db;
}

// ── Results ──────────────────────────────────────────────────────────────────

export async function saveResult(result: PuzzleResult): Promise<void> {
  const database = await getDB();
  await database.put('results', result);
  // Also update activity
  const activity: DailyActivity = {
    date: result.date,
    played: true,
    won: result.won,
    attempts: result.attempts,
  };
  await database.put('activity', activity);
  // Queue for sync
  await database.add('syncQueue', { type: 'result', data: result, synced: false, ts: Date.now() });
  // Check if we should batch-sync (every 5 results)
  await checkAndSync();
}

export async function getResult(date: string): Promise<PuzzleResult | undefined> {
  const database = await getDB();
  return database.get('results', date);
}

export async function getAllResults(): Promise<PuzzleResult[]> {
  const database = await getDB();
  return database.getAll('results');
}

// ── Activity (Heatmap) ────────────────────────────────────────────────────────

export async function getActivity(date: string): Promise<DailyActivity | undefined> {
  const database = await getDB();
  return database.get('activity', date);
}

export async function getAllActivity(): Promise<DailyActivity[]> {
  const database = await getDB();
  return database.getAll('activity');
}

// ── User ─────────────────────────────────────────────────────────────────────

export async function saveUser(user: User): Promise<void> {
  const database = await getDB();
  // Clear old users first
  await database.clear('user');
  await database.put('user', user);
}

export async function getUser(): Promise<User | undefined> {
  const database = await getDB();
  const all = await database.getAll('user');
  return all[0];
}

export async function clearUser(): Promise<void> {
  const database = await getDB();
  await database.clear('user');
}

// ── Stats (computed client-side) ─────────────────────────────────────────────

export async function computeStats(): Promise<Stats> {
  const results = await getAllResults();
  const sorted = results.sort((a, b) => a.date.localeCompare(b.date));

  const stats: Stats = {
    played: sorted.length,
    won: sorted.filter(r => r.won).length,
    currentStreak: 0,
    maxStreak: 0,
    distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
  };

  // Compute streaks
  let streak = 0;
  let maxStreak = 0;
  let prevDate: string | null = null;

  for (const r of sorted) {
    if (r.won) {
      if (prevDate) {
        const diff = dayDiff(prevDate, r.date);
        if (diff === 1) streak++;
        else streak = 1;
      } else {
        streak = 1;
      }
      maxStreak = Math.max(maxStreak, streak);
    } else {
      streak = 0;
    }
    prevDate = r.date;
  }

  // Check if current streak is still alive (last result was today or yesterday)
  const today = new Date().toISOString().slice(0, 10);
  const lastResult = sorted[sorted.length - 1];
  if (lastResult) {
    const diff = dayDiff(lastResult.date, today);
    if (diff > 1 || !lastResult.won) streak = 0;
  }

  stats.currentStreak = streak;
  stats.maxStreak = maxStreak;

  // Distribution
  for (const r of sorted.filter(r => r.won)) {
    const key = Math.min(r.attempts, 6) as keyof typeof stats.distribution;
    stats.distribution[key] = (stats.distribution[key] || 0) + 1;
  }

  return stats;
}

function dayDiff(dateA: string, dateB: string): number {
  const a = new Date(dateA).getTime();
  const b = new Date(dateB).getTime();
  return Math.round(Math.abs(b - a) / 86400000);
}

// ── Sync (batched, every 5 puzzles) ──────────────────────────────────────────

async function checkAndSync(): Promise<void> {
  const database = await getDB();
  const unsynced = await database.getAllFromIndex('syncQueue', 'synced', IDBKeyRange.only(false));
  if (unsynced.length >= 5) {
    await performSync(unsynced);
  }
}

export async function performSync(items?: unknown[]): Promise<void> {
  const database = await getDB();
  const toSync = items ?? await database.getAllFromIndex('syncQueue', 'synced', IDBKeyRange.only(false));
  if (toSync.length === 0) return;

  try {
    // Mock backend sync — replace with real API call
    await mockBackendSync(toSync);
    // Mark all as synced
    const tx = database.transaction('syncQueue', 'readwrite');
    for (const item of toSync as Array<{ id: number }>) {
      const record = await tx.store.get(item.id);
      if (record) {
        record.synced = true;
        await tx.store.put(record);
      }
    }
    await tx.done;
  } catch {
    console.warn('[Sync] Backend sync failed, will retry later');
  }
}

async function mockBackendSync(items: unknown[]): Promise<void> {
  // Simulated latency — replace with: await fetch('/api/sync', { method: 'POST', body: JSON.stringify(items) })
  await new Promise(res => setTimeout(res, 300));
  console.log(`[Sync] Synced ${items.length} items to backend`);
}
