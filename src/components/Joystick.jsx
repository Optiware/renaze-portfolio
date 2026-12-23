import { useRef, useState } from 'react';

const RAYON = 44;

/** Manette tactile : renvoie x et y entre -1 et 1. */
const Joystick = ({ onBouger }) => {
  const doigt = useRef(null);
  const [place, setPlace] = useState({ x: 0, y: 0 });

  const bouger = (e) => {
    if (doigt.current !== e.pointerId) return;
    const zone = e.currentTarget.getBoundingClientRect();
    let x = e.clientX - zone.left - zone.width / 2;
    let y = e.clientY - zone.top - zone.height / 2;
    const distance = Math.hypot(x, y);
    if (distance > RAYON) {
      x *= RAYON / distance;
      y *= RAYON / distance;
    }
    setPlace({ x, y });
    onBouger(x / RAYON, -y / RAYON);
  };
  const lacher = () => {
    doigt.current = null;
    setPlace({ x: 0, y: 0 });
    onBouger(0, 0);
  };

  return (
    <div
      className="joystick"
      aria-hidden="true"
      onPointerDown={(e) => {
        doigt.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        bouger(e);
      }}
      onPointerMove={bouger}
      onPointerUp={lacher}
      onPointerCancel={lacher}
    >
      <span style={{ transform: `translate(${place.x}px, ${place.y}px)` }} />
    </div>
  );
};

export default Joystick;
