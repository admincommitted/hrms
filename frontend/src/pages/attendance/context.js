// Shared state of AttendanceTab, read by its tabs.
// Split out of AttendanceTab.jsx so no single file grows too large. Behaviour is unchanged.
import { createContext, useContext } from 'react';

export const AttendanceContext = createContext(null);
export const useAttendance = () => useContext(AttendanceContext);
