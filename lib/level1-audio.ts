import { playNarratorSrc, type NarratorPlaybackOptions } from "@/lib/audio"
import type { Level1Subject } from "@/lib/level1-brightness"

/** Level 1 narrator clips live in public/audio/level_1/ */
export const LEVEL1_AUDIO_BASE = "/audio/level_1"

export const LEVEL1_ROUND_MODE_AUDIO: Record<
  "dark_to_bright" | "bright_to_dark",
  string
> = {
  dark_to_bright: "narrator_level1_round_dark_to_bright.mp3",
  bright_to_dark: "narrator_level1_round_bright_to_dark.mp3",
}

/** One clip per quiz pool question (keyed by LEVEL1_QUIZ_POOL[].id). */
export const LEVEL1_QUIZ_QUESTION_AUDIO: Record<string, string> = {
  "which-brighter": "narrator_level1_quiz_brighter.mp3",
  "which-darker": "narrator_level1_quiz_darker.mp3",
  "brightest-number": "narrator_level1_quiz_brightest_number.mp3",
  "darkest-number": "narrator_level1_quiz_darkest_number.mp3",
  "slide-bright": "narrator_level1_quiz_hands_on_bright.mp3",
}

export function playLevel1Narrator(
  filename: string,
  options?: NarratorPlaybackOptions,
): void {
  playNarratorSrc(`${LEVEL1_AUDIO_BASE}/${filename}`, options)
}

/** Play a Level 1 clip, then run `next` only after it finishes. */
export function playLevel1Then(
  filename: string,
  next: () => void,
  fallbackMs = 20000,
): void {
  let done = false
  const finish = () => {
    if (done) return
    done = true
    next()
  }
  playLevel1Narrator(filename, { onEnd: finish })
  setTimeout(finish, fallbackMs)
}

export function playLevel1RevealForSubject(
  subject: Level1Subject,
  options?: NarratorPlaybackOptions,
): void {
  playLevel1Narrator(`narrator_level1_reveal_${subject}.mp3`, options)
}