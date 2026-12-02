/**
 * Copyright 2026 Salesforce, Inc.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Link } from '@/components/link';

const SPECS = [
    { key: 'amplification', value: '15x', label: 'Air amplification' },
    { key: 'airflow', value: '365 L/s', label: 'Max airflow' },
    { key: 'noise', value: '48 dB', label: 'Operating noise' },
    { key: 'oscillation', value: '70°', label: 'Oscillation arc' },
] as const;

export default function ProductModelViewer() {
    const { t } = useTranslation('home');
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const cleanupRef = useRef<(() => void) | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        let cancelled = false;
        let animId: number;

        async function init() {
            const THREE = await import('three');
            const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
            const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
            const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
            if (cancelled || !canvas) return;

            // Guard: canvas may have zero dimensions on first paint — wait one frame
            if (canvas.clientWidth === 0 || canvas.clientHeight === 0) {
                await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
                if (cancelled) return;
            }

            const w = canvas.clientWidth || canvas.offsetWidth || 600;
            const h = canvas.clientHeight || canvas.offsetHeight || 400;

            const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
            renderer.setSize(w, h, false);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.0;
            renderer.setClearColor(0x000000, 0);
            renderer.outputColorSpace = THREE.SRGBColorSpace;

            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(34, w / h, 0.01, 200);

            // IBL — generates a neutral room environment texture that drives
            // reflections and specular highlights on PBR (metallic/roughness) materials
            const pmrem = new THREE.PMREMGenerator(renderer);
            pmrem.compileEquirectangularShader();
            scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
            scene.environmentIntensity = 1.2;
            pmrem.dispose();

            const controls = new OrbitControls(camera, renderer.domElement);
            controls.enableDamping = true;
            controls.dampingFactor = 0.05;
            controls.enablePan = false;
            controls.minDistance = 1;
            controls.maxDistance = 16;
            controls.autoRotate = true;
            controls.autoRotateSpeed = 0.8;
            controls.update();

            renderer.domElement.addEventListener('pointerdown', () => {
                controls.autoRotate = false;
            });
            renderer.domElement.addEventListener('pointerup', () => {
                controls.autoRotate = true;
            });

            // Supplemental directional lights to complement IBL
            const key = new THREE.DirectionalLight(0xffffff, 1.5);
            key.position.set(3, 7, 5);
            scene.add(key);

            const rim = new THREE.DirectionalLight(0xffffff, 0.8);
            rim.position.set(-3, 4, -6);
            scene.add(rim);

            const loader = new GLTFLoader();
            loader.load('/models/dyson-fan.glb', (gltf) => {
                if (cancelled) return;
                const model = gltf.scene;
                const box = new THREE.Box3().setFromObject(model);
                const size = box.getSize(new THREE.Vector3());
                const centre = box.getCenter(new THREE.Vector3());
                const scale = 3.2 / Math.max(size.x, size.y, size.z);

                model.scale.setScalar(scale);
                model.position.sub(centre.multiplyScalar(scale));
                model.position.y += (size.y * scale) / 2;
                scene.add(model);

                const scaledSize = size.clone().multiplyScalar(scale);

                // Compute distance from BOTH vertical and horizontal FOV so the full
                // model fits without clipping either axis
                const fovV = THREE.MathUtils.degToRad(camera.fov);
                const fovH = 2 * Math.atan(Math.tan(fovV / 2) * camera.aspect);
                const distH = scaledSize.x / 2 / Math.tan(fovH / 2);
                const distV = scaledSize.y / 2 / Math.tan(fovV / 2);
                const dist = Math.max(distH, distV) * 1.35;

                camera.position.set(dist * 0.3, scaledSize.y * 0.5, dist);
                controls.target.set(0, scaledSize.y * 0.4, 0);
                controls.update();
            });

            const ro = new ResizeObserver(() => {
                if (!canvas) return;
                const cw = canvas.clientWidth,
                    ch = canvas.clientHeight;
                renderer.setSize(cw, ch, false);
                camera.aspect = cw / ch;
                camera.updateProjectionMatrix();
            });
            ro.observe(canvas);

            function tick() {
                animId = requestAnimationFrame(tick);
                controls.update();
                renderer.render(scene, camera);
            }
            tick();

            cleanupRef.current = () => {
                cancelAnimationFrame(animId);
                ro.disconnect();
                renderer.dispose();
            };
        }

        void init();
        return () => {
            cancelled = true;
            cleanupRef.current?.();
        };
    }, []);

    return (
        /*
         * -mb-32 + relative z-10 causes this section to visually overlap
         * the section below it. The sibling section needs relative z-0 + pt-32.
         */
        <section className="relative z-10 -mb-48 w-full bg-[#0d0e14]" aria-label="Interactive 3D product viewer">
            {/* Radial glow behind the model */}
            <div aria-hidden className="pointer-events-none absolute inset-0 flex items-start justify-center pt-[15vh]">
                <div className="h-[60vw] max-h-[650px] w-[60vw] max-w-[650px] rounded-full bg-[#1a2a4a] opacity-30 blur-[140px]" />
            </div>

            {/* Text block — sits inside the dark section */}
            <div className="relative mx-auto flex max-w-[1400px] flex-col items-center px-6 pt-24 pb-10 lg:px-16">
                {/* Eyebrow */}
                <motion.p
                    className="mb-5 text-[11px] uppercase tracking-[0.3em] text-white/35"
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.55 }}>
                    {t('modelViewer.eyebrow', 'Explore in 3D')}
                </motion.p>

                {/* Heading */}
                <motion.h2
                    className="mb-4 text-center text-[clamp(2.25rem,5vw,4rem)] font-light leading-tight tracking-tight [color:white]"
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.07 }}>
                    {t('modelViewer.heading', 'Bladeless airflow technology')}
                </motion.h2>

                <motion.p
                    className="mb-10 max-w-[480px] text-center text-sm leading-relaxed text-white/40"
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.55, delay: 0.14 }}>
                    {t(
                        'modelViewer.subheading',
                        "Dyson's Air Multiplier draws in and amplifies surrounding air for smooth, uninterrupted flow."
                    )}
                </motion.p>

                {/* Specs grid */}
                <div className="w-full grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.07] lg:grid-cols-4">
                    {SPECS.map((spec, i) => (
                        <motion.div
                            key={spec.key}
                            className="flex flex-col gap-2 bg-[#0d0e14] px-8 py-7"
                            initial={{ opacity: 0, y: 12 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.1 + i * 0.07 }}>
                            <span className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-light tracking-tight [color:white]">
                                {t(`modelViewer.spec.${spec.key}.value`, spec.value)}
                            </span>
                            <span className="text-[11px] uppercase tracking-[0.18em] text-white/35">
                                {t(`modelViewer.spec.${spec.key}.label`, spec.label)}
                            </span>
                        </motion.div>
                    ))}
                </div>

                {/* CTA */}
                <motion.div
                    className="mt-8"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.4 }}>
                    <Link
                        to="/category/fans-and-heaters"
                        className="inline-flex items-center gap-2 text-sm tracking-wide text-white/45 transition-colors duration-200 hover:text-white">
                        {t('modelViewer.cta', 'Shop fans & heaters')}
                        <span aria-hidden>→</span>
                    </Link>
                </motion.div>
            </div>

            {/*
             * Canvas sits below the text, inside the dark section but taller than it.
             * -mb-48 on the section + this canvas push the model bottom past the section
             * boundary so it overflows into the section below (like Agility Robotics image 7).
             */}
            <motion.div
                className="relative w-full"
                initial={{ opacity: 0, scale: 0.98 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, delay: 0.08, ease: [0.25, 0.1, 0.25, 1] }}>
                <div className="h-[85vh] min-h-[500px] w-full cursor-grab active:cursor-grabbing">
                    <canvas
                        ref={canvasRef}
                        className="h-full w-full"
                        aria-label="Interactive 3D model of Dyson bladeless fan"
                    />
                </div>
                <p className="absolute bottom-52 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.2em] text-white/20 select-none whitespace-nowrap">
                    Drag to rotate &nbsp;·&nbsp; Scroll to zoom
                </p>
            </motion.div>
        </section>
    );
}
