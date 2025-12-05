import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Experience } from './components/Experience';
import { Overlay } from './components/Overlay';
import { InteractionProvider } from './components/InteractionContext';
import { WebcamController } from './components/WebcamController';

const App: React.FC = () => {
  return (
    <InteractionProvider>
      <div className="relative w-full h-full bg-black">
        <WebcamController />
        <Overlay />
        <Canvas
          shadows
          camera={{ position: [0, 2, 8], fov: 45 }}
          gl={{ antialias: false, toneMappingExposure: 1.5 }}
          dpr={[1, 2]} // Optimization for varying pixel ratios
        >
          <Suspense fallback={null}>
            <Experience />
          </Suspense>
        </Canvas>
      </div>
    </InteractionProvider>
  );
};

export default App;
