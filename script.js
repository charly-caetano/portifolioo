/* ======================== THREE.JS ======================== */
        const canvas = document.querySelector('#webgl');
        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x030308, 0.012);

        const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        renderer.setSize(innerWidth, innerHeight);
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

        const universeGroup = new THREE.Group();
        scene.add(universeGroup);

        // Buraco negro
        const blackHole = new THREE.Mesh(
            new THREE.SphereGeometry(8, 64, 64),
            new THREE.MeshBasicMaterial({ color: 0x000000 })
        );
        universeGroup.add(blackHole);

        const halo = new THREE.Mesh(
            new THREE.SphereGeometry(8.5, 64, 64),
            new THREE.MeshBasicMaterial({ color: 0x9d4edd, transparent: true, opacity: 0.15, blending: THREE.AdditiveBlending, side: THREE.BackSide })
        );
        universeGroup.add(halo);

        // Disco de acreção
        const diskCount = 15000;
        const diskGeo = new THREE.BufferGeometry();
        const diskPos = new Float32Array(diskCount * 3);
        const diskColors = new Float32Array(diskCount * 3);
        const cInner = new THREE.Color(0xffffff);
        const cMid = new THREE.Color(0x9d4edd);
        const cOuter = new THREE.Color(0x00f2ff);

        for (let i = 0; i < diskCount; i++) {
            const r = 10 + Math.random() * 25;
            const t = Math.random() * Math.PI * 2;
            const y = (Math.random() - 0.5) * (30 / r);
            diskPos[i * 3] = Math.cos(t) * r; diskPos[i * 3 + 1] = y; diskPos[i * 3 + 2] = Math.sin(t) * r;
            const mc = new THREE.Color();
            const lf = (r - 10) / 25;
            if (lf < 0.3) mc.lerpColors(cInner, cMid, lf / 0.3);
            else mc.lerpColors(cMid, cOuter, (lf - 0.3) / 0.7);
            diskColors[i * 3] = mc.r; diskColors[i * 3 + 1] = mc.g; diskColors[i * 3 + 2] = mc.b;
        }
        diskGeo.setAttribute('position', new THREE.BufferAttribute(diskPos, 3));
        diskGeo.setAttribute('color', new THREE.BufferAttribute(diskColors, 3));

        const particleTexture = new THREE.TextureLoader().load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/sprites/circle.png');
        const diskMat = new THREE.PointsMaterial({ size: 0.3, vertexColors: true, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, map: particleTexture });
        const accretionDisk = new THREE.Points(diskGeo, diskMat);
        accretionDisk.rotation.x = Math.PI * 0.1;
        universeGroup.add(accretionDisk);

        // Estrelas
        const starsGeo = new THREE.BufferGeometry();
        const starsPos = new Float32Array(5000 * 3);
        for (let i = 0; i < 15000; i++) starsPos[i] = (Math.random() - 0.5) * 400;
        starsGeo.setAttribute('position', new THREE.BufferAttribute(starsPos, 3));
        const stars = new THREE.Points(starsGeo, new THREE.PointsMaterial({ size: 0.4, color: 0xffffff, transparent: true, opacity: 0.6, map: particleTexture, blending: THREE.AdditiveBlending, depthWrite: false }));
        scene.add(stars);

        /* ======================== GSAP SCROLL ======================== */
        gsap.registerPlugin(ScrollTrigger);

        function updateCamera() {
            camera.position.set(0, 10, innerWidth < 768 ? 60 : 45);
            camera.lookAt(0, 0, 0);
        }
        updateCamera();

        gsap.set(["#hero", "#skills", "#projects", "#about", "#contact"], { autoAlpha: 0, y: 50 });
        gsap.to("#hero", { autoAlpha: 1, y: 0, duration: 1.5, delay: 0.3 });

        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: ".overlay-container",
                start: "top top",
                end: "bottom bottom",
                scrub: 1.5,
                onUpdate: s => document.getElementById('progressBar').style.width = `${s.progress * 100}%`
            }
        });

        tl.to(camera.position, { z: 25, y: -5, duration: 2 }, 0)
            .to(camera.rotation, { x: 0.2, duration: 2 }, 0)
            .to("#hero", { autoAlpha: 0, y: -50, duration: 0.5 }, 0)
            .to("#skills", { autoAlpha: 1, y: 0, duration: 0.5 }, 1)

            // Tempo normal para Skills
            .to(camera.position, { x: 20, y: 15, z: -10, duration: 2 }, 2)
            .to(camera.rotation, { y: 0.8, x: -0.2, duration: 2 }, 2)
            .to("#skills", { autoAlpha: 0, y: -50, duration: 0.5 }, 3)
            .to("#projects", { autoAlpha: 1, y: 0, duration: 0.5 }, 4)

            // Mais tempo em tela para Projetos
            .to(camera.position, { x: -20, y: 0, z: 30, duration: 4 }, 4)
            .to(camera.rotation, { y: -0.3, x: 0, duration: 4 }, 4)
            .to("#projects", { autoAlpha: 0, y: -50, duration: 0.5 }, 7)
            .to("#about", { autoAlpha: 1, y: 0, duration: 0.5 }, 8)

            // Sobre / Contato
            .to(camera.position, { x: -30, y: 5, z: 40, duration: 2 }, 8)
            .to(camera.rotation, { y: -0.5, x: 0, duration: 2 }, 8)
            .to("#about", { autoAlpha: 0, y: -50, duration: 0.5 }, 9.5)
            .to("#contact", { autoAlpha: 1, y: 0, duration: 0.5 }, 10.5);

        /* Skill bars animam quando skills section fica visível */
        ScrollTrigger.create({
            trigger: "#skills",
            start: "top center",
            onEnter: () => {
                document.querySelectorAll('.skill-bar-fill').forEach(bar => {
                    bar.style.width = bar.dataset.width + '%';
                });
            }
        });

        /* ======================== MOUSE PARALLAX ======================== */
        const mouse = { x: 0, y: 0 };
        const windowHalf = { x: innerWidth / 2, y: innerHeight / 2 };
        addEventListener('mousemove', e => { mouse.x = e.clientX - windowHalf.x; mouse.y = e.clientY - windowHalf.y; });

        /* ======================== LOOP ======================== */
        const clock = new THREE.Clock();
        function animate() {
            requestAnimationFrame(animate);
            const t = clock.getElapsedTime();
            accretionDisk.rotation.y = t * 0.15;
            universeGroup.rotation.z = Math.sin(t * 0.1) * 0.05;
            stars.rotation.y = t * 0.02;
            stars.rotation.x = t * 0.01;
            camera.position.x += ((mouse.x * 0.01) - camera.position.x) * 0.05;
            camera.position.y += ((-mouse.y * 0.01) - camera.position.y) * 0.05;
            renderer.render(scene, camera);
        }

        addEventListener('resize', () => {
            windowHalf.x = innerWidth / 2; windowHalf.y = innerHeight / 2;
            camera.aspect = innerWidth / innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(innerWidth, innerHeight);
            updateCamera();
        });

        animate();

        /* ======================== UI INTERATIVA ======================== */
        function selectService(el) {
            document.querySelectorAll('[data-service]').forEach(s => {
                s.style.borderColor = '';
                s.style.color = '';
                s.style.background = '';
            });
            el.style.borderColor = 'rgba(0,242,255,0.5)';
            el.style.color = '#00f2ff';
            el.style.background = 'rgba(0,242,255,0.08)';
        }

        function sendForm() {
            const btn = document.querySelector('.submit-btn');
            
            const name = document.getElementById('fname').value;
            const email = document.getElementById('femail').value;
            const company = document.getElementById('fcompany').value;
            const message = document.getElementById('fmessage').value;

            if (!name || !email) { alert('Pronto... Mas eu preciso do seu Nome e Email no mínimo!'); return; }

            // Loading state
            btn.innerHTML = 'Transmitindo...';
            btn.style.opacity = '0.5';
            btn.style.pointerEvents = 'none';

            // Pega o serviço que tiver sido clicado via cor (pois a classe não mudou)
            let selectedNode = Array.from(document.querySelectorAll('[data-service]')).find(s => s.style.color !== '');
            let selectedService = selectedNode ? selectedNode.innerText : "Não selecionado";

            fetch("https://formsubmit.co/ajax/charly.caetano@gmail.com", {
                method: "POST",
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    _subject: "Nova Mensagem de Contato (Portfólio Black-Holes)",
                    Nome: name,
                    Email: email,
                    Empresa: company || 'Não informada',
                    Serviço_Desejado: selectedService,
                    Mensagem: message || 'Nenhuma mensagem descritiva inserida.'
                })
            })
            .then(response => response.json())
            .then(data => {
                const toast = document.getElementById('toast');
                toast.classList.add('show');
                setTimeout(() => toast.classList.remove('show'), 4000);
                
                // Reset
                document.getElementById('fname').value = '';
                document.getElementById('femail').value = '';
                document.getElementById('fcompany').value = '';
                document.getElementById('fmessage').value = '';
                document.querySelectorAll('[data-service]').forEach(s => { s.style.borderColor = ''; s.style.color = ''; s.style.background = ''; });
            })
            .catch(error => {
                alert("Falha de transmissão. Verifique sua conexão e tente de novo!");
                console.error(error);
            })
            .finally(() => {
                btn.innerHTML = '↗ Transmitir Mensagem';
                btn.style.opacity = '1';
                btn.style.pointerEvents = 'auto';
            });
        }
