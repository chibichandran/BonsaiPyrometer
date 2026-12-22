import { describe, expect, it } from 'vitest';
import { TutorialObjectiveTracker } from '@/progression/TutorialObjectives';

describe('Phase 11: Level 1 Tutorial Objectives', () => {
  it('tracks 30 objectives and supports completion and skip', () => {
    const tracker = new TutorialObjectiveTracker();
    expect(tracker.getObjectives().length).toBe(30);
    tracker.complete('obj-1');
    expect(tracker.getCompletedCount()).toBe(1);
    tracker.skipTutorial();
    expect(tracker.isSkipped()).toBe(true);
  });
});
