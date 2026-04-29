import { useEffect, useState, useMemo } from 'react';
import dayjs from 'dayjs';
import { getAllActivity } from '../lib/db';
import type { DailyActivity } from '../types';

export interface HeatmapDay {
  date: string;
  level: 0 | 1 | 2 | 3; // 0=none, 1=played+lost, 2=played+won, 3=won fast
  activity?: DailyActivity;
}

export interface StreakInfo {
  current: number;
  max: number;
  totalPlayed: number;
  totalWon: number;
}

export function useHeatmap() {
  const [activityMap, setActivityMap] = useState<Map<string, DailyActivity>>(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllActivity().then(all => {
      const map = new Map(all.map(a => [a.date, a]));
      setActivityMap(map);
      setLoading(false);
    });
  }, []);

  // Build 52 weeks of days (like GitHub heatmap)
  const weeks = useMemo(() => {
    const today = dayjs();
    const startOfCalendar = today.subtract(51, 'week').startOf('week');
    const weekArray: HeatmapDay[][] = [];
    let current = startOfCalendar;

    while (current.isBefore(today) || current.isSame(today, 'day')) {
      const week: HeatmapDay[] = [];
      for (let d = 0; d < 7; d++) {
        const dateStr = current.format('YYYY-MM-DD');
        const activity = activityMap.get(dateStr);
        let level: HeatmapDay['level'] = 0;
        if (activity?.played) {
          if (activity.won && activity.attempts <= 3) level = 3;
          else if (activity.won) level = 2;
          else level = 1;
        }
        week.push({ date: dateStr, level, activity });
        current = current.add(1, 'day');
        if (current.isAfter(today, 'day')) break;
      }
      weekArray.push(week);
      if (current.isAfter(today, 'day')) break;
    }
    return weekArray;
  }, [activityMap]);

  // Client-side streak computation
  const streakInfo = useMemo<StreakInfo>(() => {
    const activities = Array.from(activityMap.values()).sort((a, b) =>
      a.date.localeCompare(b.date)
    );
    let current = 0;
    let max = 0;
    let streak = 0;
    let prev: string | null = null;

    for (const a of activities) {
      if (a.won) {
        if (prev) {
          const diff = dayjs(a.date).diff(dayjs(prev), 'day');
          streak = diff === 1 ? streak + 1 : 1;
        } else {
          streak = 1;
        }
        max = Math.max(max, streak);
      } else {
        streak = 0;
      }
      prev = a.date;
    }

    // Check if current streak is alive
    const lastWon = activities.filter(a => a.won).at(-1);
    if (lastWon) {
      const diff = dayjs().diff(dayjs(lastWon.date), 'day');
      current = diff <= 1 ? streak : 0;
    }

    return {
      current,
      max,
      totalPlayed: activities.filter(a => a.played).length,
      totalWon: activities.filter(a => a.won).length,
    };
  }, [activityMap]);

  return { weeks, streakInfo, loading };
}
