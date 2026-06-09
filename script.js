// script.js - Main Controller for Drone Simulator

// Global bridges for Blockly execution context
window.highlightBlock = function(id) {
    if (window.Simulation && typeof window.Simulation.queueHighlight === 'function') {
        window.Simulation.queueHighlight(id);
    }
};

// Wait for DOM
document.addEventListener("DOMContentLoaded", () => {
    window.appendLog = appendLog; // Expose globally for simulator crash logging
    
    // 1. Initialize Blockly
    initBlockly();
    
    // 2. Initialize 3D Simulation
    Simulation.init('canvas-container', updateTelemetry, appendLog, onSimulationComplete);
    
    // 3. Setup UI Event Listeners
    setupUIEvents();

    // Update Python code preview on workspace changes
    workspace.addChangeListener(() => {
        const pythonPanel = document.getElementById('python-panel');
        if (pythonPanel && pythonPanel.classList.contains('active')) {
            updatePythonPreview();
        }
    });

    // Default Mission setup
    loadMission(1);

    // Register window resize listener
    window.addEventListener('resize', () => {
        if (window.workspace) {
            Blockly.svgResize(window.workspace);
        }
    });

    // Trigger initial layout resize to ensure toolbox offsets and positioning are computed correctly
    setTimeout(() => {
        if (window.workspace) {
            Blockly.svgResize(window.workspace);
            
            // Debug layout stats to telemetry log drawer
            const svg = document.querySelector('.blocklySvg');
            const toolbox = document.querySelector('.blocklyToolboxDiv');
            const svgLeft = svg ? svg.style.left : 'none';
            const svgWidth = svg ? svg.style.width : 'none';
            const toolboxWidth = toolbox ? toolbox.offsetWidth : 'none';
            
            appendLog(`[Layout Debug] Toolbox Width: ${toolboxWidth}px | SVG Left: ${svgLeft} | SVG Width: ${svgWidth}`, 'info');
            
            const categories = document.querySelectorAll('.blocklyToolboxCategory, .blocklyTreeRow');
            appendLog(`[Layout Debug] Categories in DOM: ${categories.length}`, 'info');
        }
    }, 500);
});

// --- Execution Control ---

function runCode() {
    const generator = Blockly.JavaScript || (window.javascript && window.javascript.javascriptGenerator);
    if (!generator) {
        appendLog('Error: Blockly Code Generator is not loaded.', 'error');
        return;
    }
    
    // Generate JavaScript code from Blockly workspace
    generator.STATEMENT_PREFIX = 'highlightBlock(%1);\n';
    const code = generator.workspaceToCode(workspace);
    generator.STATEMENT_PREFIX = ''; // Reset it
    
    if (!code) {
        appendLog('Error: No blocks to run.', 'error');
        return;
    }

    appendLog('--- Starting Execution ---', 'info');
    
    // Disable Run, Enable Pause/Stop
    document.getElementById('btnRun').disabled = true;
    document.getElementById('btnPause').disabled = false;
    document.getElementById('btnStop').disabled = false;
    document.getElementById('btnReset').disabled = true;

    try {
        // Execute the generated code. 
        // Note: In a real app, eval is dangerous. Here it's fine for client-side prototype.
        // The code generated calls Simulation methods which queue animations.
        eval(code); 
        
        // Start playing the queued animations
        Simulation.startExecution();
        
    } catch (e) {
        appendLog(`Error executing code: ${e}`, 'error');
        stopSimulation();
    }
}

function pauseSimulation() {
    const btn = document.getElementById('btnPause');
    if (btn.innerHTML.includes('fa-pause')) {
        Simulation.pause();
        btn.innerHTML = '<i class="fa-solid fa-play"></i>';
        btn.classList.replace('btn-warning', 'btn-success');
        appendLog('Simulation Paused', 'warning');
    } else {
        Simulation.resume();
        btn.innerHTML = '<i class="fa-solid fa-pause"></i>';
        btn.classList.replace('btn-success', 'btn-warning');
        appendLog('Simulation Resumed', 'info');
    }
}

function stopSimulation() {
    Simulation.stop();
    resetButtons();
    if (window.workspace) {
        window.workspace.highlightBlock(null);
    }
    appendLog('Simulation Stopped', 'error');
}

function resetSimulation() {
    Simulation.reset();
    resetButtons();
    if (window.workspace) {
        window.workspace.highlightBlock(null);
    }
    appendLog('System Reset', 'info');
    document.getElementById('logArea').innerHTML = ''; // clear logs
}

function onSimulationComplete() {
    resetButtons();
    if (window.workspace) {
        window.workspace.highlightBlock(null);
    }
    appendLog('--- Execution Complete ---', 'success');
    
    // Simple Score Modal Trigger (for demo purposes)
    const scoreModal = new bootstrap.Modal(document.getElementById('scoreModal'));
    const scoreBlocksEl = document.getElementById('scoreBlocks');
    if (scoreBlocksEl) {
        scoreBlocksEl.innerText = workspace.getAllBlocks().length;
    }
    scoreModal.show();
}

function resetButtons() {
    document.getElementById('btnRun').disabled = false;
    document.getElementById('btnPause').disabled = true;
    document.getElementById('btnStop').disabled = true;
    document.getElementById('btnReset').disabled = false;
    
    const pauseBtn = document.getElementById('btnPause');
    pauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    pauseBtn.classList.replace('btn-success', 'btn-warning');
}

function setSpeed(speed) {
    Simulation.setSpeed(speed);
    appendLog(`Simulation speed set to ${speed}x`, 'info');
}

// --- UI & Telemetry ---

function updateTelemetry(data) {
    document.getElementById('tele-x').innerText = data.x;
    document.getElementById('tele-y').innerText = data.y;
    document.getElementById('tele-z').innerText = data.z;
    document.getElementById('tele-yaw').innerText = data.yaw;
    
    // Calculate speed based on animation state (simplified)
    const speedVal = document.getElementById('btnRun').disabled ? (30 * Simulation.simSpeed) : 0;
    document.getElementById('tele-speed').innerText = speedVal.toFixed(1);
    
    // Update speed progress bar
    const speedPct = Math.min(100, (speedVal / 120) * 100);
    const speedBar = document.getElementById('speed-progress');
    if (speedBar) speedBar.style.width = `${speedPct}%`;
    
    // Update battery text
    const batteryPctText = document.getElementById('battery-pct');
    if (batteryPctText) batteryPctText.innerText = `${data.battery}%`;
    
    const batteryBar = document.getElementById('tele-battery');
    if (batteryBar) {
        batteryBar.style.width = `${data.battery}%`;
        if (data.battery < 20) {
            batteryBar.className = 'progress-bar bg-danger';
            if (batteryPctText) batteryPctText.className = 'fw-bold text-danger';
        } else if (data.battery < 50) {
            batteryBar.className = 'progress-bar bg-warning';
            if (batteryPctText) batteryPctText.className = 'fw-bold text-warning';
        } else {
            batteryBar.className = 'progress-bar bg-success';
            if (batteryPctText) batteryPctText.className = 'fw-bold text-success';
        }
    }
}

function appendLog(msg, type = 'info') {
    const logArea = document.getElementById('logArea');
    const time = new Date().toLocaleTimeString([], { hour12: false });
    
    let colorClass = '';
    if (type === 'success') colorClass = 'log-success';
    if (type === 'error') colorClass = 'log-error';
    if (type === 'warning') colorClass = 'log-warning';
    
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.innerHTML = `<span class="log-time">[${time}]</span> <span class="log-action ${colorClass}">${msg}</span>`;
    
    logArea.appendChild(entry);
    logArea.scrollTop = logArea.scrollHeight;
}

// --- Workspace Management ---

function resetWorkspace() {
    if(confirm("Are you sure you want to clear all blocks?")) {
        workspace.clear();
    }
}

function exportBlocks() {
    const xml = Blockly.Xml.workspaceToDom(workspace);
    const xmlText = Blockly.Xml.domToText(xml);
    const blob = new Blob([xmlText], {type: 'text/xml'});
    const a = document.createElement('a');
    a.download = 'drone_program.xml';
    a.href = URL.createObjectURL(blob);
    a.click();
    appendLog('Program exported as XML', 'info');
}

function setupUIEvents() {
    // Theme Switch
    const themeSwitch = document.getElementById('themeSwitch');
    if (themeSwitch) {
        themeSwitch.addEventListener('change', (e) => {
            const theme = e.target.checked ? 'dark' : 'light';
            document.documentElement.setAttribute('data-bs-theme', theme);
            
            // Update Icon dynamically
            const themeIcon = document.getElementById('themeIcon');
            if (themeIcon) {
                if (theme === 'dark') {
                    themeIcon.className = 'fa-solid fa-moon text-primary';
                } else {
                    themeIcon.className = 'fa-solid fa-sun text-warning';
                }
            }
            
            if (Blockly.Themes && Blockly.Themes.Dark) {
                workspace.setTheme(theme === 'dark' ? Blockly.Themes.Dark : Blockly.Themes.Classic);
            }
        });
    }

    // Import Blocks
    document.getElementById('importBlocks').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function(e) {
            const xmlText = e.target.result;
            try {
                const xml = Blockly.utils.xml.textToDom(xmlText);
                workspace.clear();
                Blockly.Xml.domToWorkspace(xml, workspace);
                appendLog('Program imported successfully', 'success');
            } catch(err) {
                appendLog('Error importing XML', 'error');
            }
        };
        reader.readAsText(file);
        // Reset file input
        e.target.value = '';
    });
}

// --- Missions ---

function loadMission(id) {
    workspace.clear();
    Simulation.reset();
    
    let missionText = '';
    let initialBlocks = '';

    switch(id) {
        case 1:
            missionText = "Mission 1: Ghost II Demo Flight Pattern (Click 'Btn 1' to Start)";
            initialBlocks = `<xml xmlns="https://developers.google.com/blockly/xml">
              <block type="ghost_event_button" x="50" y="50">
                <field name="BUTTON">1</field>
                <next>
                  <block type="ghost_wait">
                    <field name="TIME">1000</field>
                    <next>
                      <block type="ghost_calibration">
                        <next>
                          <block type="ghost_take_off">
                            <next>
                              <block type="ghost_auto_land">
                                <next>
                                  <block type="ghost_spin_circle">
                                    <next>
                                      <block type="ghost_circle_360">
                                        <next>
                                          <block type="ghost_bounce">
                                            <next>
                                              <block type="ghost_wait">
                                                <field name="TIME">2000</field>
                                                <next>
                                                  <block type="ghost_stop_bouncing">
                                                    <next>
                                                      <block type="ghost_take_picture">
                                                        <next>
                                                          <block type="ghost_start_recording">
                                                            <next>
                                                              <block type="ghost_wait">
                                                                <field name="TIME">3000</field>
                                                                <next>
                                                                  <block type="ghost_stop_recording">
                                                                    <next>
                                                                      <block type="ghost_auto_land"></block>
                                                                    </next>
                                                                  </block>
                                                                </next>
                                                              </block>
                                                            </next>
                                                          </block>
                                                        </next>
                                                      </block>
                                                    </next>
                                                  </block>
                                                </next>
                                              </block>
                                            </next>
                                          </block>
                                        </next>
                                      </block>
                                    </next>
                                  </block>
                                </next>
                              </block>
                            </next>
                          </block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </xml>`;
            break;
        case 2:
            missionText = "Mission 2: Calibrate, Take Off, and Take a Picture";
            initialBlocks = `<xml xmlns="https://developers.google.com/blockly/xml">
              <block type="ghost_event_button" x="50" y="50">
                <field name="BUTTON">2</field>
              </block>
            </xml>`;
            break;
        case 3:
            missionText = "Mission 3: Flight Pattern & Recording (Start Rec, Circle, Stop Rec)";
            initialBlocks = `<xml xmlns="https://developers.google.com/blockly/xml">
              <block type="ghost_event_button" x="50" y="50">
                <field name="BUTTON">3</field>
              </block>
            </xml>`;
            break;
        case 4:
            missionText = "Mission 4: Interactive Controller Mapping";
            initialBlocks = `<xml xmlns="https://developers.google.com/blockly/xml">
              <block type="ghost_event_button" x="50" y="50">
                <field name="BUTTON">1</field>
              </block>
              <block type="ghost_event_button" x="50" y="150">
                <field name="BUTTON">2</field>
              </block>
            </xml>`;
            break;
        case 5:
            missionText = "Mission 5: Automated Square Flight Loop";
            initialBlocks = `<xml xmlns="https://developers.google.com/blockly/xml">
              <block type="ghost_event_button" x="50" y="50">
                <field name="BUTTON">1</field>
              </block>
            </xml>`;
            break;
    }
    
    if (initialBlocks) {
        const xml = Blockly.utils.xml.textToDom(initialBlocks);
        Blockly.Xml.domToWorkspace(xml, workspace);
    }
    
    appendLog(`Loaded ${missionText}`, 'warning');
}

// Virtual Controller Handler
function pressControllerButton(btnId) {
    appendLog(`[Controller] Button ${btnId} pressed`, 'info');
    
    const generator = Blockly.JavaScript || (window.javascript && window.javascript.javascriptGenerator);
    if (!generator) {
        appendLog('Error: Blockly Code Generator is not loaded.', 'error');
        return;
    }
    
    const blocks = workspace.getBlocksByType('ghost_event_button');
    let found = false;
    
    blocks.forEach(block => {
        const val = block.getFieldValue('BUTTON');
        if (val === btnId) {
            found = true;
            const nextBlock = block.getNextBlock();
            if (nextBlock) {
                appendLog(`Running sequence for Button ${btnId}...`, 'success');
                generator.STATEMENT_PREFIX = 'highlightBlock(%1);\n';
                
                document.getElementById('btnRun').disabled = true;
                document.getElementById('btnPause').disabled = false;
                document.getElementById('btnStop').disabled = false;
                document.getElementById('btnReset').disabled = true;
                
                try {
                    const code = generator.blockToCode(nextBlock);
                    generator.STATEMENT_PREFIX = ''; // Reset it
                    eval(code);
                    Simulation.startExecution();
                } catch(e) {
                    appendLog(`Error executing sequence: ${e}`, 'error');
                    resetButtons();
                }
            } else {
                appendLog(`Warning: No commands connected to Button ${btnId} event block.`, 'warning');
            }
        }
    });
    
    if (!found) {
        appendLog(`No event block in workspace mapped to Button ${btnId}`, 'warning');
    }
}

// Toggle bottom Telemetry Logs Drawer
function toggleLogs() {
    const logsRow = document.getElementById('logsRow');
    const toggleIcon = document.getElementById('logToggleIcon');
    if (!logsRow || !toggleIcon) return;
    
    const isCollapsed = logsRow.classList.toggle('collapsed');
    
    if (isCollapsed) {
        toggleIcon.className = 'fa-solid fa-chevron-up';
        appendLog('Logs drawer collapsed', 'info');
    } else {
        toggleIcon.className = 'fa-solid fa-chevron-down';
        appendLog('Logs drawer expanded', 'info');
    }
    
    // Trigger Blockly resize after animation completes (300ms transition)
    setTimeout(() => {
        if (window.workspace) {
            Blockly.svgResize(window.workspace);
        }
    }, 310);
}

// Switch workspace tab layout and trigger Blockly resize
function switchWorkspaceTab(tabId) {
    // Update tab styles
    const tabs = ['blocks', 'costumes', 'sounds', 'python'];
    tabs.forEach(t => {
        const tabBtn = document.getElementById(`${t}-tab`);
        if (!tabBtn) return;
        if (t === tabId) {
            tabBtn.classList.remove('text-muted');
            if (t === 'blocks') tabBtn.classList.add('text-success');
            else if (t === 'costumes') tabBtn.classList.add('text-primary');
            else if (t === 'sounds') tabBtn.classList.add('text-warning');
            else if (t === 'python') tabBtn.classList.add('text-info');
        } else {
            tabBtn.classList.remove('text-success', 'text-primary', 'text-warning', 'text-info');
            tabBtn.classList.add('text-muted');
        }
    });

    // Resize Blockly if switching to blocks
    if (tabId === 'blocks' && window.workspace) {
        setTimeout(() => {
            Blockly.svgResize(window.workspace);
        }, 100);
    }
    
    // Update python preview if switching to python
    if (tabId === 'python') {
        updatePythonPreview();
    }
}

// Update Python source preview in read-only pre tag
function updatePythonPreview() {
    const pythonCodeArea = document.getElementById('pythonCodeArea');
    if (!pythonCodeArea || !window.workspace) return;
    
    const generator = Blockly.Python;
    if (generator) {
        try {
            const code = generator.workspaceToCode(window.workspace);
            pythonCodeArea.textContent = code || '# No blocks in workspace';
        } catch (e) {
            pythonCodeArea.textContent = '# Error generating Python code:\n' + e.message;
        }
    } else {
        pythonCodeArea.textContent = '# Python code generator not loaded.';
    }
}

// Custom Obstacle Management
function spawnObstacle(type) {
    // Hide no obstacles message
    const noMsg = document.getElementById('noObstaclesMsg');
    if (noMsg) noMsg.style.display = 'none';

    // Set default coordinates (UI coordinates in cm)
    let defaultX = 0;
    let defaultY = 150;
    let defaultZ = 0;

    if (type === 'pillar') defaultZ = 90;
    else if (type === 'wall') defaultZ = 60;
    else if (type === 'gate') defaultZ = 100;
    else if (type === 'target') defaultZ = 1;

    // Call Three.js simulator to spawn the mesh
    const id = Simulation.addCustomObstacle(type, defaultX, defaultY, defaultZ);
    const shortId = id.split('_')[2] || 'obj';

    // Generate control card HTML
    const cardHtml = `
    <div class="card bg-dark-glass border p-3 mb-2 rounded-3" id="card_${id}" style="border-color: var(--border-color) !important;">
        <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="fw-bold text-capitalize text-primary"><i class="fa-solid fa-cube me-1"></i>${type} (${shortId})</span>
            <button class="btn btn-xs btn-outline-danger py-0 px-2" onclick="deleteObstacle('${id}')" style="font-size: 0.75rem;"><i class="fa-solid fa-trash-can"></i></button>
        </div>
        <div class="row g-2 small">
            <div class="col-6">
                <label class="form-label mb-0 text-muted">X Pos: <strong id="lbl_${id}_x">${defaultX}</strong> cm</label>
                <input type="range" class="form-range" min="-1000" max="1000" value="${defaultX}" oninput="adjustObstacle('${id}', 'x', this.value)">
            </div>
            <div class="col-6">
                <label class="form-label mb-0 text-muted">Y Pos: <strong id="lbl_${id}_y">${defaultY}</strong> cm</label>
                <input type="range" class="form-range" min="-1000" max="1000" value="${defaultY}" oninput="adjustObstacle('${id}', 'y', this.value)">
            </div>
            <div class="col-6">
                <label class="form-label mb-0 text-muted">Z Pos (Alt): <strong id="lbl_${id}_z">${defaultZ}</strong> cm</label>
                <input type="range" class="form-range" min="0" max="500" value="${defaultZ}" oninput="adjustObstacle('${id}', 'z', this.value)">
            </div>
            <div class="col-6">
                <label class="form-label mb-0 text-muted">Rotation: <strong id="lbl_${id}_rotate">0</strong>°</label>
                <input type="range" class="form-range" min="0" max="360" value="0" oninput="adjustObstacle('${id}', 'rotate', this.value)">
            </div>
            <div class="col-12">
                <label class="form-label mb-0 text-muted">Scale / Size: <strong id="lbl_${id}_scale">1.0</strong>x</label>
                <input type="range" class="form-range" min="0.1" max="3.0" step="0.1" value="1.0" oninput="adjustObstacle('${id}', 'scale', this.value)">
            </div>
        </div>
    </div>
    `;

    document.getElementById('obstacleList').insertAdjacentHTML('beforeend', cardHtml);
    appendLog(`Spawned ${type} obstacle in arena`, 'info');
}

function adjustObstacle(id, param, value) {
    const lbl = document.getElementById(`lbl_${id}_${param}`);
    if (lbl) lbl.innerText = value;
    Simulation.updateCustomObstacle(id, param, value);
}

function deleteObstacle(id) {
    const card = document.getElementById(`card_${id}`);
    if (card) card.remove();

    Simulation.removeCustomObstacle(id);
    appendLog('Removed obstacle from arena', 'warning');

    // Check if list is empty, if so show message
    const list = document.getElementById('obstacleList');
    if (list && list.children.length === 0) {
        const noMsg = document.getElementById('noObstaclesMsg');
        if (noMsg) noMsg.style.display = 'block';
    }
}

function clearAllCustomObstacles() {
    const list = document.getElementById('obstacleList');
    if (list) {
        list.innerHTML = `
        <div class="text-center text-muted py-5 small" id="noObstaclesMsg">
            <i class="fa-solid fa-compass-drafting fs-3 mb-2 d-block text-secondary"></i>No obstacles in the arena yet.<br>Click on the left to spawn objects.
        </div>
        `;
    }
    Simulation.clearCustomObstacles();
    appendLog('Cleared all custom obstacles', 'warning');
}

// Web Audio API Synthesized Sounds
let audioCtx = null;

function getAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
}

function playBeep(freq, duration, type = 'sine') {
    try {
        const ctx = getAudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration / 1000);
        
        osc.start();
        osc.stop(ctx.currentTime + duration / 1000);
    } catch(e) {
        console.error("Audio API error: ", e);
    }
}

function playDroneTakeoffSound() {
    try {
        const ctx = getAudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(600, ctx.currentTime + 1.2);
        
        gain.gain.setValueAtTime(0.02, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
        
        osc.start();
        osc.stop(ctx.currentTime + 1.5);
        appendLog('Sound: Motor Hum played', 'info');
    } catch(e) {
        console.error(e);
    }
}

function playCrashSound() {
    try {
        const ctx = getAudioContext();
        
        const bufferSize = ctx.sampleRate * 1.0;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        
        const noiseNode = ctx.createBufferSource();
        noiseNode.buffer = buffer;
        
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.8);
        
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
        
        noiseNode.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        
        noiseNode.start();
        noiseNode.stop(ctx.currentTime + 0.8);
        appendLog('Sound: Crash Impact played', 'info');
    } catch(e) {
        console.error(e);
    }
}
