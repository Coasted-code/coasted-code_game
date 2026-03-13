'use client';

import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Stars } from '@react-three/drei';
import * as THREE from 'three';

const PRIMARY_BLUE = '#2563eb';
const ACCENT_CYAN = '#0ea5e9';
const PLAYFUL_PURPLE = '#8b5cf6';
const PLAYFUL_YELLOW = '#f59e0b';

// Premium AI Data Nodes
function AINetworkNodes() {
    const prefersReducedMotion = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
    const groupRef = useRef<THREE.Group>(null);

    const nodes = useMemo(() => {
        return Array.from({ length: 40 }).map((_, i) => ({
            position: new THREE.Vector3(
                (Math.random() - 0.5) * 35,
                (Math.random() - 0.5) * 20,
                (Math.random() - 0.5) * 20 - 5
            ),
            scale: Math.random() * 0.15 + 0.05,
            color: i % 2 === 0 ? PRIMARY_BLUE : ACCENT_CYAN,
            speed: Math.random() * 0.01 + 0.005
        }));
    }, []);

    useFrame((state, delta) => {
        if (!prefersReducedMotion && groupRef.current) {
            groupRef.current.rotation.y += delta * 0.015;
            groupRef.current.rotation.x += delta * 0.01;
        }
    });

    return (
        <group ref={groupRef}>
            {nodes.map((node, i) => (
                <Float key={i} speed={node.speed * 100} rotationIntensity={0.5} floatIntensity={1}>
                    <mesh position={node.position} scale={node.scale}>
                        <sphereGeometry args={[1, 16, 16]} />
                        <meshStandardMaterial color={node.color} roughness={0.2} metalness={0.8} transparent opacity={0.9} />
                    </mesh>
                    {/* Glowing outer aura (No additive blending to survive light mode) */}
                    <mesh position={node.position} scale={node.scale * 1.5}>
                        <sphereGeometry args={[1, 16, 16]} />
                        <meshBasicMaterial color={node.color} transparent opacity={0.15} />
                    </mesh>
                </Float>
            ))}
        </group>
    );
}

// Sophisticated "AI Quantum Core"
function AICore() {
    const coreRef = useRef<THREE.Mesh>(null);
    const ring1Ref = useRef<THREE.Mesh>(null);
    const ring2Ref = useRef<THREE.Mesh>(null);
    const ring3Ref = useRef<THREE.Mesh>(null);
    const prefersReducedMotion = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;

    useFrame((state, delta) => {
        if (!prefersReducedMotion) {
            if (coreRef.current) {
                coreRef.current.rotation.y += delta * 0.3;
                coreRef.current.rotation.x += delta * 0.2;
                const scale = 1 + Math.sin(state.clock.elapsedTime * 1.5) * 0.05;
                coreRef.current.scale.set(scale, scale, scale);
            }
            if (ring1Ref.current) {
                ring1Ref.current.rotation.x += delta * 0.1;
                ring1Ref.current.rotation.y += delta * 0.2;
            }
            if (ring2Ref.current) {
                ring2Ref.current.rotation.x -= delta * 0.2;
                ring2Ref.current.rotation.z += delta * 0.1;
            }
            if (ring3Ref.current) {
                ring3Ref.current.rotation.y -= delta * 0.15;
                ring3Ref.current.rotation.z -= delta * 0.15;
            }
        }
    });

    return (
        <group position={[0, 0, -8]}>
            {/* Central Glowing AI Brain */}
            <mesh ref={coreRef}>
                <icosahedronGeometry args={[2.5, 1]} />
                <meshStandardMaterial
                    color={PRIMARY_BLUE}
                    emissive={ACCENT_CYAN}
                    emissiveIntensity={0.8}
                    wireframe={true}
                    transparent
                    opacity={0.6}
                />
            </mesh>
            <mesh>
                <sphereGeometry args={[1.2, 32, 32]} />
                <meshStandardMaterial
                    color="#ffffff"
                    emissive="#ffffff"
                    emissiveIntensity={0.8}
                />
            </mesh>

            {/* Orbiting Quantum Rings */}
            <mesh ref={ring1Ref}>
                <torusGeometry args={[4, 0.02, 16, 100]} />
                <meshBasicMaterial color={ACCENT_CYAN} transparent opacity={0.6} />
            </mesh>

            <mesh ref={ring2Ref} rotation={[Math.PI / 3, 0, 0]}>
                <torusGeometry args={[5, 0.02, 16, 100]} />
                <meshBasicMaterial color={PLAYFUL_PURPLE} transparent opacity={0.4} />
            </mesh>
            
            <mesh ref={ring3Ref} rotation={[0, Math.PI / 3, 0]}>
                <torusGeometry args={[6, 0.02, 16, 100]} />
                <meshBasicMaterial color={PRIMARY_BLUE} transparent opacity={0.3} />
            </mesh>
        </group>
    );
}

export default function Global3DBackground() {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    return (
        <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-500">
            {/* Soft gradient overlays for perfect text contrast on all pages */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.05)_0%,transparent_50%)]"></div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.05)_0%,transparent_50%)]"></div>

            <Canvas camera={{ position: [0, 0, 10], fov: 50 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
                <fog attach="fog" args={['#0f172a', 10, 30]} />

                {/* Cinematic lighting to make it look premium but colorful */}
                <ambientLight intensity={0.5} />
                <directionalLight position={[10, 10, 10]} intensity={1.5} color="#ffffff" />
                <pointLight position={[-10, 0, -10]} intensity={2} color={PLAYFUL_PURPLE} />
                <pointLight position={[0, -10, 10]} intensity={1.5} color={PRIMARY_BLUE} />

                <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
                    <AICore />
                    <AINetworkNodes />
                </Float>

                {/* Vast, slow-moving digital starfield / magic dust */}
                <Stars
                    radius={20}
                    depth={50}
                    count={1000}
                    factor={3}
                    saturation={1}
                    fade
                    speed={0.5}
                />
            </Canvas>
        </div>
    );
}
