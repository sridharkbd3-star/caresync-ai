// MediaPipe hand landmark gesture classifier
// Landmarks: https://developers.google.com/mediapipe/solutions/vision/hand_landmarker

export type DetectedGesture = 'thumbsUp' | 'thumbsDown' | 'raisedHand' | 'none';

interface Landmark {
  x: number;
  y: number;
  z: number;
}

function dist(a: Landmark, b: Landmark): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function isFingerExtended(landmarks: Landmark[], tip: number, pip: number, mcp: number, wrist: number): boolean {
  const tipPt = landmarks[tip];
  const pipPt = landmarks[pip];
  const mcpPt = landmarks[mcp];
  const wristPt = landmarks[wrist];
  // Finger extended if tip is farther from wrist than pip
  return dist(tipPt, wristPt) > dist(pipPt, wristPt) * 1.05 && dist(tipPt, mcpPt) > dist(pipPt, mcpPt) * 0.8;
}

export function classifyGesture(landmarks: Landmark[]): DetectedGesture {
  if (!landmarks || landmarks.length < 21) return 'none';

  const wrist = landmarks[0];
  const thumbTip = landmarks[4];
  const indexTip = landmarks[8];
  const middleTip = landmarks[12];
  const ringTip = landmarks[16];
  const pinkyTip = landmarks[20];

  const indexExtended = isFingerExtended(landmarks, 8, 6, 5, 0);
  const middleExtended = isFingerExtended(landmarks, 12, 10, 9, 0);
  const ringExtended = isFingerExtended(landmarks, 16, 14, 13, 0);
  const pinkyExtended = isFingerExtended(landmarks, 20, 18, 17, 0);

  // Thumb direction relative to wrist
  const thumbUp = thumbTip.y < wrist.y - 0.05;
  const thumbDown = thumbTip.y > wrist.y + 0.08;

  const fingersClosed = !indexExtended && !middleExtended && !ringExtended && !pinkyExtended;
  const allFingersUp = indexExtended && middleExtended && ringExtended && pinkyExtended;

  // Thumbs up: thumb up, other fingers closed
  if (thumbUp && fingersClosed) return 'thumbsUp';

  // Thumbs down: thumb down, other fingers closed
  if (thumbDown && fingersClosed) return 'thumbsDown';

  // Raised hand: all fingers extended, hand above wrist
  if (allFingersUp && indexTip.y < wrist.y) return 'raisedHand';

  // Alternative raised hand: 4+ fingers extended
  const extendedCount = [indexExtended, middleExtended, ringExtended, pinkyExtended].filter(Boolean).length;
  if (extendedCount >= 3 && middleTip.y < wrist.y - 0.1) return 'raisedHand';

  return 'none';
}
