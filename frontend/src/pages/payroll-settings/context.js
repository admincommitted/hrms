// Shared state of PayrollSettings, read by its tabs.
// Split out of PayrollSettings.jsx so no single file grows too large. Behaviour is unchanged.
import { createContext, useContext } from 'react';

export const PayrollSettingsContext = createContext(null);
export const usePayrollSettings = () => useContext(PayrollSettingsContext);
