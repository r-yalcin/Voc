// SM-2 Spaced Repetition Algorithm
// Based on SuperMemo 2 algorithm by Piotr Wozniak

import type { SM2Input, SM2Output } from '@/types';

/**
 * Quality ratings:
 * 0 - Complete blackout, no recall
 * 1 - Incorrect, but upon seeing the answer, it was recognized
 * 2 - Incorrect, but upon seeing the answer, it felt easy to recall
 * 3 - Correct, but with significant difficulty
 * 4 - Correct, after some hesitation
 * 5 - Perfect response, instant recall
 */

export function calculateSM2(input: SM2Input): SM2Output {
    const { quality, easeFactor, interval, repetitions } = input;

    let newEaseFactor = easeFactor;
    let newInterval = interval;
    let newRepetitions = repetitions;

    // If quality is below 3, reset repetitions
    if (quality < 3) {
        newRepetitions = 0;
        newInterval = 1;
    } else {
        // Correct response
        if (repetitions === 0) {
            newInterval = 1;
        } else if (repetitions === 1) {
            newInterval = 6;
        } else {
            newInterval = Math.round(interval * easeFactor);
        }
        newRepetitions = repetitions + 1;
    }

    // Update ease factor
    // EF' = EF + (0.1 - (5-q) * (0.08 + (5-q) * 0.02))
    newEaseFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));

    // Ease factor should never go below 1.3
    if (newEaseFactor < 1.3) {
        newEaseFactor = 1.3;
    }

    // Calculate next review date
    const nextReviewDate = new Date();
    nextReviewDate.setDate(nextReviewDate.getDate() + newInterval);

    return {
        easeFactor: Math.round(newEaseFactor * 100) / 100,
        interval: newInterval,
        repetitions: newRepetitions,
        nextReviewDate,
    };
}

/**
 * Convert user feedback to SM-2 quality rating
 */
export function feedbackToQuality(feedback: 'again' | 'hard' | 'good' | 'easy'): number {
    switch (feedback) {
        case 'again':
            return 1;
        case 'hard':
            return 3;
        case 'good':
            return 4;
        case 'easy':
            return 5;
        default:
            return 3;
    }
}

/**
 * Get cards due for review from a list of cards
 */
export function getDueCardsFromList<T extends { dueDate: Date | null }>(
    cards: T[],
    now: Date = new Date()
): T[] {
    return cards.filter(card => {
        if (card.dueDate === null) return true; // New cards are always due
        return card.dueDate <= now;
    });
}

/**
 * Sort cards by priority (due date, then new cards)
 */
export function sortByPriority<T extends { dueDate: Date | null; createdAt: Date }>(
    cards: T[]
): T[] {
    return [...cards].sort((a, b) => {
        // Due cards first
        if (a.dueDate && !b.dueDate) return -1;
        if (!a.dueDate && b.dueDate) return 1;

        // Sort by due date
        if (a.dueDate && b.dueDate) {
            return a.dueDate.getTime() - b.dueDate.getTime();
        }

        // New cards sorted by creation date
        return a.createdAt.getTime() - b.createdAt.getTime();
    });
}
