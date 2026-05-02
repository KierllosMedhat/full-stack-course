import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProgressService } from '../../services/progress.service';
import { MODULES } from '../../data/lectures';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <!-- Hero Section -->
    <section class="relative pt-24 pb-20 overflow-hidden">
      <!-- Background -->
      <div class="absolute inset-0 bg-white dark:bg-gray-950"></div>
      <div class="absolute inset-0 bg-gradient-to-br from-blue-50/80 via-white to-purple-50/50 dark:from-gray-950 dark:via-blue-950/20 dark:to-gray-950"></div>
      <div class="absolute top-20 left-1/4 w-96 h-96 bg-blue-300/8 dark:bg-blue-500/5 rounded-full blur-3xl"></div>
      <div class="absolute bottom-0 right-1/4 w-80 h-80 bg-purple-300/8 dark:bg-purple-500/5 rounded-full blur-3xl"></div>

      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div class="text-center max-w-4xl mx-auto animate-fade-in-up">
          <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium mb-8">
            <span class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
            48 Lectures • 144 Hours • Hands-on Labs
          </div>

          <h1 class="text-5xl sm:text-6xl lg:text-7xl font-black text-gray-900 dark:text-white leading-tight tracking-tight">
            Full-Stack Web
            <span class="block bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 bg-clip-text text-transparent animate-gradient-x">
              Development
            </span>
          </h1>

          <p class="mt-6 text-lg sm:text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-2xl mx-auto">
            Master everything from HTML5 fundamentals to deploying full-stack applications with
            Angular, ASP.NET Core, and modern DevOps practices.
          </p>

          <div class="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a routerLink="/curriculum"
               class="px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-sm
                      shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:scale-[1.02]
                      active:scale-[0.98] transition-all duration-200">
              Browse Curriculum
            </a>
            <a routerLink="/lectures/1"
               class="px-8 py-3.5 rounded-xl bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 font-semibold text-sm
                      border border-gray-200 dark:border-gray-700 shadow-sm
                      hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-md
                      active:scale-[0.98] transition-all duration-200">
              Start Lecture 1 →
            </a>
          </div>
        </div>

        <!-- Stats -->
        <div class="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto animate-fade-in-up" style="animation-delay: 0.2s;">
          @for (stat of stats; track stat.label) {
            <div class="text-center p-4 rounded-xl bg-white/60 dark:bg-gray-800/40 backdrop-blur border border-gray-200/50 dark:border-gray-700/50">
              <div class="text-3xl font-black text-gray-900 dark:text-white">{{ stat.value }}</div>
              <div class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ stat.label }}</div>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Progress Section -->
    @if (progress.completedCount() > 0) {
      <section class="py-8 px-4">
        <div class="max-w-3xl mx-auto">
          <div class="p-6 rounded-2xl bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30
                      border border-blue-100 dark:border-blue-900/30">
            <div class="flex items-center justify-between mb-3">
              <span class="text-sm font-semibold text-gray-700 dark:text-gray-200">Your Progress</span>
              <span class="text-sm font-bold text-blue-600 dark:text-blue-400">{{ progress.progressPercent() }}%</span>
            </div>
            <div class="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div class="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                   [style.width.%]="progress.progressPercent()"></div>
            </div>
            <p class="mt-2 text-xs text-gray-500 dark:text-gray-400">
              {{ progress.completedCount() }} of {{ progress.totalCount }} lectures completed
            </p>
          </div>
        </div>
      </section>
    }

    <!-- Modules Section -->
    <section class="py-20 px-4">
      <div class="max-w-7xl mx-auto">
        <div class="text-center mb-14">
          <h2 class="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
            8 Comprehensive <span class="text-blue-600 dark:text-blue-400">Modules</span>
          </h2>
          <p class="mt-3 text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
            From the basics of HTML to deploying production-grade full-stack applications
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger-children">
          @for (mod of modules; track mod.name) {
            <a routerLink="/curriculum" [fragment]="mod.name"
               class="group p-6 rounded-2xl border border-gray-200 dark:border-gray-800
                      bg-white dark:bg-gray-900/50
                      hover:border-transparent hover:shadow-xl hover:shadow-gray-200/30 dark:hover:shadow-black/20
                      hover:-translate-y-1 transition-all duration-300">
              <div class="text-3xl mb-3">{{ mod.icon }}</div>
              <h3 class="text-lg font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {{ mod.name }}
              </h3>
              <p class="text-xs text-gray-400 dark:text-gray-500 mt-1 mb-3">Lectures {{ mod.lectureRange }}</p>
              <p class="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                {{ mod.description }}
              </p>
              <!-- Module progress bar -->
              <div class="mt-4 w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div class="h-full rounded-full bg-gradient-to-r transition-all duration-500"
                     [class]="getModuleGradient(mod.color)"
                     [style.width.%]="progress.getModuleProgress(mod.name).percent">
                </div>
              </div>
              <p class="text-xs text-gray-400 mt-1.5">
                {{ progress.getModuleProgress(mod.name).completed }}/{{ progress.getModuleProgress(mod.name).total }} complete
              </p>
            </a>
          }
        </div>
      </div>
    </section>

    <!-- Instructor Section -->
    <section class="py-20 px-4 bg-gray-50 dark:bg-gray-900/30">
      <div class="max-w-3xl mx-auto">
        <h2 class="text-3xl font-bold text-gray-900 dark:text-white mb-10 text-center">Your Instructor</h2>
        <div class="relative p-8 rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800
                    shadow-xl shadow-gray-100/50 dark:shadow-black/20 overflow-hidden">
          <!-- Decorative gradient blob -->
          <div class="absolute -top-16 -right-16 w-56 h-56 bg-gradient-to-br from-blue-400/20 to-purple-400/20 dark:from-blue-500/10 dark:to-purple-500/10 rounded-full blur-2xl pointer-events-none"></div>

          <div class="flex flex-col sm:flex-row items-center sm:items-start gap-6 relative">
            <!-- Avatar -->
            <div class="flex-shrink-0 w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600
                        flex items-center justify-center shadow-lg shadow-blue-500/25">
              <span class="text-3xl font-black text-white">KM</span>
            </div>

            <!-- Info -->
            <div class="flex-1 text-center sm:text-left">
              <h3 class="text-2xl font-bold text-gray-900 dark:text-white">Kyrillos Medhat</h3>
              <p class="text-blue-600 dark:text-blue-400 font-medium mt-0.5">Software Engineer &amp; Full-Stack Instructor</p>

              <p class="text-gray-600 dark:text-gray-300 mt-4 leading-relaxed text-sm">
                Teaching the complete journey from writing your first HTML tag to deploying production-ready
                full-stack applications with Angular, ASP.NET Core, and modern DevOps practices.
                48 lectures · 144 hours of hands-on content.
              </p>

              <div class="mt-5 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                <a href="https://kyrillos-medhat.vercel.app/" target="_blank" rel="noopener noreferrer"
                   class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl
                          bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold
                          shadow-md shadow-blue-500/20 hover:shadow-blue-500/30 hover:scale-[1.02]
                          active:scale-[0.98] transition-all duration-200">
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  View Portfolio
                </a>
                <span class="px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-sm font-medium">
                  🌐 Angular &amp; .NET Expert
                </span>
                <span class="px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-sm font-medium">
                  🚀 48 Lectures
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class Home {
  progress = inject(ProgressService);
  modules = MODULES;

  stats = [
    { value: '48', label: 'Lectures' },
    { value: '144', label: 'Hours' },
    { value: '8', label: 'Modules' },
    { value: '100+', label: 'Labs' },
  ];

  getModuleGradient(color: string): string {
    const gradients: Record<string, string> = {
      orange: 'from-orange-400 to-orange-600',
      blue: 'from-blue-400 to-blue-600',
      yellow: 'from-yellow-400 to-yellow-600',
      purple: 'from-purple-400 to-purple-600',
      cyan: 'from-cyan-400 to-cyan-600',
      red: 'from-red-400 to-red-600',
      green: 'from-green-400 to-green-600',
      indigo: 'from-indigo-400 to-indigo-600',
    };
    return gradients[color] || 'from-gray-400 to-gray-600';
  }
}
