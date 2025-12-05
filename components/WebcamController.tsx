import React, { useEffect, useRef, useState } from 'react';
import { useInteraction } from './InteractionContext';

// Declare global types for MediaPipe (loaded via CDN)
declare global {
  interface Window {
    Hands: any;
    Camera: any;
  }
}

export const WebcamController: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { setState } = useInteraction();
  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!videoRef.current || !window.Hands || !window.Camera) {
      setError("Libraries loading...");
      return;
    }

    const hands = new window.Hands({
      locateFile: (file: string) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
      },
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.7,
    });

    hands.onResults((results: any) => {
      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        
        // Calculate Center (Palm approximation: average of wrist and finger bases)
        // Wrist: 0, IndexBase: 5, PinkyBase: 17
        const wrist = landmarks[0];
        const midIndex = landmarks[5];
        const midPinky = landmarks[17];
        
        const centerX = (wrist.x + midIndex.x + midPinky.x) / 3;
        const centerY = (wrist.y + midIndex.y + midPinky.y) / 3;

        // Gesture Detection: Open vs Closed
        // Check if tips are above PIP joints (simplified) or distance from palm center
        // Fingers: Index(8), Middle(12), Ring(16), Pinky(20)
        // Reference: Wrist(0)
        
        const isFingerExtended = (tipIdx: number, pipIdx: number) => {
           // Basic Euclidean distance check from wrist could work, but vector math is safer
           // Simple Y check (assuming hand is upright) often fails if hand rotates.
           // Distance from wrist:
           const tip = landmarks[tipIdx];
           const pip = landmarks[pipIdx];
           const wrist = landmarks[0];
           
           const dTip = Math.hypot(tip.x - wrist.x, tip.y - wrist.y);
           const dPip = Math.hypot(pip.x - wrist.x, pip.y - wrist.y);
           
           return dTip > dPip;
        };

        const fingersOpen = [
          isFingerExtended(8, 6),   // Index
          isFingerExtended(12, 10), // Middle
          isFingerExtended(16, 14), // Ring
          isFingerExtended(20, 18)  // Pinky
        ].filter(Boolean).length;

        const isUnleash = fingersOpen >= 3;
        
        // Smooth transition for explosion strength handled in parent/state usually, 
        // but let's pass target here.
        
        setState((prev) => ({
          ...prev,
          handDetected: true,
          // Mirror X for intuitive control
          handPosition: { x: 1 - centerX, y: centerY },
          gesture: isUnleash ? 'open' : 'closed',
          explosionStrength: isUnleash ? 1.0 : 0.0
        }));
      } else {
         setState((prev) => ({
          ...prev,
          handDetected: false,
          gesture: 'none',
          explosionStrength: 0
        }));
      }
    });

    const camera = new window.Camera(videoRef.current, {
      onFrame: async () => {
        if (videoRef.current) {
          await hands.send({ image: videoRef.current });
        }
      },
      width: 640,
      height: 480,
    });

    camera.start()
      .then(() => {
        setCameraActive(true);
        setError(null);
      })
      .catch((err: any) => {
        console.error(err);
        setError("Camera access denied or failed.");
      });

    return () => {
       // Cleanup if possible, though MediaPipe Camera doesn't expose an easy stop() in all versions
    };
  }, [setState]);

  return (
    <div className="absolute bottom-6 left-6 z-50 flex flex-col items-center gap-2">
      <div className={`relative overflow-hidden rounded-lg border-2 transition-colors duration-300 ${cameraActive ? 'border-yellow-500/50' : 'border-red-500/30'}`}>
        <video
          ref={videoRef}
          className="w-32 h-24 object-cover transform -scale-x-100 opacity-60 hover:opacity-100 transition-opacity"
          playsInline
        />
        {!cameraActive && !error && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                <span className="text-yellow-500 text-[10px] animate-pulse">Initializing...</span>
            </div>
        )}
        {error && (
             <div className="absolute inset-0 flex items-center justify-center bg-black/90 p-2 text-center">
                <span className="text-red-400 text-[10px]">{error}</span>
            </div>
        )}
      </div>
      <div className="text-[10px] text-yellow-500/80 font-serif tracking-widest uppercase">
        {cameraActive ? "Gesture Control Active" : "Waiting for Camera"}
      </div>
    </div>
  );
};
