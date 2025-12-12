import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { Foliage } from './Foliage';
import { Ornaments } from './Ornaments';
import { AppState } from '../types';

interface SceneProps {
  appState: AppState;
}

export const Scene: React.FC<SceneProps> = ({ appState }) => {
  const targetState = appState === 'FORMED' ? 1 : 0;

  return (
    <Canvas
      gl={{ antialias: false, powerPreference: "high-performance" }}
      dpr={[1, 2]}
    >
      <PerspectiveCamera makeDefault position={[0, 4, 24]} fov={45} />
      <OrbitControls 
        enablePan={false} 
        maxPolarAngle={Math.PI / 1.5} 
        minDistance={10} 
        maxDistance={40}
        autoRotate={appState === 'FORMED'}
        autoRotateSpeed={0.5}
      />
      
      <color attach="background" args={['#02120e']} /> {/* Very Dark Emerald/Black */}
      
      <fog attach="fog" args={['#02120e', 15, 50]} />

      <ambientLight intensity={0.2} />
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.25} 
        penumbra={1} 
        intensity={2} 
        castShadow 
        color="#fff5b6"
      />
      <pointLight position={[-10, -5, -10]} intensity={1} color="#00ff88" />

      <Suspense fallback={null}>
        <Environment preset="lobby" />
        
        <group position={[0, -2, 0]}>
            <Foliage targetState={targetState} />
            <Ornaments targetState={targetState} />
        </group>
      </Suspense>

      <EffectComposer disableNormalPass>
        <Bloom 
            luminanceThreshold={0.8} 
            mipmapBlur 
            intensity={1.2} 
            radius={0.4}
        />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </Canvas>
  );
};