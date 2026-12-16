import { useMemo, useRef, type MutableRefObject, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Float, Lightformer, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

type V = [number, number, number]
// [kind, geometry args, position, rotation, glows]
type Part = [string, number[], V, V?, boolean?]
const Z: V = [0, 0, 0]
const bar = (w: number, y: number, x = 0, glow = false): Part => ['box', [w, .22, .2], [x, y, .15], Z, glow]
// One sculpture per tool, in the order of tools.ts
const shapes: Part[][] = [
  [bar(2.8, .7, 0, true), bar(2.2, .15, -.3), bar(2.5, -.4, -.15), bar(1.6, -.95, -.6)],
  [['box', [2.1, 2.7, .12], Z], bar(1.3, .8, -.15, true), bar(1.5, .25), bar(1.5, -.25), bar(1, -.75, -.25)],
  [['oct', [.85], [-.6, .4, 0], Z, true], ['oct', [.6], [.8, -.2, .4]], ['oct', [.4], [.1, -1, -.3], Z, true]],
  [...[-.5, .5].map((x): Part => ['box', [.3, 2.6, .3], [x, 0, 0], [0, 0, -.2], true]), ...[-.45, .45].map((y): Part => ['box', [2.4, .3, .3], [0, y, 0]])],
  [['box', [3.2, 1.8, .15], Z], ['cone', [.55, .8, 3], [.1, 0, .4], [0, 0, -Math.PI / 2], true]],
  [['box', [2.6, 1.6, .3], [0, -.3, 0]], ['box', [2.6, .4, .32], [-.08, .9, 0], [0, 0, .2], true], bar(1.8, -.3, 0, true)],
  [['box', [2.4, 2.4, .4], Z], ['torus', [.65, .14, 12, 48], [0, 0, .3], Z, true], ['sphere', [.14, 16, 16], [.75, .75, .3], Z, true]],
  [['sphere', [1, 32, 32], [0, .35, 0], Z, true], ['cyl', [.45, .4, .7, 24], [0, -.85, 0]], ['torus', [1.5, .05, 8, 64], [0, .35, 0], [1.2, 0, 0]]],
]
const GAP = 10
const tones = ['#e8b75a', '#cfd8ea', '#4f7cff']
const tone = (i: number) => tones[Math.floor(i / 3) % 3]

function Mesh({ part: [k, a, p, r, glow], color }: { part: Part; color: string }) {
  const g = a as any
  return (
    <mesh position={p} rotation={r}>
      {k === 'box' ? <boxGeometry args={g} /> : k === 'sphere' ? <sphereGeometry args={g} /> : k === 'torus' ? <torusGeometry args={g} />
        : k === 'cone' ? <coneGeometry args={g} /> : k === 'cyl' ? <cylinderGeometry args={g} /> : <octahedronGeometry args={g} />}
      <meshStandardMaterial color={glow ? color : '#9aa6c0'} emissive={glow ? color : '#000'} emissiveIntensity={glow ? .55 : 0} metalness={.85} roughness={.22} />
    </mesh>
  )
}

function Spin({ children, speed = .35 }: { children: ReactNode; speed?: number }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.y = Math.sin(clock.elapsedTime * speed) * .6 })
  return <group ref={ref}>{children}</group>
}

function World({ scroll, low }: { scroll: MutableRefObject<number>; low: boolean }) {
  const portrait = useThree(s => s.size.width < s.size.height)
  const light = useRef<THREE.PointLight>(null)
  const colors = useMemo(() => tones.map(c => new THREE.Color(c)), [])
  useFrame(({ camera, pointer }, dt) => {
    const s = scroll.current * shapes.length
    const k = 1 - Math.exp(-Math.min(dt, .1) * 4)
    camera.position.z += (8 - s * GAP - camera.position.z) * k
    camera.position.x += (pointer.x * .4 - camera.position.x) * k
    camera.position.y += (pointer.y * .25 - camera.position.y) * k
    camera.rotation.z = Math.sin(s * Math.PI) * .025
    const t = Math.min(s / 3, 1.999), i = Math.floor(t)
    light.current?.color.copy(colors[i]).lerp(colors[i + 1], t - i)
    light.current?.position.set(0, 2, camera.position.z - 5)
  })
  return (
    <>
      <color attach="background" args={['#05070d']} />
      <fog attach="fog" args={['#05070d', 9, 30]} />
      <ambientLight intensity={.25} />
      <pointLight ref={light} intensity={60} distance={25} />
      <Environment resolution={64}>
        <Lightformer position={[0, 4, 2]} scale={[8, 2, 1]} intensity={2} />
        <Lightformer position={[-5, 0, 2]} scale={4} color="#4f7cff" intensity={2} />
        <Lightformer position={[5, -1, 2]} scale={4} color="#e8b75a" intensity={2} />
      </Environment>
      {Array.from({ length: shapes.length + 1 }, (_, i) => (
        <mesh key={i} position={[0, 0, -i * GAP - 4]} rotation={[0, 0, i * .4]}>
          <torusGeometry args={[6.5, .025, 6, low ? 6 : 8]} />
          <meshBasicMaterial color={tone(i)} toneMapped={false} />
        </mesh>
      ))}
      {[[-6, 2.5, -2], [6, -2, -3], [-4, -3, 0], [4.5, 3, -1], [0, 4, -6]].map((p, i) => (
        <Float key={i} speed={1.5} rotationIntensity={1.5} position={p as V}>
          <Mesh color={tones[i % 3]} part={[i % 2 ? 'oct' : 'torus', i % 2 ? [.7] : [.6, .16, 12, 40], Z, Z, i > 2]} />
        </Float>
      ))}
      {shapes.map((parts, i) => (
        <group key={i} position={[portrait ? 0 : i % 2 ? -2.8 : 2.8, portrait ? 1.3 : 0, -(i + 1) * GAP]} scale={portrait ? .65 : 1}>
          <Float speed={2} floatIntensity={.6}><Spin speed={.3 + i * .02}>{parts.map((p, j) => <Mesh key={j} part={p} color={tone(i)} />)}</Spin></Float>
        </group>
      ))}
      {[0, 1, 2, 3].map(i => <Sparkles key={i} count={low ? 25 : 90} scale={[14, 9, 24]} position={[0, 0, -i * 24]} size={3} speed={.3} color={tones[i % 3]} />)}
    </>
  )
}

export default function Studio({ scroll, active }: { scroll: MutableRefObject<number>; active: boolean }) {
  const low = useMemo(() => window.innerWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4, [])
  return (
    <Canvas aria-hidden frameloop={active ? 'always' : 'never'} dpr={low ? 1 : [1, 1.5]} camera={{ position: [0, 0, 8], fov: 50 }}
      gl={{ antialias: !low, powerPreference: 'high-performance' }} eventSource={document.body} eventPrefix="client">
      <World scroll={scroll} low={low} />
    </Canvas>
  )
}
