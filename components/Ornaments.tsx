import React, { useMemo } from 'react';
import { Instance, Instances } from '@react-three/drei';
import * as THREE from 'three';

interface OrnamentsProps {
  count?: number;
}

export const Ornaments: React.FC<OrnamentsProps> = ({ count = 60 }) => {
  const { goldOrnaments, pinkOrnaments } = useMemo(() => {
    const gold = [];
    const pink = [];
    const phi = Math.PI * (3 - Math.sqrt(5)); 
    
    for (let i = 0; i < count; i++) {
        const y = (i / (count - 1)) * 3.8; 
        const radius = 1.8 * (1 - y / 4.2); 
        
        // Add some jitter to radius for natural look
        const rJitter = (Math.random() - 0.5) * 0.2;
        
        const theta = phi * i * 15; 

        const x = (radius + rJitter) * Math.cos(theta);
        const z = (radius + rJitter) * Math.sin(theta);
        
        // Scale variation: Some tiny fillers, some larger "baubles"
        let scale = Math.random() * 0.05 + 0.03;
        // Occasional larger ornament (1 in 10)
        if (Math.random() > 0.9) scale *= 1.5;

        const position = new THREE.Vector3(x, y + 0.2, z);
        const item = { position, scale };

        // Even mix
        if (Math.random() > 0.5) {
            pink.push(item);
        } else {
            gold.push(item);
        }
    }
    return { goldOrnaments: gold, pinkOrnaments: pink };
  }, [count]);

  return (
    <group>
        {/* Silver/White Gold Ornaments to pop against Pink Tree */}
        <Instances range={goldOrnaments.length}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshStandardMaterial
                color="#f0f0f0" 
                emissive="#aaaaaa"
                emissiveIntensity={0.2}
                roughness={0.05}
                metalness={1.0}
                envMapIntensity={2.5}
            />
            {goldOrnaments.map((data, i) => (
                <Instance
                key={`gold-${i}`}
                position={data.position}
                scale={[data.scale, data.scale, data.scale]}
                />
            ))}
        </Instances>

        {/* Deep Ruby/Rose Ornaments for richness */}
        <Instances range={pinkOrnaments.length}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshStandardMaterial
                color="#880033"
                emissive="#330011"
                emissiveIntensity={0.5}
                roughness={0.05}
                metalness={0.8}
                envMapIntensity={2.0}
            />
            {pinkOrnaments.map((data, i) => (
                <Instance
                key={`pink-${i}`}
                position={data.position}
                scale={[data.scale, data.scale, data.scale]}
                />
            ))}
        </Instances>
    </group>
  );
};