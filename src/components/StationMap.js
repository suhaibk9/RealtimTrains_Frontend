import React, { useEffect, useRef } from 'react';
import {
  m,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { STATIONS } from '../utils/stations';

const INK = '#14130f';
const REACH = 84; // how far from the mouse stations swell, in px
const SNAP = 26; // how close the mouse has to be to pick a station
const SWEEP_MS = 1100;
const SPRING = { stiffness: 260, damping: 28 };

// Britain is far enough north that a degree east is only 0.58 of a degree
// north, so longitude is squeezed to keep its shape.
const POINTS = STATIONS.map(({ lat, lon }) => [lon * 0.58, -lat]);
const range = (axis) => {
  const values = POINTS.map((point) => point[axis]);
  const min = Math.min(...values);
  return { min, size: Math.max(...values) - min };
};
const X = range(0);
const Y = range(1);

/**
 * Every station in the app, plotted by its coordinates. With a mouse, nearby
 * stations swell and a click opens the nearest one's board. On touch screens it
 * is a still picture; the search does the same job for everyone.
 */
const StationMap = ({ onSelect }) => {
  const boxRef = useRef(null);
  const canvasRef = useRef(null);
  const labelRef = useRef(null);
  const selectRef = useRef(onSelect);
  const reduced = useReducedMotion();
  const pointerX = useMotionValue(-999);
  const pointerY = useMotionValue(-999);
  const x = useSpring(pointerX, SPRING);
  const y = useSpring(pointerY, SPRING);
  const { scrollY } = useScroll();
  const drift = useTransform(scrollY, [0, 900], [0, reduced ? 0 : 110]);

  useEffect(() => {
    selectRef.current = onSelect;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (typeof ResizeObserver === 'undefined') return undefined;
    const context = canvas.getContext('2d');
    const label = labelRef.current;
    let points = [];
    let size = { width: 0, height: 0 };
    let nearest = -1;
    let frame = 0;
    let started = 0;
    let shown = reduced ? 1 : 0;

    const draw = () => {
      frame = 0;
      if (shown < 1) {
        started = started || performance.now();
        shown = Math.min(1, (performance.now() - started) / SWEEP_MS);
      }
      const { width, height } = size;
      const mouseX = x.get();
      const mouseY = y.get();
      // The first drawing runs up the country from the south coast.
      const edge = height * (1 - (1 - (1 - shown) ** 3) * 1.05);
      const base = Math.max(1.3, width / 260);
      context.clearRect(0, 0, width, height);
      context.fillStyle = INK;
      context.beginPath();
      points.forEach(([px, py], index) => {
        if (py < edge) return;
        const distance = Math.hypot(px - mouseX, py - mouseY);
        const pull = distance < REACH ? (1 - distance / REACH) ** 2 : 0;
        const radius = index === nearest ? base * 4.5 : base * (1 + pull * 2.4);
        context.moveTo(px + radius, py);
        context.arc(px, py, radius, 0, Math.PI * 2);
      });
      context.fill();
      if (shown < 1) schedule();
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = boxRef.current;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const pad = 10;
      const scale = Math.min(
        (width - pad * 2) / X.size,
        (height - pad * 2) / Y.size
      );
      const left = (width - X.size * scale) / 2;
      const top = (height - Y.size * scale) / 2;
      size = { width, height };
      points = POINTS.map(([px, py]) => [
        left + (px - X.min) * scale,
        top + (py - Y.min) * scale,
      ]);
      draw();
    };

    const pick = (index) => {
      if (index === nearest) return;
      nearest = index;
      canvas.dataset.hit = index >= 0;
      label.dataset.on = index >= 0;
      if (index >= 0) {
        const [px, py] = points[index];
        label.textContent = STATIONS[index].name;
        const flip = px + label.offsetWidth + 20 > size.width;
        const offset = flip ? -label.offsetWidth - 14 : 14;
        label.style.transform = `translate(${px + offset}px, ${py - 16}px)`;
      }
      schedule();
    };

    const closest = (pointX, pointY) => {
      let best = -1;
      let bestDistance = SNAP;
      points.forEach(([px, py], index) => {
        const distance = Math.hypot(px - pointX, py - pointY);
        if (distance < bestDistance) {
          best = index;
          bestDistance = distance;
        }
      });
      return best;
    };

    const handleMove = (event) => {
      if (event.pointerType !== 'mouse') return;
      const box = canvas.getBoundingClientRect();
      const mouseX = event.clientX - box.left;
      const mouseY = event.clientY - box.top;
      // Start from where the mouse came in, not from the corner.
      if (pointerX.get() < 0) {
        x.jump(mouseX);
        y.jump(mouseY);
      }
      pointerX.set(mouseX);
      pointerY.set(mouseY);
      pick(closest(mouseX, mouseY));
    };
    const handleLeave = () => {
      pointerX.jump(-999);
      pointerY.jump(-999);
      x.jump(-999);
      y.jump(-999);
      pick(-1);
      schedule();
    };
    const handleClick = (event) => {
      // A finger never hovers first, so a tap has to find its own station.
      const box = canvas.getBoundingClientRect();
      const index =
        nearest >= 0
          ? nearest
          : closest(event.clientX - box.left, event.clientY - box.top);
      if (index >= 0) selectRef.current(STATIONS[index]);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(boxRef.current);
    const stops = [x.on('change', schedule), y.on('change', schedule)];
    canvas.addEventListener('pointermove', handleMove);
    canvas.addEventListener('pointerleave', handleLeave);
    canvas.addEventListener('click', handleClick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      stops.forEach((stop) => stop());
      canvas.removeEventListener('pointermove', handleMove);
      canvas.removeEventListener('pointerleave', handleLeave);
      canvas.removeEventListener('click', handleClick);
    };
  }, [pointerX, pointerY, reduced, x, y]);

  return (
    <m.div ref={boxRef} className="home-map" style={{ y: drift }} aria-hidden="true">
      <canvas ref={canvasRef} />
      <span ref={labelRef} className="map-label" />
    </m.div>
  );
};

export default StationMap;
