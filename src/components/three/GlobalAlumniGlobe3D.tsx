import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface GlobeHub {
  id: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  alumniCount: number;
  companies: string[];
}

export const DEFAULT_ALUMNI_HUBS: GlobeHub[] = [
  { id: 'blr', city: 'Bangalore', country: 'India', lat: 12.9716, lng: 77.5946, alumniCount: 0, companies: ['Google', 'Microsoft', 'Razorpay', 'Flipkart'] },
  { id: 'sf', city: 'San Francisco', country: 'USA', lat: 37.7749, lng: -122.4194, alumniCount: 0, companies: ['Google', 'Stripe', 'Anthropic', 'OpenAI'] },
  { id: 'sea', city: 'Seattle', country: 'USA', lat: 47.6062, lng: -122.3321, alumniCount: 0, companies: ['Microsoft', 'Amazon'] },
  { id: 'aus', city: 'Austin', country: 'USA', lat: 30.2672, lng: -97.7431, alumniCount: 0, companies: ['Cisco', 'Tesla', 'CrowdStrike'] },
  { id: 'lon', city: 'London', country: 'UK', lat: 51.5072, lng: -0.1276, alumniCount: 0, companies: ['DeepMind', 'Monzo'] },
  { id: 'sgp', city: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198, alumniCount: 0, companies: ['Grab', 'Sea Group'] },
  { id: 'tok', city: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503, alumniCount: 0, companies: ['Mercari', 'Sony AI'] },
];

interface GlobalAlumniGlobe3DProps {
  hubs?: GlobeHub[];
  selectedHubId?: string | null;
  onSelectHub?: (hub: GlobeHub) => void;
  heightClass?: string;
}

function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

export const GlobalAlumniGlobe3D: React.FC<GlobalAlumniGlobe3DProps> = ({
  hubs = DEFAULT_ALUMNI_HUBS,
  selectedHubId,
  onSelectHub,
  heightClass = 'h-[420px] sm:h-[500px]',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.z = 5.4;

    const group = new THREE.Group();
    scene.add(group);

    // Core Obsidian Sphere
    const sphereGeo = new THREE.SphereGeometry(2, 40, 40);
    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0x090b12,
      transparent: true,
      opacity: 0.92,
    });
    group.add(new THREE.Mesh(sphereGeo, sphereMat));

    // Glowing Violet Wireframe Lattice
    const wireGeo = new THREE.WireframeGeometry(new THREE.SphereGeometry(2.01, 24, 18));
    const wireMat = new THREE.LineBasicMaterial({
      color: 0x7c3aed,
      transparent: true,
      opacity: 0.24,
    });
    group.add(new THREE.LineSegments(wireGeo, wireMat));

    // Cyan Particle Shell
    const particleCount = 650;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = 2.04 + Math.random() * 0.04;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x22d3ee,
      size: 0.032,
      transparent: true,
      opacity: 0.65,
    });
    group.add(new THREE.Points(pGeo, pMat));

    // Hub Markers + Arcs to Bangalore (Atria Origin)
    const originVec = latLngToVector3(12.9716, 77.5946, 2.05);
    const markerMeshes: { mesh: THREE.Mesh; hub: GlobeHub }[] = [];

    hubs.forEach((hub) => {
      const pos = latLngToVector3(hub.lat, hub.lng, 2.07);
      const isSelected = hub.id === selectedHubId;

      const dotGeo = new THREE.SphereGeometry(isSelected ? 0.095 : 0.065, 16, 16);
      const dotMat = new THREE.MeshBasicMaterial({
        color: isSelected ? 0xc7ff4a : 0x22d3ee,
      });
      const dotMesh = new THREE.Mesh(dotGeo, dotMat);
      dotMesh.position.copy(pos);
      group.add(dotMesh);
      markerMeshes.push({ mesh: dotMesh, hub });

      // Curved arc from Bangalore to global hub
      if (hub.id !== 'blr') {
        const mid = originVec.clone().add(pos).multiplyScalar(0.5).normalize().multiplyScalar(2.65);
        const curve = new THREE.QuadraticBezierCurve3(originVec, mid, pos);
        const arcPoints = curve.getPoints(32);
        const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPoints);
        const arcMat = new THREE.LineBasicMaterial({
          color: isSelected ? 0xc7ff4a : 0x8b5cf6,
          transparent: true,
          opacity: isSelected ? 0.9 : 0.42,
        });
        group.add(new THREE.Line(arcGeo, arcMat));
      }
    });

    // Pointer drag rotation + raycast click
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      group.rotation.y += dx * 0.006;
      group.rotation.x = Math.max(-0.8, Math.min(0.8, group.rotation.x + dy * 0.004));
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (isDragging && Math.abs(e.clientX - prevX) < 3 && onSelectHub) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(markerMeshes.map((m) => m.mesh));
        if (hits.length > 0) {
          const hitObj = markerMeshes.find((m) => m.mesh === hits[0].object);
          if (hitObj) onSelectHub(hitObj.hub);
        }
      }
      isDragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // Initial focus facing India / Europe / Pacific
    group.rotation.y = -1.25;
    group.rotation.x = 0.2;

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (!isDragging && !prefersReduced) {
        group.rotation.y += 0.0022;
      }
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 500;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.dispose();
    };
  }, [hubs, selectedHubId, onSelectHub]);

  if (webglError) {
    return (
      <div className={`w-full ${heightClass} rounded-2xl bg-[#0C0C0C] border border-[#262626] flex items-center justify-center p-6 text-center`}>
        <div>
          <p className="text-sm font-bold text-white mb-1">Global Alumni Network</p>
          <p className="text-xs text-[#A1A1AA]">
            {hubs.map((h) => `${h.city} (${h.alumniCount})`).join(' • ')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full">
      <div
        ref={mountRef}
        className={`w-full ${heightClass} cursor-grab active:cursor-grabbing select-none`}
      />
      <div className="pointer-events-none absolute bottom-3 left-3 px-3 py-1 rounded-full bg-[#0C0C0C]/80 border border-[#262626] text-[10px] font-mono text-[#A1A1AA]">
        Drag to rotate 3D Globe • Click glowing nodes to inspect city hubs
      </div>
    </div>
  );
};
