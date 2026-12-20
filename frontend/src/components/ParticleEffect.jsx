import { useEffect, useState } from 'react'

export default function ParticleEffect({ x, y, color = '#ff6496', onComplete }) {
  const [particles, setParticles] = useState([])

  useEffect(() => {
    const newParticles = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      angle: (i * 360) / 8,
      distance: 0,
      opacity: 1,
    }))
    setParticles(newParticles)

    const timer = setTimeout(() => {
      onComplete?.()
    }, 600)

    return () => clearTimeout(timer)
  }, [onComplete])

  return (
    <div
      className="fixed pointer-events-none z-50"
      style={{ left: x, top: y }}
    >
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute w-1.5 h-1.5 rounded-full"
          style={{
            backgroundColor: color,
            animation: `particleExpand 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards`,
            transform: `rotate(${p.angle}deg)`,
          }}
        />
      ))}
      <style>{`
        @keyframes particleExpand {
          0% {
            transform: translate(0, 0) scale(1);
            opacity: 1;
          }
          100% {
            transform: translate(0, -40px) scale(0);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  )
}
