// Drone Simulator using Three.js
const Simulation = (function() {
    let scene, camera, renderer, controls;
    let droneGroup;
    let gridHelper, axesHelper;
    let pathLine, pathPoints = [];
    let isAnimating = false;
    
    // Bouncing State
    let isBouncing = false;
    let bounceTime = 0;
    let currentBaseY = 2.5;
    
    // Animation queue and state
    let animationQueue = [];
    let currentAnimation = null;
    let simSpeed = 1;
    let animationPaused = false;
    
    // Virtual state for queue-time planning
    let virtualPosition = new THREE.Vector3(0, 2.5, 0);
    let virtualYaw = 0;
    let activeVelocityDir = new THREE.Vector3(0, 0, 0);
    let activeVelocitySpeed = 0;
    
    // Obstacles and Collisions
    let obstacles = [];
    let prevDronePosition = new THREE.Vector3();
    let isCrashed = false;
    
    // Drone State
    const droneState = {
        x: 0,
        y: 0, // Y is up in Three.js, but typically Z is up in drone coords. 
              // We will use Three.js standard (Y is Up). So, Z is forward/backward, X is left/right.
              // To match UI (Z is Altitude), we'll map: UI-X -> Three-X, UI-Y -> Three-Z, UI-Z(Alt) -> Three-Y
        z: 0,
        yaw: 0, // Rotation around Y axis
        battery: 100,
        isFlying: false
    };

    // UI callbacks
    let onTelemetryUpdate = null;
    let onLog = null;
    let onAnimationComplete = null;

    function init(containerId, telemetryCb, logCb, completeCb) {
        onTelemetryUpdate = telemetryCb;
        onLog = logCb;
        onAnimationComplete = completeCb;

        const container = document.getElementById(containerId);
        
        // Scene setup
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x1a1a1a);
        
        // Camera setup
        camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 20000);
        camera.position.set(0, 450, 700); // Look from higher and further for a wider view
        
        // Renderer setup
        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        container.appendChild(renderer.domElement);
        
        // Controls
        controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.maxPolarAngle = Math.PI / 2 - 0.05; // Don't go below ground
        controls.maxDistance = 4000; // Allow zooming out further for the larger arena
        
        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(100, 200, 50);
        dirLight.castShadow = true;
        scene.add(dirLight);

        // Environment
        createEnvironment();
        createObstacles();
        
        // Flight Path
        const material = new THREE.LineBasicMaterial({ color: 0x00C853, linewidth: 2 });
        const geometry = new THREE.BufferGeometry();
        pathLine = new THREE.Line(geometry, material);
        scene.add(pathLine);

        // Drone
        createDrone();

        // Handle window resize
        window.addEventListener('resize', () => {
            if (!container) return;
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        });

        // Start render loop
        animate();
        updateTelemetryUI();
    }

    function createEnvironment() {
        // Larger Grid (Size: 5000, Divisions: 100 -> 50cm per square for wider arena)
        gridHelper = new THREE.GridHelper(5000, 100, 0x555555, 0x2c2c2c);
        scene.add(gridHelper);

        // Dark floor plane underneath for realistic depth and premium look
        const floorGeo = new THREE.PlaneGeometry(8000, 8000);
        const floorMat = new THREE.MeshLambertMaterial({ color: 0x121212 });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = 0; // level with grid line base
        scene.add(floor);
        
        // Axes
        axesHelper = new THREE.AxesHelper(150); // Slightly larger axes
        scene.add(axesHelper);

        // Landing Pad (Center)
        const padGeo = new THREE.CylinderGeometry(30, 30, 2, 32);
        const padMat = new THREE.MeshLambertMaterial({ color: 0x333333 });
        const pad = new THREE.Mesh(padGeo, padMat);
        pad.position.y = 1;
        scene.add(pad);
        
        const hGeo = new THREE.PlaneGeometry(20, 20);
        const hTex = createHTexture();
        const hMat = new THREE.MeshBasicMaterial({ map: hTex, transparent: true });
        const hMesh = new THREE.Mesh(hGeo, hMat);
        hMesh.rotation.x = -Math.PI / 2;
        hMesh.position.y = 2.1;
        scene.add(hMesh);
    }

    function createHTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 64; canvas.height = 64;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 40px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('H', 32, 32);
        return new THREE.CanvasTexture(canvas);
    }

    function createDrone() {
        droneGroup = new THREE.Group();
        
        // Body
        const bodyGeo = new THREE.BoxGeometry(20, 5, 20);
        const bodyMat = new THREE.MeshLambertMaterial({ color: 0x0D6EFD });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        droneGroup.add(body);
        
        // Arms
        const armGeo = new THREE.BoxGeometry(40, 2, 2);
        const armMat = new THREE.MeshLambertMaterial({ color: 0x222222 });
        const arm1 = new THREE.Mesh(armGeo, armMat);
        arm1.rotation.y = Math.PI / 4;
        droneGroup.add(arm1);
        const arm2 = new THREE.Mesh(armGeo, armMat);
        arm2.rotation.y = -Math.PI / 4;
        droneGroup.add(arm2);
        
        // Props (simplified)
        const propGeo = new THREE.CylinderGeometry(8, 8, 1, 16);
        const propMat = new THREE.MeshBasicMaterial({ color: 0x555555, transparent: true, opacity: 0.7 });
        const propPos = [
            [14, 2, 14], [-14, 2, -14], [14, 2, -14], [-14, 2, 14]
        ];
        
        droneGroup.props = [];
        propPos.forEach(pos => {
            const prop = new THREE.Mesh(propGeo, propMat);
            prop.position.set(pos[0], pos[1], pos[2]);
            droneGroup.add(prop);
            droneGroup.props.push(prop);
        });

        // Indicator LED
        const ledGeo = new THREE.SphereGeometry(2, 8, 8);
        const ledMat = new THREE.MeshBasicMaterial({ color: 0x00C853 });
        droneGroup.led = new THREE.Mesh(ledGeo, ledMat);
        droneGroup.led.position.set(0, 3, 10); // Front
        droneGroup.add(droneGroup.led);

        // Laser Beam representation
        const laserMat = new THREE.LineBasicMaterial({ color: 0xff0000 });
        const laserGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -1000, 0)]);
        droneGroup.laserLine = new THREE.Line(laserGeo, laserMat);
        droneGroup.laserLine.visible = false;
        droneGroup.add(droneGroup.laserLine);

        // Initial position (resting on ground)
        droneGroup.position.y = 2.5; 
        scene.add(droneGroup);
        recordPathPoint();
    }

    function recordPathPoint() {
        pathPoints.push(new THREE.Vector3(droneGroup.position.x, droneGroup.position.y, droneGroup.position.z));
        pathLine.geometry.setFromPoints(pathPoints);
    }

    function animate() {
        requestAnimationFrame(animate);
        
        // Spin props if flying
        if (droneState.isFlying && !animationPaused) {
            droneGroup.props.forEach((prop, i) => {
                prop.rotation.y += (i % 2 === 0 ? 0.5 : -0.5) * simSpeed;
            });
        }

        // Handle Bouncing
        if (isBouncing && !animationPaused) {
            bounceTime += 0.05 * simSpeed;
            droneGroup.position.y = currentBaseY + Math.sin(bounceTime) * 15;
            // Update altitude telemetry during bounce
            droneState.y = droneGroup.position.y;
            updateTelemetryUI();
        }

        // Record previous position for gate crossing checks
        if (droneGroup) {
            prevDronePosition.copy(droneGroup.position);
        }

        // Process animations
        if (isAnimating && !animationPaused && currentAnimation) {
            processAnimation();
            
            // Check collisions after movement
            if (!isCrashed) {
                checkCollisions();
            }
        }

        controls.update();
        renderer.render(scene, camera);
    }

    function processAnimation() {
        const delta = 0.016 * 60 * simSpeed; // Assuming 60fps base
        const speed = currentAnimation.speed * delta;
        let complete = false;

        if (currentAnimation.type === 'move') {
            const target = currentAnimation.target;
            const dir = new THREE.Vector3().subVectors(target, droneGroup.position);
            const dist = dir.length();
            
            if (dist < speed) {
                droneGroup.position.copy(target);
                complete = true;
            } else {
                dir.normalize();
                droneGroup.position.addScaledVector(dir, speed);
            }
        } else if (currentAnimation.type === 'rotate') {
            const targetYaw = currentAnimation.targetYaw;
            let diff = targetYaw - droneGroup.rotation.y;
            
            // Normalize diff to -PI to PI
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            
            const rotSpeed = 0.05 * delta;
            if (Math.abs(diff) < rotSpeed) {
                droneGroup.rotation.y = targetYaw;
                complete = true;
            } else {
                droneGroup.rotation.y += Math.sign(diff) * rotSpeed;
            }
        } else if (currentAnimation.type === 'wait') {
            currentAnimation.elapsed += 16 * simSpeed; // rough ms
            if (currentAnimation.elapsed >= currentAnimation.duration) {
                complete = true;
            }
        }

        // Update state based on physical drone group
        droneState.x = droneGroup.position.x;
        droneState.y = droneGroup.position.y; // Altitude
        droneState.z = droneGroup.position.z;
        droneState.yaw = droneGroup.rotation.y;
        
        updateTelemetryUI();

        if (complete) {
            recordPathPoint();
            currentAnimation = null;
            playNextAnimation();
        }
    }

    function playNextAnimation() {
        if (animationQueue.length > 0) {
            currentAnimation = animationQueue.shift();
            logAction(currentAnimation.desc);
            
            // Deduct battery roughly based on action type
            if (currentAnimation.type === 'move') droneState.battery -= 1;
            else if (currentAnimation.type === 'rotate') droneState.battery -= 0.5;
            
            updateTelemetryUI();
        } else {
            isAnimating = false;
            if (onAnimationComplete) onAnimationComplete();
        }
    }

    function updateTelemetryUI() {
        if (onTelemetryUpdate) {
            // Convert Three.js coordinates to Drone UI Coordinates
            // UI X = Three X
            // UI Y = -Three Z (forward is usually positive Y in UI, but negative Z in Three)
            // UI Alt = Three Y
            onTelemetryUpdate({
                x: droneState.x.toFixed(1),
                y: (-droneState.z).toFixed(1),
                z: (droneState.y > 2.5 ? droneState.y : 0).toFixed(1), // Subtract resting offset for pure altitude
                yaw: (-(droneState.yaw * 180 / Math.PI) % 360).toFixed(0), // Degrees
                battery: Math.max(0, droneState.battery).toFixed(0)
            });
        }
    }

    function logAction(msg) {
        if (onLog && msg) onLog(msg);
    }

    // --- API for Interpreter ---

    function queueCommand(type, params, desc) {
        animationQueue.push({ type, ...params, desc });
    }

    function startExecution() {
        if (animationQueue.length > 0) {
            isAnimating = true;
            animationPaused = false;
            droneState.isFlying = true;
            playNextAnimation();
        }
    }

    function pause() { animationPaused = true; }
    function resume() { animationPaused = false; }
    function stop() {
        animationQueue = [];
        currentAnimation = null;
        isAnimating = false;
        animationPaused = false;
    }

    function reset() {
        stop();
        droneGroup.position.set(0, 2.5, 0);
        droneGroup.rotation.set(0, 0, 0);
        
        virtualPosition.set(0, 2.5, 0);
        virtualYaw = 0;
        activeVelocityDir.set(0, 0, 0);
        activeVelocitySpeed = 0;
        
        isCrashed = false;
        if (droneGroup && droneGroup.led) {
            droneGroup.led.material.color.set(0x00C853); // Green LED
        }
        
        // Reset gate passed states and colors
        obstacles.forEach(obs => {
            if (obs.type === 'gate') {
                obs.passed = false;
                obs.mesh.material.color.set(0xffa726); // Orange
            }
        });
        
        droneState.battery = 100;
        droneState.isFlying = false;
        
        pathPoints = [];
        recordPathPoint();
        
        updateTelemetryUI();
        logAction('System Reset');
    }

    function setSpeed(s) {
        simSpeed = s;
    }

    // Command Helpers
    function takeoff(altitude) {
        const target = virtualPosition.clone();
        target.y = Math.max(target.y, altitude + 2.5);
        virtualPosition.copy(target);
        
        activeVelocityDir.set(0, 0, 0);
        activeVelocitySpeed = 0;
        
        queueCommand('move', { target: target, speed: 2 }, `Take Off to ${altitude}cm`);
        queueCommand('wait', { duration: 500, elapsed: 0 }, null); // Hover briefly
        if (!isAnimating) startExecution();
    }

    function land() {
        const target = virtualPosition.clone();
        target.y = 2.5;
        virtualPosition.copy(target);
        
        activeVelocityDir.set(0, 0, 0);
        activeVelocitySpeed = 0;
        
        queueCommand('move', { target: target, speed: 2 }, `Landing`);
        
        // Check if landing on any custom target pad
        queueCommand('callback', { cb: () => {
            let onTarget = false;
            let targetObs = null;
            for (const obs of obstacles) {
                if (obs.type === 'target') {
                    // Check horizontal distance between drone position and target pad
                    const dist = Math.hypot(droneGroup.position.x - obs.position.x, droneGroup.position.z - obs.position.z);
                    const collisionRadius = obs.radius || 30;
                    if (dist < (collisionRadius + 15)) {
                        onTarget = true;
                        targetObs = obs;
                        break;
                    }
                }
            }
            if (onTarget) {
                logAction("🎯 Landing Target Cleared!", "success");
            } else {
                logAction("Landed safely on the ground.", "info");
            }
        }}, null);

        queueCommand('wait', { duration: 500, elapsed: 0 }, 'Landed');
        if (!isAnimating) startExecution();
    }

    function moveForward(distance) {
        const dir = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0,1,0), virtualYaw);
        const target = virtualPosition.clone().addScaledVector(dir, distance);
        virtualPosition.copy(target);
        
        queueCommand('move', { target: target, speed: 3 }, `Move Forward ${distance}cm`);
        if (!isAnimating) startExecution();
    }

    function moveBackward(distance) {
        const dir = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0,1,0), virtualYaw);
        const target = virtualPosition.clone().addScaledVector(dir, distance);
        virtualPosition.copy(target);
        
        queueCommand('move', { target: target, speed: 3 }, `Move Backward ${distance}cm`);
        if (!isAnimating) startExecution();
    }
    
    function moveLeft(distance) {
        const dir = new THREE.Vector3(-1, 0, 0).applyAxisAngle(new THREE.Vector3(0,1,0), virtualYaw);
        const target = virtualPosition.clone().addScaledVector(dir, distance);
        virtualPosition.copy(target);
        
        queueCommand('move', { target: target, speed: 3 }, `Move Left ${distance}cm`);
        if (!isAnimating) startExecution();
    }
    
    function moveRight(distance) {
        const dir = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0,1,0), virtualYaw);
        const target = virtualPosition.clone().addScaledVector(dir, distance);
        virtualPosition.copy(target);
        
        queueCommand('move', { target: target, speed: 3 }, `Move Right ${distance}cm`);
        if (!isAnimating) startExecution();
    }

    function moveUp(distance) {
        const target = virtualPosition.clone();
        target.y += distance;
        virtualPosition.copy(target);
        
        queueCommand('move', { target: target, speed: 2 }, `Move Up ${distance}cm`);
        if (!isAnimating) startExecution();
    }

    function moveDown(distance) {
        const target = virtualPosition.clone();
        target.y = Math.max(2.5, target.y - distance);
        virtualPosition.copy(target);
        
        queueCommand('move', { target: target, speed: 2 }, `Move Down ${distance}cm`);
        if (!isAnimating) startExecution();
    }

    function rotateLeft(angle) {
        const rad = angle * Math.PI / 180;
        virtualYaw += rad;
        queueCommand('rotate', { targetYaw: virtualYaw }, `Rotate Left ${angle}°`);
        if (!isAnimating) startExecution();
    }

    function rotateRight(angle) {
        const rad = angle * Math.PI / 180;
        virtualYaw -= rad;
        queueCommand('rotate', { targetYaw: virtualYaw }, `Rotate Right ${angle}°`);
        if (!isAnimating) startExecution();
    }

    function changeLEDColor(colorHex) {
        queueCommand('wait', { duration: 100, elapsed: 0 }, `LED changed to ${colorHex}`);
        // A bit of a hack: execute immediately when queued item is reached?
        // We'll queue a tiny wait, and handle actual color change synchronously for simplicity in prototype, 
        // but to sync with animation timeline, it should be a specific animation type.
        // Let's add 'callback' type animation.
        queueCommand('callback', { cb: () => {
            droneGroup.led.material.color.set(colorHex);
        }}, null);
    }

    // Add support for callback execution in processAnimation
    const originalProcessAnimation = processAnimation;
    processAnimation = function() {
        if (currentAnimation && currentAnimation.type === 'callback') {
            currentAnimation.cb();
            currentAnimation = null;
            playNextAnimation();
        } else {
            originalProcessAnimation();
        }
    }

    // Ghost II Helper Methods
    function wait(time) {
        if (activeVelocitySpeed > 0) {
            const frames = time / 16.667;
            const distance = activeVelocitySpeed * frames;
            const displacement = activeVelocityDir.clone().multiplyScalar(distance);
            const target = virtualPosition.clone().add(displacement);
            
            target.y = Math.max(2.5, target.y);
            virtualPosition.copy(target);
            
            queueCommand('move', { target: target, speed: activeVelocitySpeed }, `Fly continuous for ${time}ms`);
        } else {
            queueCommand('wait', { duration: time, elapsed: 0 }, `Wait for ${time}ms`);
        }
        if (!isAnimating) startExecution();
    }

    function calibrate() {
        queueCommand('callback', { cb: () => {
            logAction("Calibration started... Keep drone level.");
        }}, null);
        queueCommand('wait', { duration: 1500, elapsed: 0 }, "Calibrating sensors...");
        queueCommand('callback', { cb: () => {
            logAction("Calibration complete. Gyro & Accel set.");
        }}, null);
        if (!isAnimating) startExecution();
    }

    function spinCircle() {
        virtualYaw -= Math.PI * 2;
        queueCommand('rotate', { targetYaw: virtualYaw, speed: 0.1 }, "Spin for a circle");
        if (!isAnimating) startExecution();
    }

    function circle360() {
        const radius = 50;
        const segments = 16;
        const startPos = virtualPosition.clone();
        const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0,1,0), virtualYaw);
        const center = startPos.clone().addScaledVector(right, radius);
        
        for (let i = 1; i <= segments; i++) {
            const theta = (i / segments) * Math.PI * 2;
            const radialVec = right.clone().negate().applyAxisAngle(new THREE.Vector3(0,1,0), -theta).multiplyScalar(radius);
            const target = center.clone().add(radialVec);
            queueCommand('move', { target: target, speed: 4 }, i === 1 ? "Flying in a 360-degree circle" : null);
        }
        virtualPosition.copy(startPos);
        if (!isAnimating) startExecution();
    }

    function bounce() {
        queueCommand('callback', { cb: () => {
            isBouncing = true;
            bounceTime = 0;
            currentBaseY = droneGroup.position.y;
            logAction("Bouncing up and down");
        }}, null);
    }

    function stopBouncing() {
        queueCommand('callback', { cb: () => {
            isBouncing = false;
            droneGroup.position.y = currentBaseY;
            logAction("Stop bouncing");
        }}, null);
    }

    function takePicture() {
        queueCommand('callback', { cb: () => {
            logAction("📸 Picture taken!");
            const container = document.getElementById('canvas-container');
            const flash = document.createElement('div');
            flash.style.position = 'absolute';
            flash.style.top = '0';
            flash.style.left = '0';
            flash.style.width = '100%';
            flash.style.height = '100%';
            flash.style.backgroundColor = '#ffffff';
            flash.style.opacity = '1';
            flash.style.transition = 'opacity 0.4s ease-out';
            flash.style.pointerEvents = 'none';
            container.appendChild(flash);
            setTimeout(() => {
                flash.style.opacity = '0';
                setTimeout(() => flash.remove(), 400);
            }, 50);
        }}, null);
    }

    function startRecording() {
        queueCommand('callback', { cb: () => {
            logAction("🎥 Video recording started");
            const container = document.getElementById('canvas-container');
            let indicator = document.getElementById('rec-indicator');
            if (!indicator) {
                indicator = document.createElement('div');
                indicator.id = 'rec-indicator';
                indicator.style.position = 'absolute';
                indicator.style.top = '15px';
                indicator.style.left = '15px';
                indicator.style.display = 'flex';
                indicator.style.alignItems = 'center';
                indicator.style.color = '#ff3b30';
                indicator.style.fontSize = '0.9rem';
                indicator.style.fontWeight = 'bold';
                indicator.style.fontFamily = 'sans-serif';
                indicator.style.backgroundColor = 'rgba(0,0,0,0.5)';
                indicator.style.padding = '4px 8px';
                indicator.style.borderRadius = '4px';
                indicator.style.border = '1px solid rgba(255,255,255,0.2)';
                indicator.innerHTML = '<i class="fa-solid fa-circle me-2" style="animation: rec-blink 1s infinite;"></i>REC';
                
                if (!document.getElementById('rec-blink-style')) {
                    const style = document.createElement('style');
                    style.id = 'rec-blink-style';
                    style.innerHTML = '@keyframes rec-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }';
                    document.head.appendChild(style);
                }
                container.appendChild(indicator);
            }
        }}, null);
    }

    function stopRecording() {
        queueCommand('callback', { cb: () => {
            logAction("🎥 Video recording stopped & saved");
            const indicator = document.getElementById('rec-indicator');
            if (indicator) indicator.remove();
        }}, null);
    }

    // --- New Ghost II Commands ---
    
    function motorSpeed(motor, speed) {
        queueCommand('callback', { cb: () => {
            logAction(`⚙️ Motor ${motor} speed set to ${speed}%`);
        }}, null);
    }

    function flyTo(x, y) {
        const target = new THREE.Vector3(x, virtualPosition.y, -y);
        virtualPosition.copy(target);
        
        activeVelocityDir.set(0, 0, 0);
        activeVelocitySpeed = 0;
        
        queueCommand('move', { target: target, speed: 3 }, `Fly to position X: ${x}, Y: ${y}`);
        if (!isAnimating) startExecution();
    }

    function setFlightHeight(height) {
        const targetY = height + 2.5;
        const heightDiff = Math.abs(targetY - virtualPosition.y);
        const climbSpeed = 2.0; // units/frame
        const climbFrames = heightDiff / climbSpeed;
        
        let target = virtualPosition.clone();
        target.y = targetY;
        
        let moveSpeed = climbSpeed;
        let desc = `Set flight height to ${height}cm`;
        
        if (activeVelocitySpeed > 0 && climbFrames > 0) {
            const horizontalDistance = activeVelocitySpeed * climbFrames;
            const displacement = activeVelocityDir.clone().multiplyScalar(horizontalDistance);
            target.add(displacement);
            
            const totalDistance = target.distanceTo(virtualPosition);
            moveSpeed = totalDistance / climbFrames;
            
            desc = `Climb to ${height}cm while flying direction`;
        }
        
        virtualPosition.copy(target);
        queueCommand('move', { target: target, speed: moveSpeed }, desc);
        if (!isAnimating) startExecution();
    }

    function flyDirSpeed(dir, speed) {
        let speedVal = 3.5;
        if (speed === 'slow') speedVal = 1.5;
        if (speed === 'fast') speedVal = 6.0;
        if (dir === 'posHold') speedVal = 0;
        
        let dirVec = new THREE.Vector3(0, 0, 0);
        let forwardDir = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0,1,0), virtualYaw);
        let rightDir = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0,1,0), virtualYaw);
        
        switch(dir) {
            case 'forward': dirVec.copy(forwardDir); break;
            case 'backward': dirVec.copy(forwardDir).negate(); break;
            case 'left': dirVec.copy(rightDir).negate(); break;
            case 'right': dirVec.copy(rightDir); break;
            case 'up': dirVec.set(0, 1, 0); break;
            case 'down': dirVec.set(0, -1, 0); break;
            case 'posHold': dirVec.set(0, 0, 0); break;
        }
        
        activeVelocityDir.copy(dirVec);
        activeVelocitySpeed = speedVal;
        
        queueCommand('callback', { cb: () => {
            if (dir === 'posHold') {
                logAction("Position Hold activated");
            } else {
                logAction(`Start flying ${dir} at ${speed} speed`);
            }
        }}, null);
        
        if (!isAnimating) startExecution();
    }

    function noseRotate(dir, angle) {
        if (dir === 'cw') {
            rotateRight(angle);
        } else {
            rotateLeft(angle);
        }
    }

    function buzzer(pin, state) {
        queueCommand('callback', { cb: () => {
            logAction(`🔊 Buzzer ${pin} is ${state}`);
            if (state === 'on') {
                try {
                    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                    const osc = audioCtx.createOscillator();
                    const gain = audioCtx.createGain();
                    osc.connect(gain);
                    gain.connect(audioCtx.destination);
                    osc.type = 'sine';
                    osc.frequency.value = 1000;
                    gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
                    osc.start();
                    setTimeout(() => {
                        osc.stop();
                        audioCtx.close();
                    }, 150);
                } catch(e) {}
            }
        }}, null);
    }

    function getIRReading() {
        return Math.floor(Math.random() * 80) + 20;
    }

    function irSend() {
        queueCommand('callback', { cb: () => {
            logAction("📡 Infrared interface 5: Sending signal...");
        }}, null);
        queueCommand('wait', { duration: 500, elapsed: 0 }, null);
    }

    function laserSend(pin) {
        queueCommand('callback', { cb: () => {
            logAction(`🔴 Laser interface ${pin}: Sending laser beam...`);
            droneGroup.laserLine.visible = true;
        }}, null);
        queueCommand('wait', { duration: 1000, elapsed: 0 }, null);
        queueCommand('callback', { cb: () => {
            droneGroup.laserLine.visible = false;
        }}, null);
    }

    function getLaserReading(pin) {
        return Math.floor(Math.random() * 150) + 10;
    }

    function setLampColor(pin, color) {
        queueCommand('callback', { cb: () => {
            logAction(`💡 Lamp interface ${pin}: Set color to ${color}`);
            droneGroup.led.material.color.set(color);
        }}, null);
    }

    function setLampState(pin, state) {
        queueCommand('callback', { cb: () => {
            logAction(`💡 Lamp interface ${pin}: Turned ${state}`);
            if (state === 'on') {
                droneGroup.led.visible = true;
            } else {
                droneGroup.led.visible = false;
            }
        }}, null);
    }

    // --- Obstacles & Collision Logic ---
    function createObstacles() {
        // Clear existing obstacles
        obstacles.forEach(obs => {
            scene.remove(obs.mesh);
            if (obs.helpers) obs.helpers.forEach(h => scene.remove(h));
        });
        obstacles = [];
    }

    function addCustomObstacle(type, uiX, uiY, uiZ) {
        const id = 'obs_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
        let mesh;
        const threeX = uiX;
        const threeY = uiZ; // UI Alt -> Three Y
        const threeZ = -uiY; // UI Y -> Three -Z

        let obstacleData = {
            id: id,
            type: type,
            position: new THREE.Vector3(threeX, threeY, threeZ),
            rotation: new THREE.Euler(0, 0, 0),
            scale: 1.0,
            passed: false
        };

        if (type === 'pillar') {
            const height = 180;
            const radius = 15;
            const geo = new THREE.CylinderGeometry(radius, radius, height, 32);
            const mat = new THREE.MeshLambertMaterial({ color: 0xff3b30 }); // Red
            mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(threeX, height / 2, threeZ);
            scene.add(mesh);

            obstacleData.mesh = mesh;
            obstacleData.radius = radius;
            obstacleData.height = height;
        } else if (type === 'wall') {
            const size = new THREE.Vector3(160, 120, 15);
            const geo = new THREE.BoxGeometry(size.x, size.y, size.z);
            const mat = new THREE.MeshLambertMaterial({ color: 0x00ced1 }); // Teal
            mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(threeX, size.y / 2, threeZ);
            scene.add(mesh);

            obstacleData.mesh = mesh;
            obstacleData.size = size;
        } else if (type === 'gate') {
            const group = new THREE.Group();
            
            // Hoop
            const hoopGeo = new THREE.TorusGeometry(35, 5, 8, 24);
            const hoopMat = new THREE.MeshLambertMaterial({ color: 0xffa726 }); // Orange
            const hoopMesh = new THREE.Mesh(hoopGeo, hoopMat);
            hoopMesh.name = 'hoop';
            hoopMesh.rotation.y = 0; // Align parallel to X axis so flight path goes through it along Z
            group.add(hoopMesh);

            // Left leg
            const legGeo = new THREE.CylinderGeometry(2, 2, 120, 16);
            const legMat = new THREE.MeshLambertMaterial({ color: 0x777777 });
            const leftLeg = new THREE.Mesh(legGeo, legMat);
            leftLeg.position.set(-35, -60, 0);
            leftLeg.name = 'leftLeg';
            group.add(leftLeg);

            // Right leg
            const rightLeg = new THREE.Mesh(legGeo, legMat);
            rightLeg.position.set(35, -60, 0);
            rightLeg.name = 'rightLeg';
            group.add(rightLeg);

            group.position.set(threeX, threeY, threeZ);
            scene.add(group);

            obstacleData.mesh = group;
            obstacleData.innerRadius = 35;
            obstacleData.outerRadius = 40;
            obstacleData.height = threeY;
        } else if (type === 'target') {
            const geo = new THREE.CylinderGeometry(30, 30, 2, 32);
            const mat = new THREE.MeshLambertMaterial({ color: 0x32cd32 }); // Green
            mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(threeX, 1, threeZ);
            scene.add(mesh);

            obstacleData.mesh = mesh;
            obstacleData.radius = 30;
        }

        obstacles.push(obstacleData);
        return id;
    }

    function updateCustomObstacle(id, param, value) {
        const obs = obstacles.find(o => o.id === id);
        if (!obs) return;

        const val = parseFloat(value);

        if (param === 'x') {
            obs.position.x = val;
            obs.mesh.position.x = val;
        } else if (param === 'y') {
            obs.position.z = -val; // UI Y -> Three -Z
            obs.mesh.position.z = -val;
        } else if (param === 'z') {
            obs.position.y = val; // UI Z (Alt) -> Three Y
            if (obs.type === 'pillar') {
                obs.mesh.position.y = val;
            } else if (obs.type === 'wall') {
                obs.mesh.position.y = val;
            } else if (obs.type === 'gate') {
                obs.mesh.position.y = val;
                // Dynamically adjust leg heights
                const H = val;
                obs.mesh.children.forEach(child => {
                    if (child.name === 'leftLeg' || child.name === 'rightLeg') {
                        child.scale.y = H / 120;
                        child.position.y = -H / 2;
                    }
                });
            } else if (obs.type === 'target') {
                obs.mesh.position.y = val;
            }
        } else if (param === 'rotate') {
            const rad = val * Math.PI / 180;
            obs.rotation.y = rad;
            obs.mesh.rotation.y = rad;
        } else if (param === 'scale') {
            obs.scale = val;
            if (obs.type === 'pillar') {
                obs.mesh.scale.set(val, val, val);
                obs.radius = 15 * val;
                obs.height = 180 * val;
            } else if (obs.type === 'wall') {
                obs.mesh.scale.set(val, val, val);
                obs.size.set(160 * val, 120 * val, 15 * val);
            } else if (obs.type === 'gate') {
                obs.mesh.scale.set(val, val, val);
                obs.innerRadius = 35 * val;
                obs.outerRadius = 40 * val;
            } else if (obs.type === 'target') {
                obs.mesh.scale.set(val, 1, val);
                obs.radius = 30 * val;
            }
        }
    }

    function removeCustomObstacle(id) {
        const index = obstacles.findIndex(o => o.id === id);
        if (index !== -1) {
            const obs = obstacles[index];
            scene.remove(obs.mesh);
            obstacles.splice(index, 1);
        }
    }

    function clearCustomObstacles() {
        obstacles.forEach(obs => {
            scene.remove(obs.mesh);
        });
        obstacles = [];
    }

    function checkCollisions() {
        if (!droneState.isFlying || isCrashed) return;

        const droneRadius = 15;
        const dronePos = droneGroup.position;

        for (const obs of obstacles) {
            if (obs.type === 'pillar') {
                const distXZ = Math.hypot(dronePos.x - obs.position.x, dronePos.z - obs.position.z);
                const collisionRadius = obs.radius + droneRadius;
                if (distXZ < collisionRadius && dronePos.y >= 0 && dronePos.y <= obs.height) {
                    handleCrash(`Collided with Pillar at X: ${obs.position.x.toFixed(0)}, Y: ${(-obs.position.z).toFixed(0)}`);
                    return;
                }
            } else if (obs.type === 'wall') {
                const dx = Math.abs(dronePos.x - obs.position.x);
                const dy = Math.abs(dronePos.y - obs.position.y);
                const dz = Math.abs(dronePos.z - obs.position.z);

                if (dx < (obs.size.x/2 + droneRadius) &&
                    dy < (obs.size.y/2 + droneRadius) &&
                    dz < (obs.size.z/2 + droneRadius)) {
                    handleCrash(`Collided with Wall at X: ${obs.position.x.toFixed(0)}, Y: ${(-obs.position.z).toFixed(0)}`);
                    return;
                }
            } else if (obs.type === 'gate') {
                const zDistBefore = prevDronePosition.z - obs.position.z;
                const zDistAfter = dronePos.z - obs.position.z;

                if (Math.sign(zDistBefore) !== Math.sign(zDistAfter)) {
                    const dist2D = Math.hypot(dronePos.x - obs.position.x, dronePos.y - obs.position.y);
                    if (dist2D < obs.innerRadius) {
                        if (!obs.passed) {
                            obs.passed = true;
                            logAction(`🎯 Successfully flew through Gate at X: ${obs.position.x.toFixed(0)}, Y: ${(-obs.position.z).toFixed(0)}!`);
                            obs.mesh.material.color.set(0x00ff00); // Highlight green
                        }
                    } else if (dist2D < obs.outerRadius) {
                        handleCrash(`Crashed into Gate Frame at X: ${obs.position.x.toFixed(0)}, Y: ${(-obs.position.z).toFixed(0)}`);
                        return;
                    }
                }
            }
        }
    }

    function handleCrash(reason) {
        isCrashed = true;
        logAction(`💥 CRASH DETECTED: ${reason}`, 'error');
        
        stop();
        
        // Disable props spinning
        droneState.isFlying = false;
        
        // Fall to the ground
        const fallAnim = {
            type: 'move',
            target: new THREE.Vector3(droneGroup.position.x, 2.5, droneGroup.position.z),
            speed: 5.0,
            desc: "Drone crashed & fell to ground"
        };
        animationQueue = [fallAnim];
        isAnimating = true;
        
        // Set LED red
        if (droneGroup && droneGroup.led) {
            droneGroup.led.material.color.set(0xff0000);
        }
        
        if (typeof window.appendLog === 'function') {
            window.appendLog(`Crash alert! System resetting in 2 seconds...`, 'error');
        }
        
        setTimeout(() => {
            reset();
        }, 2000);
    }

    // --- Block Highlighting Bridge ---
    function queueHighlight(id) {
        queueCommand('callback', { cb: () => {
            if (window.workspace) {
                window.workspace.highlightBlock(id);
            }
        }}, null);
    }

    return {
        init,
        takeoff,
        land,
        moveForward,
        moveBackward,
        moveLeft,
        moveRight,
        moveUp,
        moveDown,
        rotateLeft,
        rotateRight,
        changeLEDColor,
        startExecution,
        pause,
        resume,
        stop,
        reset,
        setSpeed,
        wait,
        calibrate,
        spinCircle,
        circle360,
        bounce,
        stopBouncing,
        takePicture,
        startRecording,
        stopRecording,
        motorSpeed,
        flyTo,
        setFlightHeight,
        flyDirSpeed,
        noseRotate,
        buzzer,
        getIRReading,
        irSend,
        laserSend,
        getLaserReading,
        setLampColor,
        setLampState,
        queueHighlight,
        addCustomObstacle,
        updateCustomObstacle,
        removeCustomObstacle,
        clearCustomObstacles
    };

})();
