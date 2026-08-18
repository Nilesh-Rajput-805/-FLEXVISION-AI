import { LANDMARKS } from './poseMath';

const base = () => Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 1 }));
function target(kind) {
  const p = base();
  const set = (i, x, y) => { p[i] = { x, y, z: 0, visibility: 1 }; };
  set(0, 0, -.92); set(11, -.42, -.65); set(12, .42, -.65); set(23, -.28, 0); set(24, .28, 0);
  set(25, -.3, .64); set(26, .3, .64); set(27, -.31, 1.22); set(28, .31, 1.22);
  if (kind === 'left') { set(13, -.72, -.77); set(15, -.88, -.57); set(14, .03, -.05); set(16, .25, .05); }
  else if (kind === 'right') { set(13, -.03, -.05); set(15, -.25, .02); set(14, .72, -.77); set(16, .88, -.57); }
  else if (kind === 'relaxed') { set(13, -.68, -.12); set(15, -.7, .42); set(14, .68, -.12); set(16, .7, .42); }
  else { set(13, -.72, -.96); set(15, -.72, -1.12); set(14, .72, -.96); set(16, .72, -1.12); }
  set(1, -.05, -.85); set(2, .05, -.85); set(3, -.08, -.82); set(4, .08, -.82); set(5, -.15, -.83); set(6, .15, -.83); set(7, -.2, -.82); set(8, .2, -.82); set(9, -.1, -.72); set(10, .1, -.72);
  return p;
}
export const POSE_TARGETS = {
  double: { label: 'FRONT DOUBLE BICEP', short: 'Double bicep', landmarks: target('double') },
  left: { label: 'LEFT BICEP', short: 'Left bicep', landmarks: target('left') },
  right: { label: 'RIGHT BICEP', short: 'Right bicep', landmarks: target('right') },
  relaxed: { label: 'FRONT RELAXED', short: 'Front relaxed', landmarks: target('relaxed') },
};
export const SKELETON_CONNECTIONS = [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28],[0,11],[0,12]];
export { LANDMARKS };