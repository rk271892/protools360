import React, { useState, useEffect, useMemo } from 'react';
import {
  Calculator, Binary, Dna, Calendar, RefreshCcw, Ruler, BadgeDollarSign,
  History, Moon, Sun, Menu, X, Divide, Minus, Plus, Equal, Delete,
  ArrowRightLeft, Percent, ShoppingCart, TrendingUp, HeartPulse,
  Search, Grid, Clock, ChevronRight, Hash, Layers, FunctionSquare,
  Zap, Activity, Square, Pi, Radical, Superscript, Subscript,
  ChevronLeft, RotateCcw, SquareFunction, Sigma,
  DollarSign, Calculator as CalcIcon, TrendingDown, Target,
  Volume2, VolumeX, CalendarCheck, Globe, HashIcon, BarChart3,
  Triangle, Box, Circle, Hexagon, Shapes, Code, Variable,
  BookOpen, Star, Archive, Palette, Mic, MicOff, Volume, VolumeOff,
  Sparkles, CheckCircle, Home, Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Utility: Safe Math Execution ---
const safeEval = (equation) => {
  try {
    const sanitized = equation
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/[^-()\d/*+.]/g, '');
    return new Function(`return ${sanitized}`)();
  } catch { return 'Error'; }
};

// --- Shared Components ---

const InputGroup = ({ label, value, onChange, type = "number", suffix = "" }) => (
  <div className="space-y-1">
    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-1">{label}</label>
    <div className="relative">
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border-none text-sm font-bold focus:ring-2 focus:ring-blue-500 transition-all outline-none"
      />
      {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-xs">{suffix}</span>}
    </div>
  </div>
);

const CalcButton = ({ children, onClick, variant = 'default', className = '' }) => {
  const styles = {
    default: 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700',
    primary: 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 hover:bg-blue-700',
    operator: 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-bold hover:bg-blue-100',
    danger: 'bg-red-500 text-white hover:bg-red-600'
  };
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`p-3 rounded-xl text-base font-bold flex items-center justify-center transition-all ${styles[variant]} ${className}`}
    >
      {children}
    </motion.button>
  );
};

// --- CALCULATOR MODULES ---

const StandardCalc = () => {
  const [display, setDisplay] = useState('0');
  const [eq, setEq] = useState('');

  const handleNum = (n) => setDisplay(d => d === '0' ? n : d + n);
  const handleOp = (o) => { setEq(display + ' ' + o + ' '); setDisplay('0'); };
  const solve = () => {
    const res = safeEval(eq + display);
    setDisplay(String(res));
    setEq('');
  };

  return (
    <div className="max-w-sm sm:max-w-md mx-auto space-y-4">
      <div className="bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 rounded-2xl sm:rounded-3xl text-right border border-slate-200 dark:border-slate-800">
        <div className="text-slate-400 text-xs sm:text-sm h-4 sm:h-5 mb-1 truncate">{eq}</div>
        <div className="text-2xl sm:text-4xl font-black truncate">{display}</div>
      </div>
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        <CalcButton variant="danger" onClick={() => { setDisplay('0'); setEq(''); }}>AC</CalcButton>
        <CalcButton variant="operator" onClick={() => handleOp('÷')}><Divide size={20} /></CalcButton>
        <CalcButton variant="operator" onClick={() => handleOp('×')}>×</CalcButton>
        <CalcButton variant="operator" onClick={() => setDisplay(d => d.slice(0, -1) || '0')}><Delete size={20} /></CalcButton>
        {[7, 8, 9].map(n => <CalcButton key={n} onClick={() => handleNum(String(n))}>{n}</CalcButton>)}
        <CalcButton variant="operator" onClick={() => handleOp('-')}><Minus size={20} /></CalcButton>
        {[4, 5, 6].map(n => <CalcButton key={n} onClick={() => handleNum(String(n))}>{n}</CalcButton>)}
        <CalcButton variant="operator" onClick={() => handleOp('+')}><Plus size={20} /></CalcButton>
        {[1, 2, 3].map(n => <CalcButton key={n} onClick={() => handleNum(String(n))}>{n}</CalcButton>)}
        <CalcButton variant="primary" className="row-span-2" onClick={solve}><Equal size={24} /></CalcButton>
        <CalcButton className="col-span-2" onClick={() => handleNum('0')}>0</CalcButton>
        <CalcButton onClick={() => handleNum('.')}>.</CalcButton>
      </div>
    </div>
  );
};

const ScientificCalc = () => {
  const [display, setDisplay] = useState('0');
  const [eq, setEq] = useState('');
  const [memory, setMemory] = useState(0);
  const [degMode, setDegMode] = useState(true); // true for degrees, false for radians

  const handleNum = (n) => setDisplay(d => d === '0' ? n : d + n);
  const handleOp = (o) => { setEq(display + ' ' + o + ' '); setDisplay('0'); };

  const handleFunction = (func) => {
    const val = parseFloat(display);
    let result = 0;

    try {
      switch (func) {
        case 'sin':
          result = Math.sin(degMode ? (val * Math.PI / 180) : val);
          break;
        case 'cos':
          result = Math.cos(degMode ? (val * Math.PI / 180) : val);
          break;
        case 'tan':
          result = Math.tan(degMode ? (val * Math.PI / 180) : val);
          break;
        case 'asin':
          result = degMode ? Math.asin(val) * 180 / Math.PI : Math.asin(val);
          break;
        case 'acos':
          result = degMode ? Math.acos(val) * 180 / Math.PI : Math.acos(val);
          break;
        case 'atan':
          result = degMode ? Math.atan(val) * 180 / Math.PI : Math.atan(val);
          break;
        case 'log':
          result = Math.log10(val);
          break;
        case 'ln':
          result = Math.log(val);
          break;
        case 'sqrt':
          result = Math.sqrt(val);
          break;
        case 'cbrt':
          result = Math.cbrt(val);
          break;
        case 'square':
          result = val * val;
          break;
        case 'cube':
          result = val * val * val;
          break;
        case '1/x':
          result = 1 / val;
          break;
        case 'exp':
          result = Math.exp(val);
          break;
        case '10^x':
          result = Math.pow(10, val);
          break;
        case 'pi':
          result = Math.PI;
          break;
        case 'e':
          result = Math.E;
          break;
        default:
          result = val;
      }
      setDisplay(String(result));
    } catch (error) {
      setDisplay('Error');
    }
  };

  const solve = () => {
    try {
      const result = safeEval(eq + display);
      setDisplay(String(result));
      setEq('');
    } catch {
      setDisplay('Error');
    }
  };

  const handleMemory = (action) => {
    const val = parseFloat(display) || 0;
    switch (action) {
      case 'MC': setMemory(0); break;
      case 'MR': setDisplay(String(memory)); break;
      case 'MS': setMemory(val); break;
      case 'M+': setMemory(memory + val); break;
      case 'M-': setMemory(memory - val); break;
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4 px-2 sm:px-0">
      {/* Display */}
      <div className="bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 rounded-2xl sm:rounded-3xl text-right border border-slate-200 dark:border-slate-800">
        <div className="text-slate-400 text-xs sm:text-sm h-4 sm:h-5 mb-1 flex justify-between flex-wrap">
          <span className="text-xs">
            {degMode ? 'DEG' : 'RAD'} | M={memory !== 0 ? memory.toFixed(2) : '0'}
          </span>
          <span className="truncate max-w-48">{eq}</span>
        </div>
        <div className="text-2xl sm:text-4xl font-black truncate">{display}</div>
      </div>

      {/* Function Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
        {/* Row 1: Memory functions */}
        <CalcButton onClick={() => handleMemory('MC')} className="text-xs">MC</CalcButton>
        <CalcButton onClick={() => handleMemory('MR')} className="text-xs">MR</CalcButton>
        <CalcButton onClick={() => handleMemory('MS')} className="text-xs">MS</CalcButton>
        <CalcButton onClick={() => handleMemory('M+')} className="text-xs">M+</CalcButton>

        {/* Row 2: Trig functions */}
        <CalcButton variant="operator" onClick={() => handleFunction('sin')} className="text-xs">sin</CalcButton>
        <CalcButton variant="operator" onClick={() => handleFunction('cos')} className="text-xs">cos</CalcButton>
        <CalcButton variant="operator" onClick={() => handleFunction('tan')} className="text-xs">tan</CalcButton>
        <CalcButton variant="operator" onClick={() => setDegMode(!degMode)} className="text-xs">
          {degMode ? 'RAD' : 'DEG'}
        </CalcButton>

        {/* Row 3: Inverse trig */}
        <CalcButton variant="operator" onClick={() => handleFunction('asin')} className="text-xs">sin⁻¹</CalcButton>
        <CalcButton variant="operator" onClick={() => handleFunction('acos')} className="text-xs">cos⁻¹</CalcButton>
        <CalcButton variant="operator" onClick={() => handleFunction('atan')} className="text-xs">tan⁻¹</CalcButton>
        <CalcButton variant="operator" onClick={() => handleOp('^')} className="text-xs">xʸ</CalcButton>

        {/* Row 4: Log functions */}
        <CalcButton variant="operator" onClick={() => handleFunction('log')} className="text-xs">log₁₀</CalcButton>
        <CalcButton variant="operator" onClick={() => handleFunction('ln')} className="text-xs">ln</CalcButton>
        <CalcButton variant="operator" onClick={() => handleFunction('exp')} className="text-xs">eˣ</CalcButton>
        <CalcButton variant="operator" onClick={() => handleFunction('10^x')} className="text-xs">10ˣ</CalcButton>

        {/* Row 5: Roots and powers */}
        <CalcButton variant="operator" onClick={() => handleFunction('sqrt')} className="text-xs">√</CalcButton>
        <CalcButton variant="operator" onClick={() => handleFunction('cbrt')} className="text-xs">³√</CalcButton>
        <CalcButton variant="operator" onClick={() => handleFunction('square')} className="text-xs">x²</CalcButton>
        <CalcButton variant="operator" onClick={() => handleFunction('cube')} className="text-xs">x³</CalcButton>

        {/* Row 6: Constants and reciprocal */}
        <CalcButton variant="operator" onClick={() => handleFunction('pi')} className="text-xs">π</CalcButton>
        <CalcButton variant="operator" onClick={() => handleFunction('e')} className="text-xs">e</CalcButton>
        <CalcButton variant="operator" onClick={() => handleFunction('1/x')} className="text-xs">1/x</CalcButton>
        <CalcButton variant="operator" onClick={() => handleOp('%')} className="text-xs">%</CalcButton>
      </div>

      {/* Main Calculator Grid */}
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        <CalcButton variant="danger" onClick={() => { setDisplay('0'); setEq(''); }}>AC</CalcButton>
        <CalcButton variant="operator" onClick={() => setDisplay(d => d.slice(0, -1) || '0')}><Delete size={20} /></CalcButton>
        <CalcButton variant="operator" onClick={() => handleOp('÷')}><Divide size={20} /></CalcButton>
        <CalcButton variant="operator" onClick={() => handleOp('×')}>×</CalcButton>

        {[7, 8, 9].map(n => <CalcButton key={n} onClick={() => handleNum(String(n))}>{n}</CalcButton>)}
        <CalcButton variant="operator" onClick={() => handleOp('-')}><Minus size={20} /></CalcButton>

        {[4, 5, 6].map(n => <CalcButton key={n} onClick={() => handleNum(String(n))}>{n}</CalcButton>)}
        <CalcButton variant="operator" onClick={() => handleOp('+')}><Plus size={20} /></CalcButton>

        {[1, 2, 3].map(n => <CalcButton key={n} onClick={() => handleNum(String(n))}>{n}</CalcButton>)}
        <CalcButton variant="primary" className="row-span-2" onClick={solve}><Equal size={24} /></CalcButton>

        <CalcButton className="col-span-2" onClick={() => handleNum('0')}>0</CalcButton>
        <CalcButton onClick={() => handleNum('.')}>.</CalcButton>
      </div>
    </div>
  );
};

const GSTCalc = () => {
  const [amount, setAmount] = useState(1000);
  const [rate, setRate] = useState(18);
  const [calcMode, setCalcMode] = useState('exclusive'); // exclusive or inclusive
  const [showInvoice, setShowInvoice] = useState(false);
  const [items, setItems] = useState([]);
  const [itemName, setItemName] = useState('');
  const [itemAmount, setItemAmount] = useState('');

  // Calculate based on mode
  const calculations = useMemo(() => {
    if (calcMode === 'exclusive') {
      // Add GST to amount
      const gst = (amount * rate) / 100;
      const total = parseFloat(amount) + gst;
      return {
        baseAmount: amount,
        gstAmount: gst,
        totalAmount: total,
        cgst: gst / 2,
        sgst: gst / 2,
        gstPercentage: (gst / total) * 100
      };
    } else {
      // Extract GST from amount
      const baseAmount = amount / (1 + rate / 100);
      const gst = amount - baseAmount;
      return {
        baseAmount: baseAmount,
        gstAmount: gst,
        totalAmount: amount,
        cgst: gst / 2,
        sgst: gst / 2,
        gstPercentage: (gst / amount) * 100
      };
    }
  }, [amount, rate, calcMode]);

  const gstRates = [
    { rate: 0, category: 'Exempt', color: 'bg-gray-500', examples: 'Fresh vegetables, milk' },
    { rate: 5, category: 'Essential', color: 'bg-green-500', examples: 'Sugar, tea, coffee' },
    { rate: 12, category: 'Standard', color: 'bg-blue-500', examples: 'Computers, processed food' },
    { rate: 18, category: 'Services', color: 'bg-purple-500', examples: 'IT services, restaurants' },
    { rate: 28, category: 'Luxury', color: 'bg-red-500', examples: 'Cars, tobacco, luxury items' }
  ];

  const addItem = () => {
    if (itemName && itemAmount) {
      const gst = (parseFloat(itemAmount) * rate) / 100;
      setItems([...items, {
        id: Date.now(),
        name: itemName,
        amount: parseFloat(itemAmount),
        gst: gst,
        total: parseFloat(itemAmount) + gst
      }]);
      setItemName('');
      setItemAmount('');
    }
  };

  const removeItem = (id) => {
    setItems(items.filter(item => item.id !== id));
  };

  const itemsTotal = items.reduce((acc, item) => ({
    amount: acc.amount + item.amount,
    gst: acc.gst + item.gst,
    total: acc.total + item.total
  }), { amount: 0, gst: 0, total: 0 });

  const copyInvoice = () => {
    const text = `GST INVOICE
${calcMode === 'exclusive' ? 'GST Exclusive' : 'GST Inclusive'} Calculation
GST Rate: ${rate}%

Base Amount: ₹${calculations.baseAmount.toFixed(2)}
CGST (${rate / 2}%): ₹${calculations.cgst.toFixed(2)}
SGST (${rate / 2}%): ₹${calculations.sgst.toFixed(2)}
Total GST: ₹${calculations.gstAmount.toFixed(2)}
Grand Total: ₹${calculations.totalAmount.toFixed(2)}`;
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Mode Toggle */}
      <div className="flex gap-3 p-2 bg-slate-100 dark:bg-slate-900 rounded-2xl">
        <button
          onClick={() => setCalcMode('exclusive')}
          className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all ${calcMode === 'exclusive'
            ? 'bg-purple-600 text-white shadow-lg'
            : 'text-slate-600 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
        >
          <div className="text-sm">Add GST</div>
          <div className="text-xs opacity-70">Exclusive</div>
        </button>
        <button
          onClick={() => setCalcMode('inclusive')}
          className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all ${calcMode === 'inclusive'
            ? 'bg-purple-600 text-white shadow-lg'
            : 'text-slate-600 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
        >
          <div className="text-sm">Remove GST</div>
          <div className="text-xs opacity-70">Inclusive</div>
        </button>
      </div>

      {/* Main Result Card */}
      <div className="p-8 bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500 rounded-[2.5rem] text-white shadow-2xl">
        <div className="flex justify-between items-start mb-6">
          <div>
            <p className="text-white/80 text-xs font-black uppercase tracking-widest mb-2">
              {calcMode === 'exclusive' ? 'Total Amount (Inc. GST)' : 'Base Amount (Exc. GST)'}
            </p>
            <h2 className="text-5xl font-black">
              ₹{(calcMode === 'exclusive' ? calculations.totalAmount : calculations.baseAmount).toFixed(2)}
            </h2>
            <p className="text-white/70 mt-2">@ {rate}% GST</p>
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={copyInvoice}
            className="p-3 bg-white/20 backdrop-blur-sm rounded-xl hover:bg-white/30 transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </motion.button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl">
            <p className="text-white/70 text-xs mb-1">Base Amount</p>
            <p className="text-xl font-black">₹{calculations.baseAmount.toFixed(2)}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl">
            <p className="text-white/70 text-xs mb-1">GST Amount</p>
            <p className="text-xl font-black text-yellow-300">₹{calculations.gstAmount.toFixed(2)}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl">
            <p className="text-white/70 text-xs mb-1">Total</p>
            <p className="text-xl font-black text-green-300">₹{calculations.totalAmount.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Visual Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Tax Composition Chart */}
        <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-black mb-6 text-center">Tax Composition</h3>
          <div className="flex items-center justify-center">
            <div className="relative w-48 h-48">
              <svg viewBox="0 0 200 200" className="transform -rotate-90">
                <circle cx="100" cy="100" r="80" fill="none" stroke="#e2e8f0" strokeWidth="40" className="dark:stroke-slate-800" />
                <circle
                  cx="100"
                  cy="100"
                  r="80"
                  fill="none"
                  stroke="#8b5cf6"
                  strokeWidth="40"
                  strokeDasharray={`${(calculations.baseAmount / calculations.totalAmount) * 502.4} 502.4`}
                  className="transition-all duration-1000"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="80"
                  fill="none"
                  stroke="#ec4899"
                  strokeWidth="40"
                  strokeDasharray={`${(calculations.gstAmount / calculations.totalAmount) * 502.4} 502.4`}
                  strokeDashoffset={`-${(calculations.baseAmount / calculations.totalAmount) * 502.4}`}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <p className="text-2xl font-black">{rate}%</p>
                <p className="text-xs text-slate-500">GST Rate</p>
              </div>
            </div>
          </div>
          <div className="flex justify-center gap-6 mt-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-purple-600"></div>
              <span className="text-sm">Base ({((calculations.baseAmount / calculations.totalAmount) * 100).toFixed(1)}%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-pink-600"></div>
              <span className="text-sm">GST ({calculations.gstPercentage.toFixed(1)}%)</span>
            </div>
          </div>
        </div>

        {/* GST Breakdown Details */}
        <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-black mb-4">Tax Breakdown</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <div>
                <p className="text-xs text-blue-600 font-bold">CGST (Central GST)</p>
                <p className="text-sm text-slate-500">{rate / 2}% of base amount</p>
              </div>
              <p className="text-xl font-black text-blue-600">₹{calculations.cgst.toFixed(2)}</p>
            </div>
            <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
              <div>
                <p className="text-xs text-green-600 font-bold">SGST (State GST)</p>
                <p className="text-sm text-slate-500">{rate / 2}% of base amount</p>
              </div>
              <p className="text-xl font-black text-green-600">₹{calculations.sgst.toFixed(2)}</p>
            </div>
            <div className="flex justify-between items-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl border-2 border-purple-200 dark:border-purple-800">
              <div>
                <p className="text-xs text-purple-600 font-bold">Total GST</p>
                <p className="text-sm text-slate-500">CGST + SGST</p>
              </div>
              <p className="text-2xl font-black text-purple-600">₹{calculations.gstAmount.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* GST Rate Categories */}
      <div>
        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1 mb-3 block">GST Rate Slabs</label>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {gstRates.map(item => (
            <motion.button
              key={item.rate}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setRate(item.rate)}
              className={`p-4 rounded-2xl font-bold transition-all text-left ${rate === item.rate
                ? 'bg-gradient-to-br from-purple-600 to-pink-600 text-white shadow-lg scale-105'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
            >
              <div className="text-2xl font-black mb-1">{item.rate}%</div>
              <div className="text-xs opacity-80 mb-2">{item.category}</div>
              <div className="text-[10px] opacity-60 line-clamp-2">{item.examples}</div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Invoice Preview */}
      <button
        onClick={() => setShowInvoice(!showInvoice)}
        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4 rounded-2xl font-bold hover:from-purple-700 hover:to-pink-700 transition-all flex items-center justify-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        {showInvoice ? 'Hide' : 'Show'} Invoice Preview
      </button>

      {showInvoice && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-white dark:bg-slate-900 p-8 rounded-3xl border-2 border-slate-200 dark:border-slate-800 shadow-xl"
        >
          <div className="border-b-2 border-slate-200 dark:border-slate-700 pb-6 mb-6">
            <h2 className="text-3xl font-black mb-2">TAX INVOICE</h2>
            <p className="text-sm text-slate-500">Invoice #INV-{Date.now().toString().slice(-6)}</p>
            <p className="text-sm text-slate-500">Date: {new Date().toLocaleDateString()}</p>
          </div>

          <div className="space-y-4 mb-6">
            <div className="flex justify-between py-3 border-b border-slate-200 dark:border-slate-700">
              <span className="font-bold">Description</span>
              <span className="font-bold">Amount</span>
            </div>
            <div className="flex justify-between">
              <span>Base Amount ({calcMode === 'exclusive' ? 'Excluding' : 'Including'} GST)</span>
              <span className="font-bold">₹{calculations.baseAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-blue-600">
              <span>CGST @ {rate / 2}%</span>
              <span className="font-bold">₹{calculations.cgst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-green-600">
              <span>SGST @ {rate / 2}%</span>
              <span className="font-bold">₹{calculations.sgst.toFixed(2)}</span>
            </div>
          </div>

          <div className="border-t-2 border-slate-300 dark:border-slate-600 pt-4">
            <div className="flex justify-between items-center">
              <span className="text-xl font-black">Grand Total</span>
              <span className="text-3xl font-black text-purple-600">₹{calculations.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs text-slate-500">
            <p><strong>Note:</strong> This is a sample invoice for calculation purposes only.</p>
            <p className="mt-1">GST Rate: {rate}% | CGST: {rate / 2}% | SGST: {rate / 2}%</p>
          </div>
        </motion.div>
      )}

      {/* Input Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputGroup
          label={calcMode === 'exclusive' ? 'Net Amount (Excluding GST)' : 'Gross Amount (Including GST)'}
          value={amount}
          onChange={setAmount}
          suffix="₹"
        />
        <InputGroup label="GST Rate" value={rate} onChange={setRate} suffix="%" min="0" max="28" />
      </div>

      {/* Quick Calculation Examples */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-6 rounded-3xl border border-purple-200 dark:border-purple-800">
        <h4 className="font-bold mb-3 text-sm flex items-center gap-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          Quick Examples
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <button onClick={() => setAmount(1000)} className="p-3 bg-white dark:bg-slate-900 rounded-xl text-sm font-bold hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-all">₹1,000</button>
          <button onClick={() => setAmount(5000)} className="p-3 bg-white dark:bg-slate-900 rounded-xl text-sm font-bold hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-all">₹5,000</button>
          <button onClick={() => setAmount(10000)} className="p-3 bg-white dark:bg-slate-900 rounded-xl text-sm font-bold hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-all">₹10,000</button>
          <button onClick={() => setAmount(50000)} className="p-3 bg-white dark:bg-slate-900 rounded-xl text-sm font-bold hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-all">₹50,000</button>
        </div>
      </div>

      {/* Info Section */}
      <div className="text-center text-xs text-slate-500 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl">
        <p><strong>CGST:</strong> Central GST (collected by Central Government)</p>
        <p><strong>SGST:</strong> State GST (collected by State Government)</p>
        <p className="mt-2">Total GST = CGST + SGST = {rate}%</p>
      </div>
    </div>
  );
};

const UnitConv = () => {
  const [value, setValue] = useState(1);
  const [type, setType] = useState('Length');
  const [from, setFrom] = useState('Meters');
  const [to, setTo] = useState('Kilometers');

  const conversions = {
    Length: {
      Meters: 1,
      Kilometers: 0.001,
      Miles: 0.000621371,
      Feet: 3.28084,
      Inches: 39.3701,
      Centimeters: 100,
      Millimeters: 1000,
      Yards: 1.09361,
      NauticalMiles: 0.000539957
    },
    Weight: {
      Kilograms: 1,
      Grams: 1000,
      Pounds: 2.20462,
      Ounces: 35.274,
      Tons: 0.001,
      Stone: 0.157473,
      Carats: 5000
    },
    Temperature: {
      Celsius: 'C',
      Fahrenheit: 'F',
      Kelvin: 'K'
    }
  };

  const getResult = () => {
    if (type === 'Temperature') {
      let celsius = value;
      if (from === 'Fahrenheit') celsius = (value - 32) * 5 / 9;
      if (from === 'Kelvin') celsius = value - 273.15;

      if (to === 'Celsius') return celsius.toFixed(2);
      if (to === 'Fahrenheit') return (celsius * 9 / 5 + 32).toFixed(2);
      if (to === 'Kelvin') return (celsius + 273.15).toFixed(2);
      return celsius.toFixed(2);
    }
    const baseValue = value / conversions[type][from];
    return (baseValue * conversions[type][to]).toFixed(6);
  };

  const result = parseFloat(getResult());
  const conversionRate = type === 'Temperature' ? null : conversions[type][to] / conversions[type][from];

  const commonConversions = {
    Length: [
      { from: 'Meters', to: 'Feet', factor: 3.28084 },
      { from: 'Kilometers', to: 'Miles', factor: 0.621371 },
      { from: 'Inches', to: 'Centimeters', factor: 2.54 }
    ],
    Weight: [
      { from: 'Kilograms', to: 'Pounds', factor: 2.20462 },
      { from: 'Grams', to: 'Ounces', factor: 0.035274 },
      { from: 'Pounds', to: 'Stone', factor: 0.0714286 }
    ]
  };

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div className="p-8 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-[2.5rem] text-center text-white">
        <p className="text-xs font-black uppercase tracking-widest mb-2">Conversion Result</p>
        <h2 className="text-4xl font-black">{result.toLocaleString()}</h2>
        <p className="mt-1 font-medium">{to}</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-500 uppercase">Input Value</p>
          <p className="text-2xl font-black text-slate-700 dark:text-slate-300">{value}</p>
          <p className="text-sm text-slate-500">{from}</p>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-3xl border border-blue-100 dark:border-blue-800">
          <p className="text-xs font-bold text-blue-600 uppercase">Converted Value</p>
          <p className="text-2xl font-black text-blue-700 dark:text-blue-400">{result.toLocaleString()}</p>
          <p className="text-sm text-blue-500">{to}</p>
        </div>
      </div>

      {type !== 'Temperature' && (
        <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-black mb-4 text-center">Conversion Details</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400">Conversion Rate</span>
              <span className="font-bold text-purple-600">1 {from} = {conversionRate?.toFixed(6)} {to}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400">Inverse Rate</span>
              <span className="font-bold text-green-600">1 {to} = {(1 / conversionRate)?.toFixed(6)} {from}</span>
            </div>
            <div className="border-t border-slate-200 dark:border-slate-700 pt-3">
              <p className="text-sm text-slate-500 text-center">
                Formula: {value} × {conversionRate?.toFixed(6)} = {result.toFixed(6)}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
        {Object.keys(conversions).map(t => (
          <button
            key={t}
            onClick={() => {
              setType(t);
              const units = Object.keys(conversions[t]);
              setFrom(units[0]);
              setTo(units[1]);
            }}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${type === t ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
          >
            {t}
          </button>
        ))}
      </div>

      {commonConversions[type] && (
        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1 mb-3 block">Common Conversions</label>
          <div className="grid grid-cols-1 gap-2">
            {commonConversions[type].map((conv, index) => (
              <button
                key={index}
                onClick={() => {
                  setFrom(conv.from);
                  setTo(conv.to);
                }}
                className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold text-left hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
              >
                <div className="text-sm">{conv.from} → {conv.to}</div>
                <div className="text-xs text-slate-500 mt-1">1 {conv.from} = {conv.factor.toFixed(4)} {conv.to}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">From</label>
          <div className="flex gap-2">
            <input
              type="number"
              value={value}
              onChange={e => setValue(parseFloat(e.target.value) || 0)}
              className="flex-1 bg-white dark:bg-slate-900 p-4 rounded-2xl border-none text-lg font-bold focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <select
              value={from}
              onChange={e => setFrom(e.target.value)}
              className="bg-white dark:bg-slate-900 px-4 py-4 rounded-2xl border-none text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {Object.keys(conversions[type]).map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>

        <div className="flex justify-center">
          <button
            onClick={() => {
              const temp = from;
              setFrom(to);
              setTo(temp);
              setValue(result);
            }}
            className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-all"
          >
            <ArrowRightLeft size={20} />
          </button>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">To</label>
          <div className="flex gap-2">
            <div className="flex-1 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-2xl border border-blue-200 dark:border-blue-800">
              <div className="text-2xl font-black text-blue-600">{result.toLocaleString()}</div>
            </div>
            <select
              value={to}
              onChange={e => setTo(e.target.value)}
              className="bg-white dark:bg-slate-900 px-4 py-4 rounded-2xl border-none text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {Object.keys(conversions[type]).map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

const DiscountCalc = () => {
  const [price, setPrice] = useState(1000);
  const [discount, setDiscount] = useState(10);
  const [additionalDiscount, setAdditionalDiscount] = useState(0);

  // Convert to numbers and calculate
  const priceNum = parseFloat(price) || 0;
  const discountNum = parseFloat(discount) || 0;
  const additionalDiscountNum = parseFloat(additionalDiscount) || 0;

  const savings = (priceNum * discountNum) / 100;
  const final = priceNum - savings;
  const additionalSavings = (final * additionalDiscountNum) / 100;
  const finalAfterAdditional = final - additionalSavings;
  const totalSavings = savings + additionalSavings;
  const totalSavingsPercent = ((totalSavings / priceNum) * 100);

  const discountPresets = [
    { label: '10% Off', value: 10 },
    { label: '20% Off', value: 20 },
    { label: '30% Off', value: 30 },
    { label: '50% Off', value: 50 },
    { label: '70% Off', value: 70 }
  ];

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div className="p-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-[2.5rem] text-center text-white">
        <p className="text-xs font-black uppercase tracking-widest mb-2">Final Price</p>
        <h2 className="text-4xl font-black">₹{finalAfterAdditional.toFixed(2)}</h2>
        <p className="mt-1 font-medium">You save ₹{totalSavings.toFixed(2)} ({totalSavingsPercent.toFixed(1)}%)</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-500 uppercase">Original Price</p>
          <p className="text-2xl font-black text-slate-700 dark:text-slate-300">₹{priceNum.toFixed(2)}</p>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-3xl border border-green-100 dark:border-green-800">
          <p className="text-xs font-bold text-green-600 uppercase">Total Savings</p>
          <p className="text-2xl font-black text-green-700 dark:text-green-400">₹{totalSavings.toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
        <h3 className="text-lg font-black mb-4 text-center">Discount Breakdown</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-slate-600 dark:text-slate-400">First Discount ({discount}%)</span>
            <span className="font-bold text-blue-600">-₹{savings.toFixed(2)}</span>
          </div>
          {additionalDiscount > 0 && (
            <div className="flex justify-between items-center">
              <span className="text-slate-600 dark:text-slate-400">Additional Discount ({additionalDiscount}%)</span>
              <span className="font-bold text-orange-600">-₹{additionalSavings.toFixed(2)}</span>
            </div>
          )}
          <div className="border-t border-slate-200 dark:border-slate-700 pt-3 flex justify-between items-center">
            <span className="font-bold text-slate-700 dark:text-slate-300">Price After First Discount</span>
            <span className="font-bold text-slate-600">₹{final.toFixed(2)}</span>
          </div>
          <div className="border-t border-slate-200 dark:border-slate-700 pt-3 flex justify-between items-center">
            <span className="font-bold text-green-600">Final Price</span>
            <span className="font-bold text-green-600">₹{finalAfterAdditional.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1 mb-3 block">Quick Discounts</label>
        <div className="grid grid-cols-5 gap-2">
          {discountPresets.map(preset => (
            <button
              key={preset.value}
              onClick={() => setDiscount(preset.value)}
              className={`p-3 rounded-xl font-bold transition-all text-center ${discount === preset.value
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
            >
              <div className="text-sm">{preset.value}%</div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <InputGroup label="Original Price" value={price} onChange={setPrice} suffix="₹" />
        <InputGroup label="First Discount" value={discount} onChange={setDiscount} suffix="%" />
        <InputGroup label="Additional Discount" value={additionalDiscount} onChange={setAdditionalDiscount} suffix="%" />
      </div>

      <div className="text-center text-xs text-slate-500 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl">
        <p>💡 <strong>Tip:</strong> Many stores offer additional discounts on already discounted items</p>
        <p className="mt-1">Use the additional discount field for such scenarios</p>
      </div>
    </div>
  );
};

const SIPCalc = () => {
  const [monthly, setMonthly] = useState(5000);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(10);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [showComparison, setShowComparison] = useState(false);

  const i = rate / 12 / 100;
  const months = years * 12;
  const totalValue = monthly * ((Math.pow(1 + i, months) - 1) / i) * (1 + i);
  const invested = monthly * months;
  const returns = totalValue - invested;
  const returnPercentage = (returns / invested) * 100;

  // Year-by-year breakdown
  const yearlyBreakdown = useMemo(() => {
    const breakdown = [];
    for (let year = 1; year <= years; year++) {
      const m = year * 12;
      const value = monthly * ((Math.pow(1 + i, m) - 1) / i) * (1 + i);
      const inv = monthly * m;
      breakdown.push({
        year,
        invested: inv,
        value: value,
        returns: value - inv
      });
    }
    return breakdown;
  }, [monthly, rate, years]);

  // Comparison scenarios
  const scenarios = useMemo(() => [
    { label: 'Conservative (8%)', rate: 8, value: monthly * ((Math.pow(1 + (8 / 12 / 100), months) - 1) / (8 / 12 / 100)) * (1 + (8 / 12 / 100)) },
    { label: 'Moderate (12%)', rate: 12, value: totalValue },
    { label: 'Aggressive (15%)', rate: 15, value: monthly * ((Math.pow(1 + (15 / 12 / 100), months) - 1) / (15 / 12 / 100)) * (1 + (15 / 12 / 100)) },
  ], [monthly, months, totalValue]);

  const copyResults = () => {
    const text = `SIP Investment Analysis
Monthly Investment: ₹${monthly.toLocaleString()}
Duration: ${years} years
Expected Return: ${rate}% p.a.
Total Invested: ₹${invested.toLocaleString()}
Estimated Returns: ₹${Math.round(returns).toLocaleString()}
Final Value: ₹${Math.round(totalValue).toLocaleString()}
Return Percentage: ${returnPercentage.toFixed(2)}%`;
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Main Result Card */}
      <div className="p-8 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-[2.5rem] text-white shadow-2xl">
        <div className="flex justify-between items-start mb-6">
          <div>
            <p className="text-white/80 text-xs font-black uppercase tracking-widest mb-2">Estimated Wealth</p>
            <h2 className="text-5xl font-black">₹{Math.round(totalValue).toLocaleString()}</h2>
            <p className="text-white/70 mt-2">in {years} years</p>
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={copyResults}
            className="p-3 bg-white/20 backdrop-blur-sm rounded-xl hover:bg-white/30 transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </motion.button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl">
            <p className="text-white/70 text-xs mb-1">Invested</p>
            <p className="text-xl font-black">₹{invested.toLocaleString()}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl">
            <p className="text-white/70 text-xs mb-1">Returns</p>
            <p className="text-xl font-black text-green-300">₹{Math.round(returns).toLocaleString()}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl">
            <p className="text-white/70 text-xs mb-1">Gain</p>
            <p className="text-xl font-black text-yellow-300">{returnPercentage.toFixed(1)}%</p>
          </div>
        </div>
      </div>

      {/* Visual Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-black mb-6 text-center">Investment Composition</h3>
          <div className="flex items-center justify-center">
            <div className="relative w-48 h-48">
              <svg viewBox="0 0 200 200" className="transform -rotate-90">
                <circle cx="100" cy="100" r="80" fill="none" stroke="#e2e8f0" strokeWidth="40" className="dark:stroke-slate-800" />
                <circle
                  cx="100"
                  cy="100"
                  r="80"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="40"
                  strokeDasharray={`${(invested / totalValue) * 502.4} 502.4`}
                  className="transition-all duration-1000"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="80"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="40"
                  strokeDasharray={`${(returns / totalValue) * 502.4} 502.4`}
                  strokeDashoffset={`-${(invested / totalValue) * 502.4}`}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <p className="text-2xl font-black">{((returns / totalValue) * 100).toFixed(0)}%</p>
                <p className="text-xs text-slate-500">Returns</p>
              </div>
            </div>
          </div>
          <div className="flex justify-center gap-6 mt-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-600"></div>
              <span className="text-sm">Invested</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-600"></div>
              <span className="text-sm">Returns</span>
            </div>
          </div>
        </div>

        {/* Key Insights */}
        <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-black mb-4">💡 Key Insights</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-sm">Monthly Contribution</p>
                <p className="text-xs text-slate-500">You'll invest ₹{monthly.toLocaleString()} every month for {years} years</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-sm">Wealth Growth</p>
                <p className="text-xs text-slate-500">Your money will grow {returnPercentage.toFixed(0)}% over the investment period</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-sm">Power of Compounding</p>
                <p className="text-xs text-slate-500">Earn returns on your returns - that's ₹{Math.round(returns).toLocaleString()}!</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Comparison Scenarios */}
      <button
        onClick={() => setShowComparison(!showComparison)}
        className="w-full bg-blue-600 text-white p-4 rounded-2xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        {showComparison ? 'Hide' : 'Show'} Return Scenarios
      </button>

      {showComparison && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800"
        >
          <h3 className="text-lg font-black mb-4">Compare Different Return Rates</h3>
          <div className="space-y-3">
            {scenarios.map((scenario, index) => (
              <div key={index} className="bg-white dark:bg-slate-900 p-4 rounded-2xl">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold">{scenario.label}</span>
                  <span className="text-2xl font-black text-blue-600">₹{Math.round(scenario.value).toLocaleString()}</span>
                </div>
                <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-1000"
                    style={{ width: `${(scenario.value / scenarios[2].value) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">Returns: ₹{Math.round(scenario.value - invested).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Year-by-Year Breakdown */}
      <button
        onClick={() => setShowBreakdown(!showBreakdown)}
        className="w-full bg-purple-600 text-white p-4 rounded-2xl font-bold hover:bg-purple-700 transition-all flex items-center justify-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        {showBreakdown ? 'Hide' : 'Show'} Year-by-Year Growth
      </button>

      {showBreakdown && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800"
        >
          <h3 className="text-lg font-black mb-6 text-center">Investment Growth Timeline</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
            {yearlyBreakdown.map((year, index) => (
              <motion.div
                key={year.year}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-700"
              >
                <div className="flex justify-between items-center mb-3">
                  <span className="font-bold text-blue-600">Year {year.year}</span>
                  <span className="text-sm text-slate-500">Age of Investment</span>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-slate-500 text-xs">Invested</p>
                    <p className="font-bold">₹{Math.round(year.invested).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-green-600 text-xs">Returns</p>
                    <p className="font-bold text-green-600">₹{Math.round(year.returns).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-purple-600 text-xs">Total Value</p>
                    <p className="font-bold text-purple-600">₹{Math.round(year.value).toLocaleString()}</p>
                  </div>
                </div>
                <div className="mt-3 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full flex">
                    <div
                      className="bg-blue-600"
                      style={{ width: `${(year.invested / year.value) * 100}%` }}
                    />
                    <div
                      className="bg-green-600"
                      style={{ width: `${(year.returns / year.value) * 100}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Input Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <InputGroup label="Monthly Investment" value={monthly} onChange={setMonthly} suffix="₹" />
        <InputGroup label="Expected Return Rate" value={rate} onChange={setRate} suffix="%" />
        <InputGroup label="Time Period" value={years} onChange={setYears} suffix="Years" />
      </div>

      {/* Quick Presets */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-6 rounded-3xl border border-blue-200 dark:border-blue-800">
        <h4 className="font-bold mb-3 text-sm">Quick Presets</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <button onClick={() => setMonthly(5000)} className="p-3 bg-white dark:bg-slate-900 rounded-xl text-sm font-bold hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all">₹5,000/mo</button>
          <button onClick={() => setMonthly(10000)} className="p-3 bg-white dark:bg-slate-900 rounded-xl text-sm font-bold hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all">₹10,000/mo</button>
          <button onClick={() => setMonthly(25000)} className="p-3 bg-white dark:bg-slate-900 rounded-xl text-sm font-bold hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all">₹25,000/mo</button>
          <button onClick={() => setMonthly(50000)} className="p-3 bg-white dark:bg-slate-900 rounded-xl text-sm font-bold hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all">₹50,000/mo</button>
        </div>
      </div>
    </div>
  );
};

const BMRCalc = () => {
  const [weight, setWeight] = useState(70);
  const [height, setHeight] = useState(175);
  const [age, setAge] = useState(25);
  const [gender, setGender] = useState('male');
  const [activityLevel, setActivityLevel] = useState('sedentary');

  const bmr = gender === 'male'
    ? (10 * weight) + (6.25 * height) - (5 * age) + 5
    : (10 * weight) + (6.25 * height) - (5 * age) - 161;

  const activityMultipliers = {
    sedentary: 1.2,      // Little or no exercise
    light: 1.375,        // Light exercise 1-3 days/week
    moderate: 1.55,      // Moderate exercise 3-5 days/week
    active: 1.725,       // Hard exercise 6-7 days/week
    very_active: 1.9     // Very hard exercise & physical job
  };

  const tdee = bmr * activityMultipliers[activityLevel];
  const weightLossCalories = tdee - 500; // 500 calorie deficit for 1kg/week loss
  const weightGainCalories = tdee + 500; // 500 calorie surplus for 1kg/week gain

  const activityLabels = {
    sedentary: 'Sedentary (Little/No Exercise)',
    light: 'Light Activity (1-3 days/week)',
    moderate: 'Moderate Activity (3-5 days/week)',
    active: 'Active (6-7 days/week)',
    very_active: 'Very Active (Physical Job/Daily Exercise)'
  };

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div className="p-10 bg-gradient-to-br from-rose-500 to-orange-500 rounded-[2.5rem] text-center text-white">
        <p className="text-xs font-black uppercase tracking-widest opacity-80 mb-2">Basal Metabolic Rate</p>
        <h2 className="text-6xl font-black">{Math.round(bmr)}</h2>
        <p className="mt-2 font-medium">Calories / Day</p>
        <p className="text-sm opacity-90 mt-1">{gender === 'male' ? 'Male' : 'Female'}</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-3xl border border-blue-100 dark:border-blue-800">
          <p className="text-xs font-bold text-blue-600 uppercase">Daily Calories (TDEE)</p>
          <p className="text-2xl font-black text-blue-700 dark:text-blue-400">{Math.round(tdee)}</p>
          <p className="text-xs text-blue-500 mt-1">{activityLabels[activityLevel]}</p>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-3xl border border-green-100 dark:border-green-800">
          <p className="text-xs font-bold text-green-600 uppercase">Weekly Goal Calories</p>
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-red-500">Weight Loss</span>
              <span className="font-bold text-red-600">{Math.round(weightLossCalories)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-green-500">Weight Gain</span>
              <span className="font-bold text-green-600">{Math.round(weightGainCalories)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
        <h3 className="text-lg font-black mb-4 text-center">Calorie Breakdown</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-slate-600 dark:text-slate-400">BMR (Basal)</span>
            <span className="font-bold text-rose-600">{Math.round(bmr)} cal</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-600 dark:text-slate-400">Activity Multiplier</span>
            <span className="font-bold text-blue-600">{activityMultipliers[activityLevel]}x</span>
          </div>
          <div className="border-t border-slate-200 dark:border-slate-700 pt-3 flex justify-between items-center">
            <span className="font-bold text-slate-700 dark:text-slate-300">Total Daily Energy (TDEE)</span>
            <span className="font-bold text-blue-600">{Math.round(tdee)} cal</span>
          </div>
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1 mb-3 block">Activity Level</label>
        <div className="grid grid-cols-1 gap-2">
          {Object.entries(activityLabels).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setActivityLevel(key)}
              className={`p-3 rounded-xl font-bold transition-all text-left ${activityLevel === key
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
            >
              <div className="text-sm">{label}</div>
              <div className="text-xs opacity-80 mt-1">{activityMultipliers[key]}x multiplier</div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setGender('male')} className={`flex-1 p-3 rounded-2xl font-bold transition-all ${gender === 'male' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>Male</button>
        <button onClick={() => setGender('female')} className={`flex-1 p-3 rounded-2xl font-bold transition-all ${gender === 'female' ? 'bg-pink-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>Female</button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <InputGroup label="Weight" value={weight} onChange={setWeight} suffix="kg" />
        <InputGroup label="Height" value={height} onChange={setHeight} suffix="cm" />
        <InputGroup label="Age" value={age} onChange={setAge} />
      </div>

      <div className="text-center text-xs text-slate-500 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl">
        <p><strong>BMR:</strong> Calories needed at rest</p>
        <p><strong>TDEE:</strong> Total Daily Energy Expenditure (includes activity)</p>
        <p className="mt-2">Weight loss: 500 cal deficit = ~1kg/month | Weight gain: 500 cal surplus = ~1kg/month</p>
      </div>
    </div>
  );
};

const DateCalc = () => {
  const [d1, setD1] = useState('');
  const [d2, setD2] = useState('');

  const diff = useMemo(() => {
    if (!d1 || !d2) return null;
    const start = new Date(d1);
    const end = new Date(d2);
    const ms = Math.abs(end - start);
    return Math.ceil(ms / (1000 * 60 * 60 * 24));
  }, [d1, d2]);

  return (
    <div className="space-y-6 max-w-md mx-auto">
      <div className="grid grid-cols-2 gap-4">
        <InputGroup label="Start Date" type="date" value={d1} onChange={setD1} />
        <InputGroup label="End Date" type="date" value={d2} onChange={setD2} />
      </div>
      {diff !== null && (
        <div className="p-10 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-[2.5rem] text-center">
          <p className="text-indigo-600 dark:text-indigo-400 font-bold uppercase text-xs tracking-widest mb-2">Total Difference</p>
          <h2 className="text-6xl font-black text-indigo-700 dark:text-indigo-300">{diff}</h2>
          <p className="text-indigo-500 font-medium">Days</p>
        </div>
      )}
    </div>
  );
};

const CurrencyCalc = () => {
  const [amount, setAmount] = useState(1000);
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('INR');
  const [rates, setRates] = useState({ USD: 1, INR: 83.5, EUR: 0.85, GBP: 0.73, JPY: 110.0 });
  const [loading, setLoading] = useState(false);

  // Simulate API call for live rates
  const fetchRates = async () => {
    setLoading(true);
    // In a real app, you'd call a currency API here
    setTimeout(() => {
      setRates({
        USD: 1,
        INR: 83.50,
        EUR: 0.85,
        GBP: 0.73,
        JPY: 110.0,
        AUD: 1.35,
        CAD: 1.25,
        CHF: 0.92,
        CNY: 6.45,
        KRW: 1180.0
      });
      setLoading(false);
    }, 1000);
  };

  useEffect(() => {
    fetchRates();
  }, []);

  const convert = () => {
    const baseAmount = amount / rates[fromCurrency];
    return (baseAmount * rates[toCurrency]).toFixed(2);
  };

  const currencies = Object.keys(rates);

  return (
    <div className="space-y-6 max-w-md mx-auto">
      <div className="p-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-[2.5rem] text-center text-white">
        <p className="text-xs font-black uppercase tracking-widest mb-2">Converted Amount</p>
        <h2 className="text-4xl font-black">{convert()}</h2>
        <p className="mt-1 font-medium">{toCurrency}</p>
      </div>

      <InputGroup label="Amount" value={amount} onChange={setAmount} suffix={fromCurrency} />

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1 mb-2 block">From</label>
          <select
            value={fromCurrency}
            onChange={(e) => setFromCurrency(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border-none text-lg font-bold focus:ring-2 focus:ring-blue-500 outline-none"
          >
            {currencies.map(curr => (
              <option key={curr} value={curr}>{curr}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1 mb-2 block">To</label>
          <select
            value={toCurrency}
            onChange={(e) => setToCurrency(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border-none text-lg font-bold focus:ring-2 focus:ring-blue-500 outline-none"
          >
            {currencies.map(curr => (
              <option key={curr} value={curr}>{curr}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={fetchRates}
          disabled={loading}
          className="flex-1 bg-blue-600 text-white p-4 rounded-2xl font-bold hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Updating...' : 'Refresh Rates'}
        </button>
        <button
          onClick={() => { setFromCurrency(toCurrency); setToCurrency(fromCurrency); }}
          className="p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700"
        >
          <ArrowRightLeft size={20} />
        </button>
      </div>

      <div className="text-center text-xs text-slate-500">
        Rates are for demonstration. Use a real API for live rates.
      </div>
    </div>
  );
};

const LoanCalc = () => {
  const [loanAmount, setLoanAmount] = useState(500000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [loanTerm, setLoanTerm] = useState(20);
  const [downPayment, setDownPayment] = useState(50000);

  const principal = loanAmount - downPayment;
  const monthlyRate = interestRate / 12 / 100;
  const numPayments = loanTerm * 12;

  const monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
    (Math.pow(1 + monthlyRate, numPayments) - 1);

  const totalPayment = monthlyPayment * numPayments;
  const totalInterest = totalPayment - principal;

  return (
    <div className="space-y-6 max-w-md mx-auto">
      <div className="p-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-[2.5rem] text-center text-white">
        <p className="text-xs font-black uppercase tracking-widest mb-2">Monthly Payment</p>
        <h2 className="text-4xl font-black">₹{monthlyPayment.toFixed(0).toLocaleString()}</h2>
        <p className="mt-1 font-medium">for {loanTerm} years</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-500 uppercase">Total Interest</p>
          <p className="text-2xl font-black text-red-600">₹{totalInterest.toFixed(0).toLocaleString()}</p>
        </div>
        <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-500 uppercase">Total Amount</p>
          <p className="text-2xl font-black text-blue-600">₹{totalPayment.toFixed(0).toLocaleString()}</p>
        </div>
      </div>

      <InputGroup label="Loan Amount" value={loanAmount} onChange={setLoanAmount} suffix="₹" />
      <InputGroup label="Down Payment" value={downPayment} onChange={setDownPayment} suffix="₹" />
      <InputGroup label="Interest Rate" value={interestRate} onChange={setInterestRate} suffix="%" />
      <InputGroup label="Loan Term" value={loanTerm} onChange={setLoanTerm} suffix="Years" />
    </div>
  );
};

const CompoundInterestCalc = () => {
  const [principal, setPrincipal] = useState(10000);
  const [rate, setRate] = useState(7);
  const [time, setTime] = useState(5);
  const [compoundingFreq, setCompoundingFreq] = useState(12);
  const [showBreakdown, setShowBreakdown] = useState(false);

  const amount = principal * Math.pow(1 + (rate / 100) / compoundingFreq, compoundingFreq * time);
  const interest = amount - principal;
  const totalPeriods = compoundingFreq * time;
  const periodicRate = rate / 100 / compoundingFreq;

  const freqOptions = [
    { value: 1, label: 'Annually' },
    { value: 2, label: 'Semi-annually' },
    { value: 4, label: 'Quarterly' },
    { value: 12, label: 'Monthly' },
    { value: 365, label: 'Daily' }
  ];

  const getFreqLabel = (freq) => {
    return freqOptions.find(f => f.value === freq)?.label || 'Monthly';
  };

  // Generate breakdown data
  const breakdown = [];
  let currentAmount = principal;
  for (let period = 1; period <= totalPeriods; period++) {
    const periodInterest = currentAmount * periodicRate;
    const newAmount = currentAmount + periodInterest;

    if (period % compoundingFreq === 0 || period === totalPeriods) {
      const year = Math.ceil(period / compoundingFreq);
      breakdown.push({
        year,
        period,
        startingAmount: currentAmount,
        interestEarned: periodInterest * (period % compoundingFreq === 0 ? compoundingFreq : period % compoundingFreq),
        endingAmount: newAmount
      });
    }

    currentAmount = newAmount;
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="p-8 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-[2.5rem] text-center text-white">
        <p className="text-xs font-black uppercase tracking-widest mb-2">Future Value</p>
        <h2 className="text-4xl font-black">₹{amount.toFixed(0).toLocaleString()}</h2>
        <p className="mt-1 font-medium">in {time} years @ {rate}% {getFreqLabel(compoundingFreq).toLowerCase()}</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-3xl border border-green-100 dark:border-green-800">
          <p className="text-xs font-bold text-green-600 uppercase">Interest Earned</p>
          <p className="text-2xl font-black text-green-700 dark:text-green-400">₹{interest.toFixed(0).toLocaleString()}</p>
        </div>
        <div className="bg-purple-50 dark:bg-purple-900/20 p-6 rounded-3xl border border-purple-100 dark:border-purple-800">
          <p className="text-xs font-bold text-purple-600 uppercase">Total Periods</p>
          <p className="text-2xl font-black text-purple-700 dark:text-purple-400">{totalPeriods}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
          <p className="text-xs font-bold text-slate-500 uppercase">Principal</p>
          <p className="text-lg font-black text-slate-700 dark:text-slate-300">₹{principal.toLocaleString()}</p>
        </div>
        <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
          <p className="text-xs font-bold text-slate-500 uppercase">Rate</p>
          <p className="text-lg font-black text-slate-700 dark:text-slate-300">{rate}% p.a.</p>
        </div>
        <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
          <p className="text-xs font-bold text-slate-500 uppercase">Frequency</p>
          <p className="text-lg font-black text-slate-700 dark:text-slate-300">{getFreqLabel(compoundingFreq)}</p>
        </div>
      </div>

      <button
        onClick={() => setShowBreakdown(!showBreakdown)}
        className="w-full bg-blue-600 text-white p-4 rounded-2xl font-bold hover:bg-blue-700 transition-all"
      >
        {showBreakdown ? 'Hide' : 'Show'} Year-by-Year Breakdown
      </button>

      {showBreakdown && (
        <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-black mb-4 text-center">Investment Growth Breakdown</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
            {breakdown.map((year, index) => (
              <div key={year.year} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-blue-600">Year {year.year}</span>
                  <span className="text-sm text-slate-500">After {year.period} periods</span>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-slate-500">Starting Amount</p>
                    <p className="font-bold">₹{year.startingAmount.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-green-600">Interest Earned</p>
                    <p className="font-bold text-green-600">₹{year.interestEarned.toFixed(0)}</p>
                  </div>
                  <div>
                    <p className="text-blue-600">Ending Amount</p>
                    <p className="font-bold text-blue-600">₹{year.endingAmount.toFixed(0).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <InputGroup label="Principal Amount" value={principal} onChange={setPrincipal} suffix="₹" />
        <InputGroup label="Annual Interest Rate" value={rate} onChange={setRate} suffix="%" />
        <InputGroup label="Time Period" value={time} onChange={setTime} suffix="Years" />
      </div>

      <div>
        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1 mb-2 block">Compounding Frequency</label>
        <select
          value={compoundingFreq}
          onChange={(e) => setCompoundingFreq(Number(e.target.value))}
          className="w-full bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border-none text-lg font-bold focus:ring-2 focus:ring-blue-500 outline-none"
        >
          {freqOptions.map(freq => (
            <option key={freq.value} value={freq.value}>{freq.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
};

const AreaVolumeCalc = () => {
  const [shape, setShape] = useState('rectangle');
  const [length, setLength] = useState(10);
  const [width, setWidth] = useState(5);
  const [height, setHeight] = useState(3);
  const [radius, setRadius] = useState(5);

  const shapes = {
    rectangle: { name: 'Rectangle', params: ['length', 'width'], area: () => length * width },
    square: { name: 'Square', params: ['side'], area: () => length * length },
    triangle: { name: 'Triangle', params: ['base', 'height'], area: () => (length * width) / 2 },
    circle: { name: 'Circle', params: ['radius'], area: () => Math.PI * radius * radius },
    cube: { name: 'Cube', params: ['side'], volume: () => length * length * length },
    sphere: { name: 'Sphere', params: ['radius'], volume: () => (4 / 3) * Math.PI * Math.pow(radius, 3) },
    cylinder: { name: 'Cylinder', params: ['radius', 'height'], volume: () => Math.PI * radius * radius * height },
    cone: { name: 'Cone', params: ['radius', 'height'], volume: () => (1 / 3) * Math.PI * radius * radius * height }
  };

  const currentShape = shapes[shape];
  const result = currentShape.volume ? currentShape.volume() : currentShape.area();
  const resultType = currentShape.volume ? 'Volume' : 'Area';

  return (
    <div className="space-y-6 max-w-md mx-auto">
      <div className="p-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-[2.5rem] text-center text-white">
        <p className="text-xs font-black uppercase tracking-widest mb-2">{resultType}</p>
        <h2 className="text-4xl font-black">{result.toFixed(2)}</h2>
        <p className="mt-1 font-medium">units²{currentShape.volume ? '³' : ''}</p>
      </div>

      <div>
        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1 mb-2 block">Shape</label>
        <select
          value={shape}
          onChange={(e) => setShape(e.target.value)}
          className="w-full bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border-none text-lg font-bold focus:ring-2 focus:ring-blue-500 outline-none"
        >
          {Object.entries(shapes).map(([key, shapeData]) => (
            <option key={key} value={key}>{shapeData.name}</option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {currentShape.params.includes('length') && <InputGroup label="Length" value={length} onChange={setLength} suffix="units" />}
        {currentShape.params.includes('width') && <InputGroup label="Width/Base" value={width} onChange={setWidth} suffix="units" />}
        {currentShape.params.includes('height') && <InputGroup label="Height" value={height} onChange={setHeight} suffix="units" />}
        {currentShape.params.includes('radius') && <InputGroup label="Radius" value={radius} onChange={setRadius} suffix="units" />}
        {currentShape.params.includes('side') && <InputGroup label="Side" value={length} onChange={setLength} suffix="units" />}
      </div>
    </div>
  );
};

const StatisticsCalc = () => {
  const [data, setData] = useState([10, 15, 20, 25, 30]);
  const [inputValue, setInputValue] = useState('');
  const [showDetails, setShowDetails] = useState(false);

  const addValue = () => {
    if (inputValue !== '' && !isNaN(parseFloat(inputValue))) {
      setData([...data, parseFloat(inputValue)]);
      setInputValue('');
    }
  };

  const removeValue = (index) => {
    setData(data.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    setData([]);
  };

  const sorted = [...data].sort((a, b) => a - b);
  const mean = data.length > 0 ? data.reduce((a, b) => a + b, 0) / data.length : 0;
  const median = data.length > 0 ? (sorted.length % 2 === 0
    ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
    : sorted[Math.floor(sorted.length / 2)]) : 0;
  const mode = data.length > 0 ? data.reduce((a, b, i, arr) =>
    arr.filter(v => v === a).length >= arr.filter(v => v === b).length ? a : b
  ) : 0;
  const range = data.length > 0 ? Math.max(...data) - Math.min(...data) : 0;
  const variance = data.length > 0 ? data.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / data.length : 0;
  const stdDev = Math.sqrt(variance);

  // Quartiles
  const q1 = data.length > 0 ? sorted[Math.floor(sorted.length * 0.25)] : 0;
  const q3 = data.length > 0 ? sorted[Math.floor(sorted.length * 0.75)] : 0;
  const iqr = q3 - q1;

  // Coefficient of variation
  const cv = mean !== 0 ? (stdDev / Math.abs(mean)) * 100 : 0;

  // Frequency distribution
  const frequency = data.reduce((acc, val) => {
    acc[val] = (acc[val] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-2xl border border-blue-100 dark:border-blue-800 text-center">
          <p className="text-xs font-bold text-blue-600 uppercase">Mean</p>
          <p className="text-xl font-black text-blue-700 dark:text-blue-400">{mean.toFixed(2)}</p>
          <p className="text-xs text-blue-500">Average</p>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-2xl border border-green-100 dark:border-green-800 text-center">
          <p className="text-xs font-bold text-green-600 uppercase">Median</p>
          <p className="text-xl font-black text-green-700 dark:text-green-400">{median.toFixed(2)}</p>
          <p className="text-xs text-green-500">Middle Value</p>
        </div>
        <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-2xl border border-purple-100 dark:border-purple-800 text-center">
          <p className="text-xs font-bold text-purple-600 uppercase">Mode</p>
          <p className="text-xl font-black text-purple-700 dark:text-purple-400">{mode.toFixed(2)}</p>
          <p className="text-xs text-purple-500">Most Frequent</p>
        </div>
        <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-2xl border border-orange-100 dark:border-orange-800 text-center">
          <p className="text-xs font-bold text-orange-600 uppercase">Std Dev</p>
          <p className="text-xl font-black text-orange-700 dark:text-orange-400">{stdDev.toFixed(2)}</p>
          <p className="text-xs text-orange-500">Spread</p>
        </div>
      </div>

      <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
        <h3 className="text-lg font-black mb-4 text-center">Data Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <p className="text-slate-500">Count</p>
            <p className="font-bold text-lg">{data.length}</p>
          </div>
          <div className="text-center">
            <p className="text-slate-500">Range</p>
            <p className="font-bold text-lg">{range.toFixed(2)}</p>
          </div>
          <div className="text-center">
            <p className="text-slate-500">Min</p>
            <p className="font-bold text-lg">{data.length > 0 ? Math.min(...data) : 0}</p>
          </div>
          <div className="text-center">
            <p className="text-slate-500">Max</p>
            <p className="font-bold text-lg">{data.length > 0 ? Math.max(...data) : 0}</p>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="text-center">
              <p className="text-slate-500">Q1 (25th)</p>
              <p className="font-bold text-blue-600">{q1.toFixed(2)}</p>
            </div>
            <div className="text-center">
              <p className="text-slate-500">Q3 (75th)</p>
              <p className="font-bold text-green-600">{q3.toFixed(2)}</p>
            </div>
            <div className="text-center">
              <p className="text-slate-500">IQR</p>
              <p className="font-bold text-purple-600">{iqr.toFixed(2)}</p>
            </div>
            <div className="text-center">
              <p className="text-slate-500">CV (%)</p>
              <p className="font-bold text-orange-600">{cv.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={() => setShowDetails(!showDetails)}
        className="w-full bg-blue-600 text-white p-4 rounded-2xl font-bold hover:bg-blue-700 transition-all"
      >
        {showDetails ? 'Hide' : 'Show'} Data Details & Frequency
      </button>

      {showDetails && (
        <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-black mb-4 text-center">Data Analysis</h3>

          <div className="mb-6">
            <h4 className="font-bold mb-3 text-blue-600">Frequency Distribution</h4>
            <div className="space-y-2">
              {Object.entries(frequency).map(([value, count]) => (
                <div key={value} className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-xl">
                  <span className="font-bold w-20">{parseFloat(value).toFixed(2)}</span>
                  <div className="flex-1 mx-4">
                    <div className="bg-blue-200 dark:bg-blue-800 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${(count / Math.max(...Object.values(frequency))) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <span className="font-bold text-blue-600 w-12 text-center">{count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-bold mb-2 text-green-600">Variance</h4>
              <p className="text-lg font-black">{variance.toFixed(4)}</p>
              <p className="text-xs text-slate-500">Average squared deviation</p>
            </div>
            <div>
              <h4 className="font-bold mb-2 text-orange-600">Coefficient of Variation</h4>
              <p className="text-lg font-black">{cv.toFixed(2)}%</p>
              <p className="text-xs text-slate-500">Relative variability</p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl">
        <div className="flex gap-2 mb-4">
          <input
            type="number"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Add value"
            className="flex-1 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700 outline-none"
          />
          <button onClick={addValue} className="bg-blue-600 text-white px-4 py-3 rounded-xl font-bold hover:bg-blue-700">
            Add
          </button>
          <button onClick={clearAll} className="bg-red-500 text-white px-4 py-3 rounded-xl font-bold hover:bg-red-600">
            Clear
          </button>
        </div>
        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto custom-scrollbar">
          {data.map((val, i) => (
            <button
              key={i}
              onClick={() => removeValue(i)}
              className="bg-slate-200 dark:bg-slate-700 px-3 py-1 rounded-lg text-sm hover:bg-red-500 hover:text-white transition-colors"
            >
              {val.toFixed(2)} ×
            </button>
          ))}
        </div>
        {data.length === 0 && (
          <p className="text-center text-slate-500 py-4">No data points. Add some values to see statistics!</p>
        )}
      </div>

      <div className="text-center text-xs text-slate-500 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl">
        <p><strong>Mean:</strong> Average of all values</p>
        <p><strong>Median:</strong> Middle value when sorted</p>
        <p><strong>Mode:</strong> Most frequently occurring value</p>
        <p><strong>Std Dev:</strong> Measure of data spread</p>
        <p className="mt-2"><strong>IQR:</strong> Interquartile Range (Q3 - Q1)</p>
      </div>
    </div>
  );
};

const NumberSystemCalc = () => {
  const [decimal, setDecimal] = useState(42);
  const [binary, setBinary] = useState('');
  const [hex, setHex] = useState('');
  const [octal, setOctal] = useState('');

  useEffect(() => {
    updateAll(decimal);
  }, [decimal]);

  const updateAll = (dec) => {
    const num = parseInt(dec) || 0;
    setBinary(num.toString(2));
    setHex(num.toString(16).toUpperCase());
    setOctal(num.toString(8));
  };

  const fromBinary = (bin) => {
    try {
      const dec = parseInt(bin, 2);
      if (!isNaN(dec)) setDecimal(dec);
    } catch (e) { }
  };

  const fromHex = (hexVal) => {
    try {
      const dec = parseInt(hexVal, 16);
      if (!isNaN(dec)) setDecimal(dec);
    } catch (e) { }
  };

  const fromOctal = (oct) => {
    try {
      const dec = parseInt(oct, 8);
      if (!isNaN(dec)) setDecimal(dec);
    } catch (e) { }
  };

  return (
    <div className="space-y-6 max-w-md mx-auto">
      <div className="p-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[2.5rem] text-center text-white">
        <p className="text-xs font-black uppercase tracking-widest mb-2">Decimal Value</p>
        <h2 className="text-5xl font-black">{decimal}</h2>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1 mb-2 block">Binary</label>
          <input
            value={binary}
            onChange={(e) => { setBinary(e.target.value); fromBinary(e.target.value); }}
            placeholder="101010"
            className="w-full bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border-none text-lg font-bold focus:ring-2 focus:ring-blue-500 outline-none font-mono"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1 mb-2 block">Hexadecimal</label>
          <input
            value={hex}
            onChange={(e) => { setHex(e.target.value.toUpperCase()); fromHex(e.target.value); }}
            placeholder="2A"
            className="w-full bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border-none text-lg font-bold focus:ring-2 focus:ring-blue-500 outline-none font-mono"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1 mb-2 block">Octal</label>
          <input
            value={octal}
            onChange={(e) => { setOctal(e.target.value); fromOctal(e.target.value); }}
            placeholder="52"
            className="w-full bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border-none text-lg font-bold focus:ring-2 focus:ring-blue-500 outline-none font-mono"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1 mb-2 block">Decimal</label>
          <input
            type="number"
            value={decimal}
            onChange={(e) => setDecimal(parseInt(e.target.value) || 0)}
            className="w-full bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border-none text-lg font-bold focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
      </div>
    </div>
  );
};

const AgeCalc = () => {
  const [birthDate, setBirthDate] = useState('');
  const [today, setToday] = useState(new Date().toISOString().split('T')[0]);

  const calculateAge = () => {
    if (!birthDate) return null;

    const birth = new Date(birthDate);
    const current = new Date(today);
    const ageInMs = current - birth;

    const years = Math.floor(ageInMs / (1000 * 60 * 60 * 24 * 365.25));
    const months = Math.floor((ageInMs % (1000 * 60 * 60 * 24 * 365.25)) / (1000 * 60 * 60 * 24 * 30.44));
    const days = Math.floor((ageInMs % (1000 * 60 * 60 * 24 * 30.44)) / (1000 * 60 * 60 * 24));

    const nextBirthday = new Date(current.getFullYear(), birth.getMonth(), birth.getDate());
    if (nextBirthday < current) {
      nextBirthday.setFullYear(current.getFullYear() + 1);
    }
    const daysToBirthday = Math.ceil((nextBirthday - current) / (1000 * 60 * 60 * 24));

    return { years, months, days, daysToBirthday };
  };

  const age = calculateAge();

  return (
    <div className="space-y-6 max-w-md mx-auto">
      {age && (
        <div className="p-8 bg-gradient-to-br from-pink-500 to-rose-600 rounded-[2.5rem] text-center text-white">
          <p className="text-xs font-black uppercase tracking-widest mb-2">Your Age</p>
          <h2 className="text-5xl font-black">{age.years}</h2>
          <p className="mt-1 font-medium">{age.months} months, {age.days} days</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {age && (
          <>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-3xl border border-blue-100 dark:border-blue-800">
              <p className="text-xs font-bold text-blue-600 uppercase">Total Days</p>
              <p className="text-2xl font-black text-blue-700 dark:text-blue-400">
                {Math.floor((new Date(today) - new Date(birthDate)) / (1000 * 60 * 60 * 24))}
              </p>
            </div>
            <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-3xl border border-green-100 dark:border-green-800">
              <p className="text-xs font-bold text-green-600 uppercase">Next Birthday</p>
              <p className="text-2xl font-black text-green-700 dark:text-green-400">
                {age.daysToBirthday} days
              </p>
            </div>
          </>
        )}
      </div>

      <InputGroup label="Birth Date" type="date" value={birthDate} onChange={setBirthDate} />
      <InputGroup label="Current Date" type="date" value={today} onChange={setToday} />

      {age && (
        <div className="text-center text-xs text-slate-500">
          Born on {new Date(birthDate).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </div>
      )}
    </div>
  );
};

const MarginCalc = () => {
  const [calcType, setCalcType] = useState('profit-margin');
  const [costPrice, setCostPrice] = useState(100);
  const [sellingPrice, setSellingPrice] = useState(120);
  const [marginPercent, setMarginPercent] = useState(20);
  const [desiredMargin, setDesiredMargin] = useState(25);

  const calculateProfitMargin = () => {
    const profit = sellingPrice - costPrice;
    const margin = (profit / sellingPrice) * 100;
    return { profit, margin };
  };

  const calculateMarkup = () => {
    const markup = ((sellingPrice - costPrice) / costPrice) * 100;
    return markup;
  };

  const calculateSellingPrice = () => {
    const price = costPrice * (1 + desiredMargin / 100);
    return price;
  };

  const calculateCostPrice = () => {
    const price = sellingPrice / (1 + marginPercent / 100);
    return price;
  };

  const renderResult = () => {
    switch (calcType) {
      case 'profit-margin':
        const pm = calculateProfitMargin();
        return (
          <div className="space-y-4">
            <div className="p-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-[2.5rem] text-center text-white">
              <p className="text-xs font-black uppercase tracking-widest mb-2">Profit Margin</p>
              <h2 className="text-4xl font-black">{pm.margin.toFixed(2)}%</h2>
              <p className="mt-1 font-medium">Profit: ₹{pm.profit.toFixed(2)}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-3xl border border-blue-100 dark:border-blue-800">
                <p className="text-xs font-bold text-blue-600 uppercase">Cost Price</p>
                <p className="text-2xl font-black text-blue-700 dark:text-blue-400">₹{costPrice}</p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-900/20 p-6 rounded-3xl border border-purple-100 dark:border-purple-800">
                <p className="text-xs font-bold text-purple-600 uppercase">Selling Price</p>
                <p className="text-2xl font-black text-purple-700 dark:text-purple-400">₹{sellingPrice}</p>
              </div>
            </div>
          </div>
        );

      case 'markup':
        const markup = calculateMarkup();
        return (
          <div className="space-y-4">
            <div className="p-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-[2.5rem] text-center text-white">
              <p className="text-xs font-black uppercase tracking-widest mb-2">Markup Percentage</p>
              <h2 className="text-4xl font-black">{markup.toFixed(2)}%</h2>
              <p className="mt-1 font-medium">On Cost Price</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-3xl border border-blue-100 dark:border-blue-800">
                <p className="text-xs font-bold text-blue-600 uppercase">Cost Price</p>
                <p className="text-2xl font-black text-blue-700 dark:text-blue-400">₹{costPrice}</p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-900/20 p-6 rounded-3xl border border-purple-100 dark:border-purple-800">
                <p className="text-xs font-bold text-purple-600 uppercase">Selling Price</p>
                <p className="text-2xl font-black text-purple-700 dark:text-purple-400">₹{sellingPrice}</p>
              </div>
            </div>
          </div>
        );

      case 'selling-price':
        const sp = calculateSellingPrice();
        return (
          <div className="space-y-4">
            <div className="p-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-[2.5rem] text-center text-white">
              <p className="text-xs font-black uppercase tracking-widest mb-2">Required Selling Price</p>
              <h2 className="text-4xl font-black">₹{sp.toFixed(2)}</h2>
              <p className="mt-1 font-medium">For {desiredMargin}% Margin</p>
            </div>
            <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-3xl border border-green-100 dark:border-green-800">
              <p className="text-xs font-bold text-green-600 uppercase">Cost Price</p>
              <p className="text-2xl font-black text-green-700 dark:text-green-400">₹{costPrice}</p>
            </div>
          </div>
        );

      case 'cost-price':
        const cp = calculateCostPrice();
        return (
          <div className="space-y-4">
            <div className="p-8 bg-gradient-to-br from-pink-500 to-rose-600 rounded-[2.5rem] text-center text-white">
              <p className="text-xs font-black uppercase tracking-widest mb-2">Maximum Cost Price</p>
              <h2 className="text-4xl font-black">₹{cp.toFixed(2)}</h2>
              <p className="mt-1 font-medium">For {marginPercent}% Margin</p>
            </div>
            <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-3xl border border-green-100 dark:border-green-800">
              <p className="text-xs font-bold text-green-600 uppercase">Selling Price</p>
              <p className="text-2xl font-black text-green-700 dark:text-green-400">₹{sellingPrice}</p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 max-w-md mx-auto">
      <div>
        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1 mb-2 block">Calculation Type</label>
        <select
          value={calcType}
          onChange={(e) => setCalcType(e.target.value)}
          className="w-full bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border-none text-lg font-bold focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="profit-margin">Profit Margin</option>
          <option value="markup">Markup Calculator</option>
          <option value="selling-price">Selling Price Calculator</option>
          <option value="cost-price">Cost Price Calculator</option>
        </select>
      </div>

      {renderResult()}

      {(calcType === 'profit-margin' || calcType === 'markup') && (
        <>
          <InputGroup label="Cost Price" value={costPrice} onChange={setCostPrice} suffix="₹" />
          <InputGroup label="Selling Price" value={sellingPrice} onChange={setSellingPrice} suffix="₹" />
        </>
      )}

      {calcType === 'selling-price' && (
        <>
          <InputGroup label="Cost Price" value={costPrice} onChange={setCostPrice} suffix="₹" />
          <InputGroup label="Desired Margin" value={desiredMargin} onChange={setDesiredMargin} suffix="%" />
        </>
      )}

      {calcType === 'cost-price' && (
        <>
          <InputGroup label="Selling Price" value={sellingPrice} onChange={setSellingPrice} suffix="₹" />
          <InputGroup label="Desired Margin" value={marginPercent} onChange={setMarginPercent} suffix="%" />
        </>
      )}
    </div>
  );
};

const HistoryCalc = ({ history, onClear, favorites, onToggleFavorite }) => {
  const groupedHistory = history.reduce((acc, entry) => {
    const date = new Date(entry.timestamp).toDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(entry);
    return acc;
  }, {});

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-black">Calculation History</h3>
        <button
          onClick={onClear}
          className="bg-red-500 text-white px-4 py-2 rounded-xl font-bold hover:bg-red-600 transition-colors"
        >
          Clear History
        </button>
      </div>

      {Object.keys(groupedHistory).length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <History size={48} className="mx-auto mb-4 opacity-50" />
          <p>No calculations yet</p>
        </div>
      ) : (
        Object.entries(groupedHistory).map(([date, entries]) => (
          <div key={date} className="space-y-3">
            <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest">{date}</h4>
            <div className="space-y-2">
              {entries.map(entry => (
                <div key={entry.id} className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-slate-100">{entry.toolName}</p>
                      <p className="text-2xl font-black text-blue-600">{entry.result}</p>
                      {entry.details && <p className="text-sm text-slate-500">{entry.details}</p>}
                    </div>
                    <div className="text-xs text-slate-400">
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {favorites.length > 0 && (
        <div className="mt-8">
          <h4 className="text-lg font-black mb-4">Favorite Tools</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {ALL_TOOLS.filter(tool => favorites.includes(tool.id)).map(tool => (
              <button
                key={tool.id}
                onClick={() => onToggleFavorite(tool.id)}
                className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-2xl border border-yellow-200 dark:border-yellow-800 hover:bg-yellow-100 dark:hover:bg-yellow-800/30 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="text-yellow-600">{tool.icon}</div>
                  <span className="font-bold text-sm">{tool.name}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const BMICalc = () => {
  const [weight, setWeight] = useState(70);
  const [height, setHeight] = useState(170);
  const bmi = (weight / ((height / 100) ** 2)).toFixed(1);

  const getCat = () => {
    if (bmi < 18.5) return { l: 'Underweight', c: 'text-blue-500', b: 'bg-blue-500/10' };
    if (bmi < 25) return { l: 'Healthy', c: 'text-green-500', b: 'bg-green-500/10' };
    if (bmi < 30) return { l: 'Overweight', c: 'text-amber-500', b: 'bg-amber-500/10' };
    return { l: 'Obese', c: 'text-red-500', b: 'bg-red-500/10' };
  };

  const cat = getCat();

  return (
    <div className="space-y-6 max-w-md mx-auto">
      <div className={`p-10 rounded-[2.5rem] text-center transition-all ${cat.b}`}>
        <span className="text-slate-500 text-xs font-black uppercase mb-2 block">BMI Score</span>
        <h2 className={`text-7xl font-black ${cat.c}`}>{bmi}</h2>
        <p className={`text-xl font-bold ${cat.c}`}>{cat.l}</p>
      </div>
      <InputGroup label="Weight" value={weight} onChange={setWeight} suffix="kg" />
      <InputGroup label="Height" value={height} onChange={setHeight} suffix="cm" />
    </div>
  );
};

// --- HOME & ABOUT PAGES ---

const HomePage = ({ onNavigate }) => {
  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Hero Section */}
      <div className="text-center space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-block"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl flex items-center justify-center text-white mx-auto mb-6 shadow-2xl">
            <Calculator size={48} />
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl sm:text-7xl font-black bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
        >
          Welcome to Calqtor
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-xl sm:text-2xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto"
        >
          Your all-in-one calculator suite for math, finance, health, and more
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex gap-4 justify-center flex-wrap"
        >
          <button
            onClick={() => onNavigate('standard')}
            className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all"
          >
            Start Calculating
          </button>
          <button
            onClick={() => onNavigate('about')}
            className="px-8 py-4 bg-slate-100 dark:bg-slate-800 rounded-2xl font-bold text-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
          >
            Learn More
          </button>
        </motion.div>
      </div>

      {/* Features Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16"
      >
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-8 rounded-3xl border border-blue-200 dark:border-blue-800">
          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white mb-4">
            <Calculator size={24} />
          </div>
          <h3 className="text-xl font-black mb-2">18+ Calculators</h3>
          <p className="text-slate-600 dark:text-slate-400">From basic math to advanced financial calculations</p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 p-8 rounded-3xl border border-purple-200 dark:border-purple-800">
          <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center text-white mb-4">
            <Sparkles size={24} />
          </div>
          <h3 className="text-xl font-black mb-2">Modern Design</h3>
          <p className="text-slate-600 dark:text-slate-400">Beautiful, intuitive interface with dark mode</p>
        </div>

        <div className="bg-gradient-to-br from-pink-50 to-pink-100 dark:from-pink-900/20 dark:to-pink-800/20 p-8 rounded-3xl border border-pink-200 dark:border-pink-800">
          <div className="w-12 h-12 bg-pink-600 rounded-xl flex items-center justify-center text-white mb-4">
            <Zap size={24} />
          </div>
          <h3 className="text-xl font-black mb-2">Lightning Fast</h3>
          <p className="text-slate-600 dark:text-slate-400">Instant calculations with real-time results</p>
        </div>
      </motion.div>

      {/* Categories */}
      <div className="mt-16">
        <h2 className="text-3xl font-black mb-8 text-center">Calculator Categories</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['Math', 'Finance', 'Health', 'Conversion'].map((cat, i) => (
            <motion.div
              key={cat}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 text-center hover:shadow-xl hover:scale-105 transition-all cursor-pointer"
            >
              <p className="font-black text-lg">{cat}</p>
              <p className="text-xs text-slate-500 mt-1">Multiple tools</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

const AboutPage = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl sm:text-5xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          About Calqtor
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400">
          Your comprehensive calculation companion
        </p>
      </div>

      {/* Mission */}
      <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-8 rounded-3xl border border-blue-200 dark:border-blue-800">
        <h2 className="text-2xl font-black mb-4">Our Mission</h2>
        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
          Calqtor is designed to be your all-in-one calculation suite, providing powerful, accurate, and easy-to-use calculators for everyday needs. From simple arithmetic to complex financial planning, we've got you covered.
        </p>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <h3 className="text-xl font-black mb-3 flex items-center gap-2">
            <CheckCircle className="text-green-600" size={24} />
            Free Forever
          </h3>
          <p className="text-slate-600 dark:text-slate-400">
            All calculators are completely free to use with no hidden charges or subscriptions.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <h3 className="text-xl font-black mb-3 flex items-center gap-2">
            <CheckCircle className="text-green-600" size={24} />
            Privacy First
          </h3>
          <p className="text-slate-600 dark:text-slate-400">
            All calculations are done locally in your browser. We don't store or track your data.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <h3 className="text-xl font-black mb-3 flex items-center gap-2">
            <CheckCircle className="text-green-600" size={24} />
            Mobile Friendly
          </h3>
          <p className="text-slate-600 dark:text-slate-400">
            Fully responsive design works perfectly on all devices - desktop, tablet, and mobile.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
          <h3 className="text-xl font-black mb-3 flex items-center gap-2">
            <CheckCircle className="text-green-600" size={24} />
            Regular Updates
          </h3>
          <p className="text-slate-600 dark:text-slate-400">
            We continuously add new calculators and features based on user feedback.
          </p>
        </div>
      </div>

      {/* Contact */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-8 rounded-3xl border border-purple-200 dark:border-purple-800">
        <h2 className="text-2xl font-black mb-6 text-center">Get In Touch</h2>

        <div className="space-y-4">
          <div className="flex items-center justify-center gap-3 p-4 bg-white dark:bg-slate-900 rounded-xl">
            <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
              <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
            </svg>
            <a href="mailto:rk271892@gmail.com" className="font-bold text-blue-600 hover:text-blue-700">
              rk271892@gmail.com
            </a>
          </div>

          <div className="flex items-center justify-center gap-3 p-4 bg-white dark:bg-slate-900 rounded-xl">
            <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
            <a
              href="https://www.linkedin.com/in/rahul-kumar-197225147"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-blue-600 hover:text-blue-700"
            >
              Connect on LinkedIn
            </a>
          </div>
        </div>
      </div>

      {/* Developer */}
      <div className="text-center p-6 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Developed with ❤️ by <span className="font-bold text-blue-600">Rahul Kumar</span>
        </p>
        <p className="text-xs text-slate-500 mt-2">
          © 2026 Calqtor. All rights reserved.
        </p>
      </div>
    </div>
  );
};

// --- MAIN APPLICATION ---

const ALL_TOOLS = [
  {
    id: 'standard',
    name: 'Standard',
    cat: 'Math',
    icon: <Calculator />,
    component: <StandardCalc />,
    desc: 'Basic arithmetic operations with memory functions'
  },
  {
    id: 'scientific',
    name: 'Scientific',
    cat: 'Math',
    icon: <FunctionSquare />,
    component: <ScientificCalc />,
    desc: 'Advanced functions: trig, log, exp, memory & constants'
  },
  {
    id: 'statistics',
    name: 'Statistics',
    cat: 'Math',
    icon: <BarChart3 />,
    component: <StatisticsCalc />,
    desc: 'Mean, median, mode, std dev & data analysis'
  },
  {
    id: 'number-system',
    name: 'Number Sys',
    cat: 'Math',
    icon: <Binary />,
    component: <NumberSystemCalc />,
    desc: 'Convert between decimal, binary, hex & octal'
  },
  {
    id: 'area-volume',
    name: 'Area/Volume',
    cat: 'Math',
    icon: <Box />,
    component: <AreaVolumeCalc />,
    desc: 'Calculate areas & volumes of geometric shapes'
  },
  {
    id: 'history',
    name: 'History',
    cat: 'Tools',
    icon: <History />,
    component: <HistoryCalc />,
    desc: 'View calculation history & manage favorites'
  },
  {
    id: 'discount',
    name: 'Discount',
    cat: 'Shopping',
    icon: <ShoppingCart />,
    component: <DiscountCalc />,
    desc: 'Calculate discounts & final prices'
  },
  {
    id: 'currency',
    name: 'Currency',
    cat: 'Finance',
    icon: <DollarSign />,
    component: <CurrencyCalc />,
    desc: 'Convert between multiple currencies'
  },
  {
    id: 'sip',
    name: 'SIP Investment',
    cat: 'Finance',
    icon: <TrendingUp />,
    component: <SIPCalc />,
    desc: 'Systematic Investment Plan calculator'
  },
  {
    id: 'compound',
    name: 'Compound Int.',
    cat: 'Finance',
    icon: <Target />,
    component: <CompoundInterestCalc />,
    desc: 'Compound interest with multiple frequencies'
  },
  {
    id: 'loan',
    name: 'Loan Calc',
    cat: 'Finance',
    icon: <TrendingDown />,
    component: <LoanCalc />,
    desc: 'Loan EMI & total interest calculations'
  },
  {
    id: 'margin',
    name: 'Margin Calc',
    cat: 'Finance',
    icon: <Target />,
    component: <MarginCalc />,
    desc: 'Profit margins, markup & pricing calculations'
  },
  {
    id: 'gst',
    name: 'GST/Tax',
    cat: 'Finance',
    icon: <Hash />,
    component: <GSTCalc />,
    desc: 'GST calculations with multiple tax rates'
  },
  {
    id: 'bmi',
    name: 'BMI Index',
    cat: 'Health',
    icon: <HeartPulse />,
    component: <BMICalc />,
    desc: 'Body Mass Index calculator'
  },
  {
    id: 'bmr',
    name: 'BMR Calc',
    cat: 'Health',
    icon: <Dna />,
    component: <BMRCalc />,
    desc: 'Basal Metabolic Rate calculator'
  },
  {
    id: 'age',
    name: 'Age Calc',
    cat: 'Time',
    icon: <CalendarCheck />,
    component: <AgeCalc />,
    desc: 'Calculate exact age & days until birthday'
  },
  {
    id: 'unit',
    name: 'Unit Conv',
    cat: 'Conversion',
    icon: <Ruler />,
    component: <UnitConv />,
    desc: 'Convert between length, weight & temperature'
  },
  {
    id: 'date',
    name: 'Date Diff',
    cat: 'Time',
    icon: <Clock />,
    component: <DateCalc />,
    desc: 'Calculate difference between dates'
  },
];

export default function App() {
  const [activeId, setActiveId] = useState('dashboard');
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (!saved) return true; // Default to dark mode

    // Handle both boolean JSON and string values
    try {
      return JSON.parse(saved);
    } catch {
      // If it's a string like "light" or "dark", convert to boolean
      return saved === 'dark' || saved === 'true';
    }
  });
  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false); // Start closed on mobile
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [calculationHistory, setCalculationHistory] = useState(() => {
    const saved = localStorage.getItem('calcHistory');
    return saved ? JSON.parse(saved) : [];
  });
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('calcFavorites');
    return saved ? JSON.parse(saved) : [];
  });

  const addToHistory = (toolId, result, details = '') => {
    const newEntry = {
      id: Date.now(),
      toolId,
      toolName: ALL_TOOLS.find(t => t.id === toolId)?.name || toolId,
      result,
      details,
      timestamp: new Date().toISOString()
    };
    const updated = [newEntry, ...calculationHistory.slice(0, 49)]; // Keep last 50
    setCalculationHistory(updated);
    localStorage.setItem('calcHistory', JSON.stringify(updated));
  };

  const toggleFavorite = (toolId) => {
    const updated = favorites.includes(toolId)
      ? favorites.filter(id => id !== toolId)
      : [...favorites, toolId];
    setFavorites(updated);
    localStorage.setItem('calcFavorites', JSON.stringify(updated));
  };

  const clearHistory = () => {
    setCalculationHistory([]);
    localStorage.removeItem('calcHistory');
  };

  const filteredTools = ALL_TOOLS.filter(t => t.name.toLowerCase().includes(search.toLowerCase()));

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('theme', JSON.stringify(isDark));
  }, [isDark]);

  // Update document title based on active tool
  useEffect(() => {
    const activeTool = ALL_TOOLS.find(t => t.id === activeId);
    if (activeId === 'dashboard') {
      document.title = 'Calqtor - Advanced Calculator Suite | Free Online Calculators';
    } else if (activeId === 'home') {
      document.title = 'Home - Calqtor | Free Online Calculators';
    } else if (activeId === 'about') {
      document.title = 'About - Calqtor | Free Online Calculators';
    } else if (activeTool) {
      document.title = `${activeTool.name} Calculator - Calqtor | Free Online Calculator`;
    }
  }, [activeId]);

  const activeTool = ALL_TOOLS.find(t => t.id === activeId);

  const renderToolComponent = () => {
    const tool = ALL_TOOLS.find(t => t.id === activeId);
    if (!tool) return null;

    if (activeId === 'history') {
      return <HistoryCalc
        history={calculationHistory}
        onClear={clearHistory}
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
      />;
    }

    return tool.component;
  };

  return (
    <div className="h-screen w-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans flex fixed inset-0 overflow-hidden">
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:relative inset-y-0 left-0 z-50 flex flex-col
        bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800
        transition-transform duration-300 ease-in-out overflow-visible
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${sidebarOpen ? 'w-70' : 'w-22'} lg:w-auto
      `}>
        <div className="p-6 flex items-center gap-4">
          <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg">
            <Layers size={22} />
          </div>
          {sidebarOpen && <span className="font-black text-xl tracking-tighter">Calqtor</span>}
        </div>

        {/* Tooltips Container - Outside scrolling nav */}
        {!sidebarOpen && (
          <div className="absolute inset-0 pointer-events-none z-[200]">
            {ALL_TOOLS.map((tool, index) => (
              <div
                key={`tooltip-${tool.id}`}
                className="absolute left-full ml-2 opacity-0 transition-all duration-300 delay-300 transform scale-95 pointer-events-none"
                style={{
                  top: `${120 + (index * 60)}px`,
                  display: 'none'
                }}
                data-tooltip={tool.id}
              >
                <div className="bg-slate-900/95 backdrop-blur-sm text-white text-xs px-3 py-2 rounded-lg shadow-2xl max-w-48 border border-slate-700/50">
                  <div className="font-bold text-blue-400">{tool.name}</div>
                  <div className="text-slate-300 mt-1 leading-relaxed">{tool.desc}</div>
                  <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-slate-900/95 rotate-45 border-l border-b border-slate-700/50"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        <nav className="flex-grow px-4 space-y-1.5 py-4 overflow-y-auto custom-scrollbar relative z-10">
          <button
            onClick={() => setActiveId('dashboard')}
            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 relative group overflow-hidden
              ${activeId === 'dashboard'
                ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30 scale-[1.02]'
                : 'hover:bg-gradient-to-r hover:from-slate-50 hover:to-blue-50/50 dark:hover:from-slate-800/50 dark:hover:to-blue-900/20 text-slate-500 hover:text-blue-600 hover:scale-[1.01] hover:shadow-md'
              }
            `}
          >
            {/* Animated background */}
            <div className={`absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 opacity-0 transition-opacity duration-300
              ${activeId === 'dashboard' ? 'opacity-100' : 'group-hover:opacity-100'}
            `}></div>

            {/* Icon with bounce animation */}
            <div className={`relative z-10 transition-all duration-300 transform
              ${activeId === 'dashboard'
                ? 'text-white scale-110'
                : 'group-hover:text-blue-500 group-hover:scale-110 group-hover:rotate-3'
              }
            `}>
              <Grid size={20} />
            </div>

            {/* Name with slide animation */}
            {sidebarOpen && (
              <span className={`text-sm font-bold relative z-10 transition-all duration-300 transform
                ${activeId === 'dashboard' ? 'translate-x-1' : 'group-hover:translate-x-1'}
              `}>
                Dashboard
              </span>
            )}

            {/* Active indicator */}
            {activeId === 'dashboard' && (
              <>
                <div className="absolute left-0 w-1 h-full bg-gradient-to-b from-blue-400 to-blue-600 rounded-r-full animate-pulse"></div>
                <div className="absolute inset-0 bg-blue-500/10 animate-pulse"></div>
              </>
            )}

            {/* Hover effect ripple */}
            <div className="absolute inset-0 bg-blue-500/20 scale-0 rounded-2xl transition-transform duration-300 group-hover:scale-100"></div>
          </button>

          {/* Home Button */}
          <button
            onClick={() => setActiveId('home')}
            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 relative group overflow-hidden
              ${activeId === 'home'
                ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30 scale-[1.02]'
                : 'hover:bg-gradient-to-r hover:from-slate-50 hover:to-blue-50/50 dark:hover:from-slate-800/50 dark:hover:to-blue-900/20 text-slate-500 hover:text-blue-600 hover:scale-[1.01] hover:shadow-md'
              }
            `}
          >
            <div className={`relative z-10 transition-all duration-300 transform
              ${activeId === 'home' ? 'text-white scale-110' : 'group-hover:text-blue-500 group-hover:scale-110'
              }
            `}>
              <Home size={20} />
            </div>
            {sidebarOpen && (
              <span className={`text-sm font-bold relative z-10 transition-all duration-300 transform
                ${activeId === 'home' ? 'translate-x-1' : 'group-hover:translate-x-1'}
              `}>
                Home
              </span>
            )}
            {activeId === 'home' && (
              <div className="absolute left-0 w-1 h-full bg-gradient-to-b from-blue-400 to-blue-600 rounded-r-full animate-pulse"></div>
            )}
          </button>

          {/* About Button */}
          <button
            onClick={() => setActiveId('about')}
            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 relative group overflow-hidden
              ${activeId === 'about'
                ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg shadow-purple-500/30 scale-[1.02]'
                : 'hover:bg-gradient-to-r hover:from-slate-50 hover:to-purple-50/50 dark:hover:from-slate-800/50 dark:hover:to-purple-900/20 text-slate-500 hover:text-purple-600 hover:scale-[1.01] hover:shadow-md'
              }
            `}
          >
            <div className={`relative z-10 transition-all duration-300 transform
              ${activeId === 'about' ? 'text-white scale-110' : 'group-hover:text-purple-500 group-hover:scale-110'
              }
            `}>
              <Info size={20} />
            </div>
            {sidebarOpen && (
              <span className={`text-sm font-bold relative z-10 transition-all duration-300 transform
                ${activeId === 'about' ? 'translate-x-1' : 'group-hover:translate-x-1'}
              `}>
                About
              </span>
            )}
            {activeId === 'about' && (
              <div className="absolute left-0 w-1 h-full bg-gradient-to-b from-purple-400 to-purple-600 rounded-r-full animate-pulse"></div>
            )}
          </button>

          <div className="my-4 border-t border-slate-100 dark:border-slate-800 mx-2" />

          {ALL_TOOLS.map((tool, index) => (
            <div key={tool.id} className="relative group/menu">
              <button
                onClick={() => setActiveId(tool.id)}
                onMouseEnter={() => {
                  if (!sidebarOpen) {
                    const tooltip = document.querySelector(`[data-tooltip="${tool.id}"]`);
                    if (tooltip) {
                      tooltip.style.display = 'block';
                      tooltip.style.opacity = '1';
                      tooltip.style.transform = 'scale(1)';
                    }
                  }
                }}
                onMouseLeave={() => {
                  if (!sidebarOpen) {
                    const tooltip = document.querySelector(`[data-tooltip="${tool.id}"]`);
                    if (tooltip) {
                      tooltip.style.opacity = '0';
                      tooltip.style.transform = 'scale(0.95)';
                      setTimeout(() => tooltip.style.display = 'none', 300);
                    }
                  }
                }}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-200 relative group overflow-hidden
                  ${activeId === tool.id
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/30 scale-[1.02]'
                    : 'text-slate-500 hover:bg-gradient-to-r hover:from-slate-50 hover:to-blue-50/50 dark:hover:from-slate-800/50 dark:hover:to-blue-900/20 hover:text-blue-600 hover:scale-[1.01] hover:shadow-md'
                  }
                `}
                style={{
                  animationDelay: `${index * 50}ms`,
                  transform: activeId === tool.id ? 'translateX(4px)' : 'translateX(0px)'
                }}
              >
                {/* Animated background gradient */}
                <div className={`absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 opacity-0 transition-opacity duration-300
                  ${activeId === tool.id ? 'opacity-100' : 'group-hover:opacity-100'}
                `}></div>

                {/* Icon with bounce animation */}
                <div className={`relative z-10 transition-all duration-300 transform
                  ${activeId === tool.id
                    ? 'text-white scale-110'
                    : 'group-hover:text-blue-500 group-hover:scale-110 group-hover:rotate-3'
                  }
                `}>
                  {tool.icon}
                </div>

                {/* Name with slide animation */}
                {sidebarOpen && (
                  <span className={`text-sm font-medium relative z-10 transition-all duration-300 transform
                    ${activeId === tool.id
                      ? 'translate-x-1'
                      : 'group-hover:translate-x-1'
                    }
                  `}>
                    {tool.name}
                  </span>
                )}

                {/* Active indicator with pulse */}
                {activeId === tool.id && (
                  <>
                    <div className="absolute left-0 w-1 h-full bg-gradient-to-b from-blue-400 to-blue-600 rounded-r-full animate-pulse"></div>
                    <div className="absolute inset-0 bg-blue-500/10 animate-pulse"></div>
                  </>
                )}

                {/* Hover effect ripple */}
                <div className="absolute inset-0 bg-blue-500/20 scale-0 rounded-2xl transition-transform duration-300 group-hover:scale-100"></div>
              </button>

              {/* Enhanced Favorite Button */}
              <button
                onClick={(e) => { e.stopPropagation(); toggleFavorite(tool.id); }}
                className={`absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full transition-all duration-300 transform
                  ${favorites.includes(tool.id)
                    ? 'text-yellow-500 hover:text-yellow-600 scale-110 animate-pulse'
                    : 'text-slate-400 hover:text-yellow-500 opacity-0 group-hover:opacity-100 hover:scale-110'
                  }
                `}
              >
                <Star
                  size={14}
                  fill={favorites.includes(tool.id) ? 'currentColor' : 'none'}
                  className="transition-all duration-300"
                />
              </button>

            </div>
          ))}
        </nav>

        <div className="p-4 space-y-2">
          <button
            onClick={() => setIsDark(!isDark)}
            className="w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 relative group overflow-hidden hover:bg-gradient-to-r hover:from-slate-50 hover:to-amber-50/50 dark:hover:from-slate-800/50 dark:hover:to-amber-900/20 text-slate-400 hover:text-amber-600 hover:scale-[1.02] hover:shadow-md"
          >
            {/* Animated background */}
            <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-orange-500/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>

            {/* Icon with rotation animation */}
            <div className="relative z-10 transition-all duration-300 transform group-hover:rotate-12 group-hover:scale-110">
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </div>

            {/* Name with slide animation */}
            {sidebarOpen && (
              <span className="text-sm font-bold relative z-10 transition-all duration-300 transform group-hover:translate-x-1">
                {isDark ? 'Light Mode' : 'Dark Mode'}
              </span>
            )}

            {/* Hover effect ripple */}
            <div className="absolute inset-0 bg-amber-500/20 scale-0 rounded-2xl transition-transform duration-300 group-hover:scale-100"></div>
          </button>

          <button
            onClick={() => window.innerWidth >= 1024 ? setSidebarOpen(!sidebarOpen) : setMobileMenuOpen(!mobileMenuOpen)}
            className="w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 relative group overflow-hidden hover:bg-gradient-to-r hover:from-slate-50 hover:to-purple-50/50 dark:hover:from-slate-800/50 dark:hover:to-purple-900/20 text-slate-400 hover:text-purple-600 hover:scale-[1.02] hover:shadow-md"
          >
            {/* Animated background */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>

            {/* Icon with bounce animation */}
            <div className="relative z-10 transition-all duration-300 transform group-hover:scale-110 group-hover:-rotate-12">
              <Menu size={20} />
            </div>

            {/* Name with slide animation */}
            {sidebarOpen && (
              <span className="text-sm font-bold relative z-10 transition-all duration-300 transform group-hover:translate-x-1">
                {window.innerWidth >= 1024 ? (sidebarOpen ? 'Collapse' : 'Expand') : 'Menu'}
              </span>
            )}

            {/* Hover effect ripple */}
            <div className="absolute inset-0 bg-purple-500/20 scale-0 rounded-2xl transition-transform duration-300 group-hover:scale-100"></div>
          </button>
        </div>
      </aside>

      {/* Main View */}
      <main className="flex-1 h-full overflow-y-auto custom-scrollbar flex flex-col lg:ml-0">
        {/* Header - Hidden (using AppWrapper navbar) */}

        <div className="flex-1 p-4 sm:p-6 lg:p-12 max-w-7xl mx-auto w-full overflow-y-auto">
          <AnimatePresence mode="wait">
            {activeId === 'home' ? (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <HomePage onNavigate={setActiveId} />
              </motion.div>
            ) : activeId === 'about' ? (
              <motion.div
                key="about"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <AboutPage />
              </motion.div>
            ) : activeId === 'dashboard' ? (
              <motion.div
                key="dash"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                {/* Recently Used Tools */}
                {calculationHistory.length > 0 && (
                  <div className="mb-12">
                    <h2 className="text-2xl font-black mb-6 flex items-center gap-3">
                      <History size={24} className="text-blue-600" />
                      Recently Used
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {[...new Set(calculationHistory.slice(0, 6).map(h => h.toolId))]
                        .map(toolId => ALL_TOOLS.find(t => t.id === toolId))
                        .filter(Boolean)
                        .map((tool) => (
                          <motion.div
                            key={`recent-${tool.id}`}
                            whileHover={{ y: -3 }}
                            onClick={() => setActiveId(tool.id)}
                            className="group bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-2xl border border-blue-200 dark:border-blue-800 cursor-pointer shadow-sm hover:shadow-lg hover:border-blue-400 transition-all"
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
                                {tool.icon}
                              </div>
                              <div>
                                <h4 className="font-bold text-slate-900 dark:text-slate-100">{tool.name}</h4>
                                <p className="text-xs text-slate-500">{tool.cat}</p>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Favorite Tools */}
                {favorites.length > 0 && (
                  <div className="mb-12">
                    <h2 className="text-2xl font-black mb-6 flex items-center gap-3">
                      <Star size={24} className="text-yellow-500" fill="currentColor" />
                      Favorites
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {favorites.map(favId => {
                        const tool = ALL_TOOLS.find(t => t.id === favId);
                        return tool ? (
                          <motion.div
                            key={`fav-${tool.id}`}
                            whileHover={{ y: -3 }}
                            onClick={() => setActiveId(tool.id)}
                            className="group bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 p-6 rounded-2xl border border-yellow-200 dark:border-yellow-800 cursor-pointer shadow-sm hover:shadow-lg hover:border-yellow-400 transition-all"
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 bg-yellow-500 rounded-xl flex items-center justify-center text-white">
                                {tool.icon}
                              </div>
                              <div>
                                <h4 className="font-bold text-slate-900 dark:text-slate-100">{tool.name}</h4>
                                <p className="text-xs text-slate-500">{tool.cat}</p>
                              </div>
                            </div>
                          </motion.div>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}

                {/* All Tools */}
                <div>
                  <h2 className="text-2xl font-black mb-6">All Calculators</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                    {filteredTools.map((tool) => (
                      <motion.div
                        key={tool.id}
                        whileHover={{ y: -5 }}
                        onClick={() => setActiveId(tool.id)}
                        className="group bg-white dark:bg-slate-900 p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2.5rem] border border-slate-200 dark:border-slate-800 cursor-pointer shadow-sm hover:shadow-xl hover:border-blue-500/50 transition-all relative overflow-hidden"
                      >
                        <div className="absolute top-0 right-0 p-4 sm:p-6 lg:p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                          {React.cloneElement(tool.icon, { size: 60 })}
                        </div>
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-slate-50 dark:bg-slate-950 rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-inner">
                          {tool.icon}
                        </div>
                        <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-1 block">{tool.cat}</span>
                        <h3 className="text-lg sm:text-xl font-bold group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{tool.name}</h3>
                        <p className="text-slate-400 text-xs sm:text-sm mt-2 line-clamp-1 hidden sm:block">Professional {tool.name.toLowerCase()} utility</p>
                        <div className="mt-6 flex items-center text-blue-600 text-xs font-bold opacity-0 group-hover:opacity-100 transition-all">
                          Open Tool <ChevronRight size={14} className="ml-1" />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="tool-view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-3xl border border-white dark:border-slate-800 p-4 sm:p-6 lg:p-8 xl:p-16 rounded-2xl sm:rounded-3xl lg:rounded-[3.5rem] shadow-2xl"
              >
                {renderToolComponent()}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        body { font-family: 'Plus Jakarta Sans', sans-serif; overflow: hidden; }
        .custom-scrollbar::-webkit-scrollbar { width: 5px; height: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
        input[type='range']::-webkit-slider-thumb { -webkit-appearance: none; width: 20px; height: 20px; background: #2563eb; border-radius: 50%; border: 4px solid white; cursor: pointer; }
        select { -webkit-appearance: none; }
      `}</style>
    </div>
  );
}