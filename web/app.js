import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
// Load floorplan.json on startup
fetch("/viewer/floorplan.json?" + Date.now())
  .then(r => r.json())
  .then(data => build(data))
  .catch(() => console.log("No floorplan.json yet"));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf8f8f8);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1000);
camera.position.set(10, 12, 10);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(devicePixelRatio);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

scene.add(new THREE.AmbientLight(0xffffff, 0.8));
const light = new THREE.DirectionalLight(0xffffff, 0.7);
light.position.set(10, 20, 10);
light.castShadow = true;
scene.add(light);
scene.add(new THREE.GridHelper(30, 30));

const wallMat = new THREE.MeshStandardMaterial({ color: 0xcccccc });
const floorMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f5 });
const edgeMat = new THREE.LineBasicMaterial({ color: 0x000000 });
const doorMat = new THREE.MeshStandardMaterial({ color: 0x654321 });

function addEdges(mesh) {
  const edges = new THREE.EdgesGeometry(mesh.geometry);
  const line = new THREE.LineSegments(edges, edgeMat);
  mesh.add(line);
}

const houseGroup = new THREE.Group();
scene.add(houseGroup);

let wallHeight = 2.8, houseScale = 1;
document.getElementById("wallHeight").addEventListener("input", e => {
  wallHeight = parseFloat(e.target.value) || 2.8;
  rebuildHouse();
});
document.getElementById("houseScale").addEventListener("input", e => {
  houseScale = parseFloat(e.target.value) || 1;
  houseGroup.scale.set(houseScale, houseScale, houseScale);
});
document.getElementById("wallColor").addEventListener("input", e => {
  wallMat.color.set(e.target.value);
});

window.resetCamera = () => {
  camera.position.set(10, 12, 10);
  controls.target.set(0, 0, 0);
  controls.update();
};

let currentData = null;
function build(data) {
  currentData = data;
  rebuildHouse();
}
function rebuildHouse() {
  if (!currentData) return;
  houseGroup.clear();

  const { walls = [], rooms = [], doors = [] } = currentData;
  let xs = [], zs = [];
  walls.forEach(w => { xs.push(w.from[0], w.to[0]); zs.push(w.from[1], w.to[1]); });
  if (!xs.length) rooms.forEach(r => { xs.push(r.position[0], r.position[0]+r.width); zs.push(r.position[1], r.position[1]+r.depth); });
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cz = (Math.min(...zs) + Math.max(...zs)) / 2;

  rooms.forEach(r => {
    const geom = new THREE.PlaneGeometry(r.width, r.depth);
    const mesh = new THREE.Mesh(geom, floorMat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(r.position[0] - cx, 0.01, r.position[1] - cz);
    mesh.receiveShadow = true;
    houseGroup.add(mesh);
  });

  walls.forEach(w => {
    const x1 = w.from[0] - cx, z1 = w.from[1] - cz;
    const x2 = w.to[0] - cx, z2 = w.to[1] - cz;
    const len = Math.hypot(x2-x1, z2-z1);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(len, wallHeight, 0.1), wallMat);
    wall.position.set((x1+x2)/2, wallHeight/2, (z1+z2)/2);
    wall.rotation.y = Math.atan2(z2-z1, x2-x1);
    wall.castShadow = wall.receiveShadow = true;
    addEdges(wall);
    houseGroup.add(wall);
  });

  doors.forEach(d => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(d.width, d.height, 0.1), doorMat);
    mesh.position.set(d.position[0] - cx + d.width/2, d.height/2, d.position[1] - cz);
    mesh.castShadow = mesh.receiveShadow = true;
    addEdges(mesh);
    houseGroup.add(mesh);
  });

  houseGroup.scale.set(houseScale, houseScale, houseScale);
}

window.addEventListener("message", e => {
  if (e.data?.type === "FLOORPLAN_DATA") build(e.data.payload);
});

window.addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

(function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
})();