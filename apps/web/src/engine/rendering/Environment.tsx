import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BackSide, Matrix4, Mesh, PlaneGeometry, PCFShadowMap } from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { city } from '../world'
import { presets, useGame } from '../../stores/game'
import { buildCity } from './architecture'
import { disposeCity } from './batches'

const asphalt = {
  name: 'Wet asphalt',
  uniforms: { tDiffuse: {value: null}, color: {value: null}, textureMatrix: {value: null} },
  vertexShader: `
    uniform mat4 textureMatrix;
    varying vec4 reflection;
    varying vec2 surface;
    void main(){
      surface = position.xy;
      reflection = textureMatrix * vec4(position,1.);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
    }`,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    varying vec4 reflection;
    varying vec2 surface;
    float hash(vec2 p) {
      vec3 q = fract(p.xyx * .1031);
      q += dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    void main(){
      vec2 uv = reflection.xy / reflection.w;
      float grit = hash(floor(surface*138.));
      float ripple = hash(floor(surface*vec2(12.,60.)));
      float wave = sin(surface.x*4.+sin(surface.y*6.))*.5+.5;
      uv.y += ((grit-.5)*.022+(ripple-.5)*.025) * (.26+wave);
      uv.x += (grit-.5)*.006;
      vec2 shift = vec2(0., .006);
      vec3 reflected = (texture2D(tDiffuse, uv).rgb + texture2D(tDiffuse, uv + shift).rgb + texture2D(tDiffuse, uv - shift).rgb) / 3.;
      vec3 road = vec3(.007,.012,.029) * (.6+grit);
      gl_FragColor = vec4(road + reflected * (.085+.22*ripple+.09*wave),1.);
      #include <colorspace_fragment>
    }`,
}

function Ground({ size }: { size: number }) {
  const mirror = useMemo(() => {
    if (!size) return null
    const ground = new Reflector(new PlaneGeometry(city.edge*2,city.edge*2), {
      textureWidth: size, textureHeight: size, multisample: 0, shader: asphalt,
    })
    ground.renderOrder = 1
    ground.rotation.x = -Math.PI/2
    // The city is static. A second scene pass is needed only after a view change.
    const view = new Matrix4()
    const projection = new Matrix4()
    const reflect = ground.onBeforeRender.bind(ground)
    ground.onBeforeRender = (...args) => {
      const camera = args[2]
      if (view.equals(camera.matrixWorld) && projection.equals(camera.projectionMatrix)) return
      view.copy(camera.matrixWorld)
      projection.copy(camera.projectionMatrix)
      reflect(...args)
    }
    return ground
  }, [size])
  useEffect(() => () => {
    mirror?.dispose()
    mirror?.geometry.dispose()
  }, [mirror])
  if (mirror) return <primitive object={mirror}/>
  return <mesh rotation-x={-Math.PI/2}>
    <planeGeometry args={[city.edge*2,city.edge*2]}/><meshStandardMaterial color="#27314c"/>
  </mesh>
}

function Sky() {
  const sky = useRef<Mesh>(null)
  useFrame(({ camera }) => sky.current?.position.copy(camera.position))
  return <mesh ref={sky} renderOrder={2}>
    <sphereGeometry args={[55,32,16]}/>
    <shaderMaterial side={BackSide} depthWrite={false} vertexShader={`
      varying vec3 ray;
      void main(){
        ray = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
        gl_Position.z = gl_Position.w;
      }`} fragmentShader={`
        varying vec3 ray;
        void main() {
          vec3 d = normalize(ray);
          float h = max(d.y, 0.);
          vec3 sky = mix(vec3(.21,.18,.64),vec3(.004,.009,.08),smoothstep(0.,.8,h));
          sky += vec3(.42,.037,.17)*exp(-10.*abs(h-.17))*max(d.x,0.);
          vec2 star = d.xz / max(.01,h) * 210.;
          vec2 id = floor(star);
          float light = fract(sin(dot(id, vec2(13.645,78.21)))*4837.32);
          sky += step(.989,light)*(1.-smoothstep(0.,.24,length(fract(star)-.5))) * h;
          gl_FragColor = vec4(sky,1.);
          #include <colorspace_fragment>
        }`}/>
  </mesh>
}

function Selection() {
  const target = useGame(state => state.target)
  if (!target) return null
  const { x, z, width, depth } = target
  const height = target.tiers[0].y
  return <mesh position={[x, height/2,z]}>
    <boxGeometry args={[width+.08,height,depth+.08]}/>
    <meshBasicMaterial color="#55ffff" opacity={.075} transparent depthWrite={false}/>
  </mesh>
}

export function Environment() {
  const quality = useGame(state => state.quality)
  const { distance, shadows, reflection } = presets[quality]
  const camera = useThree(state => state.camera)
  const gl = useThree(state => state.gl)
  const blocks = useMemo(() => buildCity(city), [])
  useEffect(() => () => disposeCity(blocks), [blocks])
  useEffect(() => {
    camera.far = distance
    camera.updateProjectionMatrix()
    gl.shadowMap.enabled = !!shadows
    gl.shadowMap.type = PCFShadowMap
    gl.shadowMap.autoUpdate = false
    gl.shadowMap.needsUpdate = true
  }, [distance, shadows, gl, camera])
  return <>
    <color attach="background" args={['#6266c9']}/>
    <fogExp2 attach="fog" args={['#5367c1', 2.2/distance]}/>
    <hemisphereLight args={['#b6d2ff','#af7ac8', 1.55]}/>
    <directionalLight key={shadows} position={[-45,80,32]} intensity={2.3} color="#9bc4ff"
      castShadow={!!shadows} shadow-mapSize={[shadows || 512,shadows || 512]}
      shadow-camera-left={-110} shadow-camera-right={110} shadow-camera-top={110}
      shadow-camera-bottom={-110} shadow-camera-far={240} shadow-bias={-.0005}/>
    <Sky/>
    <Ground size={reflection}/>
    <primitive object={blocks}/>
    <Selection/>
  </>
}
