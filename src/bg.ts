import * as T from 'three'
export function release(scene: T.Scene, renderer: T.WebGLRenderer) {
  const resources = new Set<T.BufferGeometry | T.Material | T.Texture>()
  scene.traverse((o) => {
    if (o instanceof T.Mesh || o instanceof T.Line || o instanceof T.Points) {
      resources.add(o.geometry)
      for (const mat of [o.material].flat()) {
        resources.add(mat)
        if (mat.map) resources.add(mat.map)
      }
      if (o instanceof T.InstancedMesh) o.dispose()
    }
  })
  resources.forEach((r) => r.dispose())
  scene.environment?.dispose()
  renderer.dispose()
  renderer.forceContextLoss()
  renderer.domElement.remove?.()
}
