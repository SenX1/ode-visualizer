import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { TheorySection } from './components/TheorySection';
import { OdeSandbox } from './components/OdeSandbox';
import { 
  Compass, RotateCcw, HelpCircle, Activity, 
  Lightbulb, GraduationCap, CheckCircle
} from 'lucide-react';
import { Katex } from './components/Katex';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    // Check if user has a preference, default to false (clean high-contrast light theme)
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('theme');
        if (stored) return stored === 'dark';
      } catch (e) {
        console.warn('LocalStorage access is blocked in this sandbox/iframe environment.', e);
      }
      try {
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
      } catch (e) {
        return false;
      }
    }
    return false;
  });

  // Apply theme class to root element
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      try {
        localStorage.setItem('theme', 'dark');
      } catch (e) {
        // Silently catch to prevent iframe security exceptions
      }
    } else {
      root.classList.remove('dark');
      try {
        localStorage.setItem('theme', 'light');
      } catch (e) {
        // Silently catch to prevent iframe security exceptions
      }
    }
  }, [isDark]);

  return (
    <div id="app-root" className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-slate-950 transition-colors duration-300">
      
      {/* HEADER SECTION */}
      <Header isDark={isDark} setIsDark={setIsDark} />

      {/* HERO HERO SECTION */}
      <section id="hero-banner" className="relative overflow-hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800/60 py-12 md:py-16 transition-all duration-300">
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-60 pointer-events-none"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30">
              <GraduationCap className="h-3 w-3" />
              <span>Интерактивный учебный стенд по высшей математике</span>
            </span>
            
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight font-sans">
              Геометрический смысл решений <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-blue-500 bg-clip-text text-transparent">
                дифференциальных уравнений
              </span>
            </h2>
            
            <p className="text-base text-slate-500 dark:text-slate-400 leading-relaxed">
              Дифференциальные уравнения первого порядка обычно воспринимаются как сухие формулы. 
              Этот интерактивный стенд раскрывает их <strong>геометрическую красоту</strong> — представляет уравнения в виде непрерывных направленных полей векторов, 
              заставляя интегральные траектории оживать прямо на ваших глазах при щелчке мыши!
            </p>
          </div>

          {/* Quick core concept badges layout */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl pt-4">
            <div className="flex items-start space-x-3 p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800/80">
              <div className="h-8 w-8 rounded-lg bg-blue-500/10 text-blue-500 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold">dy</div>
              <div>
                <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Поле направлений</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal mt-0.5">Векторы уклонов показывают направление локального роста функции.</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800/80">
              <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 font-bold">∫_y</div>
              <div>
                <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Задача Коши</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal mt-0.5">Уникальная кривая, проходящая через выбранную вами произвольную точку.</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800/80">
              <div className="h-8 w-8 rounded-lg bg-purple-500/10 text-purple-500 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold">RK</div>
              <div>
                <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Численные алгоритмы</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal mt-0.5">Супер-точное интегрирование методом Рунге-Кутты 4-го порядка.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN WORKSPACE SECTION */}
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        
        {/* Core dynamic layouts split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Side columns: Educational Content / Theory (4 columns total) */}
          <div className="lg:col-span-4 lg:sticky lg:top-20 space-y-6">
            <TheorySection />
            
            {/* Short Did you know block */}
            <div className="p-6 rounded-3xl bg-gradient-to-tr from-slate-900 to-slate-950 text-slate-300 border border-slate-800/60 shadow-lg space-y-3">
              <div className="flex items-center space-x-2 text-indigo-400">
                <Lightbulb className="h-4 w-4" />
                <h4 className="text-xs font-bold uppercase tracking-wider font-sans">
                  Знаете ли вы?
                </h4>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                Закон всемирного тяготения, рост популяций, распределение тепла и даже колебания биржевых котировок описываются дифференциальными уравнениями! 
                Качественное исследование поведения их решений на плоскости зачастую намного важнее, чем поиск точной аналитической формулы.
              </p>
            </div>
          </div>

          {/* Large column: Simulator and Plotting panel (8 columns total) */}
          <div className="lg:col-span-8">
            <OdeSandbox />
          </div>
        </div>

      </main>

      {/* FOOTER SECTION */}
      <footer id="footer-section" className="border-t border-slate-200 bg-white/50 py-8 dark:border-slate-800/80 dark:bg-slate-950/30 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 font-sans tracking-tight">
              Интерактивный учебный модуль «Геометрия ОДУ»
            </p>
            <p className="text-[10px] text-slate-400">
              Посвящается студентам физико-математических, инженерных и естественно-научных специальностей.
            </p>
          </div>
          
          <div className="text-[10px] text-slate-400 space-y-1">
            <p>© 2026 Разработано с использованием React, Tailwind CSS и Math.js</p>
            <p className="font-mono">Версия 1.0.0 • Учебный проект</p>
          </div>
        </div>
      </footer>

    </div>
  );
}

