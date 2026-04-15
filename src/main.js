import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  5000
);
camera.position.set(0, 120, 220);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// ---------- UI ----------
const selectedDiv = document.getElementById('selected');
const statsPanel = document.getElementById('stats-panel');
const pauseButton = document.getElementById('pause-button');
const applyButton = document.getElementById('apply-button');
const allPlanetsCheckbox = document.getElementById('all-planets');
const planetCheckboxes = document.querySelectorAll('.planet-checkbox');

// ---------- Pause ----------
let isPaused = false;

pauseButton.addEventListener('click', () => {
  isPaused = !isPaused;
  pauseButton.textContent = isPaused ? 'Play' : 'Pause';
});

// ---------- Checkbox logic ----------
allPlanetsCheckbox.addEventListener('change', () => {
  planetCheckboxes.forEach((checkbox) => {
    checkbox.checked = allPlanetsCheckbox.checked;
  });
});

planetCheckboxes.forEach((checkbox) => {
  checkbox.addEventListener('change', () => {
    const allChecked = [...planetCheckboxes].every((cb) => cb.checked);
    allPlanetsCheckbox.checked = allChecked;
  });
});

// ---------- Lights ----------
const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
scene.add(ambientLight);

const sunLight = new THREE.PointLight(0xffffff, 3, 0, 0);
sunLight.position.set(0, 0, 0);
scene.add(sunLight);

// ---------- Stars ----------
function createStars(count = 2500) {
  const geometry = new THREE.BufferGeometry();
  const positions = [];

  for (let i = 0; i < count; i++) {
    const x = (Math.random() - 0.5) * 3000;
    const y = (Math.random() - 0.5) * 3000;
    const z = (Math.random() - 0.5) * 3000;
    positions.push(x, y, z);
  }

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );

  const material = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 2
  });

  const stars = new THREE.Points(geometry, material);
  scene.add(stars);
}

createStars();

// ---------- Physics constants ----------
const G = 0.06;
const dt = 0.35;
const sunMass = 50000;

// ---------- Sun ----------
const sunGeometry = new THREE.SphereGeometry(8, 32, 32);
const sunMaterial = new THREE.MeshStandardMaterial({
  color: 0xffdd55,
  emissive: 0xffaa00,
  emissiveIntensity: 0.7
});
const sunMesh = new THREE.Mesh(sunGeometry, sunMaterial);
sunMesh.name = 'Sun';
scene.add(sunMesh);

// ---------- Planet data ----------
const planetData = {
  mercury: { distance: 18, speed: 12.9, size: 1.0, mass: 1, color: 0x999999 },
  venus:   { distance: 26, speed: 10.7, size: 1.6, mass: 2, color: 0xd9a066 },
  earth:   { distance: 36, speed: 9.1,  size: 1.7, mass: 2.2, color: 0x3366ff },
  mars:    { distance: 48, speed: 7.9,  size: 1.3, mass: 1.5, color: 0xcc4422 },
  jupiter: { distance: 68, speed: 6.5,  size: 3.6, mass: 8, color: 0xb07d52 },
  saturn:  { distance: 92, speed: 5.3,  size: 3.0, mass: 7, color: 0xd8c089 },
  uranus:  { distance: 116, speed: 4.4, size: 2.3, mass: 5, color: 0x7fe7ff },
  neptune: { distance: 138, speed: 3.8, size: 2.2, mass: 5, color: 0x3f54ff }
};

// ---------- Dynamic planet storage ----------
let planets = [];
let orbitRings = [];

// ---------- Helpers ----------
function createOrbitRing(radius) {
  const points = [];
  const segments = 180;

  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    points.push(
      new THREE.Vector3(
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius
      )
    );
  }

  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({ color: 0x333333 });
  const ring = new THREE.LineLoop(geometry, material);
  scene.add(ring);
  orbitRings.push(ring);
}

function makeTrail(color) {
  const trailMaterial = new THREE.LineBasicMaterial({ color });
  const trailGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0)
  ]);
  const trail = new THREE.Line(trailGeometry, trailMaterial);
  scene.add(trail);

  return {
    line: trail,
    points: []
  };
}

function clearPlanets() {
  for (const planet of planets) {
    scene.remove(planet.mesh);
    scene.remove(planet.trail.line);
    planet.mesh.geometry.dispose();
    planet.mesh.material.dispose();
    planet.trail.line.geometry.dispose();
    planet.trail.line.material.dispose();
  }

  for (const ring of orbitRings) {
    scene.remove(ring);
    ring.geometry.dispose();
    ring.material.dispose();
  }

  planets = [];
  orbitRings = [];
  selectedDiv.textContent = 'Selected: None';
  statsPanel.innerHTML = `
    <h3>Planet Stats</h3>
    <p>Click a planet to view details.</p>
  `;
}

function loadSelectedPlanets(selectedNames) {
  clearPlanets();

  for (const name of selectedNames) {
    const data = planetData[name];

    const geometry = new THREE.SphereGeometry(data.size, 32, 32);
    const material = new THREE.MeshStandardMaterial({
      color: data.color
    });

    const mesh = new THREE.Mesh(geometry, material);

    const position = new THREE.Vector3(data.distance, 0, 0);
    const velocity = new THREE.Vector3(0, 0, data.speed);

    mesh.position.copy(position);
    mesh.name = name.charAt(0).toUpperCase() + name.slice(1);

    scene.add(mesh);
    createOrbitRing(data.distance);

    planets.push({
      key: name,
      name: mesh.name,
      mesh,
      mass: data.mass,
      size: data.size,
      position,
      velocity,
      trail: makeTrail(data.color)
    });
  }
}

function getSelectedPlanetNames() {
  const checked = [...planetCheckboxes]
    .filter((checkbox) => checkbox.checked)
    .map((checkbox) => checkbox.value);

  return checked;
}

function updateStatsPanel(planet) {
  const distanceFromSun = planet.position.length();
  const speed = planet.velocity.length();

  statsPanel.innerHTML = `
    <h3>${planet.name}</h3>
    <p><strong>Mass:</strong> ${planet.mass.toFixed(2)}</p>
    <p><strong>Size:</strong> ${planet.size.toFixed(2)}</p>
    <p><strong>Distance from Sun:</strong> ${distanceFromSun.toFixed(2)}</p>
    <p><strong>Speed:</strong> ${speed.toFixed(2)}</p>
    <p><strong>X:</strong> ${planet.position.x.toFixed(2)}</p>
    <p><strong>Y:</strong> ${planet.position.y.toFixed(2)}</p>
    <p><strong>Z:</strong> ${planet.position.z.toFixed(2)}</p>
  `;
}

// ---------- Apply selection button ----------
applyButton.addEventListener('click', () => {
  let selectedNames = getSelectedPlanetNames();

  if (selectedNames.length === 0) {
    selectedNames = Object.keys(planetData);
    allPlanetsCheckbox.checked = true;
    planetCheckboxes.forEach((checkbox) => {
      checkbox.checked = true;
    });
  }

  loadSelectedPlanets(selectedNames);
});

// ---------- Initial load: all planets ----------
allPlanetsCheckbox.checked = true;
planetCheckboxes.forEach((checkbox) => {
  checkbox.checked = true;
});
loadSelectedPlanets(Object.keys(planetData));

// ---------- Clicking planets ----------
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('click', (event) => {
  const controlsPanel = document.getElementById('controls-panel');
  if (controlsPanel.contains(event.target)) return;

  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(planets.map((p) => p.mesh));

  if (intersects.length > 0) {
    const clickedMesh = intersects[0].object;
    const clickedPlanet = planets.find((p) => p.mesh === clickedMesh);

    if (clickedPlanet) {
      selectedDiv.textContent = `Selected: ${clickedPlanet.name}`;
      updateStatsPanel(clickedPlanet);
    }
  }
});

// ---------- Camera controls ----------
let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };
let cameraDistance = 220;
let yaw = 0.6;
let pitch = -0.35;

function updateCameraPosition() {
  const x = cameraDistance * Math.cos(pitch) * Math.sin(yaw);
  const y = cameraDistance * Math.sin(pitch);
  const z = cameraDistance * Math.cos(pitch) * Math.cos(yaw);

  camera.position.set(x, y, z);
  camera.lookAt(0, 0, 0);
}

updateCameraPosition();

window.addEventListener('mousedown', () => {
  isDragging = true;
});

window.addEventListener('mouseup', () => {
  isDragging = false;
});

window.addEventListener('mousemove', (event) => {
  if (!isDragging) {
    previousMousePosition = { x: event.clientX, y: event.clientY };
    return;
  }

  const deltaX = event.clientX - previousMousePosition.x;
  const deltaY = event.clientY - previousMousePosition.y;

  yaw -= deltaX * 0.005;
  pitch -= deltaY * 0.005;

  const maxPitch = Math.PI / 2 - 0.1;
  pitch = Math.max(-maxPitch, Math.min(maxPitch, pitch));

  updateCameraPosition();
  previousMousePosition = { x: event.clientX, y: event.clientY };
});

window.addEventListener('wheel', (event) => {
  cameraDistance += event.deltaY * 0.15;
  cameraDistance = Math.max(40, Math.min(500, cameraDistance));
  updateCameraPosition();
});

// ---------- Resize ----------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- Physics ----------
function updatePhysics() {
  for (const planet of planets) {
    const rVec = new THREE.Vector3().subVectors(sunMesh.position, planet.position);
    const distanceSq = Math.max(rVec.lengthSq(), 1e-6);

    const accelMagnitude = (G * sunMass) / distanceSq;
    const accel = rVec.normalize().multiplyScalar(accelMagnitude);

    planet.velocity.add(accel.multiplyScalar(dt));
  }

  for (const planet of planets) {
    planet.position.add(planet.velocity.clone().multiplyScalar(dt));
    planet.mesh.position.copy(planet.position);

    planet.trail.points.push(planet.position.clone());

    if (planet.trail.points.length > 500) {
      planet.trail.points.shift();
    }

    planet.trail.line.geometry.setFromPoints(planet.trail.points);
  }
}

// ---------- Animation ----------
function animate() {
  if (!isPaused) {
    updatePhysics();
    sunMesh.rotation.y += 0.003;
  }

  renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);