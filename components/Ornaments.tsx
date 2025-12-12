import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { OrnamentData, CONFIG } from '../types';
import { getConePoint, getRandomSpherePoint } from '../utils/math';

interface OrnamentsProps {
  targetState: number; // 0 (Chaos) or 1 (Formed)
}

// Reusable temporary objects
const tempObject = new THREE.Object3D();
const tempVec3 = new THREE.Vector3();

const OrnamentGroup: React.FC<{ 
  data: OrnamentData[], 
  geometry: THREE.BufferGeometry, 
  material: THREE.Material,
  targetState: number 
}> = ({ data, geometry, material, targetState }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const [currentPositions] = useState(() => new Float32Array(data.length * 3));
  
  // Initialize current positions to chaos positions
  useMemo(() => {
    data.forEach((d, i) => {
      currentPositions[i * 3] = d.chaosPos.x;
      currentPositions[i * 3 + 1] = d.chaosPos.y;
      currentPositions[i * 3 + 2] = d.chaosPos.z;
    });
  }, [data, currentPositions]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const time = state.clock.elapsedTime;

    data.forEach((item, i) => {
      const idx = i * 3;
      
      // Determine target for this frame
      const target = targetState === 1 ? item.targetPos : item.chaosPos;
      
      // Calculate interpolation factor based on weight
      // Heavier items (weight ~ 1.0) move slower. Lighter items (weight ~ 0.1) move faster.
      // Wait, logically lighter things might fly faster, but heavy things have more momentum? 
      // Let's make "Lights" (very light) zip fast, "Gifts" (heavy) move majestically slow.
      const speed = 2.0 + (1.0 - item.weight) * 3.0; // Speed range 2.0 to 5.0
      
      // Interpolate current position towards target
      currentPositions[idx] = THREE.MathUtils.lerp(currentPositions[idx], target.x, delta * speed * 0.5);
      currentPositions[idx + 1] = THREE.MathUtils.lerp(currentPositions[idx + 1], target.y, delta * speed * 0.5);
      currentPositions[idx + 2] = THREE.MathUtils.lerp(currentPositions[idx + 2], target.z, delta * speed * 0.5);

      // Set position
      tempObject.position.set(
        currentPositions[idx],
        currentPositions[idx + 1],
        currentPositions[idx + 2]
      );

      // Add simple floating animation when near target
      if (targetState === 1) {
         tempObject.position.y += Math.sin(time * 2 + item.phase) * 0.05;
      }

      // Rotation
      tempObject.rotation.x = time * 0.2 * item.phase;
      tempObject.rotation.y = time * 0.3 * item.phase;
      
      // Scale
      tempObject.scale.setScalar(item.scale);
      
      tempObject.updateMatrix();
      meshRef.current.setMatrixAt(i, tempObject.matrix);
      
      // Update color instance if needed (though we use separate meshes for simplicity of materials)
      // meshRef.current.setColorAt(i, new THREE.Color(item.color));
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, data.length]}
      castShadow
      receiveShadow
    />
  );
};

export const Ornaments: React.FC<OrnamentsProps> = ({ targetState }) => {
  const { gifts, balls, lights } = useMemo(() => {
    const _gifts: OrnamentData[] = [];
    const _balls: OrnamentData[] = [];
    const _lights: OrnamentData[] = [];
    
    for (let i = 0; i < CONFIG.ornamentCount; i++) {
       const typeRand = Math.random();
       let type: 'box' | 'sphere' | 'light' = 'sphere';
       let weight = 0.5;
       let scale = 0.3;
       let color = CONFIG.colors.gold;
       
       if (typeRand < 0.2) {
         type = 'box'; // Gift
         weight = 1.0; // Heavy
         scale = 0.5 + Math.random() * 0.3;
         color = Math.random() > 0.5 ? CONFIG.colors.richRed : CONFIG.colors.gold;
       } else if (typeRand > 0.8) {
         type = 'light'; // Light
         weight = 0.1; // Light
         scale = 0.15;
         color = CONFIG.colors.glow;
       } else {
         type = 'sphere'; // Ball
         weight = 0.4;
         scale = 0.25 + Math.random() * 0.2;
         const cRand = Math.random();
         if(cRand < 0.33) color = CONFIG.colors.gold;
         else if(cRand < 0.66) color = CONFIG.colors.silver;
         else color = CONFIG.colors.richRed;
       }
       
       const chaos = getRandomSpherePoint(18);
       const target = getConePoint(CONFIG.treeHeight, CONFIG.treeRadius * 0.9); // Slightly inside foliage
       
       const data: OrnamentData = {
         id: `orn-${i}`,
         type,
         weight,
         scale,
         color,
         chaosPos: chaos,
         targetPos: target,
         phase: Math.random() * Math.PI * 2
       };

       if (type === 'box') _gifts.push(data);
       else if (type === 'light') _lights.push(data);
       else _balls.push(data);
    }
    
    return { gifts: _gifts, balls: _balls, lights: _lights };
  }, []);

  // Materials
  const giftMat = useMemo(() => new THREE.MeshStandardMaterial({ 
    color: CONFIG.colors.richRed, 
    roughness: 0.2, 
    metalness: 0.1,
    envMapIntensity: 1
  }), []);
  
  const goldBallMat = useMemo(() => new THREE.MeshStandardMaterial({ 
    color: CONFIG.colors.gold, 
    roughness: 0.05, 
    metalness: 1.0,
    envMapIntensity: 1.5
  }), []);

  const silverBallMat = useMemo(() => new THREE.MeshStandardMaterial({ 
    color: CONFIG.colors.silver, 
    roughness: 0.1, 
    metalness: 1.0, 
    envMapIntensity: 1.2
  }), []);

  const lightMat = useMemo(() => new THREE.MeshBasicMaterial({ 
    color: 0xffffee,
    toneMapped: false // Super bright for bloom
  }), []);

  // Geometries
  const boxGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const sphereGeo = useMemo(() => new THREE.SphereGeometry(1, 16, 16), []);

  return (
    <group>
      {/* Gifts (Red Boxes) */}
      <OrnamentGroup 
        data={gifts} 
        geometry={boxGeo} 
        material={giftMat} 
        targetState={targetState} 
      />
      
      {/* Gold/Silver Balls - Split for material efficiency */}
      <OrnamentGroup 
        data={balls.filter(b => b.color === CONFIG.colors.gold)} 
        geometry={sphereGeo} 
        material={goldBallMat} 
        targetState={targetState} 
      />
      <OrnamentGroup 
        data={balls.filter(b => b.color !== CONFIG.colors.gold)} 
        geometry={sphereGeo} 
        material={silverBallMat} 
        targetState={targetState} 
      />

      {/* Lights */}
      <OrnamentGroup 
        data={lights} 
        geometry={sphereGeo} 
        material={lightMat} 
        targetState={targetState} 
      />
    </group>
  );
};