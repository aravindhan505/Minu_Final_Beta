"use client"

import { useEffect } from "react"
import Image from "next/image"
import { Home, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Starfield } from "@/components/starfield"
import { minuPoses } from "@/lib/minu-config"
import { playClick, playFanfare, unlockAudioFromGesture } from "@/lib/audio"

type CreditsScreenProps = {
  onHome: () => void
}

export function CreditsScreen({ onHome }: CreditsScreenProps) {
  useEffect(() => {
    playFanfare()
  }, [])

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-background px-4 py-10">
      <Starfield count={100} />

      <div className="animate-pop-in relative z-10 flex max-w-xl flex-col items-center gap-6 text-center">
        <span className="font-heading inline-flex items-center gap-2 rounded-full bg-accent/20 px-4 py-1.5 text-xs font-bold text-accent uppercase sm:text-sm">
          <Sparkles className="size-4" />
          Mission Complete
        </span>

        <div className="relative">
          <div
            aria-hidden
            className="absolute inset-0 -z-10 mx-auto my-auto size-56 rounded-full bg-chart-2/30 blur-3xl"
          />
          <Image
            src={minuPoses.celebrating || "/placeholder.svg"}
            alt="Minu celebrating with fully calibrated glasses"
            width={240}
            height={240}
            priority
            className="animate-float drop-shadow-2xl"
          />
        </div>

        <div className="flex flex-col gap-3">
          <h1 className="font-heading text-3xl font-extrabold text-foreground text-balance sm:text-4xl">
            Minu&apos;s glasses are fully calibrated!
          </h1>
          <p className="text-lg font-semibold text-muted-foreground text-pretty sm:text-xl">
            She can see Earth properly now. Thank you for helping Minu and playing our game!
          </p>
        </div>

        <Button
          size="lg"
          onClick={() => {
            unlockAudioFromGesture()
            playClick()
            onHome()
          }}
          className="font-heading h-14 rounded-full px-8 text-lg font-extrabold shadow-lg shadow-primary/30"
        >
          <Home className="size-5" />
          Back to Home
        </Button>
      </div>
    </main>
  )
}