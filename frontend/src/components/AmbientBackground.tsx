import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Ambient 3D layer (DESIGN.md): a faint wireframe orb and a few drifting
 * "tenant node" points, in black / translucent gray / faint lime, sitting
 * behind all content. Low contrast by design, pointer-events off, and the
 * animation loop is skipped entirely under prefers-reduced-motion.
 */
export function AmbientBackground() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(host.clientWidth, host.clientHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 9;

    // Wireframe orb — the quiet centerpiece.
    const orb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.4, 1),
      new THREE.MeshBasicMaterial({
        wireframe: true,
        color: 0x7edb3a,
        transparent: true,
        opacity: reduced ? 0.16 : 0.14,
      }),
    );
    scene.add(orb);

    // Secondary faint gray wireframe shell, slightly larger.
    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(3.1, 1),
      new THREE.MeshBasicMaterial({
        wireframe: true,
        color: 0x151515,
        transparent: true,
        opacity: reduced ? 0.08 : 0.06,
      }),
    );
    scene.add(shell);

    // Drifting "tenant nodes" — small lime dots tied to a shared line.
    const nodePositions = new Float32Array([-4.2, 2.4, -1, -2.6, -1.2, 0.5, -1.4, 3.1, 0.2]);
    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
    const nodes = new THREE.Points(
      nodeGeo,
      new THREE.PointsMaterial({
        color: 0x7edb3a,
        size: 0.12,
        transparent: true,
        opacity: reduced ? 0.5 : 0.4,
        sizeAttenuation: true,
      }),
    );
    scene.add(nodes);

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
    const links = new THREE.Line(
      lineGeo,
      new THREE.LineBasicMaterial({
        color: 0x151515,
        transparent: true,
        opacity: reduced ? 0.1 : 0.08,
      }),
    );
    scene.add(links);

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();

    host.appendChild(renderer.domElement);
    let raf = 0;

    const tick = (t: number) => {
      const s = t / 1000;
      orb.rotation.x = s * 0.12;
      orb.rotation.y = s * 0.18;
      shell.rotation.x = -s * 0.06;
      shell.rotation.y = -s * 0.1;
      nodes.position.y = Math.sin(s * 0.25) * 0.4;
      nodes.rotation.z = s * 0.05;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };

    if (reduced) {
      renderer.render(scene, camera); // one static frame
    } else {
      raf = requestAnimationFrame(tick);
    }

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduced) raf = requestAnimationFrame(tick);
    };
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      orb.geometry.dispose();
      shell.geometry.dispose();
      nodeGeo.dispose();
      lineGeo.dispose();
      renderer.dispose();
      if (host.contains(renderer.domElement)) host.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={hostRef} className="ambient" aria-hidden="true" />;
}
