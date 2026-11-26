# Control Lab — IGCSE Computer Science 0478

A self-guided, interactive lesson for Chapter 6 topics:

- Sensors and the physical quantities they measure
- Analogue signals and analogue-to-digital conversion (ADC)
- Microprocessors and actuators
- Open-loop and closed-loop control, including feedback
- The mechanical, electrical and programmable characteristics of robots

The project uses plain HTML, CSS and JavaScript. It has **no npm packages, build tools, API calls or required internet connection**. All diagrams are drawn with inline SVG and CSS.

## Run it in VS Code

1. Extract the project ZIP.
2. In VS Code, choose **File → Open Folder** and open the `greenhouse-control-lab` folder itself.
3. Open **Terminal → New Terminal**.
4. Confirm that the terminal is inside the project folder:

   ```bash
   ls
   ```

   You should see `index.html`, `styles.css`, `app.js` and `README.md`.

5. Start a local server:

   **macOS / Linux**
   ```bash
   python3 -m http.server 8000 --bind 127.0.0.1
   ```

   **Windows**
   ```powershell
   py -m http.server 8000 --bind 127.0.0.1
   ```

   If `py` is unavailable, try `python -m http.server 8000 --bind 127.0.0.1`.

6. Open **http://localhost:8000** in Chrome, Edge, Safari or Firefox.
7. Keep the terminal running while the site is open. Press `Ctrl + C` in the terminal to stop the server.

> Important: run the command from the `greenhouse-control-lab` folder, not from your home directory. If the browser shows a list of folders such as `.config`, the server was started from the wrong folder. Stop it with `Ctrl + C`, open the correct folder in VS Code, and start the server again.

## Suggested classroom route

1. **Guided lesson (4 short sections):** read each explanation and answer its quick check. The next section unlocks after a correct answer.
2. **Control simulator:** start at 25% moisture with a 40% target. Use “Run next step” to reveal one component at a time. Read the explanation after each step.
3. **Experiment:** change the moisture or target. Try the automatic feedback loop. Disconnect feedback and compare the behaviour. Switch the sensor from analogue to digital and observe why the ADC stage is bypassed for a digital-output sensor.
4. **Challenge room:** answer eight applied questions, read the feedback, and complete the component-ordering task.
5. **Robot lab:** inspect all three robot characteristics and complete the design checklist.

## What the simulator represents

- The modelled moisture sensor has a linear output from 0–5 V across 0–100% moisture.
- The example ADC is 10-bit: 2^10 = 1024 possible values, numbered 0–1023.
- The displayed digital value is rounded to the nearest integer.
- Each pump pulse increases moisture by up to six percentage points, capped at the target for clarity in this teaching model.
- The model is illustrative rather than a calibrated commercial irrigation controller. Real sensors, converters, pumps, control algorithms and soil behaviour vary.
- A separate ADC is shown only for the analogue-output sensor. A sensor that already supplies digital data can bypass that conversion stage.

## Files

```text
greenhouse-control-lab/
├── index.html    # Semantic page structure and SVG diagrams
├── styles.css    # Responsive visual design
├── app.js        # Guided lesson, simulation, quiz and robot explorer
└── README.md     # Setup instructions and teaching route
```
