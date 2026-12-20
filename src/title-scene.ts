import { gsap } from 'gsap'
import * as T from 'three'
import { FontLoader, type FontData } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import fontData from './title.json'
import { release } from './bg'

export type Size = { w: number; h: number; ratio: number }
export function createTitleScene(canvas: HTMLCanvasElement | OffscreenCanvas) {
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
  }) as WebGL2RenderingContext | null
  if (!context) return
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true, alpha: true })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.1, 120)
  const tl = gsap.timeline({ paused: true })
  const light = { value: -6 },
    grain = { value: 0 },
    time = { value: 0 }

  const font = new FontLoader().parse(fontData as unknown as FontData)
  const side = new T.ShaderMaterial({
    vertexShader: `varying vec3 N;
        void main(){N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 N;
        void main(){
          vec3 r=reflect(vec3(0.,0.,-1.),normalize(N));
          float strip=pow(abs(cos(r.x*5.+r.y*3.)),12.);
          vec3 base=vec3(.14,.18,.24)+vec3(.24,.29,.36)*abs(r.y);
          gl_FragColor=vec4(base+strip*vec3(.48,.52,.59),1.);
        }`,
  })
  const face = new T.ShaderMaterial({
    uniforms: { sweep: light },
    vertexShader: `varying vec3 vP;varying vec3 n;
        void main(){vP=position;n=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 vP;varying vec3 n;uniform float sweep,resolution;
        void main(){
          float h=clamp(vP.y+.5,0.,1.);
          float shine=exp(-pow(abs((gl_FragCoord.x/resolution-sweep)*6.-vP.y*.65),2.));
          float fine=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453);
          vec3 silver=mix(vec3(.27,.34,.48),vec3(.98,.99,1.),smoothstep(.02,.84,h));
          silver+=vec3(.19,.21,.23)*exp(-pow(abs((h-.06)*16.),2.));
          silver*=.43+.57*abs(normalize(n).z);
          gl_FragColor=vec4(silver+shine*.27+fine*.027,1.);
        }`,
  })
  face.uniforms.resolution = { value: 1 }
  const film = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: { amount: grain, clock: time },
      vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `uniform float amount,clock;
        void main(){vec3 p=fract(vec3(gl_FragCoord.xyx+clock)*.1031);p+=dot(p,p.yzx+33.33);
          float s=fract((p.x+p.y)*p.z);gl_FragColor=vec4(vec3(s),amount*(.15+step(.89,s)*.85));}`,
    }),
  )
  film.visible = false
  film.frustumCulled = false
  film.renderOrder = 10
  scene.add(film)
  const cache = new Map<string, TextGeometry>()
  for (const char of new Set('THUYAVANPORTFOLIO')) {
    const geo = new TextGeometry(char, {
      font,
      size: 1.36,
      depth: 0.122,
      curveSegments: 9,
      bevelEnabled: true,
      bevelSize: 0.011,
      bevelThickness: 0.012,
      bevelSegments: 3,
    })
    geo.center()
    geo.computeBoundingBox()
    cache.set(char, geo)
  }
  function word(text: string) {
    let width = 0
    const letters = Array.from(text, (char, i) => {
      const geo = cache.get(char)!,
        size = geo.boundingBox!.getSize(new T.Vector3()).x
      if (i) width += ['YA', 'AV', 'VA'].includes(text.slice(i - 1, i + 1)) ? -0.21 : 0.052
      const mesh = new T.Mesh(geo, [face, side])
      scene.add(mesh)
      mesh.visible = false
      const target = width + size / 2
      width += size
      return { mesh, target }
    })
    for (const item of letters) item.target -= width / 2
    return { letters, width }
  }
  const a = word('THUYAVAN'),
    b = word('PORTFOLIO')
  a.letters.forEach(({ mesh, target }, i) => {
    const first = i === 0,
      start = first ? 1.48 : 2.88 + (i - 1) * 0.122
    mesh.position.set(
      first ? 0 : target * 0.35,
      first ? 1.82 : (i % 2 ? -1 : 1) * (0.38 + i * 0.12),
      first ? 0.2 : 1 + i * 0.18,
    )
    mesh.rotation.set(
      first ? 0.35 : -1.3 + i * 0.31,
      first ? 1.57 : (i % 2 ? 1 : -1) * 1.52,
      first ? 0.08 : (i - 4) * 0.22,
    )
    tl.set(mesh, { visible: true }, start)
      .to(mesh.position, { y: 0, z: 0, duration: first ? 1.3 : 0.87, ease: 'power3.out' }, start)
      .to(
        mesh.rotation,
        { x: 0, y: 0, z: 0, duration: first ? 1.36 : 0.89, ease: 'power2.inOut' },
        start,
      )
      .to(
        mesh.position,
        { x: target, duration: first ? 1.12 : 0.87, ease: first ? 'power2.inOut' : 'power3.out' },
        first ? 2.8 : start,
      )
  })
  b.letters.forEach(({ mesh, target }, i) => {
    const old = a.letters[i],
      start = 6.46 + i * 0.164
    mesh.position.x = target
    mesh.rotation.x = Math.PI / 2
    if (old) {
      tl.to(old.mesh.position, { x: target, duration: 0.34, ease: 'sine.inOut' }, start)
        .to(old.mesh.rotation, { x: -Math.PI * 0.5, duration: 0.34, ease: 'power2.in' }, start)
        .set(old.mesh, { visible: false }, start + 0.34)
    } else {
      mesh.position.x = target - 0.4
      tl.to(mesh.position, { x: target, duration: 0.36 }, start + 0.34)
    }
    tl.set(mesh, { visible: true }, start + 0.34).to(
      mesh.rotation,
      { x: 0, duration: 0.36, ease: 'power2.out' },
      start + 0.34,
    )
  })
  tl.fromTo(
    light,
    { value: 0 },
    { value: 1.2, duration: 2.24, ease: 'sine.inOut', immediateRender: false },
    4.29,
  )
    .to(grain, { value: 0.72, duration: 0.69, ease: 'power2.in' }, 8.72)
    .to(grain, { value: 0, duration: 0.43 }, 9.47)

  function resize({ w, h, ratio }: Size) {
    renderer.setPixelRatio(Math.min(ratio, w < 650 ? 1.25 : 1.35, 1540 / w))
    renderer.setSize(w, h, false)
    face.uniforms.resolution.value = renderer.domElement.width
    camera.aspect = w / h
    const size = Math.min(w * 0.83, h * 1.85, 1590)
    camera.position.z = (b.width * h) / (2 * size * Math.tan((16 * Math.PI) / 180)) + 0.078
    camera.updateProjectionMatrix()
  }
  return {
    resize,
    draw(seconds: number) {
      tl.time(seconds)
      time.value = seconds * 97
      film.visible = grain.value > 0.001
      renderer.render(scene, camera)
    },
    dispose() {
      tl.kill()
      release(scene, renderer)
    },
  }
}
