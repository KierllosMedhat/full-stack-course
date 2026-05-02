import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ThemeService } from '../../services/theme.service';
import { ProgressService } from '../../services/progress.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
         [class]="scrolled()
           ? 'bg-white/80 dark:bg-gray-950/80 backdrop-blur-xl shadow-lg shadow-gray-200/20 dark:shadow-black/20'
           : 'bg-transparent'">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <!-- Logo -->
          <a routerLink="/" class="flex items-center gap-2.5 group">
            <div class="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center
                        shadow-lg shadow-blue-500/25 group-hover:shadow-blue-500/40 transition-shadow">
              <span class="text-white font-bold text-sm">FS</span>
            </div>
            <span class="font-bold text-lg text-gray-900 dark:text-white hidden sm:block">
              Full-Stack <span class="text-blue-600 dark:text-blue-400">Course</span>
            </span>
          </a>

          <!-- Desktop Nav -->
          <div class="hidden md:flex items-center gap-1">
            <a routerLink="/" routerLinkActive="!text-blue-600 dark:!text-blue-400"
               [routerLinkActiveOptions]="{exact: true}"
               class="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300
                      hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
              Home
            </a>
            <a routerLink="/curriculum" routerLinkActive="!text-blue-600 dark:!text-blue-400"
               class="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300
                      hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
              Curriculum
            </a>
            <a href="https://kyrillos-medhat.vercel.app/" target="_blank" rel="noopener noreferrer"
               class="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300
                      hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
              Instructor
              <svg class="w-3 h-3 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>

            <!-- Progress Badge -->
            <div class="ml-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 text-xs font-medium">
              {{ progress.completedCount() }}/{{ progress.totalCount }} done
            </div>

            <!-- Theme Toggle -->
            <button (click)="theme.toggle()"
                    class="ml-2 p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
                    [attr.aria-label]="theme.isDark() ? 'Switch to light mode' : 'Switch to dark mode'">
              @if (theme.isDark()) {
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              } @else {
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              }
            </button>
          </div>

          <!-- Mobile Menu Button -->
          <div class="flex md:hidden items-center gap-2">
            <button (click)="theme.toggle()"
                    class="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
              @if (theme.isDark()) {
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              } @else {
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              }
            </button>
            <button (click)="mobileOpen.set(!mobileOpen())"
                    class="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
              @if (mobileOpen()) {
                <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              } @else {
                <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              }
            </button>
          </div>
        </div>
      </div>

      <!-- Mobile Menu -->
      @if (mobileOpen()) {
        <div class="md:hidden bg-white/95 dark:bg-gray-950/95 backdrop-blur-xl border-t border-gray-200 dark:border-gray-800">
          <div class="px-4 py-3 space-y-1">
            <a routerLink="/" (click)="mobileOpen.set(false)"
               class="block px-4 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200
                      hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">Home</a>
            <a routerLink="/curriculum" (click)="mobileOpen.set(false)"
               class="block px-4 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200
                      hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">Curriculum</a>
            <a href="https://kyrillos-medhat.vercel.app/" target="_blank" rel="noopener noreferrer"
               class="flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200
                      hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">
              Instructor Portfolio
              <svg class="w-3.5 h-3.5 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
            <div class="px-4 py-2 text-xs font-medium text-blue-600 dark:text-blue-400">
              Progress: {{ progress.completedCount() }}/{{ progress.totalCount }} lectures
            </div>
          </div>
        </div>
      }
    </nav>
  `,
})
export class Navbar {
  theme = inject(ThemeService);
  progress = inject(ProgressService);
  mobileOpen = signal(false);
  scrolled = signal(false);

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', () => {
        this.scrolled.set(window.scrollY > 20);
      });
    }
  }
}
