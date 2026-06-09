// blockly.js - Custom Blockly Configuration for Ghost II Extension

const ARDUINO_LOGO = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0id2hpdGUiIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiI+PHBhdGggZD0iTTE3IDZjLTEuOSAwLTMuNSAxLTQuNSAyLjVDMTEuNSA3IDkuOSA2IDggNiA0LjcgNiAyIDguNyAyIDEyczIuNyA2IDYgNmMxLjkgMCAzLjUtMSA0LjUtMi41IDEgMS41IDIuNiAyLjUgNC41IDIuNSAzLjMgMCA2LTIuNyA2LTZzLTIuNy02LTYtNnptLTkgOS41Yy0xLjkgMC0zLjUtMS42LTMuNS0zLjVTNi4xIDguNSA4IDguNXMzLjUgMS42IDMuNSAzLjUtMS42IDMuNS0zLjUgMy41em05IDBjLTEuOSAwLTMuNS0xLjYtMy41LTMuNXMxLjYtMy45IDMuNS0zLjUgMy41IDEuNiAzLjUgMy41LTEuNiAzLjUtMy41IDMuNXoiLz48L3N2Zz4=";
const GHOST_COLOR = "#00B589";

// 1. Define Custom Blocks

// Event Hat Block
Blockly.Blocks['ghost_event_button'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("when press the button")
          .appendField(new Blockly.FieldDropdown([["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]]), "BUTTON")
          .appendField("of controller");
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Start program when controller button is pressed.");
    }
};

// Wait Block
Blockly.Blocks['ghost_wait'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("wait for")
          .appendField(new Blockly.FieldNumber(1, 0.1, 10000), "TIME")
          .appendField("millisecond");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Wait for specified milliseconds.");
    }
};

// Calibration Block
Blockly.Blocks['ghost_calibration'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("calibration");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Calibrate drone sensors.");
    }
};

// Take Off Block
Blockly.Blocks['ghost_take_off'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("take off");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Command the drone to take off.");
    }
};

// Auto Land Block
Blockly.Blocks['ghost_auto_land'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("auto land");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Command the drone to land automatically.");
    }
};

// Spin Circle Block
Blockly.Blocks['ghost_spin_circle'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("spin for a circle");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Spin the drone 360 degrees.");
    }
};

// Circle 360 Block
Blockly.Blocks['ghost_circle_360'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("circle for 360 degree");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Fly the drone in a 360-degree circle path.");
    }
};

// Bounce Block
Blockly.Blocks['ghost_bounce'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("bounce up and down");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Command the drone to bounce up and down.");
    }
};

// Stop Bouncing Block
Blockly.Blocks['ghost_stop_bouncing'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("stop bouncing");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Stop bouncing up and down.");
    }
};

// Take a Picture Block
Blockly.Blocks['ghost_take_picture'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("take a picture");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Take a snapshot from the drone's camera.");
    }
};

// Start Recording Block
Blockly.Blocks['ghost_start_recording'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("start recording");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Start video recording.");
    }
};

// Stop Recording Block
Blockly.Blocks['ghost_stop_recording'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("stop recording");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Stop video recording.");
    }
};

// --- NEW BLOCKS FROM THE SECOND IMAGE ---

// Motor Speed
Blockly.Blocks['ghost_motor_speed'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("order the motor")
          .appendField(new Blockly.FieldDropdown([["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]]), "MOTOR")
          .appendField("spin as the speed")
          .appendField(new Blockly.FieldNumber(50, 0, 100), "SPEED");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Control the speed of a specific motor.");
    }
};

// Fly to position X, Y
Blockly.Blocks['ghost_fly_pos'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("fly to the position of X")
          .appendField(new Blockly.FieldNumber(50, -1000, 1000), "X")
          .appendField(", Y")
          .appendField(new Blockly.FieldNumber(50, -1000, 1000), "Y");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Fly to absolute 2D position X, Y.");
    }
};

// Set flight height
Blockly.Blocks['ghost_set_height'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("set the flight height as")
          .appendField(new Blockly.FieldNumber(150, 10, 500), "HEIGHT")
          .appendField("cm");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Set flight height to a specific value.");
    }
};

// Fly Direction and Speed
Blockly.Blocks['ghost_fly_dir_speed'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("fly direction")
          .appendField(new Blockly.FieldDropdown([
              ["forward", "forward"],
              ["backward", "backward"],
              ["left", "left"],
              ["right", "right"],
              ["up", "up"],
              ["down", "down"],
              ["posHold", "posHold"]
          ]), "DIR")
          .appendField(", speed")
          .appendField(new Blockly.FieldDropdown([["slow", "slow"], ["normal", "normal"], ["fast", "fast"]]), "SPEED");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Fly in a direction at a specific speed.");
    }
};

// Nose Rotate
Blockly.Blocks['ghost_nose_rotate'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("nose rotate")
          .appendField(new Blockly.FieldDropdown([["cw", "cw"], ["ccw", "ccw"]]), "DIR")
          .appendField(",")
          .appendField(new Blockly.FieldNumber(90, 1, 360), "ANGLE")
          .appendField("degree");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Rotate the nose of the drone clockwise or counter-clockwise.");
    }
};

// Buzzer Interface
Blockly.Blocks['ghost_buzzer'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("buzzer interface")
          .appendField(new Blockly.FieldDropdown([["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]]), "PIN")
          .appendField(",")
          .appendField(new Blockly.FieldDropdown([["on", "on"], ["off", "off"]]), "STATE")
          .appendField("buzzer");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Control the buzzer pin on or off.");
    }
};

// Infrared Reading (Reporter)
Blockly.Blocks['ghost_ir_reading'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("infrared interface 5, reading");
      this.setOutput(true, "Number");
      this.setColour(GHOST_COLOR);
      this.setTooltip("Read value from infrared sensor on pin 5.");
    }
};

// Infrared Sending
Blockly.Blocks['ghost_ir_sending'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("infrared interface 5, sending");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Send infrared signal on pin 5.");
    }
};

// Laser Sending
Blockly.Blocks['ghost_laser_sending'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("laser interface")
          .appendField(new Blockly.FieldDropdown([["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]]), "PIN")
          .appendField(", sending");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Activate laser signal on a specific interface.");
    }
};

// Laser Reading (Reporter)
Blockly.Blocks['ghost_laser_reading'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("laser interface")
          .appendField(new Blockly.FieldDropdown([["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]]), "PIN")
          .appendField(", reading");
      this.setOutput(true, "Number");
      this.setColour(GHOST_COLOR);
      this.setTooltip("Read value from laser sensor on a specific interface.");
    }
};

// Lamp Color Setting
Blockly.Blocks['ghost_lamp_color'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("interface")
          .appendField(new Blockly.FieldDropdown([["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]]), "PIN")
          .appendField(", set color of the lamp as")
          .appendField(new Blockly.FieldDropdown([
              ["green", "#00ff00"],
              ["red", "#ff0000"],
              ["blue", "#0000ff"],
              ["yellow", "#ffff00"],
              ["purple", "#800080"],
              ["white", "#ffffff"]
          ]), "COLOR");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Set color of the lamp connected to specific pin.");
    }
};

// Lamp state On
Blockly.Blocks['ghost_lamp_on'] = {
    init: function() {
      this.appendDummyInput()
          .appendField(new Blockly.FieldImage(ARDUINO_LOGO, 16, 16, "*"))
          .appendField("interface")
          .appendField(new Blockly.FieldDropdown([["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]]), "PIN")
          .appendField(", the lampion is")
          .appendField(new Blockly.FieldDropdown([["on", "on"], ["off", "off"]]), "STATE");
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(GHOST_COLOR);
      this.setTooltip("Turn lamp on or off.");
    }
};


// 2. JavaScript & Python Code Generators for Custom Blocks

const jsGenerator = Blockly.JavaScript || (window.javascript && window.javascript.javascriptGenerator);
const pyGenerator = Blockly.Python || (window.python && window.python.pythonGenerator);

function registerGenerator(blockName, jsFunc, pyFunc) {
    if (jsGenerator) {
        if (jsGenerator.forBlock) jsGenerator.forBlock[blockName] = jsFunc;
        else jsGenerator[blockName] = jsFunc;
    }
    if (pyGenerator) {
        if (pyGenerator.forBlock) pyGenerator.forBlock[blockName] = pyFunc;
        else pyGenerator[blockName] = pyFunc;
    }
}

registerGenerator('ghost_event_button', 
    function(block) { return ''; },
    function(block) {
        var btn = block.getFieldValue('BUTTON');
        return `# Event: When controller button ${btn} is pressed\n`;
    }
);

registerGenerator('ghost_wait', 
    function(block) {
        var time = block.getFieldValue('TIME');
        return `Simulation.wait(${time});\n`;
    },
    function(block) {
        var time = block.getFieldValue('TIME');
        return `drone.wait(${time})\n`;
    }
);

registerGenerator('ghost_calibration', 
    function(block) { return 'Simulation.calibrate();\n'; },
    function(block) { return 'drone.calibrate()\n'; }
);

registerGenerator('ghost_take_off', 
    function(block) { return 'Simulation.takeoff(60);\n'; },
    function(block) { return 'drone.takeoff(60)\n'; }
);

registerGenerator('ghost_auto_land', 
    function(block) { return 'Simulation.land();\n'; },
    function(block) { return 'drone.land()\n'; }
);

registerGenerator('ghost_spin_circle', 
    function(block) { return 'Simulation.spinCircle();\n'; },
    function(block) { return 'drone.spin_circle()\n'; }
);

registerGenerator('ghost_circle_360', 
    function(block) { return 'Simulation.circle360();\n'; },
    function(block) { return 'drone.circle_360()\n'; }
);

registerGenerator('ghost_bounce', 
    function(block) { return 'Simulation.bounce();\n'; },
    function(block) { return 'drone.bounce()\n'; }
);

registerGenerator('ghost_stop_bouncing', 
    function(block) { return 'Simulation.stopBouncing();\n'; },
    function(block) { return 'drone.stop_bouncing()\n'; }
);

registerGenerator('ghost_take_picture', 
    function(block) { return 'Simulation.takePicture();\n'; },
    function(block) { return 'drone.take_picture()\n'; }
);

registerGenerator('ghost_start_recording', 
    function(block) { return 'Simulation.startRecording();\n'; },
    function(block) { return 'drone.start_recording()\n'; }
);

registerGenerator('ghost_stop_recording', 
    function(block) { return 'Simulation.stopRecording();\n'; },
    function(block) { return 'drone.stop_recording()\n'; }
);

registerGenerator('ghost_motor_speed', 
    function(block) {
        var motor = block.getFieldValue('MOTOR');
        var speed = block.getFieldValue('SPEED');
        return `Simulation.motorSpeed('${motor}', ${speed});\n`;
    },
    function(block) {
        var motor = block.getFieldValue('MOTOR');
        var speed = block.getFieldValue('SPEED');
        return `drone.motor_speed(${motor}, ${speed})\n`;
    }
);

registerGenerator('ghost_fly_pos', 
    function(block) {
        var x = block.getFieldValue('X');
        var y = block.getFieldValue('Y');
        return `Simulation.flyTo(${x}, ${y});\n`;
    },
    function(block) {
        var x = block.getFieldValue('X');
        var y = block.getFieldValue('Y');
        return `drone.fly_to(${x}, ${y})\n`;
    }
);

registerGenerator('ghost_set_height', 
    function(block) {
        var height = block.getFieldValue('HEIGHT');
        return `Simulation.setFlightHeight(${height});\n`;
    },
    function(block) {
        var height = block.getFieldValue('HEIGHT');
        return `drone.set_flight_height(${height})\n`;
    }
);

registerGenerator('ghost_fly_dir_speed', 
    function(block) {
        var dir = block.getFieldValue('DIR');
        var speed = block.getFieldValue('SPEED');
        return `Simulation.flyDirSpeed('${dir}', '${speed}');\n`;
    },
    function(block) {
        var dir = block.getFieldValue('DIR');
        var speed = block.getFieldValue('SPEED');
        return `drone.fly_dir_speed('${dir}', '${speed}')\n`;
    }
);

registerGenerator('ghost_nose_rotate', 
    function(block) {
        var dir = block.getFieldValue('DIR');
        var angle = block.getFieldValue('ANGLE');
        return `Simulation.noseRotate('${dir}', ${angle});\n`;
    },
    function(block) {
        var dir = block.getFieldValue('DIR');
        var angle = block.getFieldValue('ANGLE');
        return `drone.nose_rotate('${dir}', ${angle})\n`;
    }
);

registerGenerator('ghost_buzzer', 
    function(block) {
        var pin = block.getFieldValue('PIN');
        var state = block.getFieldValue('STATE');
        return `Simulation.buzzer('${pin}', '${state}');\n`;
    },
    function(block) {
        var pin = block.getFieldValue('PIN');
        var state = block.getFieldValue('STATE');
        return `drone.buzzer('${pin}', '${state}')\n`;
    }
);

registerGenerator('ghost_ir_reading', 
    function(block) {
        return [`Simulation.getIRReading()`, jsGenerator.ORDER_FUNCTION_CALL];
    },
    function(block) {
        return [`drone.get_ir_reading()`, pyGenerator ? pyGenerator.ORDER_FUNCTION_CALL : 9];
    }
);

registerGenerator('ghost_ir_sending', 
    function(block) { return `Simulation.irSend();\n`; },
    function(block) { return `drone.ir_send()\n`; }
);

registerGenerator('ghost_laser_sending', 
    function(block) {
        var pin = block.getFieldValue('PIN');
        return `Simulation.laserSend('${pin}');\n`;
    },
    function(block) {
        var pin = block.getFieldValue('PIN');
        return `drone.laser_send('${pin}')\n`;
    }
);

registerGenerator('ghost_laser_reading', 
    function(block) {
        var pin = block.getFieldValue('PIN');
        return [`Simulation.getLaserReading('${pin}')`, jsGenerator.ORDER_FUNCTION_CALL];
    },
    function(block) {
        var pin = block.getFieldValue('PIN');
        return [`drone.get_laser_reading('${pin}')`, pyGenerator ? pyGenerator.ORDER_FUNCTION_CALL : 9];
    }
);

registerGenerator('ghost_lamp_color', 
    function(block) {
        var pin = block.getFieldValue('PIN');
        var color = block.getFieldValue('COLOR');
        return `Simulation.setLampColor('${pin}', '${color}');\n`;
    },
    function(block) {
        var pin = block.getFieldValue('PIN');
        var color = block.getFieldValue('COLOR');
        return `drone.set_lamp_color('${pin}', '${color}')\n`;
    }
);

registerGenerator('ghost_lamp_on', 
    function(block) {
        var pin = block.getFieldValue('PIN');
        var state = block.getFieldValue('STATE');
        return `Simulation.setLampState('${pin}', '${state}');\n`;
    },
    function(block) {
        var pin = block.getFieldValue('PIN');
        var state = block.getFieldValue('STATE');
        return `drone.set_lamp_state('${pin}', '${state}')\n`;
    }
);


// 3. Toolbox XML Definition
const toolboxXML = `
<xml xmlns="https://developers.google.com/blockly/xml">
  <category name="Motion" colour="#4C97FF" css-icon="fa-solid fa-arrows-up-down-left-right" cssclass="cat-motion">
    <block type="ghost_take_off"></block>
    <block type="ghost_auto_land"></block>
    <block type="ghost_set_height"></block>
    <block type="ghost_fly_pos"></block>
    <block type="ghost_fly_dir_speed"></block>
    <block type="ghost_nose_rotate"></block>
    <block type="ghost_spin_circle"></block>
    <block type="ghost_circle_360"></block>
    <block type="ghost_bounce"></block>
    <block type="ghost_stop_bouncing"></block>
  </category>
  <category name="Looks" colour="#9966FF" css-icon="fa-solid fa-eye" cssclass="cat-looks">
    <block type="ghost_lamp_color"></block>
    <block type="ghost_lamp_on"></block>
  </category>
  <category name="Sound" colour="#D65CD6" css-icon="fa-solid fa-volume-high" cssclass="cat-sound">
    <block type="ghost_buzzer"></block>
  </category>
  <category name="Events" colour="#FFBF00" css-icon="fa-solid fa-bolt" cssclass="cat-events">
    <block type="ghost_event_button"></block>
  </category>
  <category name="Control" colour="#FFAB19" css-icon="fa-solid fa-repeat" cssclass="cat-control">
    <block type="ghost_wait"></block>
    <block type="controls_repeat_ext">
      <value name="TIMES">
        <shadow type="math_number">
          <field name="NUM">10</field>
        </shadow>
      </value>
    </block>
    <block type="controls_whileUntil"></block>
    <block type="controls_for">
      <value name="FROM">
        <shadow type="math_number">
          <field name="NUM">1</field>
        </shadow>
      </value>
      <value name="TO">
        <shadow type="math_number">
          <field name="NUM">10</field>
        </shadow>
      </value>
      <value name="BY">
        <shadow type="math_number">
          <field name="NUM">1</field>
        </shadow>
      </value>
    </block>
    <block type="controls_forEach"></block>
    <block type="controls_flow_statements"></block>
    <block type="controls_if"></block>
  </category>
  <category name="Sensing" colour="#4CBFE6" css-icon="fa-solid fa-rss" cssclass="cat-sensing">
    <block type="ghost_ir_sending"></block>
    <block type="ghost_ir_reading"></block>
    <block type="ghost_laser_sending"></block>
    <block type="ghost_laser_reading"></block>
    <block type="ghost_take_picture"></block>
    <block type="ghost_start_recording"></block>
    <block type="ghost_stop_recording"></block>
  </category>
  <category name="Operators" colour="#40BF4A" css-icon="fa-solid fa-calculator" cssclass="cat-operators">
    <block type="logic_compare"></block>
    <block type="logic_operation"></block>
    <block type="logic_negate"></block>
    <block type="logic_boolean"></block>
    <block type="math_number">
      <field name="NUM">0</field>
    </block>
    <block type="math_arithmetic"></block>
    <block type="math_random_int">
      <value name="FROM">
        <shadow type="math_number">
          <field name="NUM">1</field>
        </shadow>
      </value>
      <value name="TO">
        <shadow type="math_number">
          <field name="NUM">100</field>
        </shadow>
      </value>
    </block>
    <block type="math_round"></block>
    <block type="math_modulo"></block>
  </category>
  <category name="Variables" colour="#FF8C1A" custom="VARIABLE" css-icon="fa-solid fa-sliders" cssclass="cat-variables">
  </category>
  <category name="My Blocks" colour="#FF6680" custom="PROCEDURE" css-icon="fa-solid fa-cubes" cssclass="cat-myblocks">
  </category>
  <category name="Ghost II extension" colour="#00B589" css-icon="fa-brands fa-arduino" cssclass="cat-ghost">
    <block type="ghost_event_button"></block>
    <block type="ghost_wait"></block>
    <block type="ghost_calibration"></block>
    <block type="ghost_take_off"></block>
    <block type="ghost_auto_land"></block>
    <block type="ghost_spin_circle"></block>
    <block type="ghost_circle_360"></block>
    <block type="ghost_bounce"></block>
    <block type="ghost_stop_bouncing"></block>
    <block type="ghost_take_picture"></block>
    <block type="ghost_start_recording"></block>
    <block type="ghost_stop_recording"></block>
    <block type="ghost_motor_speed"></block>
    <block type="ghost_fly_pos"></block>
    <block type="ghost_set_height"></block>
    <block type="ghost_fly_dir_speed"></block>
    <block type="ghost_nose_rotate"></block>
    <block type="ghost_buzzer"></block>
    <block type="ghost_ir_sending"></block>
    <block type="ghost_ir_reading"></block>
    <block type="ghost_laser_sending"></block>
    <block type="ghost_laser_reading"></block>
    <block type="ghost_lamp_color"></block>
    <block type="ghost_lamp_on"></block>
  </category>
</xml>
`;

let workspace;

function initBlockly() {
    workspace = Blockly.inject('blocklyDiv', {
        toolbox: toolboxXML,
        theme: (Blockly.Themes && Blockly.Themes.Dark) ? Blockly.Themes.Dark : undefined,
        zoom: {
            controls: true,
            wheel: true,
            startScale: 1.0,
            maxScale: 3,
            minScale: 0.3,
            scaleSpeed: 1.2
        },
        trashcan: true
    });
    window.workspace = workspace; // Expose globally for block highlighting
}
