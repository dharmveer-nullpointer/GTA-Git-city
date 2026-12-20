import {
  AdditiveBlending, BoxGeometry, BufferGeometry, Color, Float32BufferAttribute, Group,
  InstancedMesh, Material, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  Object3D, PlaneGeometry, Texture, Vector3,
} from 'three'
import * as maps from './textures'
import type { World } from '../world/types'

type Instance = { matrix: Matrix4, color: Color }
type Batch = { material: Material, geometry: BufferGeometry, items: Instance[] }
const basic = (map?: Texture) => new MeshBasicMaterial({ map: map ?? null })

export class CityBatches {
  private boxShape = new BoxGeometry()
  private planeShape = new PlaneGeometry()
  private batches: Batch[] = []
  private transform = new Object3D()
  private positions: number[] = []
  private uvs: number[] = []
  private platePoint = new Vector3()

  metal = this.batch(new MeshStandardMaterial({ roughness: .62, metalness: .28 }))
  light = this.batch(basic())
  markings = this.batch(basic(), this.planeShape)
  pavement = this.batch(basic(maps.pavement()))
  lobby = this.batch(basic(maps.lobby()))
  glass = [0,1,2,3].map(i => this.batch(basic(maps.windows(i))))
  screens: Batch[]
  halo = this.batch(new MeshBasicMaterial({
    map: maps.halo(), blending: AdditiveBlending, transparent: true, depthWrite: false, opacity: .85,
  }), this.planeShape)

  constructor(private world: World) {
    this.screens = world.districts.map(({ name }, i) =>
      this.batch(basic(maps.billboard(i, name)), this.planeShape))
  }

  private batch(material: Material, geometry: BufferGeometry = this.boxShape) {
    const batch: Batch = { material, geometry, items: [] }
    this.batches.push(batch)
    return batch
  }

  add(batch: Batch, color: string, x: number, y: number, z: number,
      width: number, height: number, depth: number, yaw = 0, tilt = 0) {
    const object = this.transform
    object.position.set(x, y, z)
    object.rotation.set(tilt, yaw, 0, 'YXZ')
    object.scale.set(width, height, depth)
    object.updateMatrix()
    batch.items.push({ matrix: object.matrix.clone(), color: new Color(color) })
  }

  plate(index: number, x: number, z: number, yaw: number) {
    const rows = Math.ceil(this.world.buildings.length/4)
    const object = this.transform
    object.position.set(x, 4.17, z)
    object.rotation.set(0,yaw,0)
    object.scale.set(5.8,1.45,1)
    object.updateMatrix()
    for (const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
      const p = this.platePoint.set(u-.5,v-.5,0).applyMatrix4(object.matrix)
      this.positions.push(p.x, p.y, p.z)
      this.uvs.push((index%4 + u)/4, 1 - (Math.floor(index/4)+1-v)/rows)
    }
  }

  build() {
    const group = new Group()
    const signs = new BufferGeometry()
    signs.setAttribute('position', new Float32BufferAttribute(this.positions, 3))
    signs.setAttribute('uv', new Float32BufferAttribute(this.uvs, 2))
    group.add(new Mesh(signs, basic(maps.plates(this.world.buildings))))
    for (const batch of this.batches) {
      const { items, geometry, material } = batch
      const mesh = new InstancedMesh(geometry, material, items.length)
      mesh.castShadow = this.glass.includes(batch) || batch === this.lobby
      mesh.receiveShadow = batch === this.metal
      items.forEach(({matrix, color}, i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, color)
      })
      mesh.computeBoundingSphere()
      group.add(mesh)
    }
    return group
  }
}

export function disposeCity(city: Group) {
  const geometries = new Set<BufferGeometry>()
  city.traverse(mesh => {
    if (!(mesh instanceof Mesh)) return
    geometries.add(mesh.geometry)
    mesh.material.map?.dispose()
    mesh.material.dispose()
    if (mesh instanceof InstancedMesh) mesh.dispose()
  })
  geometries.forEach(geometry => geometry.dispose())
}
