import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const renderer = new T.WebGLRenderer({ antialias: true })
document.body.append(renderer.domElement)
const scene = new T.Scene()
scene.background = new T.Color(0x152136)
const camera = new T.PerspectiveCamera(40, 1, 0.1, 100)
const controls = new OrbitControls(camera, renderer.domElement)
const $ = selector => document.querySelector(selector)
const sun = new T.DirectionalLight(0xfff4da, 2)
sun.position.set(4, 5, 3)
scene.add(sun)
const generator = new T.PMREMGenerator(renderer)
const room = new RoomEnvironment()
scene.environment = generator.fromScene(room).texture
room.dispose()
generator.dispose()
let model, radius, wire = false
const center = new T.Vector3()
const views = { front: [0,0,1], side: [1,0,0], top: [0,1,0.00001], iso: [4,3,6] }
function view(key) {
  const distance = radius * 3.9 / Math.min(1, camera.aspect)
  camera.position.set(...views[key]).setLength(distance).add(center)
  controls.target.copy(center)
  controls.update()
  draw()
}
function draw() {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth, innerHeight)
  renderer.render(scene, camera)
  if (model) {
    const { triangles, calls } = renderer.info.render
    $('#stats').textContent = dimensions + (wire ? '\n线段  ' + renderer.info.render.lines : '\n三角面  ' + triangles) + '    绘制  ' + calls
  }
}
let dimensions = ''
controls.addEventListener('change', draw)
addEventListener('resize', draw)
function materials(root, fn) {
  const list = new Set()
  root.traverse(o => { if (o.material) [o.material].flat().forEach(m => list.add(m)) })
  list.forEach(fn)
}
function show(next, label) {
  const box = new T.Box3().setFromObject(next)
  const size = box.getSize(new T.Vector3())
  if (!Number.isFinite(size.length()) || !size.length()) throw Error('模型为空或尺寸无效')
  if (model) {
    scene.remove(model)
    model.traverse(o => o.geometry?.dispose())
    materials(model, m => {
      Object.values(m).forEach(v => { if (v?.isTexture) v.dispose() })
      m.dispose()
    })
  }
  model = next
  scene.add(model)
  box.getCenter(center)
  radius = size.length()/2
  camera.near = radius/1000
  camera.far = radius*1000
  dimensions = 'XYZ  ' + size.toArray().map(x => x.toFixed(3)).join(' × ') + ' m'
  $('#name').textContent = label
  $('#message').textContent = ''
  materials(model, m => { m.wireframe = wire })
  view('iso')
}
document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => view(b.dataset.view))
$('#wire').onclick = () => {
  wire = !wire
  $('#wire').setAttribute('aria-pressed', wire)
  materials(model, m => { m.wireframe = wire })
  draw()
}
$('#light').onclick = () => { sun.position.x *= -1; draw() }
$('#save').onclick = () => {
  draw()
  const a = document.createElement('a')
  a.href = renderer.domElement.toDataURL()
  a.download = 'projectjet.png'
  a.click()
}
const manager = new T.LoadingManager()
manager.setURLModifier(url => {
  if (!/^(blob:|data:)/i.test(url)) throw Error('需要内嵌所有资源的 GLB')
  return url
})
let request = 0
async function load(file) {
  if (!file) return
  const id = ++request
  try {
    if (!/\.glb$/i.test(file.name)) throw Error('请使用单文件 GLB')
    $('#message').textContent = '读取中…'
    const gltf = await new GLTFLoader(manager).parseAsync(await file.arrayBuffer(), '')
    if (id === request) show(gltf.scene, file.name)
  } catch (e) {
    if (id === request) $('#message').textContent = '加载失败 · ' + e.message
  }
}
$('#open').onclick = () => $('#file').click()
$('#file').onchange = e => { load(e.target.files[0]); e.target.value = '' }
window.ondragover = e => e.preventDefault()
window.ondrop = e => { e.preventDefault(); load(e.dataTransfer.files[0]) }
function sample() {
  const group = new T.Group()
  const metal = new T.MeshStandardMaterial({ color: 0x8299a9, metalness: .85, roughness: .33 })
  const accent = new T.MeshStandardMaterial({ color: 0x49e3cf, metalness: .45 })
  for (const [r,t,z,m] of [[1.8,.14,0,metal],[1.63,.025,.05,accent],[.46,.04,.18,accent]]) {
    const rim = new T.Mesh(new T.TorusGeometry(r,t,20,128),m)
    rim.position.z = z
    group.add(rim)
  }
  group.add(new T.Mesh(new T.SphereGeometry(.46,48,32),metal))
  for (let i=0; i<24; i++) {
    const blade = new T.Mesh(new T.BoxGeometry(1.31,.23,.055), metal)
    blade.rotation.x = .65
    blade.position.x = .99
    const pivot = new T.Group()
    pivot.add(blade)
    pivot.rotation.z = Math.PI*i/12
    group.add(pivot)
  }
  return group
}
if (location.search === '?probe') {
show(new T.Mesh(new T.BoxGeometry(2,2,2), new T.MeshNormalMaterial()), 'WebGL')
const gl = renderer.getContext()
const info = gl.getExtension('WEBGL_debug_renderer_info')
const pixel = new Uint8Array(4)
gl.readPixels(innerWidth >> 1, innerHeight >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
if (gl.getError() || Math.max(...pixel.slice(0, 3)) < 100) throw Error('Missing test geometry')
window.probe = {
  gpu: gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  triangles: renderer.info.render.triangles,
  center: [...pixel],
  readyMs: Math.round(performance.now())
}
} else show(sample(), '预览示例 · 测试叶轮')
