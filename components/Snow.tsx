import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const snowVertexShader = `
  uniform float uTime;
  attribute float size;
  attribute float speed;
  attribute float offset;
  varying float vOpacity;
  
  void main() {
    vec3 pos = position;
    
    // Fall down
    float fall = uTime * speed;
    pos.y = 20.0 - mod(pos.y + fall - 20.0, 40.0) + 5.0; // Loop range -15 to 25
    
    // Side drift
    pos.x += sin(uTime * 0.5 + offset) * 0.5;
    pos.z += cos(uTime * 0.3 + offset) * 0.5;

    vec4 mvPosition = viewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    // Size attenuation
    gl_PointSize = size * (200.0 / -mvPosition.z);
    
    // Fade at edges of height
    float heightAlpha = 1.0 - smoothstep(15.0, 25.0, pos.y);
    heightAlpha *= smoothstep(-15.0, -5.0, pos.y);
    vOpacity = heightAlpha;
  }
`;

const snowFragmentShader = `
  varying float vOpacity;

  void main() {
    // Procedural Snowflake Shape
    vec2 uv = gl_PointCoord.xy - 0.5;
    float dist = length(uv);
    float angle = atan(uv.y, uv.x);
    
    // 6-sided symmetry
    float f = cos(angle * 6.0);
    // Shape logic: core circle + spikes
    float shape = smoothstep(0.4 + f * 0.1, 0.3 + f * 0.1, dist);
    
    // Simple core glow
    shape += smoothstep(0.1, 0.0, dist) * 0.5;

    if (shape < 0.1) discard;

    gl_FragColor = vec4(1.0, 1.0, 1.0, shape * vOpacity * 0.8);
  }
`;

export const Snow: React.FC = () => {
  const count = 2000; // Increased count
  const mesh = useRef<THREE.Points>(null);

  const { positions, sizes, speeds, offsets } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const speeds = new Float32Array(count);
    const offsets = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 50;
      
      sizes[i] = Math.random() * 2.0 + 1.0; // Base size for shader
      speeds[i] = Math.random() * 2.0 + 0.5;
      offsets[i] = Math.random() * 100;
    }
    return { positions, sizes, speeds, offsets };
  }, []);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 }
  }), []);

  useFrame((state) => {
    if (mesh.current) {
        (mesh.current.material as THREE.ShaderMaterial).uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={count}
          array={sizes}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-speed"
          count={count}
          array={speeds}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-offset"
          count={count}
          array={offsets}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={snowVertexShader}
        fragmentShader={snowFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};