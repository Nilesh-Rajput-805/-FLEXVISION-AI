export const LANDMARKS = {
  NOSE: 0, LEFT_SHOULDER: 11, RIGHT_SHOULDER: 12, LEFT_ELBOW: 13, RIGHT_ELBOW: 14,
  LEFT_WRIST: 15, RIGHT_WRIST: 16, LEFT_HIP: 23, RIGHT_HIP: 24, LEFT_KNEE: 25,
  RIGHT_KNEE: 26, LEFT_ANKLE: 27, RIGHT_ANKLE: 28,
};

export function calculateAngle(a, b, c) {
  if (!a || !b || !c) return 0;
  const ab = { x: a.x - b.x, y: a.y - b.y };
  const cb = { x: c.x - b.x, y: c.y - b.y };
  const dot = ab.x * cb.x + ab.y * cb.y;
  const mag = Math.hypot(ab.x, ab.y) * Math.hypot(cb.x, cb.y);
  return mag ? Math.round(Math.acos(Math.max(-1, Math.min(1, dot / mag))) * 180 / Math.PI) : 0;
}
export function calculateDistance(a, b) { return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; }
export function calculateMidpoint(a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: ((a.z || 0) + (b.z || 0)) / 2 }; }
export function visibilityOf(landmarks, indices) {
  const values = indices.map((i) => landmarks[i]?.visibility ?? 0).filter((v) => v > 0);
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
}
export function normalizeLandmarks(landmarks) {
  if (!landmarks?.length) return [];
  const hip = calculateMidpoint(landmarks[LANDMARKS.LEFT_HIP], landmarks[LANDMARKS.RIGHT_HIP]);
  const width = Math.max(calculateDistance(landmarks[LANDMARKS.LEFT_SHOULDER], landmarks[LANDMARKS.RIGHT_SHOULDER]), .001);
  return landmarks.map((point) => ({ ...point, x: (point.x - hip.x) / width, y: (point.y - hip.y) / width, z: (point.z || 0) / width }));
}
export function calculateSymmetry(landmarks) {
  if (!landmarks?.length) return 0;
  const lShoulder = landmarks[LANDMARKS.LEFT_SHOULDER], rShoulder = landmarks[LANDMARKS.RIGHT_SHOULDER];
  const lHip = landmarks[LANDMARKS.LEFT_HIP], rHip = landmarks[LANDMARKS.RIGHT_HIP];
  const shoulderLevel = Math.max(0, 1 - Math.abs(lShoulder.y - rShoulder.y) * 8);
  const hipLevel = Math.max(0, 1 - Math.abs(lHip.y - rHip.y) * 8);
  return Math.round((shoulderLevel * .6 + hipLevel * .4) * 100);
}
export function detectPose(landmarks) {
  if (!landmarks?.length || visibilityOf(landmarks, [11,12,13,14,15,16]) < .35) return { name: 'NO BODY', score: 0, parts: {} };
  const l = LANDMARKS;
  const leftArm = calculateAngle(landmarks[l.LEFT_SHOULDER], landmarks[l.LEFT_ELBOW], landmarks[l.LEFT_WRIST]);
  const rightArm = calculateAngle(landmarks[l.RIGHT_SHOULDER], landmarks[l.RIGHT_ELBOW], landmarks[l.RIGHT_WRIST]);
  const shoulderY = (landmarks[l.LEFT_SHOULDER].y + landmarks[l.RIGHT_SHOULDER].y) / 2;
  const elbowsRaised = landmarks[l.LEFT_ELBOW].y < shoulderY + .04 && landmarks[l.RIGHT_ELBOW].y < shoulderY + .04;
  const wristsHigh = landmarks[l.LEFT_WRIST].y < shoulderY + .14 && landmarks[l.RIGHT_WRIST].y < shoulderY + .14;
  const bentBoth = leftArm < 105 && rightArm < 105;
  const symmetry = calculateSymmetry(landmarks);
  const front = Math.max(0, 1 - Math.abs(landmarks[l.LEFT_SHOULDER].z - landmarks[l.RIGHT_SHOULDER].z) * 4);
  const armPosition = Math.round(((bentBoth ? 1 : Math.max(0, 1 - (leftArm + rightArm) / 260)) * .5 + (wristsHigh ? 1 : .3) * .5) * 100);
  const elbowPosition = Math.round(((elbowsRaised ? 1 : .35) * .65 + front * .35) * 100);
  const doubleScore = Math.round(armPosition * .45 + symmetry * .3 + elbowPosition * .25);
  if (bentBoth && elbowsRaised && wristsHigh && doubleScore >= 62) return { name: 'DOUBLE BICEP', score: doubleScore, parts: { armPosition, symmetry, elbowPosition } };
  if (leftArm < 110 && landmarks[l.LEFT_WRIST].y < landmarks[l.LEFT_SHOULDER].y + .17) return { name: 'LEFT BICEP', score: Math.round(armPosition * .7 + symmetry * .3), parts: { armPosition, symmetry, elbowPosition } };
  if (rightArm < 110 && landmarks[l.RIGHT_WRIST].y < landmarks[l.RIGHT_SHOULDER].y + .17) return { name: 'RIGHT BICEP', score: Math.round(armPosition * .7 + symmetry * .3), parts: { armPosition, symmetry, elbowPosition } };
  return { name: 'FRONT RELAXED', score: Math.round((symmetry * .55 + front * 45)), parts: { armPosition, symmetry, elbowPosition } };
}
export function calculatePoseSimilarity(user, target) {
  if (!user?.length || !target?.length) return 0;
  const a = normalizeLandmarks(user), b = target;
  const important = [11,12,13,14,15,16,23,24,25,26,27,28];
  const average = important.reduce((sum, i) => sum + Math.min(1, calculateDistance(a[i], b[i]) / 1.25), 0) / important.length;
  return Math.round(Math.max(0, (1 - average) * 100));
}
export function poseFeedback(user, target, score) {
  if (!user || !target) return 'Step into frame so the system can see your landmarks.';
  if (score >= 90) return 'Perfect pose. Hold it.';
  const u = normalizeLandmarks(user);
  if (u[13] && target[13] && u[13].y > target[13].y + .15) return 'Raise your left elbow slightly.';
  if (u[14] && target[14] && u[14].y > target[14].y + .15) return 'Raise your right elbow slightly.';
  if (Math.abs((u[11]?.y || 0) - (u[12]?.y || 0)) > .1) return 'Level your shoulders.';
  if (score > 72) return 'Almost there. Refine your arm position.';
  return 'Move into the ghost outline.';
}