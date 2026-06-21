"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  HelpCircle,
  Sparkles,
  Sun,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { LevelSlider } from "@/components/ui/slider"
import { LevelQuiz } from "@/components/level-quiz"
import { Level5PartBridge } from "@/components/level-5-part-bridge"
import { MinuAvatar } from "@/components/minu-avatar"
import { MinuSpaceship } from "@/components/minu-spaceship"
import { Starfield } from "@/components/starfield"
import { playClick, playError, playFanfare } from "@/lib/audio"
import {
  LEVEL1_QUIZ_QUESTION_AUDIO,
  playLevel1Narrator,
  playLevel1RevealForSubject,
  playLevel1Then,
} from "@/lib/level1-audio"
import {
  LEVEL1_QUIZ_PASS_PERCENT,
  brightnessAtTarget,
  getRandomLevel1QuizItems,
  level1QuizToQuizQuestions,
  brightnessFillColor,
  formatSubjectName,
  getLevel1Rounds,
  roundModeNarratorFile,
  type Level1Round,
} from "@/lib/level1-brightness"
import type { LevelActivityProps } from "@/lib/level-data"
import type { MinuPose } from "@/lib/minu-config"
import { cn } from "@/lib/utils"

type Phase = "intro-bridge" | "activity" | "reveal" | "quiz-bridge" | "quiz"

const IDLE_REMINDER_MS = 30_000

/**
 * Activity preview — silhouette outline on top, solid B/W fill in transparent interior.
 * Slider 0 = black · Slider 255 = white. Reveal PNG only after Check passes.
 */
function BrightnessPreview({
  round,
  brightness,
}: {
  round: Level1Round
  brightness: number
}) {
  const fill = brightnessFillColor(brightness)
  const imageSizes = "(max-width: 640px) 100vw, 400px"
  const isBlackBg = round.mode === "dark_to_bright"

  const holeMaskStyle: React.CSSProperties = {
    WebkitMaskImage: `url(${round.silhouetteSrc}), linear-gradient(#fff, #fff)`,
    WebkitMaskComposite: "xor",
    WebkitMaskSize: "contain, cover",
    WebkitMaskRepeat: "no-repeat, no-repeat",
    WebkitMaskPosition: "center, center",
    maskImage: `url(${round.silhouetteSrc}), linear-gradient(#fff, #fff)`,
    maskComposite: "exclude",
    maskSize: "contain, cover",
    maskRepeat: "no-repeat, no-repeat",
    maskPosition: "center, center",
  }

  const valueBadge = (
    <div className="pointer-events-none absolute bottom-2 right-2 z-20 rounded-lg bg-black/70 px-2 py-1 font-mono text-xs font-bold text-chart-2">
      {brightness}
    </div>
  )

  return (
    <div
      className={cn(
        "relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-2xl border-2 border-primary/25 shadow-inner sm:max-w-md",
        isBlackBg ? "bg-black" : "bg-white",
      )}
    >
      <div
        className="absolute inset-0"
        style={{ ...holeMaskStyle, backgroundColor: fill }}
      />
      <Image
        src={round.silhouetteSrc}
        alt={
          isBlackBg
            ? `Hidden ${round.subject} — slide right to fill with white`
            : `Bright ${round.subject} — slide left to fill with black`
        }
        fill
        className="relative z-10 object-contain"
        sizes={imageSizes}
        priority
      />
      {valueBadge}
    </div>
  )
}

export default function Level1PixelsAndBrightness({
  onComplete,
  onBack,
}: LevelActivityProps) {
  const [phase, setPhase] = useState<Phase>("intro-bridge")
  const [runKey] = useState(() => Date.now())
  const [quizKey, setQuizKey] = useState(0)
  const [quizIntroDone, setQuizIntroDone] = useState(false)

  const rounds = useMemo(() => getLevel1Rounds(), [runKey])
  const quizPool = useMemo(() => getRandomLevel1QuizItems(), [runKey, quizKey])
  const quizQuestions = useMemo(() => level1QuizToQuizQuestions(quizPool), [quizPool])
  const [roundIndex, setRoundIndex] = useState(0)
  const round = rounds[roundIndex]

  const [brightness, setBrightness] = useState(round?.startBrightness ?? 0)
  const [statusText, setStatusText] = useState(
    "Use the brightness slider! Zero is dark, 255 is bright!",
  )
  const [minuPose, setMinuPose] = useState<MinuPose>("pointing")
  const [wobble, setWobble] = useState(false)
  const [sliderHighlighted, setSliderHighlighted] = useState(false)

  const roundNarratorPlayed = useRef(-1)
  const revealPlayedForSubject = useRef<string | null>(null)
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearIdleTimer = useCallback(() => {
    if (idleTimer.current) {
      clearTimeout(idleTimer.current)
      idleTimer.current = null
    }
  }, [])

  const scheduleIdleReminder = useCallback(() => {
    clearIdleTimer()
    if (phase !== "activity") return
    idleTimer.current = setTimeout(() => {
      playLevel1Narrator("narrator_level1_reminder.mp3")
    }, IDLE_REMINDER_MS)
  }, [phase, clearIdleTimer])

  useEffect(() => {
    if (!round || phase !== "activity") return
    setBrightness(round.startBrightness)
    setStatusText(round.instruction)
    setMinuPose("pointing")
    setSliderHighlighted(false)
    scheduleIdleReminder()
  }, [round, roundIndex, phase, scheduleIdleReminder])

  useEffect(() => {
    if (phase !== "activity" || !round) return

    if (roundNarratorPlayed.current === roundIndex) return
    roundNarratorPlayed.current = roundIndex

    playLevel1Narrator(roundModeNarratorFile(round.mode))
    scheduleIdleReminder()
  }, [phase, roundIndex, round, scheduleIdleReminder])

  useEffect(() => {
    if (phase !== "reveal" || !round) {
      revealPlayedForSubject.current = null
      return
    }
    const key = `${round.subject}-${roundIndex}`
    if (revealPlayedForSubject.current === key) return
    revealPlayedForSubject.current = key
    playLevel1RevealForSubject(round.subject)
  }, [phase, round, roundIndex])

  useEffect(() => () => clearIdleTimer(), [clearIdleTimer])

  const handleIntroBridgeReady = useCallback(() => {
    setPhase("activity")
  }, [])

  const handleQuizBridgeReady = useCallback(() => {
    setQuizIntroDone(true)
    setPhase("quiz")
  }, [])

  const handleQuizQuestionStart = useCallback(
    (questionIndex: number) => {
      const id = quizPool[questionIndex]?.id
      const clip = id ? LEVEL1_QUIZ_QUESTION_AUDIO[id] : undefined
      if (clip) playLevel1Narrator(clip)
    },
    [quizPool],
  )

  const handleQuizPass = useCallback(() => {
    playLevel1Narrator("narrator_level1_quiz_pass.mp3")
  }, [])

  const handleQuizFail = useCallback(() => {
    playLevel1Narrator("narrator_level1_quiz_fail.mp3")
  }, [])

  const handleSliderChange = useCallback(
    (_id: string, value: number) => {
      playClick()
      clearIdleTimer()
      setBrightness(value)
      setMinuPose("thinking")
      setSliderHighlighted(false)

      if (round && brightnessAtTarget(value, round.targetBrightness)) {
        setMinuPose("surprised")
        setStatusText("Perfect number! Tap the button to reveal the picture!")
      } else if (round) {
        setStatusText(round.instruction)
        setMinuPose("pointing")
      }

      scheduleIdleReminder()
    },
    [round, clearIdleTimer, scheduleIdleReminder],
  )

  const handleHint = useCallback(() => {
    playClick()
    clearIdleTimer()
    setSliderHighlighted(true)
    setMinuPose("thinking")
    playLevel1Narrator("narrator_level1_hint.mp3")
    if (round) {
      const arrow = round.mode === "dark_to_bright" ? "RIGHT → 255" : "LEFT → 0"
      setStatusText(`Hint: Slide the brightness slider ${arrow}!`)
    }
    setTimeout(() => setSliderHighlighted(false), 4500)
    scheduleIdleReminder()
  }, [round, clearIdleTimer, scheduleIdleReminder])

  const handleCheck = useCallback(() => {
    if (!round) return
    playClick()
    clearIdleTimer()

    if (brightnessAtTarget(brightness, round.targetBrightness)) {
      playFanfare()
      setMinuPose("celebrating")
      setStatusText("You did it! The picture is revealed!")
      playLevel1Then("narrator_level1_match_success.mp3", () => setPhase("reveal"))
      return
    }

    playError()
    setMinuPose("oops")
    setWobble(true)
    playLevel1Narrator("narrator_level1_match_miss.mp3")
    setStatusText(round.instruction)
    setTimeout(() => setWobble(false), 550)
    scheduleIdleReminder()
  }, [round, brightness, clearIdleTimer, scheduleIdleReminder])

  const handleRevealContinue = useCallback(() => {
    playClick()
    if (roundIndex < rounds.length - 1) {
      playLevel1Narrator("narrator_level1_reveal_continue.mp3")
      setRoundIndex((i) => i + 1)
      setPhase("activity")
      return
    }
    playLevel1Then("narrator_level1_all_rounds_done.mp3", () => setPhase("quiz-bridge"))
  }, [roundIndex, rounds.length])

  if (phase === "intro-bridge") {
    return (
      <Level5PartBridge
        key="l1-intro-bridge"
        levelBadge="Level 1 · Pixels and Brightness"
        partLabel="Welcome"
        title="Pixels and Brightness"
        tagline="Zero is dark, 255 is bright — use the slider to reveal three hidden pictures!"
        narratorFile="narrator_level1_intro.mp3"
        accentClass="border-chart-2/50 shadow-chart-2/25"
        minuPose="waving"
        playThen={playLevel1Then}
        onReady={handleIntroBridgeReady}
      />
    )
  }

  if (phase === "quiz-bridge") {
    return (
      <Level5PartBridge
        key="l1-quiz-bridge"
        levelBadge="Level 1 · Pixels and Brightness"
        partLabel="Final Challenge"
        title="Brightness Quiz"
        tagline="Three random questions from a pool of five — get 2 right to calibrate Minu's brightness lens!"
        narratorFile="narrator_level1_quiz_intro.mp3"
        accentClass="border-accent/50 shadow-accent/25"
        minuPose="thinking"
        playThen={playLevel1Then}
        onReady={handleQuizBridgeReady}
      />
    )
  }

  if (phase === "quiz") {
    return (
      <main className="relative flex h-dvh max-h-dvh flex-col overflow-hidden bg-background">
        <Starfield count={60} />
        <header className="relative z-10 flex shrink-0 items-center gap-3 border-b border-primary/20 px-4 py-3">
          <Button
            size="icon"
            variant="secondary"
            className="size-10 shrink-0 rounded-full"
            aria-label="Back to map"
            onClick={() => {
              playClick()
              onBack()
            }}
          >
            <ArrowLeft className="size-5" />
          </Button>
          <div className="min-w-0 flex-1">
            <p className="font-heading text-xs font-bold tracking-wide text-secondary uppercase">
              Level 1 Quiz · Brightness
            </p>
            <h1 className="font-heading text-lg font-extrabold text-foreground">
              Brightness Quiz!
            </h1>
          </div>
          <Sun className="size-6 shrink-0 text-chart-2" />
        </header>
        <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-lg flex-1 flex-col justify-center px-3 py-2">
          <LevelQuiz
            key={quizKey}
            questions={quizQuestions}
            compact
            hideOptionLabels
            passPercent={LEVEL1_QUIZ_PASS_PERCENT}
            questionNarratorEnabled={quizIntroDone}
            onQuestionStart={handleQuizQuestionStart}
            onPass={handleQuizPass}
            onQuizFail={handleQuizFail}
            successMessage="Wonderful! You understand brightness from 0 to 255!"
            onComplete={() => {
              playFanfare()
              onComplete()
            }}
            onBack={onBack}
            onFail={() => {
              playClick()
              setQuizKey((k) => k + 1)
            }}
          />
        </div>
      </main>
    )
  }

  if (phase === "reveal" && round) {
    return (
      <main className="relative flex h-dvh max-h-dvh flex-col items-center justify-center overflow-hidden bg-background px-4">
        <Starfield count={60} />
        <div className="relative z-10 flex max-w-sm flex-col items-center gap-4 rounded-3xl border-2 border-chart-2/50 bg-card/90 p-5 text-center shadow-xl sm:gap-5 sm:p-7">
          <span className="font-heading rounded-full bg-chart-2/20 px-3 py-1 text-[10px] font-bold text-chart-2 uppercase sm:text-xs">
            Brightness Reveal!
          </span>
          <h2 className="font-heading text-xl font-extrabold text-foreground sm:text-2xl">
            It&apos;s a {formatSubjectName(round.subject)}!
          </h2>
          <div className="relative size-40 sm:size-44">
            <Image
              src={round.revealedSrc}
              alt={formatSubjectName(round.subject)}
              fill
              className="animate-pop-in object-contain drop-shadow-lg"
              sizes="176px"
              priority
            />
          </div>
          <p className="font-heading text-xs font-bold leading-relaxed text-muted-foreground sm:text-sm">
            {round.revealMessage}
          </p>
          <MinuAvatar pose="celebrating" size={100} />
          <Button
            onClick={handleRevealContinue}
            className="font-heading gap-2 rounded-full px-6 text-sm font-extrabold sm:px-8"
          >
            {roundIndex < rounds.length - 1 ? (
              <>
                Next Picture <ArrowRight className="size-4" />
              </>
            ) : (
              <>
                Final Quiz <Sparkles className="size-4" />
              </>
            )}
          </Button>
        </div>
      </main>
    )
  }

  if (!round) return null

  return (
    <main className="relative flex h-dvh max-h-dvh flex-col overflow-hidden bg-background">
      <Starfield count={60} />

      <header className="relative z-10 flex shrink-0 items-center gap-2 border-b border-primary/15 px-3 py-2 sm:px-4">
        <Button
          size="icon"
          variant="secondary"
          className="size-9 shrink-0 rounded-full"
          aria-label="Back to map"
          onClick={() => {
            playClick()
            onBack()
          }}
        >
          <ArrowLeft className="size-5" />
        </Button>
        <div className="min-w-0 flex-1">
          <p className="font-heading flex items-center gap-1 text-[10px] font-bold text-secondary uppercase sm:text-xs">
            <Sun className="size-3" />
            Level 1 · Pixels and Brightness · Round {roundIndex + 1}/{rounds.length}
          </p>
          <h1 className="font-heading truncate text-sm font-extrabold sm:text-lg">
            {formatSubjectName(round.subject)} Mystery
          </h1>
        </div>
        <MinuSpaceship size={60} className="sm:hidden" />
        <MinuSpaceship size={76} className="hidden sm:block" />
      </header>

      <div className="relative z-10 grid min-h-0 flex-1 grid-cols-1 gap-2 overflow-hidden px-2 py-2 sm:gap-3 sm:px-4 md:grid-cols-12 md:py-3">
        <section className="flex min-h-0 flex-col gap-1.5 md:col-span-5">
          <div className="shrink-0 rounded-xl border border-primary/30 bg-card/70 px-3 py-2">
            <p className="font-heading text-[11px] font-bold leading-snug text-foreground sm:text-sm">
              {statusText}
            </p>
          </div>
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl border border-border/60 bg-card/40 p-1.5 sm:gap-1.5 sm:p-2">
            <MinuAvatar pose={minuPose} size={180} className="shrink-0 sm:hidden" />
            <MinuAvatar pose={minuPose} size={240} className="hidden shrink-0 sm:block" />
            <div className="flex w-full flex-col gap-2 px-1">
              <LevelSlider
                id="brightness"
                label="Brightness"
                min={0}
                max={255}
                value={brightness}
                color="#e8c547"
                highlighted={sliderHighlighted}
                onChange={handleSliderChange}
              />
              <div className="flex justify-between px-1 font-mono text-[10px] font-bold text-muted-foreground">
                <span>0 · dark</span>
                <span>255 · bright</span>
              </div>
            </div>
            <div className="flex w-full gap-2">
              <Button
                variant="secondary"
                className="font-heading h-10 flex-1 gap-1 rounded-xl text-xs font-bold"
                onClick={handleHint}
              >
                <HelpCircle className="size-4" />
                Hint
              </Button>
              <Button
                className={cn(
                  "font-heading h-10 flex-1 gap-1 rounded-xl text-xs font-extrabold",
                  wobble && "animate-shake",
                )}
                onClick={handleCheck}
              >
                <Check className="size-4" />
                Check
              </Button>
            </div>
          </div>
        </section>

        <section className="flex min-h-0 items-center justify-center md:col-span-7">
          <BrightnessPreview round={round} brightness={brightness} />
        </section>
      </div>
    </main>
  )
}