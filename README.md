# AetherType

Gesture-based text input in the browser, powered by real-time hand tracking.

AetherType turns your index finger into a cursor and lets you compose text without touching a keyboard. The interface includes a neural input buffer, hover-to-select interaction, predictive suggestions, and speech output.

## Highlights

- Real-time hand tracking with MediaPipe Hands
- Hover selection workflow with progress-ring feedback
- Circular character dial for fast symbol picking
- Predictive word suggestions and optional autocorrect
- Speech synthesis for reading typed text aloud
- Futuristic HUD-style interface optimized for desktop and responsive layouts

## Tech Stack

- React 19
- Vite 8
- Tailwind CSS 4
- MediaPipe Hands + camera utilities
- Framer Motion
- Lucide React

## Project Structure

```text
src/
	components/
		CameraFeed.jsx
		CameraFeedPanel.jsx
		CircularDial.jsx
		ControlsGuide.jsx
		Cursor.jsx
		SettingsModal.jsx
		SpaceButton.jsx
		TextDisplay.jsx
		TopBar.jsx
		TopControls.jsx
		WordSuggestions.jsx
	utils/
		gestureEngine.js
		handTracker.js
		mathUtils.js
		smoothing.js
		words.js
```

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Run in development

```bash
npm run dev
```

### 3. Build for production

```bash
npm run build
```

### 4. Preview production build

```bash
npm run preview
```

## Interaction Model

AetherType uses a dwell-based interaction model.

- Move cursor: Index finger tip
- Select character: Hover target for 800 ms
- Insert space: Hover SPACE button
- Backspace: Hover BACKSPACE button
- Speak text: Hover SPEAK button

Core timing values are defined in `src/utils/gestureEngine.js`:

- `HOVER_DURATION = 800`
- `COOLDOWN_DURATION = 500`

## Controls and Features

- `SPEAK`: Uses browser speech synthesis to read the composed text
- `CLEAR`: Clears input buffer and cancels speech
- `BACKSPACE`: Removes last character
- `SETTINGS`: Toggle sound, autocorrect, predictive text

## Requirements

- A modern Chromium-based browser (recommended)
- Webcam permission enabled
- Adequate lighting for stable hand landmark detection

## Architecture Notes

- `handTracker.js` handles camera stream and MediaPipe results.
- `gestureEngine.js` maps landmarks to cursor state and hover-selection logic.
- UI components consume shared refs for cursor position and render interactive overlays.
- Predictive text and autocorrect come from `words.js`.

## Scripts

- `npm run dev` - Start local dev server
- `npm run build` - Build production bundle
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint checks

## Roadmap

- Better mobile ergonomics for camera + gesture alignment
- Custom dictionary and adaptive prediction model
- Accessibility presets for slower hover timings
- Multi-language keyboard layouts

## License

This project is currently unlicensed.
