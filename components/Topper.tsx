import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Mesh } from 'three';
import * as THREE from 'three';

interface TopperProps {
  position: [number, number, number];
}

export const Topper: React.FC<TopperProps> = ({ position }) => {
  const groupRef = useRef<Group>(null);
  const coreRef = useRef<Mesh>(null);
  const outerSpikesRef = useRef<Group>(null);
  const innerSpikesRef = useRef<Group>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      // Gentle floating
      groupRef.current.position.y = position[1] + Math.sin(t * 0.8) * 0.05;
      groupRef.current.rotation.y = t * 0.2; // Slightly faster rotation for sparkle
      groupRef.current.rotation.z = Math.sin(t * 0.3) * 0.05;
    }
    
    // Core pulsation - "Actively Glowing"
    if (coreRef.current) {
      const pulse = 1.0 + Math.sin(t * 3.0) * 0.15;
      coreRef.current.scale.setScalar(pulse);
    }

    // Breathing spikes
    if (outerSpikesRef.current) {
        outerSpikesRef.current.scale.setScalar(1 + Math.sin(t * 2.0) * 0.05);
    }
  });

  // GOLDEN Crystal Material - High fidelity, refractive, and intensely glowing
  const crystalMaterial = new THREE.MeshPhysicalMaterial({
    color: "#ffc400",       // Rich Gold
    emissive: "#ff8800",    // Deep Orange/Gold Glow
    emissiveIntensity: 3.5, // High intensity to trigger Bloom
    roughness: 0.0,         // Perfectly smooth
    metalness: 0.3,         // Slight metallic quality for reflections
    transmission: 0.95,     // Very clear glass
    thickness: 2.5,         // Thick crystal for heavy refraction
    ior: 2.1,               // High Index of Refraction (Diamond/Lead Crystal)
    clearcoat: 1.0,         // Extra polish
    clearcoatRoughness: 0.0,
    side: THREE.DoubleSide
  });

  // White-hot core
  const coreMaterial = new THREE.MeshBasicMaterial({
    color: "#ffffe0", // Almost white gold
  });

  return (
    <group ref={groupRef} position={position} scale={[0.45, 0.45, 0.45]}>
      {/* Internal Light Source for the Glow - Strong Warm Light */}
      <pointLight color="#ffaa00" intensity={10} distance={6} decay={1.5} />

      {/* Bright White Core */}
      <mesh ref={coreRef}>
        <octahedronGeometry args={[0.25, 0]} />
        <primitive object={coreMaterial} />
      </mesh>

      {/* Main Vertical/Horizontal Spikes (The Cross) */}
      <group ref={outerSpikesRef}>
          {/* Top */}
          <mesh position={[0, 0.6, 0]}>
             <coneGeometry args={[0.18, 1.4, 4]} />
             <primitive object={crystalMaterial} />
          </mesh>
          {/* Bottom */}
          <mesh position={[0, -0.6, 0]} rotation={[Math.PI, 0, 0]}>
             <coneGeometry args={[0.18, 1.4, 4]} />
             <primitive object={crystalMaterial} />
          </mesh>
          {/* Left/Right */}
          <mesh position={[0.6, 0, 0]} rotation={[0, 0, -Math.PI/2]}>
             <coneGeometry args={[0.18, 1.4, 4]} />
             <primitive object={crystalMaterial} />
          </mesh>
          <mesh position={[-0.6, 0, 0]} rotation={[0, 0, Math.PI/2]}>
             <coneGeometry args={[0.18, 1.4, 4]} />
             <primitive object={crystalMaterial} />
          </mesh>
          {/* Front/Back */}
          <mesh position={[0, 0, 0.6]} rotation={[Math.PI/2, 0, 0]}>
             <coneGeometry args={[0.18, 1.4, 4]} />
             <primitive object={crystalMaterial} />
          </mesh>
          <mesh position={[0, 0, -0.6]} rotation={[-Math.PI/2, 0, 0]}>
             <coneGeometry args={[0.18, 1.4, 4]} />
             <primitive object={crystalMaterial} />
          </mesh>
      </group>

      {/* Diagonal Spikes (Smaller, forming the star shape) */}
      <group ref={innerSpikesRef} rotation={[0, Math.PI/4, Math.PI/4]}>
          {[1, -1].map(x => 
            [1, -1].map(y => 
                [1, -1].map(z => {
                    const vec = new THREE.Vector3(x, y, z).normalize();
                    return (
                        <mesh key={`${x}${y}${z}`} position={vec.clone().multiplyScalar(0.4)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), vec)}>
                             <coneGeometry args={[0.12, 0.9, 4]} />
                             <primitive object={crystalMaterial} />
                        </mesh>
                    )
                })
            )
          )}
      </group>
      
      {/* Floating Gold Sparkles around the crystal */}
      {[...Array(8)].map((_, i) => (
        <mesh key={i} position={[
            Math.sin(i * Math.PI / 4) * 1.4, 
            Math.cos(i * Math.PI / 4) * 1.4, 
            Math.sin(i * 2) * 0.5
        ]} scale={[0.06, 0.06, 0.06]}>
             <octahedronGeometry />
             <meshBasicMaterial color="#ffd700" />
        </mesh>
      ))}
    </group>
  );
};