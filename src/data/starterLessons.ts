import { Lesson } from '../types';

export function createStarterLessons(): Lesson[] {
  const baseTime = Date.UTC(2025, 0, 15, 9, 0, 0);
  const items: Array<Omit<Lesson, 'id' | 'createdAt' | 'updatedAt'>> = [
    {
      text: 'Small daily improvements compound into major results over time.',
      source: 'Atomic Habits - James Clear',
      category: 'Habits',
      tags: ['habits', 'consistency', 'growth'],
      notes: 'Chapter 1: Improving by 1% daily builds momentum faster than chasing one big change.',
      favorite: true,
    },
    {
      text: 'You do not rise to the level of your goals. You fall to the level of your systems.',
      source: 'Atomic Habits - James Clear',
      category: 'Systems',
      tags: ['systems', 'goals', 'habits'],
      notes: 'Chapter 1: Redesign your daily environment and routines instead of relying on willpower.',
      favorite: true,
    },
    {
      text: 'What you choose to ignore matters just as much as what you choose to pursue.',
      source: 'Deep Work - Cal Newport',
      category: 'Focus',
      tags: ['focus', 'attention', 'simplicity'],
      notes: 'Guard uninterrupted blocks of time before filling your calendar with reactive requests.',
      favorite: false,
    },
    {
      text: 'Clear thinking requires separating the facts in front of you from the story you feel about them.',
      source: 'Meditations - Marcus Aurelius',
      category: 'Mindset',
      tags: ['clarity', 'stoicism', 'perspective'],
      notes: 'Pause for ten seconds before reacting so judgment follows observation rather than impulse.',
      favorite: false,
    },
    {
      text: 'Reversible decisions should be made quickly; reserve slow deliberation for the few choices that are hard to undo.',
      source: 'Annual Shareholder Letter - Jeff Bezos',
      category: 'Decisions',
      tags: ['decisions', 'judgment', 'speed'],
      notes: 'Treat two-way doors as lightweight experiments rather than permanent commitments.',
      favorite: false,
    },
    {
      text: 'Confidence is built by keeping quiet promises to yourself long before anyone else notices.',
      source: 'The Almanac of Naval Ravikant - Eric Jorgenson',
      category: 'Resilience',
      tags: ['self-trust', 'discipline', 'character'],
      notes: 'Start with a commitment small enough that you can honor it even on difficult days.',
      favorite: false,
    },
  ];

  return items.map((item, idx) => {
    const timestamp = new Date(baseTime + idx * 60_000).toISOString();
    return {
      ...item,
      id: `starter-${idx + 1}`,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  });
}

export const STARTER_IDS = new Set([
  'starter-1',
  'starter-2',
  'starter-3',
  'starter-4',
  'starter-5',
  'starter-6',
]);
