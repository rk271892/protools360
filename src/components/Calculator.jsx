import React, { useState } from 'react';
import { Divide, Minus, Plus, Equal, Delete } from 'lucide-react';

const safeEval = (equation) => {
  try {
    const sanitized = equation
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/[^-()\d/*+.]/g, '');
    return new Function(`return ${sanitized}`)();
  } catch { return 'Error'; }
};

const CalcButton = ({ children, onClick, variant = 'default', className = '' }) => {
  const styles = {
    default: 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700',
    primary: 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 hover:bg-blue-700',
    operator: 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-bold hover:bg-blue-100',
    danger: 'bg-red-500 text-white hover:bg-red-600'
  };
  return (
    <button
      onClick={onClick}
      className={`p-3 rounded-xl text-base font-bold flex items-center justify-center transition-all active:scale-95 ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

const Calculator = () => {
  const [display, setDisplay] = useState('0');
  const [eq, setEq] = useState('');
  const [mode, setMode] = useState('standard'); // standard or scientific
  const [memory, setMemory] = useState(0);
  const [degMode, setDegMode] = useState(true);

  const handleNum = (n) => setDisplay(d => d === '0' ? n : d + n);
  const handleOp = (o) => { setEq(display + ' ' + o + ' '); setDisplay('0'); };
  const solve = () => {
    const res = safeEval(eq + display);
    setDisplay(String(res));
    setEq('');
  };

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
        case 'sqrt':
          result = Math.sqrt(val);
          break;
        case 'square':
          result = val * val;
          break;
        case 'log':
          result = Math.log10(val);
          break;
        case 'ln':
          result = Math.log(val);
          break;
        case 'pi':
          result = Math.PI;
          break;
        case 'e':
          result = Math.E;
          break;
        case '1/x':
          result = 1 / val;
          break;
        default:
          result = val;
      }
      setDisplay(String(result));
    } catch (error) {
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
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white p-4 sm:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-black mb-3 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
            ProCalc
          </h1>
          <p className="text-slate-400">Professional Scientific Calculator</p>
        </div>

        {/* Mode Toggle */}
        <div className="flex gap-2 justify-center mb-4">
          <button
            onClick={() => setMode('standard')}
            className={`px-6 py-2 rounded-xl font-bold transition-all ${
              mode === 'standard'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            Standard
          </button>
          <button
            onClick={() => setMode('scientific')}
            className={`px-6 py-2 rounded-xl font-bold transition-all ${
              mode === 'scientific'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            Scientific
          </button>
        </div>

        {/* Display */}
        <div className="bg-slate-950/50 backdrop-blur-xl border border-slate-700 p-6 rounded-3xl text-right">
          <div className="text-slate-400 text-sm h-5 mb-1 flex justify-between">
            {mode === 'scientific' && (
              <span className="text-xs">
                {degMode ? 'DEG' : 'RAD'} | M={memory !== 0 ? memory.toFixed(2) : '0'}
              </span>
            )}
            <span className="truncate">{eq}</span>
          </div>
          <div className="text-4xl font-black truncate">{display}</div>
        </div>

        {mode === 'standard' ? (
          // Standard Calculator
          <div className="grid grid-cols-4 gap-2">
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
        ) : (
          // Scientific Calculator
          <div className="space-y-2">
            {/* Memory Row */}
            <div className="grid grid-cols-4 gap-2">
              <CalcButton onClick={() => handleMemory('MC')} className="text-xs">MC</CalcButton>
              <CalcButton onClick={() => handleMemory('MR')} className="text-xs">MR</CalcButton>
              <CalcButton onClick={() => handleMemory('MS')} className="text-xs">MS</CalcButton>
              <CalcButton onClick={() => handleMemory('M+')} className="text-xs">M+</CalcButton>
            </div>

            {/* Functions Row 1 */}
            <div className="grid grid-cols-4 gap-2">
              <CalcButton variant="operator" onClick={() => handleFunction('sin')} className="text-xs">sin</CalcButton>
              <CalcButton variant="operator" onClick={() => handleFunction('cos')} className="text-xs">cos</CalcButton>
              <CalcButton variant="operator" onClick={() => handleFunction('tan')} className="text-xs">tan</CalcButton>
              <CalcButton variant="operator" onClick={() => setDegMode(!degMode)} className="text-xs">
                {degMode ? 'RAD' : 'DEG'}
              </CalcButton>
            </div>

            {/* Functions Row 2 */}
            <div className="grid grid-cols-4 gap-2">
              <CalcButton variant="operator" onClick={() => handleFunction('log')} className="text-xs">log</CalcButton>
              <CalcButton variant="operator" onClick={() => handleFunction('ln')} className="text-xs">ln</CalcButton>
              <CalcButton variant="operator" onClick={() => handleFunction('sqrt')} className="text-xs">√</CalcButton>
              <CalcButton variant="operator" onClick={() => handleFunction('square')} className="text-xs">x²</CalcButton>
            </div>

            {/* Functions Row 3 */}
            <div className="grid grid-cols-4 gap-2">
              <CalcButton variant="operator" onClick={() => handleFunction('pi')} className="text-xs">π</CalcButton>
              <CalcButton variant="operator" onClick={() => handleFunction('e')} className="text-xs">e</CalcButton>
              <CalcButton variant="operator" onClick={() => handleFunction('1/x')} className="text-xs">1/x</CalcButton>
              <CalcButton variant="operator" onClick={() => handleOp('%')} className="text-xs">%</CalcButton>
            </div>

            {/* Standard Number Pad */}
            <div className="grid grid-cols-4 gap-2">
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
        )}
      </div>
    </div>
  );
};

export default Calculator;
