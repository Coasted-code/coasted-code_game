'use client';

import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Environment } from '@react-three/drei';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';

// Define the colors for the Coasted Code branding
const PLATINUM = '#f8fafc'; // slate-50 equivalent
const DARK_METAL = '#1e293b'; // slate-800 equivalent
const PRIMARY_BLUE = '#2563eb'; // blue-600
const ACCENT_CYAN = '#0ea5e9'; // sky-500

function AbstractRoboticAssembly() {
    const group = useRef<THREE.Group>(null);
    const [assembled, setAssembled] = useState(false);
    const prefersReducedMotion = useReducedMotion();

    // Generate abstract geometric parts of the 'robotic core'
    const parts = useMemo(() => {
        return Array.from({ length: 45 }).map((_, i) => {
            const type = Math.floor(Math.random() * 3); // 0=Box, 1=Cylinder, 2=Torus
            const scale = 0.2 + Math.random() * 0.8;

            // Target position when assembled (clustered in the center like a core/brain)
            const targetPosition = new THREE.Vector3(
                (Math.random() - 0.5) * 5,
                (Math.random() - 0.5) * 5,
                (Math.random() - 0.5) * 3
            );

            // Starting position (dispersed wide outside the screen)
            const initialPosition = new THREE.Vector3(
                (Math.random() - 0.5) * 40,
                (Math.random() - 0.5) * 40,
                Math.random() * 20 - 10
            );

            const rotation = new THREE.Euler(
                Math.random() * Math.PI * 2,
                Math.random() * Math.PI * 2,
                Math.random() * Math.PI * 2
            );

            // Material assignment (Some are glowing energy cores, some are metallic)
            const isCoreElement = i < 8;
            const isDark = Math.random() > 0.6;
            let color = PLATINUM;

            if (isCoreElement) {
                color = PRIMARY_BLUE;
            } else if (isDark) {
                color = DARK_METAL;
            }

            return {
                initialPosition,
                targetPosition,
                position: initialPosition.clone(),
                rotation,
                scale,
                type,
                color,
                isCoreElement,
                speed: 0.015 + Math.random() * 0.02
            };
        });
    }, []);

    useFrame((state, delta) => {
        if (!group.current) return;

        // Assemble parts gracefully if not reduced motion
        if (!prefersReducedMotion && !assembled) {
            let allReached = true;
            parts.forEach((part, i) => {
                const mesh = group.current!.children[i] as THREE.Mesh;
                mesh.position.lerp(part.targetPosition, part.speed);

                // Spin beautifully as it moves
                mesh.rotation.x += delta * 0.2;
                mesh.rotation.y += delta * 0.3;

                // Threshold to mark as assembled
                if (mesh.position.distanceTo(part.targetPosition) > 0.2) {
                    allReached = false;
                }
            });
            if (allReached) setAssembled(true);
        }

        // Subtle idle animation post-assembly or if reduced motion is on
        if (assembled || prefersReducedMotion) {
            group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.15;
            group.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.15) * 0.1;
            group.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
        }
    });

    return (
        <group ref={group}>
            {parts.map((part, i) => (
                <mesh
                    key={i}
                    position={prefersReducedMotion ? part.targetPosition : part.position}
                    rotation={part.rotation}
                    scale={part.scale}
                >
                    {part.type === 0 && <boxGeometry args={[1, 1, 1]} />}
                    {part.type === 1 && <cylinderGeometry args={[0.3, 0.3, Math.random() * 2 + 1, 16]} />}
                    {part.type === 2 && <torusGeometry args={[0.7, 0.15, 16, 32]} />}

                    {part.isCoreElement ? (
                        <meshStandardMaterial
                            color={part.color}
                            emissive={part.color}
                            emissiveIntensity={1.2}
                            toneMapped={false}
                        />
                    ) : (
                        <meshStandardMaterial
                            color={part.color}
                            metalness={0.9}
                            roughness={0.15}
                        />
                    )}
                </mesh>
            ))}
        </group>
    );
}

export default function HeroRobotBackground() {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Avoid hydration mismatch by only mounting the canvas on the client
    if (!mounted) return null;

    return (
        <div className="absolute inset-0 z-0 pointer-events-none opacity-40 dark:opacity-30 mix-blend-screen transition-opacity duration-1000 overflow-hidden">
            <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 15], fov: 40 }} gl={{ antialias: true, alpha: true }}>
                <fog attach="fog" args={['#0f172a', 15, 30]} />
                <ambientLight intensity={0.4} />
                <directionalLight position={[10, 10, 5]} intensity={1.5} color="#ffffff" />
                <directionalLight position={[-10, -10, -5]} intensity={2} color={PRIMARY_BLUE} />
                <pointLight position={[0, 0, 0]} intensity={3} distance={15} color={ACCENT_CYAN} />

                <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
                    <AbstractRoboticAssembly />
                </Float>

                {/* Soft environment lighting to make metals look realistic */}
                <Environment preset="city" />
            </Canvas>
        </div>
    );
}
