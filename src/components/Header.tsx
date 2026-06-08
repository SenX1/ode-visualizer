/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Sun, Moon, Compass, Github } from 'lucide-react';

interface HeaderProps {
  isDark: boolean;
  setIsDark: (dark: boolean) => void;
}

export function Header({ isDark, setIsDark }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b backdrop-blur-md transition-colors duration-300 border-slate-200/80 bg-white/80 dark:border-slate-800/80 dark:bg-slate-900/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo and Title */}
        <div id="brand-container" className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm shadow-blue-500/20">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
              Геометрия<span className="text-blue-600 dark:text-blue-400">ОДУ</span>
              <span className="hidden sm:inline-block rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                Sleek Theme
              </span>
            </h1>
          </div>
        </div>

        {/* Action Controls */}
        <div id="header-actions" className="flex items-center space-x-4">
          <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-slate-400 uppercase tracking-wider font-mono">
            <span className="h-2 w-2 rounded-full bg-blue-500"></span>
            stable phase-space
          </span>

          {/* Theme Toggle Button */}
          <button
            id="theme-toggle"
            onClick={() => setIsDark(!isDark)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-all hover:bg-slate-50 hover:text-slate-900 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white"
            title={isDark ? 'Переключить на светлую тему' : 'Переключить на темную тему'}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* GitHub Pages style badge (educational) */}
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-xl border border-slate-200 bg-white text-slate-600 transition-all hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white"
          >
            <Github className="h-4 w-4" />
            <span>GitHub Pages</span>
          </a>
        </div>
      </div>
    </header>
  );
}
