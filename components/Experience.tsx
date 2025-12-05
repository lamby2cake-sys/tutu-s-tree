import React, { useRef, useEffect } from 'react';
import { OrbitControls, Environment, Float } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeParticles } from './TreeParticles';
import { Topper } from './Topper';
import { Ornaments } from './Ornaments';
import { Snow } from './Snow';
import { useInteraction } from './InteractionContext';

export const Experience: React.FC = () => {
  const { state } = useInteraction();
  const controlsRef = useRef<any>(null);
  const { camera } = useThree();

  // Smooth interaction values
  const smoothHandX = useRef(0.5);
  const smoothHandY = useRef(0.5);

  useFrame((stateThree, delta) => {
    // If hand is detected, override camera controls
    if (state.handDetected) {
      // Lerp values
      smoothHandX.current = THREE.MathUtils.lerp(smoothHandX.current, state.handPosition.x, delta * 5);
      smoothHandY.current = THREE.MathUtils.lerp(smoothHandY.current, state.handPosition.y, delta * 5);

      if (controlsRef.current) {
        // Map X (0-1) to Azimuth angle (rotation around Y)
        const targetAzimuth = (smoothHandX.current - 0.5) * Math.PI * 2; // Full circle range possible
        const targetPolar = (1 - smoothHandY.current) * Math.PI * 0.5 + Math.PI * 0.2; // 0 to 90 degrees approx
        
        controlsRef.current.setAzimuthalAngle(targetAzimuth);
        controlsRef.current.setPolarAngle(targetPolar);
        controlsRef.current.update();
      }
    }
  });

  // Calculate scales for ornaments/topper based on explosion
  // They should shrink/disappear when tree explodes
  const structureScale = Math.max(0, 1 - state.explosionStrength * 1.5);

  return (
    <>
      {/* Camera Controls - Disable manual interaction if hand is detected to avoid conflict */}
      <OrbitControls 
        ref={controlsRef}
        enablePan={false} 
        minPolarAngle={Math.PI / 6} 
        maxPolarAngle={Math.PI / 1.8}
        minDistance={5}
        maxDistance={14}
        autoRotate={!state.handDetected}
        autoRotateSpeed={0.5}
        enabled={!state.handDetected} // Disable mouse orbit if hand is controlling
      />

      {/* Cinematic Lighting & Environment */}
      <Environment preset="city" background={false} />
      
      {/* Fog for depth - makes snow fade in distance */}
      <fog attach="fog" args={['#050505', 15, 35]} />
      
      <ambientLight intensity={0.5} color="#ffd700" />
      <pointLight position={[5, 5, 5]} intensity={1} color="#ffaa00" />
      <pointLight position={[-5, 5, -5]} intensity={1} color="#ffaa00" />
      <spotLight 
        position={[0, 10, 0]} 
        angle={0.5} 
        penumbra={1} 
        intensity={2} 
        color="#ffffff" 
        castShadow 
      />

      {/* Snowfall Effect */}
      <Snow />

      {/* The Tree Assembly */}
      <group position={[0, -2.5, 0]}>
        <Float speed={state.explosionStrength > 0.5 ? 5 : 1.5} rotationIntensity={0.1 + state.explosionStrength} floatIntensity={0.2 + state.explosionStrength}>
          <TreeParticles count={4000} explosionStrength={state.explosionStrength} />
          
          {/* Hide solid objects when exploded */}
          <group scale={[structureScale, structureScale, structureScale]}>
             <Ornaments count={250} />
             <Topper position={[0, 4.2, 0]} />
          </group>
        </Float>
      </group>

      {/* Post Processing */}
      <EffectComposer disableNormalPass>
        <Bloom 
          luminanceThreshold={0.8} 
          mipmapBlur 
          intensity={1.5 + state.explosionStrength * 2.0} // Bloom intensifies during explosion
          radius={0.4}
        />
        <Vignette eskil={false} offset={0.1} darkness={0.6} />
      </EffectComposer>
    </>
  );
};