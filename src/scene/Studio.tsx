import { useMemo, useRef, type MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Html, Lightformer } from '@react-three/drei'
import * as THREE from 'three'

const pairs = [['#1d5fe8', '#7c6cf5'], ['#6a4fe0', '#9cc4ff'], ['#f47fa0', '#ffc4ad'], ['#2f80f6', '#b5dcff']]
const pins: [string, [number, number, number]][] = [['Ideas', [-1.8, 1.5, 1]], ['Script', [0, 2.15, 0]], ['Titles', [1.8, 1.35, 1]], ['Captions', [-.2, .55, 2.6]]]

// One wavy ribbon per tool: an open cylinder, rippled and colored along its angle
function ribbon(i: number) {
  const r = 2.6 - i * .23
  const g = new THREE.CylinderGeometry(r * 1.05, r * .9, .8, 128, 6, true)
  const p = g.attributes.position, colors = new Float32Array(p.count * 3)
  const [a, b] = pairs[i % 4].map(c => new THREE.Color(c)), c = new THREE.Color()
  for (let v = 0; v < p.count; v++) {
    const x = p.getX(v), y = p.getY(v), z = p.getZ(v), t = Math.atan2(x, z)
    const w = 1 + .09 * Math.sin(3 * t + i * 1.7)
    p.setXYZ(v, x * w, y + .22 * Math.sin(2 * t + i * 2.3), z * w)
    c.copy(a).lerp(b, .5 + .5 * Math.sin(t + i + y * 2)).toArray(colors, v * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}

function World({ scroll }: { scroll: MutableRefObject<number> }) {
  const portrait = useThree(s => s.size.width < s.size.height)
  const stack = useRef<THREE.Group>(null)
  const rings = useRef<(THREE.Mesh | null)[]>([])
  const labels = useRef<(HTMLDivElement | null)[]>([])
  const geos = useMemo(() => Array.from({ length: 8 }, (_, i) => ribbon(i)), [])
  useFrame(({ clock, pointer }, dt) => {
    const g = stack.current
    if (!g) return
    const s = scroll.current * 8, tool = Math.min(s, 1), a = Math.round(s) - 1
    const k = 1 - Math.exp(-Math.min(dt, .1) * 4)
    const to = (from: number, target: number) => from + (target - from) * k
    g.position.x = to(g.position.x, portrait || a < 0 ? 0 : a % 2 ? -2.5 : 2.5)
    g.position.y = to(g.position.y, portrait ? -.55 + tool * 1.3 : -1.45 + tool * .8)
    g.scale.setScalar(to(g.scale.x, portrait ? .55 : 1 - tool * .2))
    g.rotation.x = to(g.rotation.x, .3 + pointer.y * -.08)
    g.rotation.z = to(g.rotation.z, pointer.x * -.05)
    rings.current.forEach((m, i) => {
      if (!m) return
      m.position.y = to(m.position.y, i * (.2 + tool * .1) - .8 + (i === a ? .55 : 0))
      m.scale.setScalar(to(m.scale.x, i === a ? 1.14 : 1))
      m.rotation.y = clock.elapsedTime * (i % 2 ? .12 : -.1) + s * (.6 + i * .09)
    })
    labels.current.forEach(el => { if (el) el.style.opacity = s < .3 ? '1' : '0' })
  })
  return (
    <>
      <ambientLight intensity={.9} />
      <directionalLight position={[3, 6, 5]} intensity={1.4} />
      <Environment resolution={64}>
        <Lightformer position={[0, 4, 3]} scale={[8, 3, 1]} intensity={1.5} />
        <Lightformer position={[-5, 0, 2]} scale={4} color="#9db8ff" />
      </Environment>
      <group ref={stack} position={[0, -1.4, 0]}>
        {geos.map((geo, i) => (
          <mesh key={i} ref={m => { rings.current[i] = m }} geometry={geo}>
            <meshPhysicalMaterial vertexColors side={THREE.DoubleSide} roughness={.28} metalness={.1} clearcoat={1} />
          </mesh>
        ))}
        {pins.map(([text, pos], i) => (
          <Html key={text} position={pos} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
            <div ref={el => { labels.current[i] = el }} className="flex flex-col items-center transition-opacity">
              <span className="whitespace-nowrap rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-blue-700 shadow">{text}</span>
              <i className="h-7 w-px bg-white" /><i className="h-2 w-2 rounded-full bg-white shadow-[0_0_10px_#fff]" />
            </div>
          </Html>
        ))}
      </group>
    </>
  )
}

export default function Studio({ scroll, active }: { scroll: MutableRefObject<number>; active: boolean }) {
  const low = useMemo(() => window.innerWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4, [])
  return (
    <Canvas aria-hidden flat frameloop={active ? 'always' : 'never'} dpr={low ? 1 : [1, 1.5]} camera={{ position: [0, 0, 9], fov: 40 }}
      gl={{ antialias: true }} eventSource={document.body} eventPrefix="client">
      <World scroll={scroll} />
    </Canvas>
  )
}
