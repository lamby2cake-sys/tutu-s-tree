import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const vertexShader = `
  varying vec3 vPosition;
  varying vec3 vLocalPos;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uMouse;
  uniform float uExplosion; 

  vec3 curlNoise(vec3 p) {
      float t = uTime * 0.5;
      vec3 n = vec3(
          sin(p.y * 5.0 + t) * cos(p.z * 4.0),
          sin(p.z * 5.0 + t) * cos(p.x * 4.0),
          sin(p.x * 5.0 + t) * cos(p.y * 4.0)
      );
      return n * 0.5;
  }

  void main() {
    vLocalPos = position;
    vUv = uv;

    vec4 modelPos = modelMatrix * vec4(position, 1.0);
    vec3 worldPos = modelPos.xyz;

    float dist = distance(worldPos, uMouse);
    float influence = smoothstep(2.5, 0.0, dist) * (1.0 - uExplosion);
    
    vec3 dirToMouse = normalize(worldPos - uMouse);
    float wave = sin(dist * 6.0 - uTime * 8.0);
    vec3 rippleDisplacement = dirToMouse * influence * (0.3 + 0.1 * wave);
    
    vec3 centerAxis = vec3(0.0, worldPos.y, 0.0);
    vec3 dirOut = normalize(worldPos - centerAxis + vec3(0.001)); 
    if (length(worldPos - centerAxis) < 0.01) dirOut = vec3(0.0, 1.0, 0.0);
    
    vec3 explosionDisplacement = dirOut * 6.0 * uExplosion;
    explosionDisplacement += curlNoise(worldPos * 0.5) * 4.0 * uExplosion;
    explosionDisplacement.y += uExplosion * 2.0;

    worldPos += rippleDisplacement + explosionDisplacement;

    vPosition = worldPos;

    gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
    
    vec4 mvPosition = viewMatrix * vec4(worldPos, 1.0);
    gl_PointSize = (35.0 / -mvPosition.z); // Slightly larger base particle size
    gl_PointSize *= (1.0 + uExplosion * 0.5);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform vec3 uMouse;
  uniform float uExplosion;
  varying vec3 vPosition;
  varying vec3 vLocalPos;

  float random(vec3 st) {
    return fract(sin(dot(st.xyz, vec3(12.9898, 78.233, 45.123))) * 43758.5453123);
  }

  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(random(i), random(i + vec3(1,0,0)), f.x),
          mix(random(i + vec3(0,1,0)), random(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(random(i + vec3(0,0,1)), random(i + vec3(1,0,1)), f.x),
          mix(random(i + vec3(0,1,1)), random(i + vec3(1,1,1)), f.x), f.y), f.z);
  }

  void main() {
    vec2 circCoord = 2.0 * gl_PointCoord - 1.0;
    if (dot(circCoord, circCoord) > 1.0) discard;

    float noiseVal = noise(vLocalPos * 8.0 + uTime * 1.5);
    
    // NEW COLORS: Pink/Rose Theme
    vec3 deepRose = vec3(0.8, 0.05, 0.3);
    vec3 softPink = vec3(1.0, 0.6, 0.75);
    vec3 gold = vec3(1.0, 0.85, 0.4);
    
    // Base gradient based on height
    vec3 baseColor = mix(deepRose, softPink, clamp(vLocalPos.y / 4.0, 0.0, 1.0));

    // Shift color towards gold/white during explosion
    baseColor = mix(baseColor, vec3(1.0, 0.9, 0.8), uExplosion);

    float mouseDist = distance(vPosition, uMouse);
    float mouseGlow = smoothstep(1.8, 0.2, mouseDist);
    
    float sparkle = smoothstep(0.65, 0.8, noiseVal);
    float mouseSparkle = mouseGlow * noise(vPosition * 15.0 - uTime * 2.0);
    sparkle = clamp(sparkle + mouseSparkle * 0.8, 0.0, 1.0);
    
    if (uExplosion > 0.1) {
        sparkle += noise(vPosition * 20.0 + uTime * 5.0) * uExplosion;
    }

    // Mix base pink with gold sparkles
    vec3 finalColor = mix(baseColor, gold, clamp(sparkle, 0.0, 1.0));
    
    // Extra brightness for center of sparkle
    if(sparkle > 0.5) finalColor += vec3(0.4); 
    finalColor += vec3(0.3, 0.2, 0.1) * mouseGlow;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

interface TreeParticlesProps {
  count?: number;
  explosionStrength: number;
}

export const TreeParticles: React.FC<TreeParticlesProps> = ({ count = 6000, explosionStrength }) => {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const mousePos = useRef(new THREE.Vector3(100, 100, 100));
  const targetMousePos = useRef(new THREE.Vector3(100, 100, 100));

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // More particles, slightly better distribution logic
      const y = Math.random() * 4;
      const maxRadius = 2.0 * (1 - y / 4.5);
      
      // Volume filling instead of just surface for "Refined" look
      // r = R * sqrt(random) gives uniform disk distribution
      // We want mostly surface but some depth
      const rRatio = 0.7 + 0.3 * Math.random(); // Keep mostly outer shell (0.7-1.0)
      const radius = rRatio * maxRadius;
      
      const angle = Math.random() * Math.PI * 2;

      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return pos;
  }, [count]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector3(100, 100, 100) },
    uExplosion: { value: 0 },
  }), []);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
      
      materialRef.current.uniforms.uExplosion.value = THREE.MathUtils.lerp(
        materialRef.current.uniforms.uExplosion.value,
        explosionStrength,
        0.1
      );

      const treeCenter = new THREE.Vector3(0, -0.5, 0);
      const planeNormal = state.camera.position.clone().sub(treeCenter).normalize();
      const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(planeNormal, treeCenter);
      
      raycaster.setFromCamera(state.pointer, state.camera);
      raycaster.ray.intersectPlane(plane, targetMousePos.current);
      mousePos.current.lerp(targetMousePos.current, 0.15);
      materialRef.current.uniforms.uMouse.value.copy(mousePos.current);
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </points>
  );
};