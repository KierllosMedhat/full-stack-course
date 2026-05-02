import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LectureService } from '../../services/lecture.service';
import { ProgressService } from '../../services/progress.service';
import { MODULES, LectureMetadata } from '../../data/lectures';

@Component({
  selector: 'app-curriculum',
  imports: [RouterLink, FormsModule],
  templateUrl: './curriculum.html',
})
export class Curriculum {
  private lectureService = inject(LectureService);
  progress = inject(ProgressService);
  modules = MODULES;

  searchQuery = '';
  activeFilter = signal('All');
  private searchResults = signal<LectureMetadata[] | null>(null);

  filteredModules = computed(() => {
    const filter = this.activeFilter();
    const search = this.searchResults();
    let mods = filter === 'All' ? [...this.modules] : this.modules.filter(m => m.name === filter);
    if (search !== null) {
      const matchedModules = new Set(search.map(l => l.module));
      mods = mods.filter(m => matchedModules.has(m.name));
    }
    return mods;
  });

  setFilter(name: string): void {
    this.activeFilter.set(name);
  }

  onSearch(): void {
    const q = this.searchQuery.trim();
    if (!q) { this.searchResults.set(null); return; }
    this.searchResults.set(this.lectureService.searchLectures(q));
  }

  getModuleLectures(moduleName: string): LectureMetadata[] {
    const search = this.searchResults();
    const all = this.lectureService.getLecturesByModule(moduleName);
    if (search === null) return all;
    const ids = new Set(search.map(l => l.id));
    return all.filter(l => ids.has(l.id));
  }
}
