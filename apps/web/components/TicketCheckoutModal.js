'use client';
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketCheckoutModal = TicketCheckoutModal;
const react_1 = __importStar(require("react"));
const utils_1 = require("@ethioluck/utils");
function TicketCheckoutModal({ isOpen, onClose, ticketNumber, raffleTitle = 'New Year Car Raffle', ticketPrice = 100, onPaymentSuccess, }) {
    const [step, setStep] = (0, react_1.useState)('SELECT');
    const [selectedProvider, setSelectedProvider] = (0, react_1.useState)('TELEBIRR');
    const [phone, setPhone] = (0, react_1.useState)('0912345678');
    const [timeLeft, setTimeLeft] = (0, react_1.useState)(300); // 5 minutes in seconds
    const [paymentRef, setPaymentRef] = (0, react_1.useState)('');
    const [ticketSerial, setTicketSerial] = (0, react_1.useState)('');
    const [errorMessage, setErrorMessage] = (0, react_1.useState)(null);
    // Timer countdown
    (0, react_1.useEffect)(() => {
        if (!isOpen || step === 'SUCCESS')
            return;
        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    setErrorMessage('Reservation expired! Please select your ticket again.');
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [isOpen, step]);
    // Reset modal state when opened
    (0, react_1.useEffect)(() => {
        if (isOpen) {
            setStep('SELECT');
            setTimeLeft(300);
            setErrorMessage(null);
            setPaymentRef(`PAY-ETH-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`);
            setTicketSerial(`ETL-TKT-2026-${ticketNumber}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`);
        }
    }, [isOpen, ticketNumber]);
    if (!isOpen)
        return null;
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const formattedTimer = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    const timerPercentage = (timeLeft / 300) * 100;
    const handleInitiatePayment = async (e) => {
        e.preventDefault();
        if (!phone || phone.trim().length < 9) {
            setErrorMessage('Please enter a valid Ethiopian mobile phone number.');
            return;
        }
        setErrorMessage(null);
        setStep('PROCESSING');
        // Simulate API network call to NestJS backend payment & ticket confirmation
        setTimeout(() => {
            setStep('SUCCESS');
            if (onPaymentSuccess) {
                onPaymentSuccess(ticketNumber, paymentRef);
            }
        }, 2500);
    };
    const providers = [
        {
            id: 'TELEBIRR',
            name: 'Telebirr',
            subtitle: 'Instant USSD Push & QR Code',
            badge: 'Popular',
            color: 'from-sky-500 to-blue-600',
            textColor: 'text-sky-600 dark:text-sky-400',
            bgColor: 'bg-sky-50 dark:bg-sky-950/40 border-sky-300 dark:border-sky-500/40',
        },
        {
            id: 'CBE_BIRR',
            name: 'CBE Birr',
            subtitle: 'Commercial Bank of Ethiopia',
            badge: 'Direct',
            color: 'from-purple-600 to-indigo-700',
            textColor: 'text-purple-600 dark:text-purple-400',
            bgColor: 'bg-purple-50 dark:bg-purple-950/40 border-purple-300 dark:border-purple-500/40',
        },
        {
            id: 'CHAPA',
            name: 'Chapa Pay',
            subtitle: 'Cards, Mobile Money & Telebirr',
            badge: 'Multi-Pay',
            color: 'from-emerald-500 to-teal-600',
            textColor: 'text-emerald-600 dark:text-emerald-400',
            bgColor: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-500/40',
        },
        {
            id: 'BOA',
            name: 'Bank of Abyssinia',
            subtitle: 'BOA Digital Checkout',
            badge: 'Bank',
            color: 'from-amber-500 to-yellow-600',
            textColor: 'text-amber-600 dark:text-amber-400',
            bgColor: 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-500/40',
        },
        {
            id: 'WALLET',
            name: 'EthioLuck Wallet',
            subtitle: 'Instant Account Balance',
            badge: '0% Fee',
            color: 'from-emerald-600 to-green-700',
            textColor: 'text-emerald-600 dark:text-emerald-400',
            bgColor: 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700',
        },
    ];
    return (<div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl transition-colors">
        
        {/* Header Bar */}
        <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-black text-lg">
              #{ticketNumber}
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">Ticket Payment</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[200px] sm:max-w-none">{raffleTitle}</p>
            </div>
          </div>

          <button onClick={onClose} className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors">
            ✕
          </button>
        </div>

        {/* Timer Banner */}
        {step !== 'SUCCESS' && (<div className="bg-amber-500/10 border-b border-amber-500/20 px-4 sm:px-6 py-2 flex items-center justify-between text-xs font-semibold text-amber-700 dark:text-amber-300 shrink-0">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"/>
              Ticket Reserved for:
            </span>
            <span className="font-mono font-bold text-sm tracking-widest text-amber-600 dark:text-amber-400">
              {formattedTimer}
            </span>
          </div>)}

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 sm:space-y-6">

          {/* STEP 1: Select Payment Provider */}
          {step === 'SELECT' && (<form onSubmit={handleInitiatePayment} className="space-y-5 sm:space-y-6">
              {/* Order Summary Box */}
              <div className="p-3.5 sm:p-4 bg-slate-50 dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Selected Ticket Number</span>
                  <span className="font-bold text-slate-900 dark:text-white">#{ticketNumber}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Price per Ticket</span>
                  <span className="font-bold text-slate-900 dark:text-white">{(0, utils_1.formatETB)(ticketPrice)}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-sm font-bold text-slate-900 dark:text-white">
                  <span>Total Payable Amount</span>
                  <span className="text-emerald-600 dark:text-emerald-400 text-base">{(0, utils_1.formatETB)(ticketPrice)}</span>
                </div>
              </div>

              {/* Ethiopian Phone Number Input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Ethiopian Phone Number (for USSD / SMS)
                </label>
                <div className="relative">
                  <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0912345678 or +251 9..." required className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-emerald-500 transition-colors font-mono"/>
                  <span className="absolute right-3 top-3 text-xs text-slate-400 font-semibold hidden sm:inline">
                    {(0, utils_1.formatEthiopianPhone)(phone)}
                  </span>
                </div>
              </div>

              {/* Payment Methods Grid */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  {providers.map((p) => {
                const isSelected = selectedProvider === p.id;
                return (<button key={p.id} type="button" onClick={() => setSelectedProvider(p.id)} className={`p-3 sm:p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${isSelected
                        ? `${p.bgColor} ring-2 ring-emerald-500 shadow-md`
                        : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-emerald-500/50'}`}>
                        <div className="flex justify-between items-center">
                          <span className={`text-sm font-black ${p.textColor}`}>{p.name}</span>
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {p.badge}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          {p.subtitle}
                        </span>
                      </button>);
            })}
                </div>
              </div>

              {errorMessage && (<div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-600 dark:text-red-400 text-xs font-medium">
                  {errorMessage}
                </div>)}

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 sm:gap-3">
                <button type="button" onClick={onClose} className="w-full sm:w-auto px-5 py-3 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                  Cancel
                </button>
                <button type="submit" disabled={timeLeft === 0} className="w-full sm:w-auto px-6 py-3 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black text-sm rounded-xl shadow-lg shadow-emerald-500/20 transition-all">
                  Pay {(0, utils_1.formatETB)(ticketPrice)} Now →
                </button>
              </div>
            </form>)}

          {/* STEP 2: Processing / USSD Notification */}
          {step === 'PROCESSING' && (<div className="py-8 text-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-500 animate-spin">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
              </div>

              <div className="space-y-2">
                <h4 className="text-xl font-black text-slate-900 dark:text-white">
                  Processing Payment via {selectedProvider}...
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  USSD Push notification sent to <strong className="text-slate-900 dark:text-white font-mono">{(0, utils_1.formatEthiopianPhone)(phone)}</strong>. Please approve on your phone to complete ticket purchase.
                </p>
              </div>

              <div className="p-4 bg-slate-100 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-600 dark:text-slate-400 space-y-1">
                <div>Reference ID: <span className="text-amber-600 dark:text-amber-400 font-bold">{paymentRef}</span></div>
                <div>Status: <span className="text-emerald-500 font-bold animate-pulse">Awaiting Approval...</span></div>
              </div>

              <button type="button" onClick={() => setStep('SUCCESS')} className="px-4 py-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold rounded-xl hover:bg-emerald-500/20 transition-colors">
                Instant Demo Approval (Test Only)
              </button>
            </div>)}

          {/* STEP 3: Payment Success Receipt */}
          {step === 'SUCCESS' && (<div className="space-y-6 text-center py-2 animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-500 border border-emerald-500/40 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
                </svg>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
                  Payment Verified & Ticket Issued
                </span>
                <h4 className="text-2xl font-black text-slate-900 dark:text-white pt-2">
                  Congratulations!
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Your ticket has been confirmed on the EthioLuck Provably Fair Ledger.
                </p>
              </div>

              {/* Printable Ticket Receipt Card */}
              <div className="p-6 bg-slate-50 dark:bg-slate-950 border border-emerald-500/30 rounded-2xl text-left space-y-4 shadow-inner relative overflow-hidden">
                <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400">Digital Ticket Serial</span>
                    <div className="text-sm font-mono font-bold text-slate-900 dark:text-white">{ticketSerial}</div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Ticket Number</span>
                    <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">#{ticketNumber}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block">Raffle:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{raffleTitle}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Paid Amount:</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400">{(0, utils_1.formatETB)(ticketPrice)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Payment Method:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{selectedProvider}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Transaction Ref:</span>
                    <span className="font-mono text-slate-800 dark:text-slate-200 font-medium">{paymentRef}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-[11px] text-slate-500">
                  <span>Status: <strong className="text-emerald-500">CONFIRMED (Provably Fair)</strong></span>
                  <span>Draw Date: <strong>Dec 31, 2026</strong></span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button type="button" onClick={() => window.print()} className="w-full py-3 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold text-xs rounded-xl transition-all">
                  Print / Save Ticket
                </button>
                <button type="button" onClick={onClose} className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all">
                  Done
                </button>
              </div>
            </div>)}

        </div>
      </div>
    </div>);
}
//# sourceMappingURL=TicketCheckoutModal.js.map