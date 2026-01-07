import * as THREE from "three";

import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

import { HDRLoader } from "three/examples/jsm/Addons.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* -------------------- Scene -------------------- */
const scene = new THREE.Scene();

/* -------------------- Camera -------------------- */
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.set(0, 0, 170);

/* -------------------- Renderer -------------------- */
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const app = document.getElementById("canvas");
app?.appendChild(renderer.domElement);

/* -------------------- Controls -------------------- */

/* -------------------- HDRI -------------------- */

const rgbeLoader = new HDRLoader();
rgbeLoader.load("/shanghai_bund_2k.hdr", (texture) => {
  texture.mapping = THREE.EquirectangularReflectionMapping;

  scene.environment = texture; // lighting + reflections
  scene.background = null; // invisible sky
});

/* -------------------- Model -------------------- */
let helmet: THREE.Object3D | null = null;
const gltfLoader = new GLTFLoader();
gltfLoader.load("/helmet.glb", (gltf) => {
  helmet = gltf.scene;
  helmet.position.set(0, -35, 0);
  scene.add(helmet);

  // --- Section 1 scroll (small z/y movement) ---
  gsap
    .timeline({
      scrollTrigger: {
        trigger: "#section-1",
        endTrigger: "#section-2",
        start: "top top",
        end: "bottom top",
        scrub: 1,
      },
    })
    .to(helmet.position, {
      z: "-=50",
      y: "+=20",
      ease: "power1.out",
    })
    .to(helmet.position, {
      x: "-=130",
      ease: "power1.out",
    });
});

/* -------------------- Lights -------------------- */
const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
directionalLight.position.set(1, 2, 1);
scene.add(directionalLight);

/* -------------------- Resize -------------------- */
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

window.addEventListener("mousemove", (event) => {
  if (!helmet) return;

  const scrollY = window.scrollY;
  const section1 = document.getElementById("section-1");
  if (!section1) return;

  const sectionTop = section1.offsetTop;
  const sectionHeight = section1.offsetHeight;
  const sectionMid = sectionTop + sectionHeight / 2;

  // check if we're before 50% of section-1
  if (scrollY < sectionMid) {
    // mouse inside viewport → rotate helmet
    const targetX =
      (event.clientY / window.innerHeight - 0.5) * (Math.PI * 0.3);
    const targetY = (event.clientX / window.innerWidth - 0.5) * (Math.PI * 0.3);

    gsap.to(helmet.rotation, {
      x: targetX,
      y: targetY,
      duration: 1.2,
      ease: "power2.out",
    });
  } else {
    // past 50% of section → smoothly reset rotation
    gsap.to(helmet.rotation, {
      x: 0,
      y: 0,
      z: 0,
      duration: 1,
      ease: "power2.out",
    });
  }
});

// optional: reset if mouse leaves viewport
window.addEventListener("mouseout", () => {
  if (!helmet) return;
  gsap.to(helmet.rotation, {
    x: 0,
    y: 0,
    z: 0,
    duration: 1,
    ease: "power2.out",
  });
});

/* -------------------- Animation -------------------- */
function animate() {
  requestAnimationFrame(animate);

  renderer.render(scene, camera);
}

animate();
