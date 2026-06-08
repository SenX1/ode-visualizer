/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Katex } from './Katex';
import { BookOpen, Compass, ChevronDown, ChevronUp, Layers, HelpCircle, TrendingUp } from 'lucide-react';

export function TheorySection() {
  const [expandedSection, setExpandedSection] = useState<string | null>('intro');

  const toggleSection = (id: string) => {
    if (expandedSection === id) {
      setExpandedSection(null);
    } else {
      setExpandedSection(id);
    }
  };

  return (
    <div id="theory-section" className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm overflow-hidden transition-all duration-300">
      
      {/* Header of Theory */}
      <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 flex items-center space-x-3">
        <BookOpen className="h-5 w-5 text-indigo-500" />
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans tracking-tight">
          Теоретическая справка
        </h2>
      </div>

      <div className="p-6 space-y-4">
        {/* SECTION 1: Ordinary Differential Equations */}
        <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
          <button
            onClick={() => toggleSection('intro')}
            className="w-full flex items-center justify-between p-4 bg-slate-50/30 dark:bg-slate-950/20 text-left font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850 transition"
          >
            <div className="flex items-center space-x-2.5">
              <span className="w-6 h-6 rounded-lg bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 flex items-center justify-center text-xs font-bold">1</span>
              <span>Что такое ОДУ I порядка?</span>
            </div>
            {expandedSection === 'intro' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          
          {expandedSection === 'intro' && (
            <div className="p-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <p>
                <strong>Обыкновенное дифференциальное уравнение (ОДУ) первого порядка</strong> — это уравнение, связывающее независимую переменную <Katex math="x" />, искомую функцию <Katex math="y(x)" /> и её первую производную <Katex math="y'" />:
              </p>
              <Katex math="F(x, y, y') = 0" block />
              <p>
                Если разрешить уравнение относительно производной, мы получим уравнение в <em>явном виде</em> (разрешенное относительно производной), которое задает скорость изменения функции в любой точке плоскости:
              </p>
              <Katex math="\frac{dy}{dx} = f(x, y)" block />
              <p>
                Решением такого уравнения является функция <Katex math="y = \phi(x)" />, которая при подстановке обращает равенство в тождество.
              </p>
            </div>
          )}
        </div>

        {/* SECTION 2: Direction Fields (Geometric Meaning) */}
        <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
          <button
            onClick={() => toggleSection('vector')}
            className="w-full flex items-center justify-between p-4 bg-slate-50/30 dark:bg-slate-950/20 text-left font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850 transition"
          >
            <div className="flex items-center space-x-2.5">
              <span className="w-6 h-6 rounded-lg bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 flex items-center justify-center text-xs font-bold">2</span>
              <span>Геометрический смысл: Поле направлений</span>
            </div>
            {expandedSection === 'vector' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          
          {expandedSection === 'vector' && (
            <div className="p-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <p>
                Каждое уравнение <Katex math="dy/dx = f(x, y)" /> имеет глубокую геометрическую интерпретацию:
              </p>
              <div className="p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/50 dark:border-indigo-900/30 space-y-2">
                <div className="flex items-start space-x-2">
                  <Compass className="h-4 w-4 text-indigo-500 mt-1 flex-shrink-0" />
                  <p className="text-xs text-indigo-950 dark:text-indigo-300">
                    В каждой точке координатной плоскости <Katex math="(x, y)" /> значение правой части <Katex math="f(x, y)" /> определяет угловой коэффициент <Katex math="k = \tan(\alpha)" /> касательной к искомой интегральной кривой.
                  </p>
                </div>
              </div>
              <p>
                Если в достаточном количестве точек <Katex math="(x, y)" /> построить короткие единичные отрезки с наклоном <Katex math="f(x, y)" />, мы получим текстуру, называемую <strong>полем направлений</strong> (slope field). 
              </p>
              <p>
                Интегральные кривые — это линии, которые в каждой своей точке <em>касаются</em> этих векторов. Они ведут себя как струйки воды в русле реки, направление течения которой задано полем направлений.
              </p>
            </div>
          )}
        </div>

        {/* SECTION 3: Cauchy Problem */}
        <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
          <button
            onClick={() => toggleSection('cauchy')}
            className="w-full flex items-center justify-between p-4 bg-slate-50/30 dark:bg-slate-950/20 text-left font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850 transition"
          >
            <div className="flex items-center space-x-2.5">
              <span className="w-6 h-6 rounded-lg bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 flex items-center justify-center text-xs font-bold">3</span>
              <span>Задача Коши и кривые</span>
            </div>
            {expandedSection === 'cauchy' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          
          {expandedSection === 'cauchy' && (
            <div className="p-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <p>
                Интегрируя ОДУ первого порядка, мы получаем бесконечное семейство решений, зависящих от произвольной константы <Katex math="C" /> (например, <Katex math="y = x^2 + C" />).
              </p>
              <p>
                <strong>Задача Коши</strong> требует отыскать конкретную интегральную кривую, которая проходит через фиксированную точку <Katex math="(x_0, y_0)" />:
              </p>
              <Katex math="y(x_0) = y_0" block />
              <p>
                Согласно <em>теореме Коши</em> (о существовании и единственности решения), если функция <Katex math="f(x, y)" /> и её частная производная по <Katex math="y" /> непрерывны в некоторой области, то через каждую точку этой области проходит <strong>ровно одна</strong> интегральная кривая.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                Интерактив: кликните по графику справа в любом месте, чтобы закрепить там точку Коши и увидеть, как кривая мгновенно выстраивается вдоль поля векторов!
              </p>
            </div>
          )}
        </div>

        {/* SECTION 4: Numerical Methods */}
        <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
          <button
            onClick={() => toggleSection('methods')}
            className="w-full flex items-center justify-between p-4 bg-slate-50/30 dark:bg-slate-950/20 text-left font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850 transition"
          >
            <div className="flex items-center space-x-2.5">
              <span className="w-6 h-6 rounded-lg bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 flex items-center justify-center text-xs font-bold">4</span>
              <span>Численные методы</span>
            </div>
            {expandedSection === 'methods' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          
          {expandedSection === 'methods' && (
            <div className="p-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <div className="space-y-2">
                <h4 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-emerald-500" /> Метод Эйлера (I порядок)
                </h4>
                <p>
                  Движение от <Katex math="x_n" /> к <Katex math="x_{n+1}" /> шагом <Katex math="h" /> происходит вдоль касательной в текущей точке:
                </p>
                <Katex math="y_{n+1} = y_n + h \cdot f(x_n, y_n)" block />
                <p className="text-xs text-amber-600 dark:text-amber-400 italic">
                  Быстрый метод с большой погрешностью <Katex math="O(h)" />, кривая часто «соскальзывает» с крутых траекторий.
                </p>
              </div>

              <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                <h4 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-indigo-500" /> Метод Рунге-Кутты 4-го порядка (RK4)
                </h4>
                <p>
                  Классический высокоточный метод с погрешностью порядка <Katex math="O(h^4)" />. Вычисляет четыре пробных угловых коэффициента на каждом шаге:
                </p>
                <div className="text-xs bg-slate-50/50 dark:bg-slate-950/20 p-2.5 rounded-xl font-mono text-slate-700 dark:text-slate-300 space-y-1">
                  <div><Katex math="k_1 = f(x_n, y_n)" /></div>
                  <div><Katex math="k_2 = f(x_n + \frac{h}{2}, y_n + \frac{h}{2} k_1)" /></div>
                  <div><Katex math="k_3 = f(x_n + \frac{h}{2}, y_n + \frac{h}{2} k_2)" /></div>
                  <div><Katex math="k_4 = f(x_n + h, y_n + h k_3)" /></div>
                </div>
                <p className="mt-1">
                  Итоговый сдвиг является взвешенным средним этих четырех значений:
                </p>
                <Katex math="y_{n+1} = y_n + \frac{h}{6} (k1 + 2k2 + 2k3 + k4)" block />
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Hints/Help card */}
        <div className="p-4 rounded-2xl bg-amber-50/40 dark:bg-amber-950/10 border border-amber-200/30 dark:border-amber-900/10 flex items-start space-x-3 mt-4">
          <HelpCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-amber-900 dark:text-amber-300">Быстрый старт:</h4>
            <p className="text-[11px] leading-relaxed text-amber-800 dark:text-amber-400">
              Выберите готовое уравнение в селекторе пресетов или введите собственную математическую функцию в окне редактора. После клика на график вы сможете увидеть, как поле мгновенно интегрируется из выбранной координаты.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
