# Code Cinema

[中文主页](../README.md) · [Codex skill](../.agents/skills/code-cinema/SKILL.md) · [License](../LICENSE)

Code Cinema is a local JavaScript toolkit for making animated shorts. You can play a scene in the browser, change the code by hand or with Codex, and render an MP4 with a synchronized stereo soundtrack.

## Watch *Last Train*

Download and extract the repository, or clone it with Git.

```sh
git clone https://github.com/eamiyatui/code-cinema.git
cd code-cinema
```

Open `films/last-train/film.html` from your local copy in a browser. Previewing the film requires no package installation. Press **M** for sound, **Space** to pause or resume, **← / →** to step through frames, and **R** to restart.

![A traveler carrying a lantern crosses the shallows as a train passes in front of the setting sun.](last-train.jpg)

The eight-second film runs at 24 fps. Pause at frame 60 to see the first close-up. The boot hits the water, a ring spreads out, and a splash sounds. All three cues use a single landing event from [motion.js](../films/last-train/motion.js). Follow it into [film.js](../films/last-train/film.js) for the ripples and [sound.js](../films/last-train/sound.js) for the audio.

## Render on Windows x64

Install Node.js 20 or later, npm and PowerShell 7. From the repository root, run the following commands. The initial setup needs network access.

```powershell
pwsh -File tools/setup.ps1
npm run film -- last-train --out out/last-train/final
```

Setup installs the locked dependencies and checks the browser and encoders. Set `CHROME_PATH` to a compatible executable before setup to use an existing browser. Run `npm run doctor` to repeat the environment check.

Open `out/last-train/final/last-train.mp4` to watch the 1080p export. The adjacent `last-train.qa.json` records the frame count, codec checks and frames worth reviewing. Repeating the render command reuses verified segments.

## Make a change

Edit the sample and refresh your browser, or open the repository in Codex and try this prompt.

> $code-cinema Create a six-second film in a new folder. A lighthouse beam sweeps across windblown reeds. Sound the foghorn once. Keep the samples intact and deliver the source and an MP4 with audio.

Run `npm test` to check the animation math with Node.js alone. After setup, run `npm run test:film` to check all 192 frames of the sample for foot contact and grip stability, plus the timing of its 12 footfalls. Include a reproduction command and relevant frame numbers when [reporting a bug](https://github.com/eamiyatui/code-cinema/issues).

The original code and documentation are [MIT licensed](../LICENSE). See [SOURCES.md](../SOURCES.md) for the third-party tools and their licenses.
