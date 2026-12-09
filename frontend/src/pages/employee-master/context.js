// Shared state of EmployeeMaster, read by its tabs.
// Split out of EmployeeMaster.jsx so no single file grows too large. Behaviour is unchanged.
import { createContext, useContext } from 'react';

export const EmployeeMasterContext = createContext(null);
export const useEmployeeMaster = () => useContext(EmployeeMasterContext);
