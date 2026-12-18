// Navigation
const nav = document.querySelector('#navigation');
document.querySelector('#navToggle').addEventListener('click', () => nav.classList.toggle('open'));
document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', () => nav.classList.remove('open')));
document.querySelector('#year').textContent = new Date().getFullYear();

// Scroll progress and active navigation
const progress = document.querySelector('#scrollProgress');
const sections = [...document.querySelectorAll('main section[id]')];
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
  let current = 'home';
  sections.forEach(section => { if (scrollY >= section.offsetTop - 160) current = section.id; });
  document.querySelectorAll('.nav-link').forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${current}`));
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Reveal sections when they enter the viewport
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// Subtle 3D tilt on the profile portrait
const stage = document.querySelector('#heroStage');
const shell = document.querySelector('#profileShell');
if (stage && shell && matchMedia('(pointer:fine)').matches) {
  stage.addEventListener('pointermove', event => {
    const r = stage.getBoundingClientRect();
    const x = (event.clientX - r.left) / r.width - 0.5;
    const y = (event.clientY - r.top) / r.height - 0.5;
    shell.style.transform = `rotateY(${-9 + x * 18}deg) rotateX(${-y * 12}deg) translateY(-4px)`;
  });
  stage.addEventListener('pointerleave', () => shell.style.transform = 'rotateY(-9deg) rotateX(0deg)');
}

// Three.js animated star field + floating wireframe geometry
(function create3DScene() {
  const canvas = document.querySelector('#world');
  if (!canvas || !window.THREE) {
    document.body.classList.add('no-three');
    return;
  }
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 100);
  camera.position.z = 13;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);

  const starCount = 850;
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    positions[i * 3] = (Math.random() - .5) * 38;
    positions[i * 3 + 1] = (Math.random() - .5) * 25;
    positions[i * 3 + 2] = (Math.random() - .5) * 28;
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({
    color: 0x54baff, size: 0.035, transparent: true, opacity: 0.8
  }));
  scene.add(stars);

  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.35, 0.012, 180, 8, 2, 5),
    new THREE.MeshBasicMaterial({ color: 0x087dff, wireframe: true, transparent: true, opacity: 0.23 })
  );
  knot.position.set(5.6, 1.3, -3);
  scene.add(knot);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.009, 8, 150),
    new THREE.MeshBasicMaterial({ color: 0x08cfff, transparent: true, opacity: 0.18 })
  );
  ring.position.set(-6, -2.2, -4);
  ring.rotation.x = 1.1;
  scene.add(ring);

  let pointerX = 0, pointerY = 0;
  addEventListener('pointermove', e => {
    pointerX = (e.clientX / innerWidth - .5) * 2;
    pointerY = (e.clientY / innerHeight - .5) * 2;
  }, { passive: true });

  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    stars.rotation.y = t * 0.008 + pointerX * 0.018;
    stars.rotation.x = pointerY * 0.012;
    knot.rotation.x = t * 0.12;
    knot.rotation.y = t * 0.17;
    ring.rotation.z = t * 0.08;
    camera.position.x += (pointerX * 0.35 - camera.position.x) * 0.018;
    camera.position.y += (-pointerY * 0.25 - camera.position.y) * 0.018;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  animate();
})();
