/**
 * 3d-animation.js
 * College Voting System — 3D Animation Module using Three.js
 * Creates animated 3D background with rotating blockchain cubes and particles
 */

const Animation3D = (() => {
  let scene, camera, renderer, cubes = [], particles;
  let animationFrameId = null;
  let isInitialized = false;

  // ── Initialize 3D Scene ──────────────────────────────────────────────────
  function init() {
    if (isInitialized) return;

    const container = document.getElementById('canvas-3d');
    if (!container) return;

    // Scene Setup
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x04070f, 0.0015);

    // Camera Setup
    const width = window.innerWidth;
    const height = window.innerHeight;
    camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 5;

    // Renderer Setup
    renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      canvas: container 
    });
    renderer.setSize(width, height);
    renderer.setClearColor(0x04070f, 0.1);
    renderer.setPixelRatio(window.devicePixelRatio);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0x8b5cf6, 1, 100);
    pointLight.position.set(10, 10, 10);
    scene.add(pointLight);

    const pointLight2 = new THREE.PointLight(0x00d9ff, 0.8, 100);
    pointLight2.position.set(-10, -10, 10);
    scene.add(pointLight2);

    // Create Blockchain Cubes
    createCubes();

    // Create Particle System
    createParticles();

    // Handle Window Resize
    window.addEventListener('resize', onWindowResize);

    // Start Animation Loop
    animate();
    isInitialized = true;
  }

  // ── Create Animated Cubes ────────────────────────────────────────────────
  function createCubes() {
    const colors = [0x8b5cf6, 0x00d9ff, 0xa78bfa, 0x67e8f9];
    
    for (let i = 0; i < 5; i++) {
      const geometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
      const material = new THREE.MeshPhongMaterial({
        color: colors[i % colors.length],
        shininess: 100,
        wireframe: false,
        emissive: colors[i % colors.length],
        emissiveIntensity: 0.3
      });

      const cube = new THREE.Mesh(geometry, material);
      cube.position.x = (i - 2) * 2;
      cube.position.y = Math.sin(i) * 2;
      cube.userData.rotationSpeed = 0.01 + Math.random() * 0.02;
      cube.userData.floatSpeed = 0.005 + Math.random() * 0.01;
      cube.userData.startY = cube.position.y;
      cube.userData.time = 0;

      scene.add(cube);
      cubes.push(cube);
    }
  }

  // ── Create Particle System ───────────────────────────────────────────────
  function createParticles() {
    const particleCount = 100;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 100;     // x
      positions[i + 1] = (Math.random() - 0.5) * 100; // y
      positions[i + 2] = (Math.random() - 0.5) * 100; // z
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0x8b5cf6,
      size: 0.15,
      sizeAttenuation: true,
      opacity: 0.6,
      transparent: true
    });

    particles = new THREE.Points(geometry, material);
    scene.add(particles);
  }

  // ── Animation Loop ──────────────────────────────────────────────────────
  function animate() {
    animationFrameId = requestAnimationFrame(animate);

    // Rotate and float cubes
    cubes.forEach(cube => {
      cube.userData.time += cube.userData.floatSpeed;
      
      cube.rotation.x += cube.userData.rotationSpeed;
      cube.rotation.y += cube.userData.rotationSpeed * 1.3;
      cube.rotation.z += cube.userData.rotationSpeed * 0.7;

      // Floating animation
      cube.position.y = cube.userData.startY + Math.sin(cube.userData.time) * 0.5;
    });

    // Rotate particle system
    if (particles) {
      particles.rotation.x += 0.0001;
      particles.rotation.y += 0.0002;
    }

    renderer.render(scene, camera);
  }

  // ── Handle Window Resize ────────────────────────────────────────────────
  function onWindowResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  // ── Cleanup ─────────────────────────────────────────────────────────────
  function destroy() {
    if (!isInitialized) return;

    window.removeEventListener('resize', onWindowResize);
    if (animationFrameId) cancelAnimationFrame(animationFrameId);

    cubes.forEach(cube => {
      cube.geometry.dispose();
      cube.material.dispose();
    });
    cubes = [];

    if (particles) {
      particles.geometry.dispose();
      particles.material.dispose();
    }

    if (renderer && renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
    renderer.dispose();
    isInitialized = false;
  }

  // ── Animation Intensity Control ─────────────────────────────────────────
  function setAnimationIntensity(intensity) {
    cubes.forEach(cube => {
      cube.userData.rotationSpeed = (0.01 + Math.random() * 0.02) * intensity;
      cube.userData.floatSpeed = (0.005 + Math.random() * 0.01) * intensity;
    });
  }

  // ── Public API ──────────────────────────────────────────────────────────
  return {
    init,
    destroy,
    setAnimationIntensity,
    isInitialized: () => isInitialized
  };
})();
