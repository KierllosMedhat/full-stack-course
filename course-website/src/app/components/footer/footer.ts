import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  template: `
    <footer class="border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 mt-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <!-- Brand -->
          <div>
            <div class="flex items-center gap-2.5 mb-4">
              <div class="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                <span class="text-white font-bold text-sm">FS</span>
              </div>
              <span class="font-bold text-lg text-gray-900 dark:text-white">Full-Stack Course</span>
            </div>
            <p class="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
              A comprehensive 48-lecture master course covering front-end, back-end, and DevOps — from HTML5 to deployment.
            </p>
          </div>

          <!-- Modules -->
          <div>
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Modules</h3>
            <ul class="space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <li>🌐 HTML5 • 🎨 CSS3 • ⚡ JavaScript</li>
              <li>🧩 Bootstrap & Tailwind • 🔷 TypeScript</li>
              <li>🅰️ Angular • 💻 C# & .NET</li>
              <li>🚀 ASP.NET Core</li>
            </ul>
          </div>

          <!-- Instructor -->
          <div>
            <h3 class="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Instructor</h3>
            <div class="flex items-center gap-3 mb-4">
              <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-md shadow-blue-500/20 flex-shrink-0">
                <span class="text-sm font-bold text-white">KM</span>
              </div>
              <div>
                <p class="text-sm font-semibold text-gray-800 dark:text-gray-200">Kyrillos Medhat</p>
                <p class="text-xs text-gray-400 dark:text-gray-500">Software Engineer</p>
              </div>
            </div>
            <a href="https://kyrillos-medhat.vercel.app/" target="_blank" rel="noopener noreferrer"
               class="inline-flex items-center gap-1.5 text-sm text-blue-600 dark:text-blue-400
                      hover:text-blue-700 dark:hover:text-blue-300 transition-colors font-medium">
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              kyrillos-medhat.vercel.app
            </a>
            <div class="mt-3 space-y-1 text-xs text-gray-400 dark:text-gray-500">
              <p>48 Lectures • 144 Hours</p>
              <p>Theory + Hands-on Labs</p>
            </div>
          </div>
        </div>

        <div class="mt-10 pt-6 border-t border-gray-200 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400 dark:text-gray-500">
          <span>© {{ currentYear }} Full-Stack Web Development Course. All rights reserved.</span>
          <a href="https://kyrillos-medhat.vercel.app/" target="_blank" rel="noopener noreferrer"
             class="hover:text-blue-500 transition-colors">
            Built by Kyrillos Medhat
          </a>
        </div>
      </div>
    </footer>
  `,
})
export class Footer {
  currentYear = new Date().getFullYear();
}
