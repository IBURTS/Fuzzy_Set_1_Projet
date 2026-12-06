import { personalityQuestions } from './personalityQuestions'
import type { RecommendationRequest } from '../types/recommendation'

// Reference responses taken directly from the four original synthetic
// Personality Test scenarios in Sillage_fuzzy_model.ipynb (cell 19).
// This badge classifier is separate from the Mamdani destination model.
const referenceProfiles = {
  "Adventure Lover": {
    "t1": 4,
    "t2": 35,
    "t3": "Local life",
    "t4": 15,
    "t5": 2,
    "t7": 6,
    "t8": 4,
    "t9": 4,
    "t10": 4,
    "t11": 4,
    "t12": 90,
    "t13": 90,
    "t14": 7,
    "t15": "A combination of both",
    "t16": 75,
    "t17": 6,
    "t18": 4,
    "t19": 6,
    "t20": 6,
    "t21": 3,
    "t22": "Cool",
    "t23": 6,
    "t24": 7,
    "t25": 65,
    "t26": 4,
    "t27": "No preference",
    "t28": 4,
    "t29": 4
  },
  "Relaxation Lover": {
    "t1": 4,
    "t2": 40,
    "t3": "Combination",
    "t4": 85,
    "t5": 1,
    "t7": 2,
    "t8": 2,
    "t9": 4,
    "t10": 4,
    "t11": 4,
    "t12": 25,
    "t13": 80,
    "t14": 1,
    "t15": "A combination of both",
    "t16": 50,
    "t17": 2,
    "t18": 4,
    "t19": 6,
    "t20": 6,
    "t21": 7,
    "t22": "Warm",
    "t23": 2,
    "t24": 1,
    "t25": 20,
    "t26": 4,
    "t27": "No preference",
    "t28": 4,
    "t29": 4
  },
  "Food Explorer": {
    "t1": 4,
    "t2": 95,
    "t3": "Local life",
    "t4": 35,
    "t5": 4,
    "t7": 4,
    "t8": 4,
    "t9": 4,
    "t10": 4,
    "t11": 6,
    "t12": 75,
    "t13": 45,
    "t14": 5,
    "t15": "A combination of both",
    "t16": 75,
    "t17": 5,
    "t18": 5,
    "t19": 6,
    "t20": 6,
    "t21": 4,
    "t22": "Warm",
    "t23": 4,
    "t24": 3,
    "t25": 80,
    "t26": 4,
    "t27": "No preference",
    "t28": 4,
    "t29": 4
  },
  "Balanced Traveler": {
    "t1": 4,
    "t2": 50,
    "t3": "Combination",
    "t4": 50,
    "t5": 4,
    "t7": 4,
    "t8": 4,
    "t9": 4,
    "t10": 4,
    "t11": 4,
    "t12": 50,
    "t13": 50,
    "t14": 4,
    "t15": "A combination of both",
    "t16": 50,
    "t17": 4,
    "t18": 4,
    "t19": 6,
    "t20": 6,
    "t21": 4,
    "t22": "Mild",
    "t23": 4,
    "t24": 4,
    "t25": 50,
    "t26": 4,
    "t27": "No preference",
    "t28": 4,
    "t29": 4
  }
} as const

type BadgeName = keyof typeof referenceProfiles

type Badge = {
  name: BadgeName
  color: string
  description: string
  note: string
}

const badgeMetadata: Record<BadgeName, Pick<Badge, 'color' | 'description'>> = {
  'Adventure Lover': {
    color: '#407064',
    description: 'You enjoy active trips, nature, and unexpected experiences.'
  },
  'Relaxation Lover': {
    color: '#658b91',
    description: 'You prefer restful journeys, comfort, and an unhurried pace.'
  },
  'Food Explorer': {
    color: '#a85d40',
    description: 'You love discovering destinations through food and local culture.'
  },
  'Balanced Traveler': {
    color: '#56775c',
    description: 'Your interests span several kinds of travel experiences.'
  }
}

/**
 * Assign the nearest synthetic traveler profile from the notebook.
 * Each of the 28 questions contributes equally to the distance:
 * - numerical answers: absolute distance / scale width
 * - categorical answers: 0 for exact match, 1 otherwise
 * Ties keep the order of the four notebook reference profiles.
 * This heuristic is not part of Mamdani inference or a validated diagnosis.
 */
export function classifyTravellerBadge(
  answers: RecommendationRequest['personality']
): Badge | null {
  if (!personalityQuestions.every(question => answers[question.id] !== undefined && answers[question.id] !== null)) {
    return null
  }

  let bestName: BadgeName | null = null
  let bestDistance = Number.POSITIVE_INFINITY

  for (const name of Object.keys(referenceProfiles) as BadgeName[]) {
    const reference: Record<string, number | string> = referenceProfiles[name]
    let totalDistance = 0

    for (const question of personalityQuestions) {
      const actual = answers[question.id]
      const expected = reference[question.id]

      if (question.type === 'single_choice') {
        if (typeof actual !== 'string' || typeof expected !== 'string') return null
        totalDistance += actual.trim().toLowerCase() === expected.trim().toLowerCase() ? 0 : 1
      } else {
        if (typeof actual !== 'number' || typeof expected !== 'number' || !Number.isFinite(actual)) return null
        const min = question.type === 'scale_7' ? 1 : 0
        const max = question.type === 'scale_7' ? 7 : 100
        if (actual < min || actual > max) return null
        totalDistance += Math.abs(actual - expected) / (max - min)
      }
    }

    if (totalDistance < bestDistance) {
      bestDistance = totalDistance
      bestName = name
    }
  }

  if (bestName === null) return null
  const metadata = badgeMetadata[bestName]
  const similarity = Math.round((1 - bestDistance / personalityQuestions.length) * 100)

  return {
    name: bestName,
    ...metadata,
    note: `${similarity}% similarity to the reference profile`
  }
}
