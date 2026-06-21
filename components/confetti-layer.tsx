"use client"

import { useCallback, useEffect, useState } from "react"
import { subscribeConfetti } from "@/lib/confetti"

type ParticleShape = "square" | "circle" | "strip"

type Particle = {
  id: number
  x: number
  y: number
  color: string
  rotation: number
  delay: number
  tx: number
  ty: number
  size: number
  shape: ParticleShape
}

const COLORS = [
  "#e8c547",
  "#7ec8e3",
  "#f472b6",
  "#34d399",
  "#a78bfa",
  "#fb923c",
  "#f87171",
  "#fde68a",
]

const SHAPES: ParticleShape[] = ["square", "circle", "strip"]

function createBurst(count = 36): Particle[] {
  const baseId = Date.now()
  return Array.from({ length: count }, (_, i) => {
    const angle = Math.random() * Math.PI * 2
    const velocity = 70 + Math.random() * 130
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)] ?? "square"

    return {
      id: baseId + i,
      x: 30 + Math.random() * 40,
      y: 28 + Math.random() * 18,
      color: COLORS[Math.floor(Math.random() * COLORS.length)] ?? COLORS[0],
      rotation: Math.random() * 360,
      delay: Math.random() * 0.12,
      tx: Math.cos(angle) * velocity,
      ty: Math.sin(angle) * velocity * 0.65 + 90,
      size: 5 + Math.random() * 7,
      shape,
    }
  })
}

export function ConfettiLayer() {
  const [particles, setParticles] = useState<Particle[]>([])

  const burst = useCallback(() => {
    const batch = createBurst()
    setParticles((prev) => [...prev, ...batch])

    const ids = new Set(batch.map((p) => p.id))
    window.setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)))
    }, 1600)
  }, [])

  useEffect(() => subscribeConfetti(burst), [burst])

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
      aria-hidden
    >
      {particles.map((p) => (
        <span
          key={p.id}
          className="confetti-particle absolute"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.shape === "strip" ? p.size * 0.35 : p.size,
            height: p.shape === "strip" ? p.size * 1.7 : p.size,
            backgroundColor: p.color,
            borderRadius:
              p.shape === "circle" ? "50%" : p.shape === "strip" ? "2px" : "1px",
            animationDelay: `${p.delay}s`,
            // CSS custom properties for burst trajectory
            ["--confetti-tx" as string]: `${p.tx}px`,
            ["--confetti-ty" as string]: `${p.ty}px`,
            ["--confetti-rot" as string]: `${p.rotation + 120 + Math.random() * 240}deg`,
          }}
        />
      ))}
    </div>
  )
}