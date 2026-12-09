// Page-wide rules that only apply while the employee profile is open: the profile's fonts and field states, no number
// spinners, the drawer animations and the print layout of the salary breakup (Print / PDF prints only that card).
// The salary card's own print look is set on its elements (tw:print:…).
export default function ProfileStyles() {
    return (
        <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

            /* Hide number input arrows */
            input[type=number]::-webkit-inner-spin-button,
            input[type=number]::-webkit-outer-spin-button {
                -webkit-appearance: none;
                margin: 0;
            }
            input[type=number] {
                -moz-appearance: textfield;
            }

            @keyframes slideInRight {
                from { transform: translateX(100%); }
                to { transform: translateX(0); }
            }
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes ephPulse { from { background: rgba(16, 24, 40, .25); } to { background: rgba(16, 24, 40, .55); } }
            .emp-form {
                font-family: 'IBM Plex Sans', sans-serif !important;
            }
            .emp-form input, .emp-form select, .emp-form textarea, .emp-form input::placeholder, .emp-form table, .emp-form th, .emp-form td {
                font-family: 'IBM Plex Sans', sans-serif !important;
            }
            .emp-form input, .emp-form select, .emp-form textarea {
                text-transform: uppercase;
            }
            .emp-form input::placeholder {
                color: #94a3b8 !important;
            }
            .emp-form input:focus, .emp-form select:focus, .emp-form textarea:focus {
                background-color: #fff !important;
                border-color: #2563eb !important;
                box-shadow: 0 0 0 3px rgba(99,102,241,0.15) !important;
            }
            .emp-form input:hover, .emp-form select:hover, .emp-form textarea:hover {
                border-color: #64748b !important;
            }

            @media print {
                #salary-breakup-container input[type="number"] {
                    border: none !important; background: transparent !important;
                    box-shadow: none !important; padding: 0 !important;
                    height: auto !important; font-size: 10px !important;
                    color: #0f172a !important; text-align: right !important;
                    -moz-appearance: textfield;
                }
                #salary-breakup-container input[type="number"]::-webkit-outer-spin-button,
                #salary-breakup-container input[type="number"]::-webkit-inner-spin-button {
                    -webkit-appearance: none; margin: 0;
                }
                @page { margin: 15mm; size: A4 portrait; }
                body * { visibility: hidden; }
                #salary-breakup-container, #salary-breakup-container * { visibility: visible; }
                #salary-breakup-container { position: absolute; left: 50%; top: 15mm; width: 95%; transform: translateX(-50%); gap: 0px !important; padding: 0 !important; }
            }
        `}</style>
    );
}
