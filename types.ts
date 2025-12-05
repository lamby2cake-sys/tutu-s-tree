export interface Position {
  x: number;
  y: number;
  z: number;
}

export interface OrnamentData {
  position: [number, number, number];
  scale: number;
}

export interface InteractionState {
  handDetected: boolean;
  handPosition: { x: number; y: number }; // Normalized 0-1
  gesture: 'open' | 'closed' | 'none';
  explosionStrength: number; // 0 to 1
}

export interface InteractionContextType {
  state: InteractionState;
  setState: (state: InteractionState) => void;
}
