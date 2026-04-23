import React, { useEffect, useRef, useState, useCallback } from 'react';
import CameraFeedPanel from './components/CameraFeedPanel';
import Cursor from './components/Cursor';
import CircularDial from './components/CircularDial';
import TopBar from './components/TopBar';
import TextDisplay from './components/TextDisplay';
import SpaceButton from './components/SpaceButton';
import ControlsGuide from './components/ControlsGuide';
import SettingsModal from './components/SettingsModal';
import { HandTracker } from './utils/handTracker';
import { gestureEngine } from './utils/gestureEngine';

import { autoCorrect } from './utils/words';

function App() {
  const videoRef = useRef(null);
  const trackerRef = useRef(null);
  
  const [text, setText] = useState("");
  const [isReady, setIsReady] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isUpperCase, setIsUpperCase] = useState(true);
  const [settings, setSettings] = useState({
    sound: true,
    autoCorrect: true,
    predictiveText: true
  });

  const handleToggleSetting = useCallback((key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleToggleShift = useCallback(() => {
    setIsUpperCase(prev => !prev);
  }, []);

  // High-frequency refs for 60FPS DOM updates
  const cursorRef = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const dialRef = useRef({ 
    x: window.innerWidth / 2, 
    y: window.innerHeight / 2 + 50, 
    scale: 1, 
    rotation: 0, 
    tiltX: 0, 
    tiltY: 0 
  });

  const onResults = useCallback((results) => {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      // Use the first detected hand
      const landmarks = results.multiHandLandmarks[0];
      
      const newTransforms = gestureEngine.processLandmarks(
        landmarks, 
        window.innerWidth, 
        window.innerHeight
      );

      if (newTransforms) {
        cursorRef.current = newTransforms.cursor;
        dialRef.current = newTransforms.dial;
      }
    }
  }, []);

  useEffect(() => {
    if (videoRef.current && !trackerRef.current) {
      trackerRef.current = new HandTracker(videoRef.current, onResults);
      trackerRef.current.initialize().then(() => {
        setIsReady(true);
      });
    }

    return () => {
      if (trackerRef.current) {
        trackerRef.current.stop();
      }
    };
  }, [onResults]);

  const handleSelectChar = useCallback((char) => {
    setText(prev => prev + char);
  }, []);

  const handleSpace = useCallback(() => {
    setText((prev) => {
      if (!prev || prev.endsWith(" ")) return prev + " ";
      
      const words = prev.split(/\s+/);
      const lastSegment = words[words.length - 1];
      
      // Attempt autocorrect on SPACE synchronously if setting is enabled
      if (settings.autoCorrect) {
        const corrected = autoCorrect(lastSegment);
        if (corrected !== lastSegment) {
          // We know we are returning the corrected word + space
          words[words.length - 1] = corrected;
          return words.join(" ") + " ";
        }
      }
      
      // Otherwise just append space
      return prev + " ";
    });
  }, [settings.autoCorrect]);

  const handleSelectWord = useCallback((word) => {
    setText((prev) => {
      const isEndingInSpace = prev.endsWith(" ");
      const trimmed = prev.trimEnd();
      const words = trimmed.split(/\s+/);
      const lastWord = words.length > 0 ? words[words.length - 1].toLowerCase() : "";
      
      // If we're ending in space, we are predicting the NEXT word
      if (isEndingInSpace || !lastWord) {
        return (prev.endsWith(" ") ? prev : prev + " ") + word + " ";
      }
      
      // If we are replacing an incomplete/incorrect word
      words[words.length - 1] = word;
      return words.join(" ") + " ";
    });
  }, []);


  const handleSpeak = useCallback(() => {
    if (text && settings.sound) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      // Optional: modify voice to sound more futuristic!
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      window.speechSynthesis.speak(utterance);
    }
  }, [text, settings.sound]);

  const handleClear = useCallback(() => {
    setText("");
    window.speechSynthesis.cancel();
  }, []);

  const handleBackspace = useCallback(() => {
    setText(prev => prev.slice(0, -1));
  }, []);

  // Background particles effect
  return (
    <div className="w-screen h-screen overflow-hidden relative flex flex-col user-select-none"
         style={{ background: 'radial-gradient(ellipse at center, #021a24 0%, #020617 50%, #000000 100%)' }}>
      
      {/* Dynamic Background pattern */}
      <div className="absolute inset-0 z-[-2] pointer-events-none opacity-20"
           style={{ backgroundImage: 'radial-gradient(#00f0ff 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

      {/* Cool horizontal grid line */}
      <div className="absolute top-1/2 left-0 w-full h-[1px] bg-cyan-500/10 pointer-events-none" />
      <div className="absolute top-0 left-1/2 w-[1px] h-full bg-cyan-500/10 pointer-events-none" />

      {!isReady && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl">
          <div className="text-center bg-black/40 p-12 rounded-2xl border border-cyan-500/30 glass-panel">
            <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-6 shadow-[0_0_15px_#00f0ff]" />
            <h2 className="text-3xl font-mono font-bold text-white tracking-[0.3em] neon-text">SYSTEM.BOOT</h2>
            <p className="text-cyan-400 mt-4 tracking-widest text-sm uppercase">Optimizing Neural Net Tracking</p>
          </div>
        </div>
      )}

      <CameraFeedPanel ref={videoRef} isReady={isReady} />

      {isReady && (
        <>
          <TopBar 
            cursorRef={cursorRef} 
            onSpeak={handleSpeak} 
            onClear={handleClear} 
            onBackspace={handleBackspace} 
            onSettings={() => setShowSettings(true)}
          />
          
          <TextDisplay 
            text={text} 
            cursorRef={cursorRef}
            onSelectWord={handleSelectWord}
            settings={settings}
          />
          
          <CircularDial 
            cursorRef={cursorRef} 
            dialRef={dialRef} 
            onSelect={handleSelectChar} 
            isUpperCase={isUpperCase}
          />

          <SpaceButton
            cursorRef={cursorRef}
            onSpace={handleSpace}
            isUpperCase={isUpperCase}
            onToggleShift={handleToggleShift}
          />

          <CameraFeedPanel ref={videoRef} isReady={isReady} />
          
          <ControlsGuide />

          {showSettings && (
            <SettingsModal 
              cursorRef={cursorRef} 
              onClose={() => setShowSettings(false)} 
              settings={settings}
              onToggle={handleToggleSetting}
            />
          )}

          <Cursor cursorRef={cursorRef} />
        </>
      )}

    </div>
  );
}

export default App;
