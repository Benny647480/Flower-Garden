import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import World from './World'
import Overlay from './ui/Overlay'
import { REEL } from './night/tod'
import { ReelOverlay } from './night/Reel'

// Automatically choose a scene quality tier from device class and reported hardware.
const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.matchMedia('(pointer: coarse) and (hover: none)').matches
const memory = navigator.deviceMemory || 0
const cores = navigator.hardwareConcurrency || 0
const params = new URLSearchParams(window.location.search)
const isRender = params.has('render')
const automaticQuality = isMobile || (memory > 0 && memory <= 4) || (cores > 0 && cores <= 4)
  ? 'low'
  : memory >= 8 && cores >= 8
    ? 'high'
    : 'medium'
const requestedQuality = params.get('q')
const quality = ['low', 'medium', 'high'].includes(requestedQuality) ? requestedQuality : automaticQuality
const qualityDpr = quality === 'low' ? 1 : quality === 'medium' ? 1.5 : 2
const lowEndDevice = (memory > 0 && memory <= 4) || (cores > 0 && cores <= 4)
const hardwareDpr = isRender ? 2 : isMobile ? 1.15 : lowEndDevice ? 1.25 : 1.75
const maxDpr = Math.min(qualityDpr, hardwareDpr)
const pixelBudget = isRender ? 12000000 : isMobile ? 2400000 : lowEndDevice ? 4500000 : 7000000
const initialDpr = Math.max(0.7, Math.min(window.devicePixelRatio || 1, maxDpr, Math.sqrt(pixelBudget / (window.innerWidth * window.innerHeight))))

export default function App() {
  return (
    <>
      <div style={{ position: 'fixed', inset: 0 }}>
      <Canvas
        frameloop={REEL ? 'never' : 'always'}
        shadows
        dpr={[0.7, initialDpr]}
        gl={{ preserveDrawingBuffer: REEL, antialias: false, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
        camera={{ fov: 55, near: 0.05, far: 2000, position: [26, 46, 118] }}
      >
        <Suspense fallback={null}>
          <World quality={quality} maxDpr={maxDpr} pixelBudget={pixelBudget} />
        </Suspense>
      </Canvas>
      </div>
      {REEL ? <ReelOverlay /> : <Overlay />}
    </>
  )
}
