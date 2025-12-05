import React, { createContext, useContext, useState } from 'react';
import { InteractionContextType, InteractionState } from '../types';

const defaultState: InteractionState = {
  handDetected: false,
  handPosition: { x: 0.5, y: 0.5 },
  gesture: 'none',
  explosionStrength: 0,
};

const InteractionContext = createContext<InteractionContextType>({
  state: defaultState,
  setState: () => {},
});

export const useInteraction = () => useContext(InteractionContext);

export const InteractionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<InteractionState>(defaultState);

  return (
    <InteractionContext.Provider value={{ state, setState }}>
      {children}
    </InteractionContext.Provider>
  );
};
