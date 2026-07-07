/**
 * M Studio | Complete 3D Visual Effects Suite
 * Built with Three.js to enhance landing page aesthetics.
 * 
 * Performance Optimized: Uses Intersection Observer to selectively render 
 * visible scenes, preventing GPU overhead and maintaining 60 FPS.
 * 
 * Features:
 * 1. Global fixed background particles wave that transitions colors across dark/light sections.
 * 2. Interactive 3D Glass Prism with floating gold core in the Hero collage.
 * 3. Interactive 3D Camera Lens in the About section (scroll-reactive f/1.2 - f/22 aperture).
 * 4. Six interactive lightweight WebGL icons inside Services cards.
 */

(function () {
  // Global cursor positions (normalized -1 to 1, with easing)
  let mouseX = 0;
  let mouseY = 0;
  let targetMouseX = 0;
  let targetMouseY = 0;

  window.addEventListener('mousemove', (e) => {
    targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
    targetMouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  function updateMousePhysics() {
    mouseX += (targetMouseX - mouseX) * 0.08;
    mouseY += (targetMouseY - mouseY) * 0.08;
  }

  // Active rendering tracks (linked via IntersectionObserver)
  const activeRenderers = {};
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = entry.target.getAttribute('id') || entry.target.dataset.service;
      if (entry.isIntersecting) {
        if (activeRenderers[id]) activeRenderers[id].active = true;
      } else {
        if (activeRenderers[id]) activeRenderers[id].active = false;
      }
    });
  }, { threshold: 0.05 });

  // Helper to generate a soft circular glow texture dynamically
  function createCircleTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.7)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 16);
    return new THREE.CanvasTexture(canvas);
  }

  /* =========================================================================
     1. GLOBAL DUST & PARTICLE WAVE BACKGROUND (ADAPTIVE INTERACTION)
     ========================================================================= */

  function initGlobalParticles() {
    const canvas = document.getElementById('three-hero-canvas');
    if (!canvas) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.z = 70;
    camera.position.y = 12;
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);

    // Setup Wavy Wave grid
    const dotTexture = createCircleTexture();
    const cols = 50;
    const rows = 45;
    const count = cols * rows;

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const baselines = [];

    const spacingX = 4.2;
    const spacingY = 4.2;
    const startX = -((cols - 1) * spacingX) / 2;
    const startY = -((rows - 1) * spacingY) / 2;

    let idx = 0;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const x = startX + i * spacingX;
        const y = startY + j * spacingY;
        const z = -20; // lower placement

        positions[idx * 3] = x;
        positions[idx * 3 + 1] = y;
        positions[idx * 3 + 2] = z;
        baselines.push({ x, y, z });

        // Base colors (blend of gold #c5a880 & white #ffffff)
        const isGold = Math.random() > 0.3;
        colors[idx * 3] = isGold ? 0.77 : 1.0;
        colors[idx * 3 + 1] = isGold ? 0.66 : 1.0;
        colors[idx * 3 + 2] = isGold ? 0.50 : 1.0;
        idx++;
      }
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 1.5,
      map: dotTexture,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true
    });

    const wavePoints = new THREE.Points(geometry, material);
    scene.add(wavePoints);

    // Ambient floating embers
    const emberCount = 150;
    const emberGeom = new THREE.BufferGeometry();
    const emberPositions = new Float32Array(emberCount * 3);
    const emberColors = new Float32Array(emberCount * 3);
    const emberSpeeds = [];

    for (let i = 0; i < emberCount; i++) {
      emberPositions[i * 3] = (Math.random() - 0.5) * 160;
      emberPositions[i * 3 + 1] = (Math.random() - 0.5) * 100 - 20;
      emberPositions[i * 3 + 2] = (Math.random() - 0.5) * 60 - 20;

      emberSpeeds.push({
        y: 0.04 + Math.random() * 0.06,
        x: (Math.random() - 0.5) * 0.02
      });

      const isGold = Math.random() > 0.4;
      emberColors[i * 3] = isGold ? 0.77 : 1.0;
      emberColors[i * 3 + 1] = isGold ? 0.66 : 1.0;
      emberColors[i * 3 + 2] = isGold ? 0.50 : 1.0;
    }

    emberGeom.setAttribute('position', new THREE.BufferAttribute(emberPositions, 3));
    emberGeom.setAttribute('color', new THREE.BufferAttribute(emberColors, 3));

    const emberMaterial = new THREE.PointsMaterial({
      size: 1.1,
      map: dotTexture,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true
    });

    const embers = new THREE.Points(emberGeom, emberMaterial);
    scene.add(embers);

    // Scroll color adaptation system (dark section gold/white vs light section charcoal)
    let isOverWhiteBg = false;
    let bgInterpolation = 0.0; // 0 = dark sections (gold), 1 = light sections (charcoal)
    const whiteSections = document.querySelectorAll('.bg-white');

    function checkScrollSections() {
      isOverWhiteBg = false;
      const vh = window.innerHeight;
      whiteSections.forEach(sec => {
        const rect = sec.getBoundingClientRect();
        // If center viewport intersects a white block section
        if (rect.top < vh * 0.6 && rect.bottom > vh * 0.3) {
          isOverWhiteBg = true;
        }
      });
    }

    window.addEventListener('scroll', checkScrollSections);
    window.addEventListener('resize', () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });

    activeRenderers['three-hero-canvas'] = {
      active: true,
      render: (time) => {
        const positionsArr = geometry.attributes.position.array;
        const emberPositionsArr = emberGeom.attributes.position.array;
        const colorsArr = geometry.attributes.color.array;
        const mouse3D = new THREE.Vector3(mouseX * 60, mouseY * 30, -10);

        // Transition background parameter smoothly
        const targetBg = isOverWhiteBg ? 1.0 : 0.0;
        bgInterpolation += (targetBg - bgInterpolation) * 0.06;

        // Dynamic opacity drop over light backgrounds to keep readability high
        material.opacity = 0.55 - bgInterpolation * 0.35;
        emberMaterial.opacity = 0.4 - bgInterpolation * 0.25;

        // Color interpolation values
        const darkGold = new THREE.Color(0x3f3f46); // charcoal
        const darkBronze = new THREE.Color(0x71717a); // mute bronze
        const defaultGold = new THREE.Color(0xc5a880); // Gold accent
        const defaultWhite = new THREE.Color(0xffffff);

        // 1. Grid wave logic
        for (let k = 0; k < count; k++) {
          const base = baselines[k];
          let zWave = Math.sin(base.x * 0.04 + time * 0.7) * 4.0 + 
                     Math.cos(base.y * 0.05 + time * 0.9) * 3.0;

          // Mouse proximity displacement
          const dx = base.x - mouse3D.x;
          const dy = base.y - mouse3D.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 25) {
            const factor = (25 - dist) / 25;
            zWave += factor * 11.0 * Math.sin(time * 3.5 - dist * 0.25);
            positionsArr[k * 3] = base.x + (dx / dist) * factor * 3.0;
            positionsArr[k * 3 + 1] = base.y + (dy / dist) * factor * 3.0;
          } else {
            positionsArr[k * 3] += (base.x - positionsArr[k * 3]) * 0.15;
            positionsArr[k * 3 + 1] += (base.y - positionsArr[k * 3 + 1]) * 0.15;
          }
          positionsArr[k * 3 + 2] = zWave;

          // Morph particle colors dynamically
          const isGold = k % 3 !== 0;
          const baseColor = isGold ? defaultGold : defaultWhite;
          const targetColor = isGold ? darkGold : darkBronze;

          colorsArr[k * 3] = THREE.MathUtils.lerp(baseColor.r, targetColor.r, bgInterpolation);
          colorsArr[k * 3 + 1] = THREE.MathUtils.lerp(baseColor.g, targetColor.g, bgInterpolation);
          colorsArr[k * 3 + 2] = THREE.MathUtils.lerp(baseColor.b, targetColor.b, bgInterpolation);
        }
        geometry.attributes.position.needsUpdate = true;
        geometry.attributes.color.needsUpdate = true;

        // 2. Ambient drifting embers
        for (let i = 0; i < emberCount; i++) {
          emberPositionsArr[i * 3 + 1] += emberSpeeds[i].y;
          emberPositionsArr[i * 3] += emberSpeeds[i].x;

          if (emberPositionsArr[i * 3 + 1] > 60) {
            emberPositionsArr[i * 3 + 1] = -50;
            emberPositionsArr[i * 3] = (Math.random() - 0.5) * 160;
          }
        }
        emberGeom.setAttribute('position', new THREE.BufferAttribute(emberPositionsArr, 3));
        emberGeom.attributes.position.needsUpdate = true;

        // Slow parallax scroll shift
        wavePoints.position.y = window.scrollY * -0.015;
        embers.position.y = window.scrollY * -0.025;

        renderer.render(scene, camera);
      }
    };

    observer.observe(canvas);
  }

  /* =========================================================================
     2. INTERACTIVE 3D GLASS PRISM / LENS (HERO COLLAGE ELEMENT)
     ========================================================================= */

  function initGlassPrism() {
    const container = document.getElementById('three-prism-container');
    if (!container) return;

    let width = container.clientWidth || 128;
    let height = container.clientHeight || 128;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 7;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const spotlight = new THREE.SpotLight(0xfff5e6, 2.5);
    spotlight.position.set(5, 5, 5);
    spotlight.angle = Math.PI / 4;
    scene.add(spotlight);

    const cursorLight = new THREE.PointLight(0xc5a880, 4.0, 20);
    cursorLight.position.set(-2, -2, 2);
    scene.add(cursorLight);

    const group = new THREE.Group();
    scene.add(group);

    // Octahedron geometry
    const outerGeom = new THREE.OctahedronGeometry(2.1, 0);

    // Glass material
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.05,
      roughness: 0.08,
      transmission: 0.92,
      ior: 1.55,
      thickness: 1.8,
      specularIntensity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 1.0,
      side: THREE.DoubleSide
    });

    const glassMesh = new THREE.Mesh(outerGeom, glassMaterial);
    group.add(glassMesh);

    // Gold inner core
    const coreGeom = new THREE.IcosahedronGeometry(0.65, 0);
    const goldMaterial = new THREE.MeshStandardMaterial({
      color: 0xc5a880,
      metalness: 0.95,
      roughness: 0.18,
      flatShading: true
    });
    const coreMesh = new THREE.Mesh(coreGeom, goldMaterial);
    group.add(coreMesh);

    // Wireframe lines overlay
    const edges = new THREE.EdgesGeometry(outerGeom);
    const wireMat = new THREE.LineBasicMaterial({
      color: 0xc5a880,
      transparent: true,
      opacity: 0.35
    });
    const wireSegments = new THREE.LineSegments(edges, wireMat);
    group.add(wireSegments);

    window.addEventListener('resize', () => {
      width = container.clientWidth || 128;
      height = container.clientHeight || 128;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });

    activeRenderers['three-prism-container'] = {
      active: true,
      render: (time) => {
        // Continuous rotation combined with mouse tilt
        const baseRotationY = time * 0.15;
        const baseRotationX = time * 0.1;
        const targetRotationX = baseRotationX + mouseY * 0.8;
        const targetRotationY = baseRotationY + mouseX * 0.8;

        group.rotation.x += (targetRotationX - group.rotation.x) * 0.08;
        group.rotation.y += (targetRotationY - group.rotation.y) * 0.08;

        // Core floats
        coreMesh.position.y = Math.sin(time * 2.2) * 0.18;
        coreMesh.position.z = Math.cos(time * 1.5) * 0.15;
        coreMesh.rotation.y -= 0.02;

        // Volumetric point light follows mouse coordinate plane
        cursorLight.position.x = mouseX * 6.5;
        cursorLight.position.y = mouseY * 6.5;

        renderer.render(scene, camera);
      }
    };

    observer.observe(container);
  }

  /* =========================================================================
     3. INTERACTIVE 3D CAMERA LENS ASSEMBLY (ABOUT US GRID CARD)
     ========================================================================= */

  function initCameraLens() {
    const container = document.getElementById('three-lens-container');
    if (!container) return;

    let width = container.clientWidth;
    let height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.z = 6;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    // Dynamic light tracking
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
    scene.add(ambientLight);

    const warmLight = new THREE.DirectionalLight(0xfff5e6, 1.5);
    warmLight.position.set(3, 4, 3);
    scene.add(warmLight);

    const goldPointLight = new THREE.PointLight(0xc5a880, 2.5, 10);
    goldPointLight.position.set(-2, -2, 1);
    scene.add(goldPointLight);

    // Group for lens
    const lensGroup = new THREE.Group();
    scene.add(lensGroup);

    // 1. Dark outer lens barrel
    const barrelGeo = new THREE.CylinderGeometry(1.5, 1.5, 0.75, 32, 1, true);
    const barrelMat = new THREE.MeshStandardMaterial({
      color: 0x18181b, // zinc-900
      metalness: 0.85,
      roughness: 0.25,
      side: THREE.DoubleSide
    });
    const barrel = new THREE.Mesh(barrelGeo, barrelMat);
    barrel.rotation.x = Math.PI / 2;
    lensGroup.add(barrel);

    // 2. Gold front bezel ring
    const goldRimGeo = new THREE.TorusGeometry(1.52, 0.04, 16, 64);
    const goldRimMat = new THREE.MeshStandardMaterial({
      color: 0xc5a880,
      metalness: 0.95,
      roughness: 0.15
    });
    const goldRim = new THREE.Mesh(goldRimGeo, goldRimMat);
    goldRim.position.z = 0.37;
    lensGroup.add(goldRim);

    // 3. Volumetric transparent glass dome representing lens coating
    const glassGeo = new THREE.SphereGeometry(1.4, 32, 16, 0, Math.PI * 2, 0, Math.PI / 3.2);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbebfe, // slight blue glass tint
      metalness: 0.1,
      roughness: 0.04,
      transmission: 0.93,
      ior: 1.6,
      thickness: 0.6,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide
    });
    const frontElement = new THREE.Mesh(glassGeo, glassMat);
    frontElement.rotation.x = Math.PI / 2;
    frontElement.position.z = 0.2;
    lensGroup.add(frontElement);

    // 4. Detailed overlapping Aperture Blades mechanism
    const bladesGroup = new THREE.Group();
    bladesGroup.position.z = -0.15;
    lensGroup.add(bladesGroup);

    const bladeCount = 6;
    const blades = [];

    // Create a physical blade geometric shape
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, 0);
    bladeShape.lineTo(0.68, 0.12);
    bladeShape.lineTo(0.48, 0.62);
    bladeShape.lineTo(-0.15, 0.48);
    bladeShape.closePath();

    const bladeGeo = new THREE.ShapeGeometry(bladeShape);
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0x09090b, // zinc-950 graphite steel look
      metalness: 0.8,
      roughness: 0.32,
      side: THREE.DoubleSide
    });

    const pivotRadius = 0.72;
    for (let i = 0; i < bladeCount; i++) {
      const angle = (i / bladeCount) * Math.PI * 2;
      const pivot = new THREE.Group();
      
      pivot.position.set(Math.cos(angle) * pivotRadius, Math.sin(angle) * pivotRadius, i * 0.005);
      pivot.rotation.z = angle;

      const bladeMesh = new THREE.Mesh(bladeGeo, bladeMat);
      bladeMesh.position.set(0.08, -0.08, 0);
      pivot.add(bladeMesh);

      bladesGroup.add(pivot);
      blades.push(pivot);
    }

    // Scroll mapping calculation variables
    let currentApertureOffset = -0.25;

    window.addEventListener('resize', () => {
      width = container.clientWidth;
      height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });

    activeRenderers['three-lens-container'] = {
      active: true,
      render: (time) => {
        // Calculate About scroll positioning fraction
        const rect = container.getBoundingClientRect();
        const vh = window.innerHeight;
        
        // Percent screen overlap
        const startVisible = vh;
        const endVisible = -rect.height;
        const scrollFraction = Math.max(0, Math.min(1, (startVisible - rect.top) / (startVisible - endVisible)));

        // Morph aperture: scroll maps f/1.2 (rotation: -0.28) to f/22 (rotation: 0.7)
        const targetAperture = -0.28 + scrollFraction * 0.98;
        currentApertureOffset += (targetAperture - currentApertureOffset) * 0.1;

        // Apply rotation to blades around their respective pivots
        blades.forEach((pivot, i) => {
          const baseAngle = (i / bladeCount) * Math.PI * 2;
          pivot.rotation.z = baseAngle + currentApertureOffset;
        });

        // Mouse coordinates apply parallax rotation to entire lens assembly
        const targetRotX = mouseY * 0.65;
        const targetRotY = mouseX * 0.65;
        lensGroup.rotation.x += (targetRotX - lensGroup.rotation.x) * 0.08;
        lensGroup.rotation.y += (targetRotY - lensGroup.rotation.y) * 0.08;

        // Wobble highlights inside the glass
        goldPointLight.position.x = mouseX * 5;
        goldPointLight.position.y = mouseY * 5;

        renderer.render(scene, camera);
      }
    };

    observer.observe(container);
  }

  /* =========================================================================
     4. SERVICE CARDS - SIX INTERACTIVE 3D MICRO-SCENES
     ========================================================================= */

  function initServicesIcons() {
    const iconElements = document.querySelectorAll('.three-service-icon');
    
    iconElements.forEach(container => {
      const type = container.dataset.service;
      if (!type) return;

      const size = 48; // fixed 48px
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 10);
      camera.position.z = 4.2;

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(size, size);
      container.appendChild(renderer.domElement);

      // Simple lighting setup for micro elements
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
      scene.add(ambientLight);

      const directional = new THREE.DirectionalLight(0xfff5e6, 1.5);
      directional.position.set(2, 2, 2);
      scene.add(directional);

      const highlight = new THREE.PointLight(0xc5a880, 2.5, 5);
      highlight.position.set(-1, -1, 1);
      scene.add(highlight);

      // Object group
      const objGroup = new THREE.Group();
      scene.add(objGroup);

      // Track card hover coordinates
      let isHovered = false;
      let hoverFraction = 0.0;
      
      const parentCard = container.closest('.relative.bg-zinc-900');
      if (parentCard) {
        parentCard.addEventListener('mouseenter', () => isHovered = true);
        parentCard.addEventListener('mouseleave', () => isHovered = false);
      }

      /* ----------------------------------------------------
         Unique Geometry Setup based on service type
         ---------------------------------------------------- */
      let animateSpecificObject = () => {};

      if (type === 'photography') {
        // DSLR Lens cylinder barrel + focus rings
        const lensGeo = new THREE.CylinderGeometry(0.7, 0.7, 0.8, 16);
        const lensMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.8, roughness: 0.3 });
        const lensMesh = new THREE.Mesh(lensGeo, lensMat);
        lensMesh.rotation.x = Math.PI / 2;
        objGroup.add(lensMesh);

        // Golden focus adjustment rings
        const ringGeo = new THREE.TorusGeometry(0.71, 0.035, 8, 24);
        const ringMat = new THREE.MeshStandardMaterial({ color: 0xc5a880, metalness: 0.95, roughness: 0.1 });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.position.z = 0.2;
        objGroup.add(ringMesh);

        animateSpecificObject = (time) => {
          // Hover zooms (scales) and focuses
          const scale = 1.0 + hoverFraction * 0.2;
          objGroup.scale.set(scale, scale, scale);
          // Rotation shift
          objGroup.rotation.y = time * 0.2 + hoverFraction * 1.5;
          objGroup.rotation.x = Math.sin(time * 0.5) * 0.15;
        };

      } else if (type === 'videography') {
        // 3D Classic movie film reel
        const reelShape = new THREE.Shape();
        reelShape.absarc(0, 0, 0.85, 0, Math.PI * 2, false);
        // Cutout five aesthetic circles
        for (let i = 0; i < 5; i++) {
          const angle = (i / 5) * Math.PI * 2;
          const path = new THREE.Path();
          path.absarc(Math.cos(angle) * 0.45, Math.sin(angle) * 0.45, 0.16, 0, Math.PI * 2, true);
          reelShape.holes.push(path);
        }
        
        const extrudeOptions = { depth: 0.12, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.015, bevelThickness: 0.015 };
        const reelGeo = new THREE.ExtrudeGeometry(reelShape, extrudeOptions);
        const reelMat = new THREE.MeshStandardMaterial({ color: 0xc5a880, metalness: 0.9, roughness: 0.2 });
        const reelMesh = new THREE.Mesh(reelGeo, reelMat);
        reelMesh.position.z = -0.06;
        objGroup.add(reelMesh);

        animateSpecificObject = (time) => {
          // Hover speeds up rotation speed
          const speed = 0.5 + hoverFraction * 3.5;
          objGroup.rotation.z -= speed * 0.05;
          objGroup.rotation.y = Math.sin(time * 0.5) * 0.15;
          objGroup.rotation.x = Math.cos(time * 0.5) * 0.15;
        };

      } else if (type === 'editing') {
        // 3D Glass triangular prism casting color lines
        const prismGeo = new THREE.ConeGeometry(0.75, 1.2, 3);
        const prismMat = new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          metalness: 0.05,
          roughness: 0.05,
          transmission: 0.9,
          ior: 1.5,
          transparent: true,
          opacity: 0.8
        });
        const prism = new THREE.Mesh(prismGeo, prismMat);
        prism.rotation.x = Math.PI / 4;
        objGroup.add(prism);

        // Rainbow light lines
        const linesGroup = new THREE.Group();
        objGroup.add(linesGroup);

        const colors = [0xef4444, 0x10b981, 0x3b82f6]; // Red, green, blue
        colors.forEach((col, k) => {
          const lGeo = new THREE.CylinderGeometry(0.012, 0.012, 1.3);
          const lMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0 });
          const line = new THREE.Mesh(lGeo, lMat);
          line.rotation.z = Math.PI / 2 + (k - 1) * 0.25;
          line.position.x = 0.6;
          line.position.y = (k - 1) * 0.15;
          linesGroup.add(line);
        });

        animateSpecificObject = (time) => {
          // Slow rotation
          objGroup.rotation.y = time * 0.45;
          // Fade rainbow lines in and spread on hover
          linesGroup.children.forEach((line, k) => {
            line.material.opacity = hoverFraction * 0.85;
            line.scale.x = 1.0 + hoverFraction * 0.4;
          });
        };

      } else if (type === 'rental') {
        // Volumetric Spotlight box with stand
        const boxGeo = new THREE.BoxGeometry(0.68, 0.68, 0.4);
        const boxMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, metalness: 0.8, roughness: 0.3 });
        const boxMesh = new THREE.Mesh(boxGeo, boxMat);
        boxMesh.position.y = 0.2;
        objGroup.add(boxMesh);

        // White glowing light face inside box
        const faceGeo = new THREE.PlaneGeometry(0.64, 0.64);
        const faceMat = new THREE.MeshBasicMaterial({ color: 0x09090b }); // dark default
        const faceMesh = new THREE.Mesh(faceGeo, faceMat);
        faceMesh.position.z = 0.201;
        boxMesh.add(faceMesh);

        // Thin stand pole
        const standGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.9);
        const standMesh = new THREE.Mesh(standGeo, boxMat);
        standMesh.position.y = -0.4;
        objGroup.add(standMesh);

        // Volumetric Cone light beam
        const beamGeo = new THREE.ConeGeometry(0.9, 2.2, 16, 1, true);
        const beamMat = new THREE.MeshBasicMaterial({
          color: 0xfef08a, // soft yellow
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide
        });
        const beamMesh = new THREE.Mesh(beamGeo, beamMat);
        beamMesh.rotation.x = Math.PI / 2;
        beamMesh.position.z = 1.2;
        boxMesh.add(beamMesh);

        animateSpecificObject = (time) => {
          // Gentle idle swing
          objGroup.rotation.y = Math.sin(time * 0.8) * 0.35 + hoverFraction * 0.45;
          objGroup.rotation.x = 0.1 + Math.cos(time * 0.6) * 0.08;

          // On hover, spotlight turns ON (glowing face & cone visibility)
          faceMat.color.setHex(isHovered ? 0xfff5e6 : 0x09090b);
          beamMat.opacity = hoverFraction * 0.45;
        };

      } else if (type === 'drone') {
        // Quadcopter drone body (spherical shell + crossbars + 4 blades)
        const coreGeo = new THREE.SphereGeometry(0.35, 8, 8);
        const coreMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.9, roughness: 0.2 });
        const core = new THREE.Mesh(coreGeo, coreMat);
        objGroup.add(core);

        // Crossbars
        const barGeo1 = new THREE.CylinderGeometry(0.04, 0.04, 1.4);
        barGeo1.rotateZ(Math.PI / 4);
        const barGeo2 = new THREE.CylinderGeometry(0.04, 0.04, 1.4);
        barGeo2.rotateZ(-Math.PI / 4);

        const bar1 = new THREE.Mesh(barGeo1, coreMat);
        const bar2 = new THREE.Mesh(barGeo2, coreMat);
        bar1.rotation.x = Math.PI / 2;
        bar2.rotation.x = Math.PI / 2;
        objGroup.add(bar1);
        objGroup.add(bar2);

        // 4 Propellers
        const props = [];
        const propGeo = new THREE.BoxGeometry(0.36, 0.015, 0.04);
        const propMat = new THREE.MeshStandardMaterial({ color: 0xc5a880, metalness: 0.8, roughness: 0.3 });

        const offsets = [
          { x: 0.5, y: 0.5 },
          { x: -0.5, y: 0.5 },
          { x: 0.5, y: -0.5 },
          { x: -0.5, y: -0.5 }
        ];

        offsets.forEach(offset => {
          const prop = new THREE.Mesh(propGeo, propMat);
          prop.position.set(offset.x, 0.05, offset.y);
          objGroup.add(prop);
          props.push(prop);
        });

        animateSpecificObject = (time) => {
          // Hover speeds up props to ultra high speed
          const propSpeed = 0.15 + hoverFraction * 3.8;
          props.forEach(p => {
            p.rotation.y += propSpeed;
          });

          // Drone hovers (moves up & down)
          objGroup.position.y = Math.sin(time * 3.5) * 0.15;
          objGroup.rotation.y = time * 0.2;
          objGroup.rotation.x = Math.sin(time * 1.5) * 0.1;
        };

      } else if (type === 'events') {
        // Vocal dynamic microphone model on a stand
        const micGeo = new THREE.CylinderGeometry(0.1, 0.065, 0.6);
        const micMat = new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.85, roughness: 0.25 });
        const mic = new THREE.Mesh(micGeo, micMat);
        mic.rotation.x = Math.PI / 3;
        mic.position.y = 0.2;
        objGroup.add(mic);

        // Grid mesh dome
        const domeGeo = new THREE.SphereGeometry(0.14, 16, 16);
        const domeMat = new THREE.MeshStandardMaterial({
          color: 0xc5a880,
          metalness: 0.95,
          roughness: 0.15,
          wireframe: true
        });
        const dome = new THREE.Mesh(domeGeo, domeMat);
        dome.position.set(0, 0.32, -0.185); // Offset relative to angled mic cylinder
        mic.add(dome);

        // Stand base ring
        const standBase = new THREE.Mesh(
          new THREE.CylinderGeometry(0.3, 0.3, 0.04, 16),
          micMat
        );
        standBase.position.y = -0.6;
        objGroup.add(standBase);

        // Vertical pole
        const pole = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 1.0),
          micMat
        );
        pole.position.y = -0.1;
        objGroup.add(pole);

        animateSpecificObject = (time) => {
          // Shake/tilt mic on hover, sweeps light highlight color
          objGroup.rotation.y = Math.sin(time * 1.1) * 0.25 + hoverFraction * 0.35;
          objGroup.rotation.z = Math.cos(time * 0.8) * 0.1 + hoverFraction * 0.15;
          
          highlight.intensity = 2.5 + Math.sin(time * 3) * hoverFraction * 4.0;
        };
      }

      // Add to render queue
      activeRenderers[type] = {
        active: false,
        render: (time) => {
          // Ease hover transition
          const targetHover = isHovered ? 1.0 : 0.0;
          hoverFraction += (targetHover - hoverFraction) * 0.12;

          animateSpecificObject(time);

          renderer.render(scene, camera);
        }
      };

      observer.observe(container);
    });
  }

  /* =========================================================================
     GLOBAL INITIALIZER & MASTER TICK LOOP
     ========================================================================= */

  function initializeEffects() {
    initGlobalParticles();
    initGlassPrism();
    initCameraLens();
    initServicesIcons();

    // Start Unified RequestAnimationFrame Render loop
    const clock = new THREE.Clock();

    function masterTick() {
      requestAnimationFrame(masterTick);

      const time = clock.getElapsedTime();
      updateMousePhysics();

      // Execute rendering for visible components only
      for (const id in activeRenderers) {
        if (activeRenderers[id].active) {
          activeRenderers[id].render(time);
        }
      }
    }

    masterTick();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeEffects);
  } else {
    initializeEffects();
  }
})();
