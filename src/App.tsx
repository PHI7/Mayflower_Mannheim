/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Float, ContactShadows, Text } from '@react-three/drei';
import * as THREE from 'three';
import { cn } from './lib/utils';

// --- 3D Components ---

// Dark Patina Bronze Material
const artifactMaterial = (
  <meshPhysicalMaterial 
    color="#1a2e2a" 
    roughness={0.8} 
    metalness={0.6}
    emissive="#05120e"
    emissiveIntensity={0.2}
    clearcoat={0.1}
    clearcoatRoughness={0.9}
  />
);

function Snake({ radius, height, rotations }: { radius: number; height: number; rotations: number }) {
  const meshRef = useRef<THREE.Group>(null);

  const curve = useMemo(() => {
    const points = [];
    const segments = 200;
    for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const angle = t * Math.PI * 2 * rotations;
        const spiralRadius = radius * (0.9 + Math.sin(t * Math.PI) * 0.1);
        points.push(new THREE.Vector3(
            Math.cos(angle) * spiralRadius, 
            (t - 0.5) * height, 
            Math.sin(angle) * spiralRadius
        ));
    }
    return new THREE.CatmullRomCurve3(points);
  }, [radius, height, rotations]);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.05;
    }
  });

  return (
    <group ref={meshRef}>
      <mesh castShadow receiveShadow>
        <tubeGeometry args={[curve, 150, 0.2, 12, false]} />
        {artifactMaterial}
      </mesh>
    </group>
  );
}

function OuroborosRing({ radius, thickness, rotateSpeed = 0.5 }: { radius: number; thickness: number; rotateSpeed?: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
        meshRef.current.rotation.z += rotateSpeed * 0.01;
        meshRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.5) * 0.1;
    }
  });

  return (
    <group ref={meshRef}>
      <mesh castShadow receiveShadow>
        <torusGeometry args={[radius, thickness, 16, 64]} />
        <meshPhysicalMaterial 
          color="#3a5a54" 
          roughness={0.6} 
          metalness={0.7}
          emissive="#1a3a34"
          emissiveIntensity={0.3}
        />
      </mesh>
      <group position={[radius, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow scale={[1, 1.8, 0.9]}>
          <sphereGeometry args={[thickness * 2, 16, 16]} />
          <meshPhysicalMaterial color="#2a4a44" roughness={0.4} metalness={0.8} />
        </mesh>
        <mesh position={[0.1, 0.1, 0.1]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshBasicMaterial color="#ffaa00" />
        </mesh>
        <mesh position={[0.1, 0.1, -0.1]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshBasicMaterial color="#ffaa00" />
        </mesh>
      </group>
    </group>
  );
}

function Eagle({ position, rotation }: { position: [number, number, number]; rotation: [number, number, number] }) {
    return (
        <group position={position} rotation={rotation}>
            <mesh castShadow>
                <capsuleGeometry args={[0.45, 1.2, 4, 16]} />
                {artifactMaterial}
            </mesh>
            <group position={[0, -0.2, -0.15]}>
                <mesh rotation={[0, 0.4, 0.1]} castShadow>
                    <boxGeometry args={[1.6, 1.4, 0.15]} />
                    {artifactMaterial}
                </mesh>
                <mesh position={[0, 0, 0]} rotation={[0, -0.4, 0.1]} castShadow>
                    <boxGeometry args={[1.6, 1.4, 0.15]} />
                    {artifactMaterial}
                </mesh>
            </group>
            <group position={[0, 0.8, 0.3]}>
                <mesh castShadow>
                    <boxGeometry args={[0.6, 0.6, 0.5]} />
                    {artifactMaterial}
                </mesh>
                <mesh position={[0, 0.2, 0.1]}>
                    <boxGeometry args={[0.65, 0.2, 0.4]} />
                    {artifactMaterial}
                </mesh>
                <group position={[0, -0.05, 0.35]}>
                    <mesh rotation={[0.6, 0, 0]} castShadow>
                        <coneGeometry args={[0.15, 0.45, 4]} />
                        <meshPhysicalMaterial color="#1a120a" roughness={0.3} metalness={0.7} />
                    </mesh>
                    <group position={[0, -0.35, 0.1]} rotation={[Math.PI/2.1, 0, 0]}>
                        <OuroborosRing radius={0.45} thickness={0.04} />
                    </group>
                </group>
            </group>
        </group>
    );
}

function Pillar() {
    return (
        <group>
            <mesh castShadow receiveShadow>
                <cylinderGeometry args={[0.9, 1.3, 6, 8]} />
                <meshPhysicalMaterial 
                    color="#2c423d" 
                    roughness={0.9} 
                    metalness={0.4} 
                    emissive="#05120e"
                    emissiveIntensity={0.5}
                />
            </mesh>
            {[ -2.5, -1, 1, 2.5 ].map(y => (
                <mesh key={y} position={[0, y, 0]}>
                    <torusGeometry args={[1, 0.05, 8, 32]} />
                    {artifactMaterial}
                </mesh>
            ))}
            <mesh position={[0, -3.2, 0]} receiveShadow>
                <cylinderGeometry args={[1.8, 2.8, 0.8, 32]} />
                {artifactMaterial}
            </mesh>
            <mesh position={[0, 3.2, 0]} castShadow>
                <cylinderGeometry args={[1.6, 0.9, 0.5, 32]} />
                {artifactMaterial}
            </mesh>
        </group>
    );
}

function LightSphere() {
  return (
    <group position={[0, 3.8, 0]}>
      <mesh>
        <sphereGeometry args={[0.7, 32, 32]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <pointLight intensity={3} distance={15} color="#ffffff" />
      <pointLight intensity={1} distance={5} color="#4fd1c5" />
    </group>
  );
}

function Artifact() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
        groupRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.1) * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      <Pillar />
      <Eagle position={[0, 2, 1.3]} rotation={[0, 0, 0]} />
      <Eagle position={[0, 2, -1.3]} rotation={[0, Math.PI, 0]} />
      <Eagle position={[1.3, 2, 0]} rotation={[0, Math.PI / 2, 0]} />
      <Eagle position={[-1.3, 2, 0]} rotation={[0, -Math.PI / 2, 0]} />

      <Snake radius={1.5} height={4.5} rotations={4} />
      <group rotation={[0, Math.PI / 2, 0]}>
          <Snake radius={1.4} height={4.5} rotations={4} />
      </group>
      
      <LightSphere />
    </group>
  );
}

function World({ phase }: { phase: 'intro' | 'main' }) {
  const transitionRef = useRef(0);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const target = phase === 'main' ? 1 : 0;
    transitionRef.current = THREE.MathUtils.lerp(transitionRef.current, target, delta * 2.5);
    
    if (groupRef.current) {
        // Artifact rises from -10 to 0
        groupRef.current.position.y = (1 - transitionRef.current) * -10;
        // Fade in artifact scale and opacity (via group position/rotation)
        groupRef.current.scale.setScalar(THREE.MathUtils.mapLinear(transitionRef.current, 0, 1, 0.5, 1));
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={phase === 'intro' ? [0, 0, 10] : [8, 4, 14]} fov={35} />
      <OrbitControls 
        enablePan={false} 
        minDistance={5} 
        maxDistance={25} 
        autoRotate={phase === 'intro'} 
        autoRotateSpeed={1}
      />
      
      <ambientLight intensity={0.1} />
      <spotLight position={[10, 20, 10]} angle={0.3} penumbra={1} intensity={2} castShadow />
      <pointLight position={[-10, 5, -5]} intensity={1} color="#4fd1c5" />

      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.4}>
        <AnimatePresence>
          {phase === 'intro' && (
            <group key="intro-ring">
               <OuroborosRing radius={3} thickness={0.15} rotateSpeed={2} />
            </group>
          )}
        </AnimatePresence>

        <group ref={groupRef} visible={phase === 'main' || transitionRef.current > 0.01}>
            <Artifact />
            <group rotation={[Math.PI / 2.2, 0, 0]}>
                <OuroborosRing radius={4.5} thickness={0.08} rotateSpeed={4} />
            </group>
        </group>
      </Float>

      <ContactShadows resolution={1024} scale={30} blur={3} opacity={0.4} far={15} color="#000000" />
      <Environment preset="night" />
    </>
  );
}

export default function App() {
  const [phase, setPhase] = useState<'intro' | 'main'>('intro');
  
  const handleInteraction = () => {
    if (phase === 'intro') {
      setPhase('main');
    }
  };

  return (
    <div 
      className="h-screen bg-[#050807] text-white font-sans overflow-hidden flex flex-col cursor-pointer"
      onClick={handleInteraction}
    >
      <nav className="absolute top-0 left-0 w-full p-12 flex justify-between items-start z-50 pointer-events-none">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-1 pointer-events-auto"
        >
          <span className="text-3xl font-light tracking-[0.5em] uppercase leading-none text-[#c70035] font-sans">
            Augusta Light
          </span>
          <span className="text-sm font-medium tracking-[0.2em] uppercase opacity-40 text-[#c70035] font-sans">
            Summer Greetings
          </span>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.6em] text-[#c70035] pointer-events-auto mt-2 font-sans"
        >
          <a 
            href="https://cardinalcontor.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-4 hover:opacity-80 transition-opacity"
            onClick={(e) => e.stopPropagation()}
          >
            <span>C A R D I N A L &nbsp; C O N T O R</span>
            <img 
              src="https://maroon-advanced-tarsier-395.mypinata.cloud/ipfs/bafybeibtqhphuojqvz4rivsyflgbham4qsudva3r2t5cg2he765b33xtje" 
              alt="Cardinal Contor Logo" 
              className="w-8 h-8 object-contain mix-blend-screen opacity-60 filter brightness-110"
            />
          </a>
        </motion.div>
      </nav>

      <div className="flex-1 relative">
        <Canvas shadows>
          <World phase={phase} />
        </Canvas>

        <AnimatePresence>
          {phase === 'intro' ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <motion.span 
                animate={{ opacity: [0.2, 0.6, 0.2] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="text-[10px] uppercase tracking-[1em] font-medium text-[#c70035]"
              >
                Click to enter
              </motion.span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] transition-opacity" />
    </div>
  );
}



