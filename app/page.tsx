"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { ConfettiLayer } from "@/components/confetti-layer"
import { CreditsScreen } from "@/components/credits-screen"
import { IntroScreen } from "@/components/intro-screen"
import { HomeScreen } from "@/components/home-screen"
import { CalibrationMap } from "@/components/calibration-map"
import { LevelScreen } from "@/components/level-screen"
import { minuPoses, TESTING_UNLOCK_ALL_LEVELS, type Level } from "@/lib/minu-config"
import {
  clearCompletedLevels,
  getUnlockedLevel,
  isAllLevelsComplete,
  loadCompletedLevels,
  saveCompletedLevels,
} from "@/lib/progress"
import {
  playFanfare,
  setSoundEnabled,
  setSFXVolume,
  getSFXVolume,
  setVoiceVolume,
  getVoiceVolume,
  playNarratorFile,
  resetWelcomeSession,
} from "@/lib/audio"

type Screen = "intro" | "home" | "map" | "level" | "credits"

export default function Page() {
  const [screen, setScreen] = useState<Screen>("intro")
  const [activeLevel, setActiveLevel] = useState<Level | null>(null)
  const [completed, setCompleted] = useState<number[]>([])
  const [progressHydrated, setProgressHydrated] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const [sfxVolume, setSfxVolume] = useState(() => Math.round(getSFXVolume() * 100))
  const [voiceVolume, setVoiceVolumeState] = useState(() => Math.round(getVoiceVolume() * 100))
  const [celebrating, setCelebrating] = useState(false)
  /** Which planet the map focuses on — persists across level complete / back navigation. */
  const [mapFocusLevelId, setMapFocusLevelId] = useState(1)

  const unlockedLevel = TESTING_UNLOCK_ALL_LEVELS ? 5 : getUnlockedLevel(completed)

  useEffect(() => {
    setCompleted(loadCompletedLevels())
    setProgressHydrated(true)
  }, [])

  useEffect(() => {
    if (!progressHydrated) return
    saveCompletedLevels(completed)
  }, [completed, progressHydrated])

  // Sync sound toggle with audio module
  useEffect(() => {
    setSoundEnabled(soundOn)
  }, [soundOn])

  function handleComplete(levelId: number) {
    const nextCompleted = completed.includes(levelId) ? completed : [...completed, levelId]
    setCompleted(nextCompleted)
    setCelebrating(true)
    playFanfare()

    const allDone = isAllLevelsComplete(nextCompleted)
    const narratorFile = allDone ? "narrator_all_complete.mp3" : "narrator_level_complete.mp3"

    let finished = false
    const finishCelebration = () => {
      if (finished) return
      finished = true
      setCelebrating(false)
      if (allDone) {
        setScreen("credits")
      } else {
        setMapFocusLevelId(levelId)
        setScreen("map")
      }
    }

    // Wait for narrator to finish — never cut off mid-sentence
    playNarratorFile(narratorFile, { onEnd: finishCelebration })
    // Safety net if the file is missing or playback fails
    setTimeout(finishCelebration, 15000)
  }

  return (
    <>
      <ConfettiLayer />
      {screen === "intro" && <IntroScreen onFinish={() => setScreen("home")} />}

      {screen === "home" && (
        <HomeScreen
          onPlay={() => setScreen("map")}
          onWatchIntro={() => setScreen("intro")}
          soundOn={soundOn}
          onToggleSound={() => setSoundOn((s) => !s)}
          onResetProgress={() => {
            setCompleted([])
            clearCompletedLevels()
            setMapFocusLevelId(1)
            resetWelcomeSession()
          }}
          sfxVolume={sfxVolume}
          onSFXVolumeChange={(v) => {
            setSfxVolume(v)
            setSFXVolume(v / 100)
          }}
          voiceVolume={voiceVolume}
          onVoiceVolumeChange={(v) => {
            setVoiceVolumeState(v)
            setVoiceVolume(v / 100)
          }}
        />
      )}

      {screen === "map" && (
        <CalibrationMap
          unlockedLevel={unlockedLevel}
          completed={completed}
          focusLevelId={mapFocusLevelId}
          onFocusChange={setMapFocusLevelId}
          onBack={() => setScreen("home")}
          onSelectLevel={(level) => {
            if (level.id > unlockedLevel) return
            setMapFocusLevelId(level.id)
            setActiveLevel(level)
            setScreen("level")
          }}
        />
      )}

      {screen === "level" && activeLevel && (
        <LevelScreen
          level={activeLevel}
          onBack={() => {
            setMapFocusLevelId(activeLevel.id)
            setScreen("map")
          }}
          onComplete={handleComplete}
        />
      )}

      {screen === "credits" && <CreditsScreen onHome={() => setScreen("home")} />}

      {/* Celebration overlay */}
      {celebrating && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm">
          <Image
            src={minuPoses.celebrating || "/placeholder.svg"}
            alt="Minu celebrating"
            width={240}
            height={240}
            className="animate-pop-in drop-shadow-2xl"
          />
          <p className="font-heading mt-4 text-2xl font-bold text-accent text-balance md:text-3xl">
            Great job! Glasses calibrated!
          </p>
        </div>
      )}
    </>
  )
}