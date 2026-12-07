# HRMS ab alag app hai (22-Oct-2026)

## Kya kahan hai

| App  | Backend (folder → port)        | UI (folder → port)              | Database                  | Login table          |
|------|--------------------------------|---------------------------------|---------------------------|----------------------|
| EDI  | `node-backend` → **5000**      | `frontend` → **5173**           | SQLite `database.sqlite`  | `Users` (EDI)        |
| HRMS | `hrms-backend` → **5100**      | `hrms-frontend` → **5174**      | MS SQL (`.env` wala)      | `sys_users` (HRMS)   |

* Dono ab **saath chal sakte hain** (alag ports).
* Dono ka **login alag** hai. HRMS ke JWT secrets naye hain, isliye EDI ka token HRMS mein nahi chalega aur ulta bhi.
* EDI ke menu (Other Modules → HRMS / ESS) se HRMS naye tab mein khulta hai.
  Purane links `/hr-module`, `/employee-portal`, `/payroll-settings` apne aap HRMS par chale jaate hain.

## Chalana

* **HRMS:** `START_HRMS.bat` par double-click. Pehli baar:
  * `hrms-backend\setup-env.js` purane `backend\.env` se `hrms-backend\.env` banata hai (PORT 5100, **naye** JWT secrets) — passwords aapke computer se bahar nahi jaate.
  * packages install hote hain (`npm install`).
* **HRMS demo mode (bina database ke, sirf development):** `START_HRMS_DEMO.bat` (ya `cd hrms-backend && npm run dev:demo`).
  Login: koi bhi username, password `demo123`. Sample data dikhta hai, kuch save nahi hota.
  Demo sirf `--demo` flag se chalta hai, `NODE_ENV=production` mein kabhi nahi, aur sirf 127.0.0.1 par sunta hai.
* **EDI:**  `START_EDI.bat` par double-click.

Production mein HRMS ka ek hi server kaafi hai:
```
cd hrms-frontend && npm run build     (UI hrms-backend\public mein chala jaata hai)
cd ..\hrms-backend && npm start       (UI + API dono http://<server>:5100 par)
```
EDI ko HRMS kisi aur address par mile to `frontend\.env` mein `VITE_HRMS_URL=http://...` likhein.

## EDI mein kya badla
* HR pages EDI ke bundle se hata diye (files abhi `frontend\src\pages` mein padi hain, use nahi hoti — chahein to delete kar dein:
  HRModule, EmployeeMaster, EmployeePortal, PayrollSettings, AttendanceTab, EmployeeProfileModal, services\hrms.service.js).
* `vite.config.js` se HR APIs ki proxy entries hata di.
* EDI login ab EDI ke apne `Users` table se hota hai (pehle HRMS ke format par tika tha).
  **EDI database mein abhi sirf `admin` user hai** — baaki logon ke EDI users *Masters → User Management* se banaiye.
* User Management screen ab sahi API (`/api/users`) use karti hai.
* Topbar profile naam EDI ke `/api/auth/profile` se aata hai.
* `node-backend` mein purana SQLite HR route (`/api/hr`) band kar diya (file `routes\hr.js` rakhi hai).

## Purana `backend\` folder
Wahin hai, kuch nahi badla. `hrms-backend` uski copy hai (.NET aur fix_* scripts ke bina).
Sab theek chalne ke baad `backend\` ko delete/archive kar sakte hain.

## Backup
Badli hui EDI files ka original: `_hrms_separation_backup_20261022\`
