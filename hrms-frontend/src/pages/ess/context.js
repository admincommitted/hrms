// Shared state of EmployeePortal, read by its tabs.
// Split out of EmployeePortal.jsx so no single file grows too large. Behaviour is unchanged.
import { createContext, useContext } from 'react';

export const EmployeePortalContext = createContext(null);
export const useEmployeePortal = () => useContext(EmployeePortalContext);
