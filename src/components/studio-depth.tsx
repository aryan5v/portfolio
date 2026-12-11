"use client";

import { useEffect, useRef } from "react";
import {
  BoxGeometry, DirectionalLight, HemisphereLight, Mesh, MeshPhongMaterial,
  OrthographicCamera, PointLight, Scene, SphereGeometry, Vector3, WebGLRenderer,
} from "three";

// Coordinates are in the original artwork, with the origin at the upper left.
const landscape = {
  size: [1672, 941],
  shelves: [[141, 281, 378], [1158, 281, 380], [141, 443, 378], [1158, 443, 380]],
  frame: [587, 102, 499, 227],
  lens: [375, 244, 30],
};
const portrait = {
  size: [941, 1672],
  shelves: [[85, 462, 257], [599, 462, 288], [89, 664, 285], [490, 664, 336]],
  frame: [359, 330, 222, 148],
  lens: [258, 431, 25],
};

export default function StudioDepth() {
  const surface = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = surface.current;
    const room = canvas?.parentElement;
    if (!canvas || !room) return;
    const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!context) return;
    const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    const scene = new Scene();
    const camera = new OrthographicCamera(0, 1, 1, 0, 1, 3000);
    camera.position.z = 1800;
    const media = matchMedia("(max-aspect-ratio: 6/5)");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = new Vector3();
    const key = new PointLight(0xffebcc, 180000, 1050, 2);
    const sun = new DirectionalLight(0xffddad, 1.2);
    sun.position.set(-1, 2, 1);
    scene.add(key, sun, new HemisphereLight(0xfff4df, 0x553721, 1.1));

    const box = new BoxGeometry();
    const lens = new SphereGeometry(1, 32, 16);
    const oak = new MeshPhongMaterial({ color: 0xb37749, specular: 0xffdfa8, shininess: 24, transparent: true, opacity: .24 });
    const trim = new MeshPhongMaterial({ color: 0x231c19, specular: 0xffead7, shininess: 75, transparent: true, opacity: .74 });
    const glass = new MeshPhongMaterial({ color: 0x4c504c, specular: 0xffffff, shininess: 20, transparent: true, opacity: .09 });
    const optic = new MeshPhongMaterial({ color: 0x1c2531, specular: 0xfff4dc, shininess: 42, transparent: true, opacity: .38 });
    const solids: Mesh[] = [];
    let width = 0, height = 0, frameId = 0;

    function build() {
      const layout = media.matches ? portrait : landscape;
      [width, height] = layout.size;
      scene.remove(...solids);
      solids.length = 0;
      camera.right = width;
      camera.top = height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      function block(x: number, y: number, w: number, h: number, depth: number, material: MeshPhongMaterial) {
        const mesh = new Mesh(box, material);
        mesh.scale.set(w, h, depth);
        mesh.position.set(x + w / 2, height - y - h / 2, depth / 2);
        solids.push(mesh);
      }
      for (const [x, y, w] of layout.shelves) block(x, y, w, 20, 88, oak);
      const [x, y, w, h] = layout.frame;
      block(x, y, w, 5, 32, trim);
      block(x, y + h - 5, w, 5, 32, trim);
      block(x, y + 5, 5, h - 10, 32, trim);
      block(x + w - 5, y + 5, 5, h - 10, 32, trim);
      block(x + 5, y + 5, w - 10, h - 10, 24, glass);
      const [cx, cy, radius] = layout.lens;
      const objective = new Mesh(lens, optic);
      objective.position.set(cx, height - cy, 94);
      objective.scale.set(radius, radius, radius * .45);
      solids.push(objective);
      scene.add(...solids);
      pointer.set(width * .23, height * .76, 380);
      key.position.copy(pointer);
      render();
    }

    // Shift the projection with depth while keeping the wall fixed at z=0.
    // Only redraw while the light or viewpoint is changing.
    function render() {
      cancelAnimationFrame(frameId);
      key.position.lerp(pointer, .13);
      camera.projectionMatrix.elements[8] = (key.position.x / width - .5) * .16 / width;
      camera.projectionMatrix.elements[9] = (key.position.y / height - .5) * .09 / height;
      camera.projectionMatrix.elements[12] = -1 + camera.position.z * camera.projectionMatrix.elements[8];
      camera.projectionMatrix.elements[13] = -1 + camera.position.z * camera.projectionMatrix.elements[9];
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      renderer.render(scene, camera);
      frameId = key.position.distanceToSquared(pointer) > .2 ? requestAnimationFrame(render) : 0;
    }
    function move(event: PointerEvent) {
      if (motion.matches || event.pointerType !== "mouse") return;
      const rect = canvas!.getBoundingClientRect();
      pointer.set((event.clientX - rect.left) * width / rect.width, (rect.bottom - event.clientY) * height / rect.height, 380);
      if (!frameId) frameId = requestAnimationFrame(render);
    }
    build();
    media.addEventListener("change", build);
    room.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frameId);
      room.removeEventListener("pointermove", move);
      media.removeEventListener("change", build);
      for (const resource of [box, lens, oak, trim, glass, optic, renderer]) resource.dispose();
    };
  }, []);
  return <canvas ref={surface} className="studio-depth" aria-hidden="true" />;
}
