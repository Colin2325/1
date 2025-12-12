import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CONFIG } from '../types';
import { getConePoint, getRandomSpherePoint } from '../utils/math';

const vertexShader = `
  uniform float uTime;
  uniform float uProgress; // 0.0 (Chaos) -> 1.0 (Formed)
  
  attribute vec3 aChaosPos;
  attribute vec3 aTargetPos;
  attribute float aRandom;
  attribute float aSize;

  varying vec3 vColor;
  varying float vAlpha;

  // Cubic Ease In Out
  float easeInOutCubic(float x) {
    return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0;
  }

  void main() {
    // Add some delay based on randomness for a "swirling" effect
    float localProgress = smoothstep(0.0, 1.0, uProgress);
    
    // Mix positions
    vec3 pos = mix(aChaosPos, aTargetPos, easeInOutCubic(localProgress));
    
    // Add a bit of noise/wind in the formed state
    if (localProgress > 0.8) {
        float noise = sin(uTime * 2.0 + aRandom * 10.0) * 0.1;
        pos.x += noise;
        pos.z += noise;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    // Size attenuation
    gl_PointSize = aSize * (300.0 / -mvPosition.z);
    
    // Color mixing (Emerald to slightly lighter Green/Gold tips)
    vec3 emerald = vec3(0.0, 0.4, 0.25);
    vec3 gold = vec3(0.83, 0.68, 0.21);
    
    // Chaos is more golden/sparkly, Formed is more emerald
    vColor = mix(gold, emerald, localProgress * 0.8 + 0.2);
    vAlpha = 0.8 + 0.2 * sin(uTime * 3.0 + aRandom * 100.0);
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Circular particle
    vec2 center = gl_PointCoord - 0.5;
    float dist = length(center);
    if (dist > 0.5) discard;
    
    // Soft edge
    float alpha = smoothstep(0.5, 0.3, dist) * vAlpha;
    
    gl_FragColor = vec4(vColor, alpha);
    
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface FoliageProps {
  targetState: number; // 0 or 1
}

export const Foliage: React.FC<FoliageProps> = ({ targetState }) => {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  
  const { positions, chaosPositions, randoms, sizes } = useMemo(() => {
    const count = CONFIG.particleCount;
    const chaosPos = new Float32Array(count * 3);
    const targetPos = new Float32Array(count * 3);
    const rnd = new Float32Array(count);
    const sz = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Chaos: Sphere distribution
      const c = getRandomSpherePoint(15);
      chaosPos[i * 3] = c.x;
      chaosPos[i * 3 + 1] = c.y;
      chaosPos[i * 3 + 2] = c.z;

      // Target: Cone tree
      const t = getConePoint(CONFIG.treeHeight, CONFIG.treeRadius);
      targetPos[i * 3] = t.x;
      targetPos[i * 3 + 1] = t.y;
      targetPos[i * 3 + 2] = t.z;

      rnd[i] = Math.random();
      sz[i] = Math.random() * 0.5 + 0.1; // Varied sizes
    }

    return { chaosPositions: chaosPos, positions: targetPos, randoms: rnd, sizes: sz };
  }, []);

  useFrame((state, delta) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      // Smooth interpolation for the uniform
      shaderRef.current.uniforms.uProgress.value = THREE.MathUtils.lerp(
        shaderRef.current.uniforms.uProgress.value,
        targetState,
        delta * 0.8 // Speed of foliage transition
      );
    }
  });

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: 0 }
  }), []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position" // Initial usage, shader overrides visually
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aChaosPos"
          count={chaosPositions.length / 3}
          array={chaosPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aTargetPos"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={randoms.length}
          array={randoms}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aSize"
          count={sizes.length}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};