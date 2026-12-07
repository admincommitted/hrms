// Shared state of HRModule, read by its tabs.
// Split out of HRModule.jsx so no single file grows too large. Behaviour is unchanged.
import { createContext, useContext } from 'react';

export const HRModuleContext = createContext(null);
export const useHRModule = () => useContext(HRModuleContext);
