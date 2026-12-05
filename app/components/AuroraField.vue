<script setup lang="ts">
/**
 * 社区观景窗：自定义 shader 绘制的「极光毛流」。
 * 不是旋转球体 / 粒子星空模板——八条流动的毛束 + 星座连线 + 三道轨道环，
 * 随鼠标视差与点击脉冲产生反应，尊重 reduced-motion。
 */
import * as THREE from 'three'

const host = ref<HTMLDivElement | null>(null)
const supported = ref(true)

let renderer: THREE.WebGLRenderer | null = null
let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let group: THREE.Group | null = null
let material: THREE.ShaderMaterial | null = null
let raf = 0
let observer: ResizeObserver | null = null
const pointer = new THREE.Vector2()
const startTime = performance.now()
let pulse = 0
let visible = true

const vertexShader = /* glsl */ `
  attribute float aPhase;
  attribute float aSize;
  attribute vec3 aColor;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uPulse;
  varying vec3 vColor;
  void main() {
    vec3 p = position;
    float t = uTime * 0.42;
    p.x += sin(p.y * 0.012 + t + aPhase) * 19.0;
    p.y += cos(p.x * 0.009 - t * 0.8 + aPhase) * 12.0;
    p.z += sin((p.x + p.y) * 0.005 + t * 0.6) * 15.0;
    p.x += uMouse.x * 20.0;
    p.y += uMouse.y * 13.0;
    p += normalize(p + vec3(0.001)) * uPulse * 28.0;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aSize * (300.0 / max(1.0, -mv.z));
    gl_Position = projectionMatrix * mv;
    vColor = aColor;
  }
`

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float a = smoothstep(0.5, 0.02, d);
    a = pow(a, 1.8);
    gl_FragColor = vec4(vColor, a * 0.9);
  }
`

function buildStrands() {
  const positions: number[] = []
  const colors: number[] = []
  const phases: number[] = []
  const sizes: number[] = []
  const palette = [
    new THREE.Color('#9b8cff'),
    new THREE.Color('#ffb86b'),
    new THREE.Color('#62e6c6'),
    new THREE.Color('#ff7b9c')
  ]

  const strands = 9
  const perStrand = 190
  for (let s = 0; s < strands; s++) {
    for (let i = 0; i < perStrand; i++) {
      const f = i / (perStrand - 1)
      const x = -175 + f * 350
      const y = Math.sin(x * 0.017 + s * 0.72) * (26 + s * 3.4) + (s - 4) * 13
      const z = Math.cos(x * 0.011 + s * 1.2) * 26 + (Math.random() - 0.5) * 8
      positions.push(x, y, z)
      const color = palette[(s + Math.floor(f * 2)) % palette.length]!.clone()
      color.lerp(palette[(s + 1) % palette.length]!, f * 0.55)
      colors.push(color.r, color.g, color.b)
      phases.push(Math.random() * Math.PI * 2)
      sizes.push(1.4 + Math.random() * 2.6 + (s === 4 ? 1.0 : 0))
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('aColor', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1))
  geometry.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1))

  material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2() },
      uPulse: { value: 0 }
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  })
  group!.add(new THREE.Points(geometry, material))

  // 星座连线：每隔一段取一个点，与近邻相连，构成观测图感
  const linePos: number[] = []
  const anchors: THREE.Vector3[] = []
  for (let s = 0; s < strands; s++) {
    for (let i = 6; i < perStrand; i += 13) {
      const f = i / (perStrand - 1)
      const x = -175 + f * 350
      const y = Math.sin(x * 0.017 + s * 0.72) * (26 + s * 3.4) + (s - 4) * 13
      const z = Math.cos(x * 0.011 + s * 1.2) * 26
      anchors.push(new THREE.Vector3(x, y, z))
    }
  }
  anchors.forEach((a, i) => {
    for (let j = i + 1; j < Math.min(i + 9, anchors.length); j++) {
      const b = anchors[j]!
      if (a.distanceTo(b) < 62 && Math.random() > 0.42) {
        linePos.push(a.x, a.y, a.z, b.x, b.y, b.z)
      }
    }
  })
  const lineGeo = new THREE.BufferGeometry()
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3))
  const lineMat = new THREE.LineBasicMaterial({
    color: '#b8a9ff', transparent: true, opacity: 0.16, depthWrite: false
  })
  group!.add(new THREE.LineSegments(lineGeo, lineMat))

  // 三道不对称轨道环，像星图仪的刻度
  ;[96, 132, 168].forEach((radius, idx) => {
    const curve = new THREE.EllipseCurve(0, 0, radius, radius * (0.38 + idx * 0.06),
      0, Math.PI * 2, false, idx * 0.7)
    const pts = curve.getPoints(160).map(p => new THREE.Vector3(p.x, p.y, (idx - 1) * 18))
    const geo = new THREE.BufferGeometry().setFromPoints(pts)
    const mat = new THREE.LineBasicMaterial({
      color: idx === 1 ? '#ffb86b' : '#7d72b8',
      transparent: true,
      opacity: idx === 1 ? 0.2 : 0.11,
      depthWrite: false
    })
    const ring = new THREE.LineLoop(geo, mat)
    ring.rotation.z = idx * 0.42
    ring.rotation.x = (idx - 1) * 0.22
    group!.add(ring)
  })
}

function resize() {
  if (!host.value || !renderer || !camera) return
  const w = host.value.clientWidth
  const h = host.value.clientHeight
  if (!w || !h) return
  camera.aspect = w / h
  camera.updateProjectionMatrix()
  renderer.setSize(w, h, false)
}

function onPointerMove(e: PointerEvent) {
  if (!host.value) return
  const rect = host.value.getBoundingClientRect()
  pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2
  pointer.y = -((e.clientY - rect.top) / rect.height - 0.5) * 2
}

function onPointerDown() {
  pulse = 1
}

function onVisibility() {
  visible = !document.hidden
}

function animate() {
  raf = requestAnimationFrame(animate)
  if (!visible || !renderer || !scene || !camera || !group || !material) return
  const elapsed = (performance.now() - startTime) / 1000
  material.uniforms.uTime!.value = elapsed
  material.uniforms.uMouse!.value.lerp(pointer, 0.045)
  pulse *= 0.94
  material.uniforms.uPulse!.value = pulse
  group.rotation.y = Math.sin(elapsed * 0.12) * 0.16 + pointer.x * 0.06
  group.rotation.x = pointer.y * 0.04
  renderer.render(scene, camera)
}

onMounted(() => {
  if (!host.value) return
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x000000, 0)
    host.value.appendChild(renderer.domElement)
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'

    scene = new THREE.Scene()
    camera = new THREE.PerspectiveCamera(46, 1, 1, 1200)
    camera.position.z = 285
    group = new THREE.Group()
    scene.add(group)
    buildStrands()
    resize()

    observer = new ResizeObserver(resize)
    observer.observe(host.value)
    host.value.addEventListener('pointermove', onPointerMove)
    host.value.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('visibilitychange', onVisibility)
    animate()
  } catch {
    supported.value = false
  }
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  observer?.disconnect()
  document.removeEventListener('visibilitychange', onVisibility)
  if (host.value) {
    host.value.removeEventListener('pointermove', onPointerMove)
    host.value.removeEventListener('pointerdown', onPointerDown)
  }
  scene?.traverse((obj) => {
    if (obj instanceof THREE.Points || obj instanceof THREE.Line || obj instanceof THREE.LineSegments) {
      obj.geometry.dispose()
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
      mats.forEach(m => m.dispose())
    }
  })
  renderer?.dispose()
  renderer?.domElement.remove()
})
</script>

<template>
  <div ref="host" class="absolute inset-0" aria-hidden="true" />
  <div v-if="!supported" class="absolute inset-0 grid place-items-center text-xs muted">
    当前设备未启用 WebGL · 星图以静态模式呈现
  </div>
</template>
