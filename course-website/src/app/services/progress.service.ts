import { Injectable, signal, computed } from '@angular/core';
import { LECTURES } from '../data/lectures';

@Injectable({ providedIn: 'root' })
export class ProgressService {
  private readonly STORAGE_KEY = 'course-progress';
  private completedIds = signal<Set<number>>(this.loadProgress());

  completedCount = computed(() => this.completedIds().size);
  totalCount = LECTURES.length;
  progressPercent = computed(() =>
    Math.round((this.completedIds().size / this.totalCount) * 100)
  );

  isCompleted(lectureId: number): boolean {
    return this.completedIds().has(lectureId);
  }

  toggleComplete(lectureId: number): void {
    this.completedIds.update(set => {
      const next = new Set(set);
      if (next.has(lectureId)) {
        next.delete(lectureId);
      } else {
        next.add(lectureId);
      }
      this.saveProgress(next);
      return next;
    });
  }

  markComplete(lectureId: number): void {
    this.completedIds.update(set => {
      const next = new Set(set);
      next.add(lectureId);
      this.saveProgress(next);
      return next;
    });
  }

  getModuleProgress(moduleName: string): { completed: number; total: number; percent: number } {
    const moduleLectures = LECTURES.filter(l => l.module === moduleName);
    const completed = moduleLectures.filter(l => this.completedIds().has(l.id)).length;
    return {
      completed,
      total: moduleLectures.length,
      percent: moduleLectures.length > 0 ? Math.round((completed / moduleLectures.length) * 100) : 0,
    };
  }

  private loadProgress(): Set<number> {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? new Set(JSON.parse(data)) : new Set();
    } catch {
      return new Set();
    }
  }

  private saveProgress(ids: Set<number>): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify([...ids]));
  }
}
