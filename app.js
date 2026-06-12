document.addEventListener('DOMContentLoaded', () => {

    // -------------------------------------------------------------
    // 1. Sticky Navbar Scroll Trigger
    // -------------------------------------------------------------
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // -------------------------------------------------------------
    // 2. Background Drift Particles
    // -------------------------------------------------------------
    const bgCanvas = document.getElementById('bg-particles');
    const bgCtx = bgCanvas.getContext('2d');
    
    let bgWidth = bgCanvas.width = window.innerWidth;
    let bgHeight = bgCanvas.height = window.innerHeight;
    
    let particles = [];
    const particleCount = 80;

    class DriftParticle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * bgWidth;
            this.y = Math.random() * bgHeight;
            this.size = Math.random() * 3 + 1;
            this.speedX = (Math.random() * 0.4 - 0.2);
            this.speedY = (Math.random() * 0.4 - 0.2);
            this.opacity = Math.random() * 0.3 + 0.1;
            this.color = Math.random() > 0.5 ? '#0f62fe' : '#00f2fe';
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            if (this.x < 0 || this.x > bgWidth || this.y < 0 || this.y > bgHeight) {
                this.reset();
            }
        }
        draw() {
            bgCtx.beginPath();
            bgCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            bgCtx.fillStyle = this.color;
            bgCtx.globalAlpha = this.opacity;
            bgCtx.fill();
        }
    }

    for (let i = 0; i < particleCount; i++) {
        particles.push(new DriftParticle());
    }

    const animateBg = () => {
        bgCtx.clearRect(0, 0, bgWidth, bgHeight);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        bgCtx.globalAlpha = 1.0; // reset
        requestAnimationFrame(animateBg);
    };
    animateBg();

    window.addEventListener('resize', () => {
        bgWidth = bgCanvas.width = window.innerWidth;
        bgHeight = bgCanvas.height = window.innerHeight;
    });

    // -------------------------------------------------------------
    // 3. Scroll Reveal intersection observer
    // -------------------------------------------------------------
    const reveals = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    reveals.forEach(el => revealObserver.observe(el));

    // -------------------------------------------------------------
    // 4. Metric Count-Up Animation
    // -------------------------------------------------------------
    const metricsSection = document.querySelector('.metrics-section');
    const metricNums = document.querySelectorAll('.metric-num');
    let metricsAnimated = false;

    const animateValue = (el, start, end, duration, suffix) => {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            let val = progress * (end - start) + start;
            
            // Format output based on if decimal is needed
            if (end % 1 !== 0) {
                el.textContent = val.toFixed(2) + suffix;
            } else {
                el.textContent = Math.floor(val) + suffix;
            }

            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                el.textContent = end + suffix; // Guarantee exact end value
            }
        };
        window.requestAnimationFrame(step);
    };

    const metricsObserver = new IntersectionObserver((entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !metricsAnimated) {
            metricsAnimated = true;
            metricNums.forEach(num => {
                const target = parseFloat(num.getAttribute('data-target'));
                const suffix = num.getAttribute('data-suffix') || '';
                animateValue(num, 0, target, 1500, suffix);
            });
        }
    }, { threshold: 0.2 });

    if (metricsSection) {
        metricsObserver.observe(metricsSection);
    }

    // -------------------------------------------------------------
    // 5. Product Showcase Tabs Logic
    // -------------------------------------------------------------
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            tabContents.forEach(content => {
                if (content.id === `tab-${targetTab}`) {
                    content.classList.add('active');
                } else {
                    content.classList.remove('active');
                }
            });
        });
    });

    // -------------------------------------------------------------
    // 6. Interactive FAQ Accordions
    // -------------------------------------------------------------
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');

        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');

            // Close all items
            faqItems.forEach(i => {
                i.classList.remove('active');
                i.querySelector('.faq-answer').style.maxHeight = null;
            });

            // Toggle selected item
            if (!isActive) {
                item.classList.add('active');
                answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });

    // -------------------------------------------------------------
    // 7. Simulated Vitals (ECG Oscilloscope)
    // -------------------------------------------------------------
    const generateEcgTrace = (canvasId, color, traceSpeed) => {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        const resizeCanvas = () => {
            canvas.width = canvas.parentElement.clientWidth;
            canvas.height = canvas.parentElement.clientHeight;
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        let points = [];
        let time = 0;

        const draw = () => {
            time += traceSpeed;
            let val = 0;
            let cycle = time % (Math.PI * 2);

            // Mathematical representation of ECG heart beat cycle
            if (cycle > 0.0 && cycle < 0.2) {
                // P wave
                val = Math.sin((cycle / 0.2) * Math.PI) * 0.15;
            } else if (cycle >= 0.22 && cycle < 0.28) {
                // Q wave
                val = -((cycle - 0.22) / 0.06) * 0.15;
            } else if (cycle >= 0.28 && cycle < 0.34) {
                // R spike
                let t = (cycle - 0.28) / 0.06;
                val = -0.15 + t * 1.25;
            } else if (cycle >= 0.34 && cycle < 0.40) {
                // S dip
                let t = (cycle - 0.34) / 0.06;
                val = 1.1 - t * 1.45;
            } else if (cycle >= 0.40 && cycle < 0.46) {
                // Baseline recovery
                let t = (cycle - 0.40) / 0.06;
                val = -0.35 + t * 0.35;
            } else if (cycle >= 0.65 && cycle < 0.95) {
                // T wave
                val = Math.sin(((cycle - 0.65) / 0.3) * Math.PI) * 0.25;
            }

            let h = canvas.height;
            let y = h / 2 - val * (h * 0.35);

            points.push(y);
            if (points.length > canvas.width) {
                points.shift();
            }

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Draw grids
            ctx.strokeStyle = 'rgba(15, 98, 254, 0.02)';
            ctx.lineWidth = 1;
            for (let i = 0; i < canvas.width; i += 20) {
                ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
            }
            for (let i = 0; i < canvas.height; i += 10) {
                ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
            }

            // Draw line
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.shadowColor = color;
            ctx.shadowBlur = 6;
            ctx.beginPath();
            for (let i = 0; i < points.length; i++) {
                if (i === 0) {
                    ctx.moveTo(i, points[i]);
                } else {
                    ctx.lineTo(i, points[i]);
                }
            }
            ctx.stroke();
            ctx.shadowBlur = 0;

            requestAnimationFrame(draw);
        };
        draw();
    };

    generateEcgTrace('bento-ecg-canvas', '#0f62fe', 0.045);
    generateEcgTrace('showcase-ecg-canvas', '#00f2fe', 0.05);

    // Dynamic BPM display fluctuation
    const bpmDisplay = document.getElementById('live-bpm-value');
    const heroBpmDisplay = document.getElementById('hero-pulse-val');
    setInterval(() => {
        const bpm = 72 + Math.floor(Math.random() * 5) - 2;
        if (bpmDisplay) bpmDisplay.textContent = `${bpm} BPM`;
        if (heroBpmDisplay) heroBpmDisplay.textContent = `${bpm} BPM`;
    }, 2000);

    // -------------------------------------------------------------
    // 8. Showcase Tab 3 Logs Pipeline
    // -------------------------------------------------------------
    const showcaseLog = document.getElementById('showcase-log-container');
    const logPool = [
        'Ingesting telemetry sensor packet #87122',
        'FHIR Resource: Patient/33829490 compiled successfully',
        'EPIC node handshake committed (latency: 12ms)',
        'HL7 message parsed - Type ADT_A08 mapped',
        'Vitals model threshold alert: HR stabilized (72 bpm)',
        'Encryption channel audit: AES-256 integrity green',
        'Dispatching secure routing to Clinician Sarah Ross Portal'
    ];

    const pushShowcaseLog = () => {
        if (!showcaseLog) return;
        const msg = logPool[Math.floor(Math.random() * logPool.length)];
        const row = document.createElement('div');
        row.className = 'anal-log-row';
        
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
        
        row.innerHTML = `<span style="color:var(--color-text-muted); margin-right:8px;">[${timeStr}]</span> <span>${msg}</span>`;
        showcaseLog.appendChild(row);
        
        showcaseLog.scrollTop = showcaseLog.scrollHeight;
        if (showcaseLog.childElementCount > 5) {
            showcaseLog.removeChild(showcaseLog.firstChild);
        }
    };
    
    // Seed initial logs
    for(let i=0; i<4; i++) { pushShowcaseLog(); }
    setInterval(pushShowcaseLog, 3000);

    // -------------------------------------------------------------
    // 9. Three.js Rotating Hologram Hero Visual
    // -------------------------------------------------------------
    const heroContainer = document.getElementById('hero-3d-container');
    const heroCanvas = document.getElementById('hero-canvas');
    if (!heroContainer || !heroCanvas || typeof THREE === 'undefined') return;

    const scene = new THREE.Scene();
    
    // Camera
    const camera = new THREE.PerspectiveCamera(45, heroContainer.clientWidth / heroContainer.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 7.5);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
        canvas: heroCanvas,
        antialias: true,
        alpha: true
    });
    renderer.setSize(heroContainer.clientWidth, heroContainer.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Lights
    const ambientLight = new THREE.AmbientLight(0x0a1020, 1.5);
    scene.add(ambientLight);

    const blueLight = new THREE.PointLight(0x0f62fe, 5.0, 10);
    blueLight.position.set(2, 2, 2);
    scene.add(blueLight);

    const cyanLight = new THREE.PointLight(0x00f2fe, 6.0, 10);
    cyanLight.position.set(-2, -2, 2);
    scene.add(cyanLight);

    // Hologram Group
    const hologramGroup = new THREE.Group();
    scene.add(hologramGroup);

    // Procedural Hologram Human Body structure (Stylized particle mesh)
    const bodyGeometry = new THREE.Group();
    
    // Material
    const pointsMaterial = new THREE.PointsMaterial({
        color: 0x00f2fe,
        size: 0.045,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });

    // Helper: generate points on surface of sphere (head, joints)
    const createSpherePoints = (radius, count, offsetOffsetY = 0) => {
        const pointsArray = [];
        for (let i = 0; i < count; i++) {
            const u = Math.random();
            const v = Math.random();
            const theta = u * 2.0 * Math.PI;
            const phi = Math.acos(2.0 * v - 1.0);
            
            const x = radius * Math.sin(phi) * Math.cos(theta);
            const y = radius * Math.sin(phi) * Math.sin(theta) + offsetOffsetY;
            const z = radius * Math.cos(phi);
            
            pointsArray.push(x, y, z);
        }
        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.Float32BufferAttribute(pointsArray, 3));
        return new THREE.Points(geom, pointsMaterial);
    };

    // Helper: generate points on surface of cylinder (limbs, spine)
    const createCylinderPoints = (radius, height, count, offsetY = 0) => {
        const pointsArray = [];
        for (let i = 0; i < count; i++) {
            const theta = Math.random() * 2 * Math.PI;
            const h = Math.random() * height - height / 2;
            
            const x = radius * Math.cos(theta);
            const y = h + offsetY;
            const z = radius * Math.sin(theta);
            
            pointsArray.push(x, y, z);
        }
        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.Float32BufferAttribute(pointsArray, 3));
        return new THREE.Points(geom, pointsMaterial);
    };

    // Assemble stylized humanoid components
    const head = createSpherePoints(0.45, 250, 1.8);
    const chest = createSpherePoints(0.65, 400, 0.9);
    const hips = createSpherePoints(0.5, 300, 0.0);
    
    // Spine
    const spine = createCylinderPoints(0.12, 1.0, 100, 0.45);
    
    // Arms
    const leftArmUpper = createCylinderPoints(0.08, 0.7, 100, 0.9);
    leftArmUpper.position.set(-0.8, 0.9, 0); leftArmUpper.rotation.z = Math.PI / 4;
    const rightArmUpper = createCylinderPoints(0.08, 0.7, 100, 0.9);
    rightArmUpper.position.set(0.8, 0.9, 0); rightArmUpper.rotation.z = -Math.PI / 4;
    
    // Legs
    const leftLeg = createCylinderPoints(0.12, 1.4, 200, -0.8);
    leftLeg.position.set(-0.35, 0, 0);
    const rightLeg = createCylinderPoints(0.12, 1.4, 200, -0.8);
    rightLeg.position.set(0.35, 0, 0);

    bodyGeometry.add(head, chest, hips, spine, leftArmUpper, rightArmUpper, leftLeg, rightLeg);
    hologramGroup.add(bodyGeometry);

    // Concentric scanner rings rotating around the body
    const scannerGroup = new THREE.Group();
    hologramGroup.add(scannerGroup);

    const ringMatCyan = new THREE.MeshBasicMaterial({
        color: 0x00f2fe,
        wireframe: true,
        transparent: true,
        opacity: 0.35
    });

    const ringMatBlue = new THREE.MeshBasicMaterial({
        color: 0x0f62fe,
        wireframe: true,
        transparent: true,
        opacity: 0.45
    });

    const innerRingGeom = new THREE.TorusGeometry(1.6, 0.02, 8, 80);
    const innerRing = new THREE.Mesh(innerRingGeom, ringMatCyan);
    innerRing.rotation.x = Math.PI / 2;
    scannerGroup.add(innerRing);

    const outerRingGeom = new THREE.TorusGeometry(1.9, 0.015, 8, 80);
    const outerRing = new THREE.Mesh(outerRingGeom, ringMatBlue);
    outerRing.rotation.x = Math.PI / 2;
    outerRing.rotation.y = Math.PI / 8;
    scannerGroup.add(outerRing);

    // Glowing coordinate bounding box lines
    const boxGeometry = new THREE.BoxHelper(bodyGeometry, 0x00f2fe);
    boxGeometry.material.transparent = true;
    boxGeometry.material.opacity = 0.15;
    hologramGroup.add(boxGeometry);

    // DNA helix orbiting particles
    const helixCount = 180;
    const helixGeometry = new THREE.BufferGeometry();
    const helixPositions = new Float32Array(helixCount * 3);
    for (let i = 0; i < helixCount; i++) {
        const theta = (i / helixCount) * Math.PI * 8;
        const radius = 1.3;
        const height = (i / helixCount) * 4.0 - 2.0;

        helixPositions[i * 3] = radius * Math.cos(theta);
        helixPositions[i * 3 + 1] = height;
        helixPositions[i * 3 + 2] = radius * Math.sin(theta);
    }
    helixGeometry.setAttribute('position', new THREE.BufferAttribute(helixPositions, 3));
    const helixMaterial = new THREE.PointsMaterial({
        color: 0x0f62fe,
        size: 0.06,
        transparent: true,
        opacity: 0.7
    });
    const helixPoints = new THREE.Points(helixGeometry, helixMaterial);
    hologramGroup.add(helixPoints);

    // Animation Loop
    const clock = new THREE.Clock();
    const animate = () => {
        requestAnimationFrame(animate);

        const elapsedTime = clock.getElapsedTime();

        // Rotate human body
        bodyGeometry.rotation.y = elapsedTime * 0.25;

        // Animate Scanner rings (Translate vertically up & down)
        innerRing.position.y = Math.sin(elapsedTime * 1.5) * 1.8;
        outerRing.position.y = Math.cos(elapsedTime * 1.5) * 1.8;
        
        // Minor reverse rotation on rings
        innerRing.rotation.z += 0.005;
        outerRing.rotation.z -= 0.003;

        // Helix rotation
        helixPoints.rotation.y = -elapsedTime * 0.4;

        // Rotate entire scene
        hologramGroup.rotation.z = Math.sin(elapsedTime * 0.2) * 0.05;

        renderer.render(scene, camera);
    };
    animate();

    // Resize handlers
    const resizeThree = () => {
        camera.aspect = heroContainer.clientWidth / heroContainer.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(heroContainer.clientWidth, heroContainer.clientHeight);
    };
    window.addEventListener('resize', resizeThree);

});
