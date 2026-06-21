import type { QuizQuestion } from "@/lib/level-data"

export const L1_IMAGES = "/images/level1"

export type Level1Subject = "horse" | "cow" | "car"

export type BrightnessRoundMode = "dark_to_bright" | "bright_to_dark"

export type Level1Round = {
  subject: Level1Subject
  mode: BrightnessRoundMode
  /** Slider value the kid must reach */
  targetBrightness: number
  /** Starting slider value when the round loads */
  startBrightness: number
  /** Hidden silhouette used during slider activity (e.g. car_black.png) */
  silhouetteSrc: string
  /** Full-color reveal shown only after Check passes (e.g. car_black_reveal.png) */
  revealedSrc: string
  /** Kid-friendly on-screen instruction during the slider activity */
  instruction: string
  /** Shown on the Magic Reveal screen after Check passes */
  revealMessage: string
}

export const LEVEL1_ROUNDS_REQUIRED = 3
export const LEVEL1_BRIGHTNESS_TOLERANCE = 25
export const LEVEL1_QUIZ_PER_SESSION = 3
export const LEVEL1_QUIZ_PASS_PERCENT = 67

export function formatSubjectName(subject: Level1Subject): string {
  return subject.charAt(0).toUpperCase() + subject.slice(1)
}

export function subjectSilhouetteSrc(
  subject: Level1Subject,
  mode: BrightnessRoundMode,
): string {
  const variant = mode === "dark_to_bright" ? "black" : "white"
  return `${L1_IMAGES}/${subject}_${variant}.png`
}

export function subjectRevealedSrc(
  subject: Level1Subject,
  mode: BrightnessRoundMode,
): string {
  const variant = mode === "dark_to_bright" ? "black" : "white"
  return `${L1_IMAGES}/${subject}_${variant}_reveal.png`
}

const REVEAL_MESSAGES: Record<
  Level1Subject,
  Record<BrightnessRoundMode, string>
> = {
  horse: {
    dark_to_bright:
      "You lit up the hidden horse! Sliding brightness to 255 filled the shape with white light!",
    bright_to_dark:
      "You found the horse! Sliding down to zero let Minu see the horse in the bright picture!",
  },
  cow: {
    dark_to_bright:
      "Moo! You brightened the picture and uncovered a cow hiding in the dark!",
    bright_to_dark:
      "Moo! You dimmed the light and spotted a cow in the bright picture!",
  },
  car: {
    dark_to_bright:
      "Vroom! Turning up the brightness revealed a car hiding in the shadows!",
    bright_to_dark:
      "Vroom! You slid to zero and found a car waiting in the bright light!",
  },
}

function buildRound(subject: Level1Subject, mode: BrightnessRoundMode): Level1Round {
  const darkToBright = mode === "dark_to_bright"
  return {
    subject,
    mode,
    targetBrightness: darkToBright ? 255 : 0,
    startBrightness: darkToBright ? 0 : 255,
    silhouetteSrc: subjectSilhouetteSrc(subject, mode),
    revealedSrc: subjectRevealedSrc(subject, mode),
    instruction: darkToBright
      ? "It's so dark! Slide Brightness to the RIGHT → 255 to fill the middle with WHITE!"
      : "So bright! Slide Brightness to the LEFT → 0 to fill the middle with BLACK!",
    revealMessage: REVEAL_MESSAGES[subject][mode],
  }
}

/**
 * Three rounds: Horse (random mode), Cow (dark→bright), Car (bright→dark).
 */
export function getLevel1Rounds(): Level1Round[] {
  const horseMode: BrightnessRoundMode =
    Math.random() < 0.5 ? "dark_to_bright" : "bright_to_dark"

  return [
    buildRound("horse", horseMode),
    buildRound("cow", "dark_to_bright"),
    buildRound("car", "bright_to_dark"),
  ]
}

/** Solid grayscale fill for the transparent interior (0 = black, 255 = white). */
export function brightnessFillColor(value: number): string {
  const v = Math.round(Math.max(0, Math.min(255, value)))
  return `rgb(${v}, ${v}, ${v})`
}

export function brightnessAtTarget(
  value: number,
  target: number,
  tolerance = LEVEL1_BRIGHTNESS_TOLERANCE,
): boolean {
  return Math.abs(value - target) <= tolerance
}

export function roundModeNarratorFile(mode: BrightnessRoundMode): string {
  return mode === "dark_to_bright"
    ? "narrator_level1_round_dark_to_bright.mp3"
    : "narrator_level1_round_bright_to_dark.mp3"
}

export type Level1QuizPoolItem = QuizQuestion & { id: string }

/** Full pool — each quiz run picks LEVEL1_QUIZ_PER_SESSION at random. */
export const LEVEL1_QUIZ_POOL: Level1QuizPoolItem[] = [
  {
    id: "which-brighter",
    type: "visual_choice",
    question: "Which horse is BRIGHTER?",
    options: [
      {
        imageSrc: `${L1_IMAGES}/horse_black.png`,
        backgroundColor: "#ffffff",
        label: "Brighter horse",
        correct: true,
      },
      {
        imageSrc: `${L1_IMAGES}/horse_white.png`,
        backgroundColor: "#000000",
        label: "Darker horse",
        correct: false,
      },
    ],
  },
  {
    id: "which-darker",
    type: "visual_choice",
    question: "Which horse is DARKER?",
    options: [
      {
        imageSrc: `${L1_IMAGES}/horse_white.png`,
        backgroundColor: "#000000",
        label: "Darker horse",
        correct: true,
      },
      {
        imageSrc: `${L1_IMAGES}/horse_black.png`,
        backgroundColor: "#ffffff",
        label: "Brighter horse",
        correct: false,
      },
    ],
  },
  {
    id: "brightest-number",
    type: "text_choice",
    question: "Which number means FULL BRIGHT?",
    options: [
      { label: "255", correct: true },
      { label: "0", correct: false },
      { label: "128", correct: false },
    ],
  },
  {
    id: "darkest-number",
    type: "text_choice",
    question: "Which number means DARK (no light)?",
    options: [
      { label: "0", correct: true },
      { label: "255", correct: false },
      { label: "128", correct: false },
    ],
  },
  {
    id: "slide-bright",
    type: "hands_on",
    question: "Move the slider all the way to 255 — as BRIGHT as possible!",
    targetSliderValues: { brightness: 255 },
    tolerance: 30,
  },
]

function shuffleOptions<T extends { correct: boolean }>(options: T[]): T[] {
  const copy = [...options]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** Strip pool `id` and shuffle multiple-choice options per question. */
export function level1QuizToQuizQuestions(items: Level1QuizPoolItem[]): QuizQuestion[] {
  return items.map((item) => {
    if (item.type === "visual_choice") {
      return {
        type: "visual_choice",
        question: item.question,
        options: shuffleOptions(item.options),
      }
    }
    if (item.type === "text_choice") {
      return {
        type: "text_choice",
        question: item.question,
        options: shuffleOptions(item.options),
      }
    }
    return {
      type: "hands_on",
      question: item.question,
      targetSliderValues: item.targetSliderValues,
      tolerance: item.tolerance,
    }
  })
}

/** Pick `count` random quiz questions without repeats. */
export function getRandomLevel1QuizItems(
  count = LEVEL1_QUIZ_PER_SESSION,
): Level1QuizPoolItem[] {
  const pool = [...LEVEL1_QUIZ_POOL]
  const picked: Level1QuizPoolItem[] = []
  while (picked.length < count && pool.length > 0) {
    const index = Math.floor(Math.random() * pool.length)
    picked.push(pool.splice(index, 1)[0])
  }
  return picked
}

export function getRandomLevel1Quiz(count = LEVEL1_QUIZ_PER_SESSION): QuizQuestion[] {
  return level1QuizToQuizQuestions(getRandomLevel1QuizItems(count))
}

/** @deprecated Use getRandomLevel1Quiz() */
export const LEVEL1_QUIZ: QuizQuestion[] = LEVEL1_QUIZ_POOL.map(
  ({ id: _id, ...q }) => q,
)