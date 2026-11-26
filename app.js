'use strict';

(() => {
  const $ = (id) => document.getElementById(id);
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // -------------------- Navigation --------------------
  const tabButtons = [...document.querySelectorAll('[data-tab]')];
  const tabs = [...document.querySelectorAll('.tab-panel')];
  function showTab(name) {
    tabButtons.forEach((button) => {
      const active = button.dataset.tab === name;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
    });
    tabs.forEach((panel) => {
      const active = panel.id === `tab-${name}`;
      panel.classList.toggle('active', active);
      panel.hidden = !active;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  tabButtons.forEach((button) => button.addEventListener('click', () => showTab(button.dataset.tab)));
  document.querySelectorAll('[data-go]').forEach((button) => button.addEventListener('click', () => showTab(button.dataset.go)));

  let toastTimer;
  function toast(message) {
    const element = $('toast');
    element.textContent = message;
    element.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.classList.remove('show'), 2300);
  }

  // -------------------- Guided lesson --------------------
  const lessonData = [
    {
      kicker: 'COMPONENT 01 / INPUT', duration: '2 MIN', symbol: '◉',
      title: 'A sensor gives the system information.',
      lead: 'An automated system cannot respond to its surroundings unless it can detect what is happening.',
      explain: '<p><b>A sensor</b> is an input device that detects or measures a physical quantity and produces an electrical signal related to that measurement.</p><p>Examples include temperature, light, pressure, proximity, humidity and moisture sensors. The type of sensor depends on what the system needs to monitor.</p><ul><li>A temperature sensor measures temperature.</li><li>A light sensor measures light intensity.</li><li>A soil-moisture sensor measures the moisture content of soil.</li></ul>',
      example: 'In the greenhouse, a soil-moisture sensor measures whether the soil is dry or wet. It does not decide to water the plants. It only supplies information.',
      question: 'A greenhouse needs to measure how much water is in its soil. Which input device is appropriate?',
      options: ['A soil-moisture sensor', 'An electric water pump', 'A microprocessor', 'A warning buzzer'], answer: 0,
      feedback: 'A soil-moisture sensor measures the physical condition being monitored. The pump is an output device, while the microprocessor processes data.'
    },
    {
      kicker: 'COMPONENT 02 / CONVERSION', duration: '2 MIN', symbol: '∿',
      title: 'An ADC translates an analogue signal into digital data.',
      lead: 'The physical world changes continuously. The microprocessor in this example processes digital data, so an analogue sensor signal must be converted first.',
      explain: '<p>An <b>analogue signal</b> can vary continuously over a range of values. A sensor might represent moisture as a voltage between 0 V and 5 V.</p><p>An <b>analogue-to-digital converter (ADC)</b> samples that signal and represents it as a digital number, using binary values. A 10-bit ADC can represent 2<sup>10</sup> = <b>1024 possible values</b>, numbered from 0 to 1023.</p><p>In this simplified model, 0 V maps to 0 and 5 V maps to 1023. The ADC does not decide what the system should do. It only converts the data.</p>',
      example: 'If the sensor produces 1.25 V, that is one quarter of its 5 V range. A 10-bit conversion gives approximately 256 (of 1023). The processor can then work with that digital value.',
      question: 'Why is an ADC needed between this analogue-output sensor and the microprocessor?',
      options: ['It changes the pump speed', 'It converts the analogue signal into digital data', 'It measures the soil directly', 'It stores the robot programme'], answer: 1,
      feedback: 'The ADC converts the continuously varying analogue voltage into a digital value that the microprocessor can process. It does not measure the soil or control the pump.'
    },
    {
      kicker: 'COMPONENTS 03 / PROCESS & OUTPUT', duration: '3 MIN', symbol: '▦',
      title: 'The processor decides. The actuator does.',
      lead: 'Once the measurement is digital, the microprocessor can compare it with a target and send an instruction to an output device.',
      explain: '<p>The <b>microprocessor</b> receives digital data, executes its programmed instructions and makes a control decision. For example, it compares the measured moisture level with a stored target of 40%.</p><p>An <b>actuator</b> receives a control signal and produces a physical action or change. Examples include electric motors, pumps, heaters and solenoid valves.</p><ul><li>Reading below 40% → processor requests watering.</li><li>Actuator receives the control signal → pump operates.</li><li>The pump moves water into the soil.</li></ul>',
      example: 'At 25% moisture, the processor decides that watering is needed. It sends a signal to the pump controller. The pump, acting as the actuator, moves water. The processor does not physically pump the water itself.',
      question: 'The processor has decided that watering is needed. Which component performs the physical action of moving water?',
      options: ['The ADC', 'The sensor', 'The water pump (actuator)', 'The stored program'], answer: 2,
      feedback: 'The pump is the actuator in this example. It turns the processor’s control signal into a physical action by moving water.'
    },
    {
      kicker: 'COMPONENT 04 / FEEDBACK', duration: '3 MIN', symbol: '↻',
      title: 'Feedback lets the system check the result.',
      lead: 'An automated system should not assume that its action worked. It measures the environment again and uses the new reading in its next decision.',
      explain: '<p>A <b>feedback loop</b> occurs when information about the output or resulting condition is returned to the system and used to influence subsequent control decisions.</p><ol><li>Measure the current soil moisture.</li><li>Convert the signal if it is analogue.</li><li>Compare the reading with the target.</li><li>Operate the pump if watering is needed.</li><li>Measure the soil again and repeat the process.</li></ol><p>This is <b>closed-loop control</b>. By contrast, a pump that runs for a fixed time without checking the resulting moisture is an example of open-loop control.</p>',
      example: 'The soil starts at 25%, and the target is 40%. After watering, the sensor measures again. Once the reading reaches the target, the processor tells the actuator to stop the pump.',
      question: 'What makes this irrigation system a feedback system?',
      options: ['The pump runs for a fixed time, whatever happens', 'The sensor takes a new reading and the processor uses it for the next decision', 'The ADC stores the target value', 'The actuator decides the target'], answer: 1,
      feedback: 'Feedback means the system checks the resulting condition and uses the new measurement to guide later action. Without that new reading, the system cannot correct its behaviour based on the result.'
    }
  ];
  let lessonIndex = 0;
  const lessonCompleted = new Set();
  let lessonAnswered = false;
  function renderLesson() {
    const data = lessonData[lessonIndex];
    $('lesson-kicker').textContent = data.kicker;
    $('lesson-duration').textContent = data.duration;
    $('lesson-illustration').querySelector('.lesson-symbol')?.remove();
    const symbol = document.createElement('div'); symbol.className = 'lesson-symbol'; symbol.textContent = data.symbol;
    $('lesson-illustration').prepend(symbol);
    $('lesson-title').textContent = data.title;
    $('lesson-lead').textContent = data.lead;
    $('lesson-explain').innerHTML = data.explain;
    $('lesson-example').querySelector('span').textContent = data.example;
    $('lesson-question').textContent = data.question;
    $('lesson-feedback').hidden = true;
    $('lesson-options').innerHTML = '';
    lessonAnswered = false;
    data.options.forEach((option, index) => {
      const button = document.createElement('button');
      button.className = 'answer-option'; button.textContent = `${String.fromCharCode(65 + index)}. ${option}`;
      button.addEventListener('click', () => answerLesson(index));
      $('lesson-options').append(button);
    });
    document.querySelectorAll('[data-lesson]').forEach((button) => {
      const index = Number(button.dataset.lesson);
      button.classList.toggle('active', index === lessonIndex);
      button.classList.toggle('complete', lessonCompleted.has(index));
      button.querySelector('.step-num').textContent = lessonCompleted.has(index) ? '✓' : String(index + 1).padStart(2, '0');
    });
    $('lesson-prev').disabled = lessonIndex === 0;
    $('lesson-next').disabled = !lessonCompleted.has(lessonIndex);
    $('lesson-next').textContent = lessonIndex === lessonData.length - 1 ? 'Finish lesson ✓' : 'Next lesson →';
    updateLessonProgress();
  }
  function updateLessonProgress() {
    const count = lessonCompleted.size;
    $('lesson-progress-text').textContent = `${count} / 4 complete`;
    $('lesson-progress-bar').style.width = `${count / 4 * 100}%`;
  }
  function answerLesson(index) {
    if (lessonAnswered) return;
    const data = lessonData[lessonIndex];
    const correct = index === data.answer;
    if (correct) lessonAnswered = true;
    [...$('lesson-options').children].forEach((button, i) => {
      if (correct) button.disabled = true;
      else if (i === index) button.disabled = true;
      if (i === data.answer && correct) button.classList.add('correct');
      if (i === index && !correct) button.classList.add('wrong');
    });
    $('lesson-feedback').hidden = false;
    $('lesson-feedback').classList.toggle('incorrect', !correct);
    $('lesson-feedback').textContent = correct
      ? `Correct. ${data.feedback}`
      : `Not quite. ${data.feedback} Try another option to check your understanding.`;
    if (correct) {
      lessonCompleted.add(lessonIndex);
      toast('Lesson step completed.');
    }
    $('lesson-next').disabled = !correct && !lessonCompleted.has(lessonIndex);
    $('lesson-next').textContent = lessonIndex === lessonData.length - 1 ? 'Finish lesson ✓' : 'Next lesson →';
    updateLessonProgress();
    document.querySelector(`[data-lesson="${lessonIndex}"]`).classList.toggle('complete', correct || lessonCompleted.has(lessonIndex));
  }
  document.querySelectorAll('[data-lesson]').forEach((button) => button.addEventListener('click', () => {
    lessonIndex = Number(button.dataset.lesson); renderLesson();
  }));
  $('lesson-prev').addEventListener('click', () => { if (lessonIndex > 0) { lessonIndex--; renderLesson(); } });
  $('lesson-next').addEventListener('click', () => {
    if (lessonIndex < 3) { lessonIndex++; renderLesson(); }
    else { showTab('simulator'); toast('Guided lesson complete. Try operating the system.'); }
  });
  renderLesson();

  // -------------------- Simulator --------------------
  const sim = {
    moisture: 25, target: 40, phase: 0, lastReading: null, decision: null,
    feedback: true, signal: 'analog', busy: false, auto: false, token: 0,
    history: [25], events: [], cycle: 0, pumpOn: false
  };
  const componentInfo = {
    sensor: {title:'Sensor: detect the environment', text:'The sensor measures the actual soil moisture. It is an input device: it supplies information to the system. Its reading is not a decision or an action.'},
    adc: {title:'ADC: convert the signal', text:'This sensor produces an analogue voltage. The ADC converts it into a digital number so the microprocessor can process it. A digital-output sensor would bypass this conversion stage.'},
    cpu: {title:'Microprocessor: process and decide', text:'The microprocessor compares the latest digital reading with the stored target. It follows its program to decide whether the pump should operate.'},
    actuator: {title:'Actuator: carry out the action', text:'The pump is the actuator in this example. It receives a control signal and physically moves water. The actuator does not decide when watering is needed.'}
  };
  function logEvent(text) {
    const elapsed = new Date();
    const stamp = `${String(elapsed.getHours()).padStart(2,'0')}:${String(elapsed.getMinutes()).padStart(2,'0')}:${String(elapsed.getSeconds()).padStart(2,'0')}`;
    sim.events.unshift({stamp, text}); sim.events = sim.events.slice(0, 9);
    $('event-log').innerHTML = sim.events.map((item) => `<p><time>${item.stamp}</time><span>${escapeHTML(item.text)}</span></p>`).join('');
  }
  function escapeHTML(value) { return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
  function digitalValue(moisture) { return Math.round(clamp(moisture / 100 * 1023, 0, 1023)); }
  function voltageValue(moisture) { return moisture / 100 * 5; }
  function binaryValue(value) { return value.toString(2).padStart(10, '0'); }
  function updateEnvironment() {
    $('moisture-value').textContent = sim.moisture.toFixed(0);
    $('moisture-output').textContent = `${sim.moisture.toFixed(0)}%`;
    $('target-output').textContent = `${sim.target}%`;
    $('moisture-slider').value = sim.moisture;
    $('target-slider').value = sim.target;
    $('soil-fill').style.width = `${sim.moisture}%`;
    const reached = sim.moisture >= sim.target;
    $('moisture-state').textContent = reached ? 'TARGET REACHED' : 'BELOW THE TARGET';
    $('moisture-state').className = `value-caption ${reached ? 'good' : 'low'}`;
    $('system-status').innerHTML = `<i></i> ${sim.busy ? 'PROCESSING' : reached ? 'TARGET REACHED' : 'SYSTEM STANDBY'}`;
    $('system-status').classList.toggle('reached', reached);
    updateGraph();
  }
  function updateData() {
    const reading = sim.lastReading === null ? sim.moisture : sim.lastReading;
    const voltage = voltageValue(reading);
    const digital = digitalValue(reading);
    if (sim.signal === 'analog') {
      $('voltage-label').textContent = 'ANALOGUE SENSOR VOLTAGE';
      $('voltage-value').innerHTML = `${voltage.toFixed(3)} <small>V</small>`;
      $('adc-label').textContent = 'ADC DIGITAL VALUE';
      $('adc-value').innerHTML = `${digital} <small>/ 1023</small>`;
    } else {
      $('voltage-label').textContent = 'ANALOGUE VOLTAGE';
      $('voltage-value').textContent = 'Not used';
      $('adc-label').textContent = 'DIRECT DIGITAL READING';
      $('adc-value').innerHTML = `${digital} <small>/ 1023</small>`;
    }
    $('binary-value').textContent = binaryValue(digital);
    $('decision-value').textContent = sim.decision === null ? 'Not yet checked' : (sim.decision ? 'WATER REQUIRED' : 'TARGET REACHED');
    $('decision-detail').textContent = sim.decision === null ? 'Measured value compared with target' : `${reading.toFixed(0)}% reading vs ${sim.target}% target`;
    $('pump-value').textContent = sim.pumpOn ? 'Operating' : sim.decision === null ? 'Standby' : 'Off';
    $('pump-detail').textContent = sim.pumpOn ? 'Water is being delivered to the soil' : sim.decision === null ? 'Waiting for a control signal' : sim.decision ? 'No pump pulse currently running' : 'Target level achieved';
  }
  function updateGraph() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const grid = $('chart-grid'); grid.innerHTML = '';
    [0,25,50,75,100].forEach((value) => {
      const y = 176 - value * 1.52;
      const line = document.createElementNS(svgNS, 'line'); line.setAttribute('x1','48'); line.setAttribute('x2','640'); line.setAttribute('y1',y); line.setAttribute('y2',y); line.setAttribute('class','chart-grid-line'); grid.append(line);
      const label = document.createElementNS(svgNS,'text'); label.setAttribute('x','37'); label.setAttribute('y',y+3); label.setAttribute('text-anchor','end'); label.setAttribute('class','chart-axis-text'); label.textContent=String(value); grid.append(label);
    });
    const yTarget = 176 - sim.target * 1.52;
    $('target-line').setAttribute('y1', yTarget); $('target-line').setAttribute('y2', yTarget);
    $('target-chart-label').setAttribute('y', Math.max(12,yTarget-6)); $('target-chart-label').textContent = `TARGET ${sim.target}%`;
    const points = sim.history.slice(-12).map((value,index) => {
      const x = 48 + (index / Math.max(1, Math.min(11,sim.history.length-1))) * 580;
      return [x,176-value*1.52];
    });
    $('history-line').setAttribute('points', points.map(p=>p.join(',')).join(' '));
    $('history-points').innerHTML = '';
    points.forEach(([x,y]) => { const dot=document.createElementNS(svgNS,'circle');dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('r','4');dot.setAttribute('class','history-point');$('history-points').append(dot); });
  }
  function showComponent(name) {
    const info = componentInfo[name]; if (!info) return;
    $('explainer-title').textContent = info.title;
    $('explainer-text').textContent = info.text;
    document.querySelectorAll('[data-component]').forEach(button => button.classList.toggle('selected', button.dataset.component === name));
  }
  document.querySelectorAll('[data-component]').forEach(button => button.addEventListener('click', () => showComponent(button.dataset.component)));
  function setStepState(name, state) {
    const button = document.querySelector(`[data-component="${name}"]`);
    button.classList.toggle('active', state === 'active');
    button.classList.toggle('done', state === 'done');
    $(`node-state-${name}`).textContent = state === 'done' ? 'Complete' : state === 'active' ? 'Working…' : 'Waiting';
  }
  function resetStages() {
    ['sensor','adc','cpu','actuator'].forEach(name => setStepState(name,'idle'));
  }
  function setConsole(message) { $('console-message').textContent = message; }
  function stopButtons(disabled) {
    ['step-button','auto-button','disturb-button','reset-button','moisture-slider','target-slider','feedback-toggle','signal-type'].forEach(id => { $(id).disabled = disabled; });
  }
  async function runOneStep(token = sim.token) {
    if (sim.busy) return false;
    sim.busy = true; stopButtons(true);
    const phase = sim.phase;
    const reading = sim.lastReading === null ? sim.moisture : sim.lastReading;
    if (phase === 0) {
      // First input measurement of a new control cycle.
      sim.lastReading = sim.moisture;
      sim.decision = null; sim.pumpOn = false;
      setStepState('sensor','active'); showComponent('sensor'); updateData();
      setConsole(`Sensor measured ${sim.moisture.toFixed(0)}% moisture. This is an input measurement, not the processor's decision.`);
      logEvent(`Sensor measured ${sim.moisture.toFixed(0)}% soil moisture.`);
      sim.phase = 1;
    } else if (phase === 1) {
      if (sim.signal === 'analog') {
        setStepState('sensor','done'); setStepState('adc','active'); showComponent('adc');
        setConsole(`The ADC converts ${voltageValue(reading).toFixed(3)} V into a 10-bit digital number (${digitalValue(reading)}). The microprocessor can now process the reading.`);
        logEvent(`ADC converted the analogue signal to ${digitalValue(reading)} (binary ${binaryValue(digitalValue(reading))}).`);
      } else {
        setStepState('sensor','done'); setStepState('adc','done'); showComponent('adc');
        setConsole('This sensor already supplies digital data. The separate ADC stage is bypassed because there is no analogue signal to convert.');
        logEvent('Digital sensor output: ADC conversion stage bypassed.');
      }
      sim.phase = 2;
    } else if (phase === 2) {
      if (sim.signal === 'analog') setStepState('adc','done');
      setStepState('sensor','done'); setStepState('cpu','active'); showComponent('cpu');
      sim.decision = reading < sim.target;
      setConsole(`The processor compares ${reading.toFixed(0)}% with the programmed target of ${sim.target}%. ${sim.decision ? 'It is below the target, so the program requests watering.' : 'The target has been reached, so the program keeps the pump off.'}`);
      logEvent(`Processor compared ${reading.toFixed(0)}% with target ${sim.target}%: ${sim.decision ? 'WATER' : 'STOP'}.`);
      sim.phase = 3;
      updateData();
    } else if (phase === 3) {
      setStepState('cpu','done'); setStepState('actuator','active'); showComponent('actuator');
      if (sim.decision) {
        sim.pumpOn = true;
        const increase = Math.min(6, sim.target - sim.moisture);
        sim.moisture = clamp(sim.moisture + Math.max(0,increase), 0, 100);
        setConsole(`The actuator operates the pump. Moisture rises to ${sim.moisture.toFixed(1)}%. The pump does not know whether this is enough; the system must measure the result.`);
        logEvent(`Actuator operated the pump: soil moisture increased to ${sim.moisture.toFixed(0)}%.`);
      } else {
        sim.pumpOn = false;
        setConsole('The processor has instructed the actuator to keep the pump switched off because the measured value meets the target.');
        logEvent('Actuator kept the pump off: the processor requested STOP.');
      }
      sim.history.push(sim.moisture); sim.history = sim.history.slice(-12);
      updateEnvironment(); updateData();
      sim.phase = 4;
    } else if (phase === 4) {
      // The feedback path must carry a fresh measurement back to the controller.
      sim.pumpOn = false; setStepState('actuator','done');
      if (sim.feedback && sim.decision === true) {
        sim.lastReading = sim.moisture;
        setStepState('sensor','active'); setStepState('sensor','done');
        setConsole(`Feedback: the sensor measures the changed soil again (${sim.lastReading.toFixed(0)}%). This new reading returns to the controller. It must be converted (if analogue) and checked again before another decision.`);
        logEvent(`Feedback returned a new sensor reading: ${sim.lastReading.toFixed(0)}%.`);
        sim.phase = 1; // The new measurement returns at the ADC stage, then goes to the processor.
      } else if (sim.feedback) {
        sim.lastReading = sim.moisture;
        sim.decision = false;
        setConsole(`The latest reading is ${sim.moisture.toFixed(0)}%, at or above the ${sim.target}% target. The processor's STOP decision has reached the actuator. The closed-loop cycle is complete.`);
        logEvent('Feedback control complete: target satisfied and pump off.');
        sim.phase = 0;
      } else if (sim.decision === true) {
        setConsole(`Feedback is disconnected. The controller does not receive a new reading. Its last measurement is still ${reading.toFixed(0)}%, so it cannot know that the soil has changed. Press “Run next step” to see the stale command repeat.`);
        logEvent('Feedback disconnected: the controller has no updated measurement.');
        sim.phase = 5;
      } else {
        setConsole('The processor has already instructed the pump to remain off. Feedback is disconnected, but no watering command is running.');
        logEvent('No output action required.');
        sim.phase = 0;
      }
    } else if (phase === 5) {
      // Open-loop demonstration: repeat the old command without measuring again.
      setStepState('cpu','done'); setStepState('actuator','active'); showComponent('actuator');
      if (sim.decision === true) {
        sim.pumpOn = true;
        const increase = Math.min(6, 100 - sim.moisture);
        sim.moisture = clamp(sim.moisture + increase, 0, 100);
        sim.history.push(sim.moisture); sim.history = sim.history.slice(-12);
        setConsole(`Blind control: the processor is still acting on the old ${reading.toFixed(0)}% reading. Actual moisture is now ${sim.moisture.toFixed(0)}%, but no new measurement is returned. The pump keeps operating and may overwater the soil.`);
        logEvent(`Open-loop repeat: pump continued using stale ${reading.toFixed(0)}% data; actual moisture is ${sim.moisture.toFixed(0)}%.`);
        updateEnvironment(); updateData();
        if (sim.moisture >= 100) setConsole('The soil model has reached 100% moisture. The pump continued because the controller was never given updated feedback. This illustrates why feedback matters.');
      } else {
        sim.pumpOn = false;
        setConsole('The controller continues to use its old measurement and repeats the previous STOP command. It still has no new information about the environment.');
      }
      // Stay in phase 5 until the user reconnects feedback or resets the experiment.
    }
    await wait(180);
    if (token !== sim.token) return false;
    sim.busy = false; stopButtons(false); updateData(); updateEnvironment();
    $('feedback-mode-label').textContent = sim.feedback ? 'CONNECTED' : 'DISCONNECTED';
    return true;
  }
  async function runFullFeedback() {
    if (sim.busy || sim.auto) return;
    sim.auto = true; const token = ++sim.token; stopButtons(true);
    $('auto-button').textContent = sim.feedback ? 'Running closed-loop control…' : 'Running open-loop demonstration…';
    let safety = 0;
    while (sim.auto && token === sim.token && safety < 30) {
      if (sim.phase === 0 && sim.lastReading === null && sim.moisture >= sim.target) {
        setConsole(`The soil is already at ${sim.moisture.toFixed(0)}%, which meets the ${sim.target}% target. No watering is needed.`);
        logEvent('Automatic run finished: target already satisfied.'); break;
      }
      await runOneStep(token);
      safety++;
      if (sim.phase === 0 && sim.decision === false && sim.lastReading !== null) break;
      if (!sim.feedback && sim.phase === 5 && sim.moisture >= 100) break;
    }
    sim.auto = false; sim.busy = false; stopButtons(false);
    $('auto-button').textContent = sim.feedback ? '↻ Run automatic feedback' : '↻ Run blind-control demo';
    if (sim.feedback && sim.phase === 0 && sim.decision === false) setConsole(`Closed-loop control complete. The system used fresh readings until the processor confirmed that ${sim.moisture.toFixed(0)}% meets the ${sim.target}% target, then switched the pump off.`);
    else if (!sim.feedback) setConsole(`Open-loop demonstration stopped. The pump acted on the old ${sim.lastReading === null ? 'stored' : sim.lastReading.toFixed(0)+'%'} reading without receiving feedback. Actual moisture reached ${sim.moisture.toFixed(0)}%. Reconnect feedback and reset to compare.`);
    updateEnvironment(); updateData();
  }
  $('step-button').addEventListener('click', () => runOneStep());
  $('auto-button').addEventListener('click', runFullFeedback);
  $('moisture-slider').addEventListener('input', e => {
    if (sim.busy) return;
    sim.moisture = Number(e.target.value); sim.phase = 0; sim.lastReading = null; sim.decision = null; sim.pumpOn = false; resetStages(); updateEnvironment(); updateData();
    setConsole('You changed the actual soil condition. The processor has not seen this new value yet; it must be measured by the sensor.');
  });
  $('target-slider').addEventListener('input', e => {
    if (sim.busy) return;
    sim.target = Number(e.target.value); sim.phase = 0; sim.lastReading = null; sim.decision = null; resetStages(); updateEnvironment(); updateData();
    setConsole(`You changed the target to ${sim.target}%. This value is part of the program; run the sensor and processor stages to compare it with the environment.`);
  });
  $('feedback-toggle').addEventListener('change', e => {
    sim.feedback = e.target.checked; sim.phase = 0; sim.lastReading = null; sim.decision = null; sim.pumpOn = false; resetStages(); updateData();
    $('feedback-mode-label').textContent = sim.feedback ? 'CONNECTED' : 'DISCONNECTED';
    $('auto-button').textContent = sim.feedback ? '↻ Run automatic feedback' : '↻ Run blind-control demo';
    setConsole(sim.feedback ? 'Feedback reconnected. The next sensor reading can be returned to the processor for a new decision.' : 'Feedback disconnected. The system can issue an action, but it will not use a fresh measurement to check the result. The previous command may repeat even after the soil changes.');
    logEvent(sim.feedback ? 'Feedback path connected.' : 'Feedback path disconnected.');
  });
  $('signal-type').addEventListener('change', e => {
    sim.signal = e.target.value; sim.phase = 0; sim.lastReading = null; sim.decision = null; sim.pumpOn = false; resetStages(); updateData();
    setConsole(sim.signal === 'analog' ? 'Analogue-output sensor selected. The ADC stage will convert its voltage into a digital value.' : 'Digital-output sensor selected. The ADC stage is bypassed because the sensor already provides digital data.');
  });
  $('disturb-button').addEventListener('click', () => {
    if(sim.busy)return; sim.moisture = clamp(sim.moisture - 12,0,100);sim.phase=0;sim.lastReading=null;sim.decision=null;sim.pumpOn=false;resetStages();sim.history.push(sim.moisture);sim.history=sim.history.slice(-12);updateEnvironment();updateData();setConsole('Disturbance introduced: the soil has become drier. The processor does not know this until the sensor takes a new measurement.');logEvent('Dry-soil disturbance: moisture dropped by 12 percentage points.');
  });
  $('reset-button').addEventListener('click', () => {
    if(sim.busy)return;sim.token++;sim.auto=false;sim.moisture=25;sim.target=40;sim.phase=0;sim.lastReading=null;sim.decision=null;sim.pumpOn=false;sim.feedback=true;sim.signal='analog';sim.history=[25];sim.events=[];$('feedback-toggle').checked=true;$('signal-type').value='analog';$('feedback-mode-label').textContent='CONNECTED';$('auto-button').textContent='↻ Run automatic feedback';resetStages();updateEnvironment();updateData();setConsole('Experiment reset. Soil is at 25%, target is 40%, and feedback is connected. Begin with the sensor.');logEvent('System reset to starting conditions.');$('auto-button').textContent='↻ Run automatic feedback';
  });
  $('clear-history').addEventListener('click', () => {sim.history=[sim.moisture];updateGraph();toast('Moisture history cleared.');});
  $('think-reveal').addEventListener('click', () => {
    const answer=$('think-answer');answer.hidden=!answer.hidden;$('think-reveal').textContent=answer.hidden?'Reveal explanation +':'Hide explanation −';
  });
  updateEnvironment();updateData();showComponent('sensor');

  // -------------------- Knowledge challenge --------------------
  const quizData = [
    {cat:'SENSOR FUNCTION',q:'A greenhouse is becoming too hot. Which component should provide the input data needed to detect the temperature?',context:'The system must measure a physical condition before it can decide whether to switch on a fan.',options:['A temperature sensor','An electric fan','A microprocessor instruction','A relay output'],answer:0,hint:'Which device detects or measures the physical quantity?',explain:'A temperature sensor measures temperature and provides an input signal. The fan is an output device, and the microprocessor processes the reading.'},
    {cat:'ADC CONVERSION',q:'An analogue sensor gives a continuously varying voltage. What is the purpose of the ADC?',context:'In this example, the microprocessor processes digital data.',options:['To compare the reading with a target','To convert the analogue signal into digital data','To make the physical measurement','To operate the actuator'],answer:1,hint:'Think about the difference between analogue signals and binary data.',explain:'An ADC converts an analogue electrical signal into a digital representation that the microprocessor can process.'},
    {cat:'10-BIT DATA',q:'A 10-bit ADC can represent how many different binary values?',context:'The number of possible combinations is 2 raised to the number of bits.',options:['10','100','512','1024'],answer:3,hint:'Each bit can be either 0 or 1. Calculate 2 multiplied by itself ten times.',explain:'A 10-bit converter has 2¹⁰ = 1024 possible values, ranging from 0 to 1023.'},
    {cat:'PROCESSOR DECISION',q:'The latest moisture reading is 28%. The stored target is 40%. What should the programmed microprocessor decide?',context:'Assume the program says to water whenever the measured moisture is below the target.',options:['Keep the pump off because 28 is less than 40','Request watering by sending a control signal','Ask the ADC to add water','Change the sensor into an actuator'],answer:1,hint:'Compare the latest measured value with the stored threshold, then follow the stated program condition.',explain:'28% is below the 40% target, so the processor follows its program and sends a control signal requesting watering.'},
    {cat:'ACTUATOR',q:'Which statement best describes the role of the actuator in the irrigation system?',context:'The microprocessor has already decided that the soil needs water.',options:['It measures the soil moisture','It converts analogue voltage into binary','It carries out the physical action by operating the pump','It stores the target percentage'],answer:2,hint:'Which part turns an electrical control signal into a physical change?',explain:'The pump acts as the actuator. It receives a control signal and physically moves water. The sensor measures and the processor decides.'},
    {cat:'FEEDBACK',q:'After watering, the sensor takes another reading. The processor uses that new reading to decide whether to continue. What is this?',context:'Focus on what happens to information after the system has acted on its environment.',options:['A feedback loop','A one-way input','Data encryption','An open-loop timer'],answer:0,hint:'The system checks the result of its own action and uses that information again.',explain:'This is a feedback loop. Information about the changed soil condition is returned to the processor and affects the next decision.'},
    {cat:'OPEN-LOOP CONTROL',q:'A pump runs for exactly 15 seconds every hour and never checks soil moisture. Which statement is most accurate?',context:'The pump follows a fixed schedule, regardless of the actual condition of the soil.',options:['It is closed-loop because it uses a timer','It is closed-loop because the pump changes the soil','It is open-loop because no measurement of the result is used','It is a robot because it operates automatically'],answer:2,hint:'Does a new measurement of the result affect what the system does next?',explain:'It is open-loop control. The pump runs according to a predetermined schedule and does not use feedback from the soil.'},
    {cat:'ROBOT CHARACTERISTICS',q:'A machine has wheels, sensors and motors, but it cannot execute stored instructions. Which characteristic is missing?',context:'Recall the three characteristics studied in this lesson.',options:['A mechanical structure','Electrical components','Programmability','A power supply'],answer:2,hint:'What allows a robot to follow a stored sequence of actions?',explain:'Programmability is missing. A robot must be able to operate according to programmed instructions. Mechanical and electrical components alone are not enough.'}
  ];
  let quizIndex=0,quizScore=0,quizAnswered=false,quizHintUsed=false;
  function renderQuiz(){
    const item=quizData[quizIndex];quizAnswered=false;quizHintUsed=false;
    $('quiz-category').textContent=item.cat;$('quiz-count').textContent=`QUESTION ${quizIndex+1} / ${quizData.length}`;$('quiz-progress-bar').style.width=`${(quizIndex+1)/quizData.length*100}%`;
    $('quiz-question').textContent=item.q;$('quiz-context').textContent=item.context;$('quiz-feedback').hidden=true;$('hint-box').hidden=true;$('hint-button').disabled=false;$('hint-button').textContent='Show a hint';
    $('quiz-options').innerHTML='';item.options.forEach((option,index)=>{const button=document.createElement('button');button.className='quiz-option';const letter=document.createElement('span');letter.className='letter';letter.textContent=String.fromCharCode(65+index);const text=document.createElement('span');text.textContent=option;button.append(letter,text);button.addEventListener('click',()=>answerQuiz(index));$('quiz-options').append(button);});
    $('quiz-next').disabled=true;$('quiz-next').textContent='Choose an answer first';$('quiz-result').hidden=true;$('quiz-options').hidden=false;$('quiz-question').hidden=false;$('quiz-context').hidden=false;
    updateQuizScore();
  }
  function updateQuizScore(){ $('quiz-score').textContent=quizScore;$('score-bars').querySelectorAll('i').forEach((bar,index)=>bar.classList.toggle('hit',index<quizScore)); }
  function answerQuiz(index){
    if(quizAnswered)return;quizAnswered=true;const item=quizData[quizIndex];const correct=index===item.answer;if(correct)quizScore++;updateQuizScore();
    [...$('quiz-options').children].forEach((button,i)=>{button.disabled=true;if(i===item.answer)button.classList.add('correct');if(i===index&&!correct)button.classList.add('wrong');});
    $('quiz-feedback').hidden=false;$('quiz-feedback').classList.toggle('incorrect',!correct);$('quiz-feedback').innerHTML=`<b>${correct?'✓ Correct — good reasoning.':'Not quite — review the distinction.'}</b>${escapeHTML(item.explain)}`;
    $('quiz-next').disabled=false;$('quiz-next').textContent=quizIndex===quizData.length-1?'See my results →':'Next checkpoint →';$('hint-button').disabled=true;
  }
  $('hint-button').addEventListener('click',()=>{if(quizHintUsed)return;quizHintUsed=true;$('hint-box').textContent=quizData[quizIndex].hint;$('hint-box').hidden=false;$('hint-button').textContent='Hint shown';});
  $('quiz-next').addEventListener('click',()=>{
    if(!quizAnswered)return;
    if(quizIndex<quizData.length-1){quizIndex++;renderQuiz();}
    else{$('quiz-options').hidden=true;$('quiz-question').hidden=true;$('quiz-context').hidden=true;$('quiz-feedback').hidden=true;$('quiz-controls').hidden=true;$('quiz-result').hidden=false;$('result-title').textContent=quizScore>=7?'Excellent understanding':quizScore>=5?'Good progress':'Review and try again';$('result-summary').textContent=`You scored ${quizScore} out of ${quizData.length}. ${quizScore===8?'You have demonstrated a strong grasp of the concepts.':'Read the explanations carefully, then replay the challenge to strengthen the concepts you missed.'}`;}
  });
  $('quiz-retry').addEventListener('click',()=>{quizIndex=0;quizScore=0;$('quiz-controls').hidden=false;renderQuiz();});
  renderQuiz();

  // -------------------- Sequencing game --------------------
  const correctOrder=['sensor','adc','cpu','actuator'];
  const names={sensor:'Sensor — measures soil moisture',adc:'ADC — converts analogue to digital',cpu:'Microprocessor — compares and decides',actuator:'Actuator — operates the pump'};
  let sequence=['cpu','sensor','actuator','adc'];
  function renderSequence(){
    $('sequence-list').innerHTML='';sequence.forEach((name,index)=>{const row=document.createElement('div');row.className='sequence-item';const number=document.createElement('b');number.textContent=String(index+1).padStart(2,'0');const label=document.createElement('span');label.textContent=names[name];const up=document.createElement('button');up.textContent='↑';up.setAttribute('aria-label',`Move ${name} up`);up.disabled=index===0;up.addEventListener('click',()=>moveSequence(index,-1));const down=document.createElement('button');down.textContent='↓';down.setAttribute('aria-label',`Move ${name} down`);down.disabled=index===sequence.length-1;down.addEventListener('click',()=>moveSequence(index,1));row.append(number,label,up,down);$('sequence-list').append(row);});
  }
  function moveSequence(index,delta){const destination=index+delta;if(destination<0||destination>=sequence.length)return;[sequence[index],sequence[destination]]=[sequence[destination],sequence[index]];renderSequence();$('sequence-feedback').hidden=true;}
  $('sequence-check').addEventListener('click',()=>{const correct=sequence.every((name,index)=>name===correctOrder[index]);$('sequence-feedback').hidden=false;$('sequence-feedback').classList.toggle('bad',!correct);$('sequence-feedback').textContent=correct?'Correct sequence. The sensor measures, the ADC converts, the microprocessor decides, and the actuator carries out the physical action.':'Not yet. Think about the direction of information: measure first, convert the analogue signal, process the digital data, then act.';});
  renderSequence();

  // -------------------- Robot anatomy explorer --------------------
  const robotData=[
    {key:'mechanical',icon:'⚙',title:'Mechanical structure',description:'A robot needs a physical framework that supports its components and allows it to move, position objects or interact with its surroundings.',examples:'Chassis · links · joints · gears · wheels · gripper',why:'The mechanical structure provides the physical parts through which the robot performs tasks. Joints and links allow an arm to move; a gripper allows it to hold an object.'},
    {key:'electrical',icon:'⌁',title:'Electrical components',description:'Electrical and electronic components provide power, detect information, process signals and control movement.',examples:'Power supply · sensors · control circuitry · motors · wiring',why:'These components allow the robot to obtain information and control its mechanical parts. For example, a sensor detects an object and a motor moves the arm.'},
    {key:'programmable',icon:'▦',title:'Programmable',description:'A robot can execute a stored program: a set of instructions that determines the sequence or conditions for its actions.',examples:'Stored instructions · control sequence · program changes',why:'The program tells the robot what actions to perform and in what order. A robot can often be reprogrammed for a different task without rebuilding its entire mechanical structure. Programmable does not automatically mean intelligent or self-learning.'}
  ];
  let robotIndex=0;
  function renderRobot(){const item=robotData[robotIndex];$('robot-count').textContent=`0${robotIndex+1} / 03`;$('robot-icon').textContent=item.icon;$('robot-title').textContent=item.title;$('robot-description').textContent=item.description;$('robot-examples').textContent=item.examples;$('robot-why').textContent=item.why;$('robot-prev').disabled=robotIndex===0;$('robot-next').textContent=robotIndex===2?'Back to first →':'Next →';
    document.querySelectorAll('[data-part]').forEach(part=>part.classList.toggle('selected',part.dataset.part===item.key));document.querySelectorAll('[data-part-button]').forEach(button=>button.classList.toggle('selected',button.dataset.partButton===item.key));
  }
  function selectRobotPart(key){const index=robotData.findIndex(item=>item.key===key);if(index>=0){robotIndex=index;renderRobot();}}
  document.querySelectorAll('[data-part]').forEach(part=>{part.addEventListener('click',()=>selectRobotPart(part.dataset.part));part.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();selectRobotPart(part.dataset.part);}});});
  document.querySelectorAll('[data-part-button]').forEach(button=>button.addEventListener('click',()=>selectRobotPart(button.dataset.partButton)));
  $('robot-prev').addEventListener('click',()=>{robotIndex=clamp(robotIndex-1,0,2);renderRobot();});
  $('robot-next').addEventListener('click',()=>{robotIndex=(robotIndex+1)%3;renderRobot();});
  renderRobot();
  function robotApplication(correct){$('robot-application-feedback').hidden=false;$('robot-application-feedback').classList.toggle('bad',!correct);$('robot-application-feedback').textContent=correct?'Correct. The machine has a physical structure and electrical components, but without a stored program it is missing programmability, one of the three characteristics covered here.':'Reconsider the three characteristics. Wheels, sensors and motors show physical and electrical features, but the scenario says there is no stored program.';}
  $('robot-answer-wrong').addEventListener('click',()=>robotApplication(false));$('robot-answer-right').addEventListener('click',()=>robotApplication(true));
  document.querySelectorAll('.build-check').forEach(input=>input.addEventListener('change',()=>{const count=[...document.querySelectorAll('.build-check')].filter(item=>item.checked).length;$('build-result').textContent=count===3?'Design checklist complete: your proposed robot includes a mechanical structure, electrical components and programmability.':`${count} of 3 characteristics selected. ${3-count} more ${3-count===1?'category':'categories'} needed.`;$('build-result').classList.toggle('complete',count===3);}));
})();
