import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { LECTURES, MODULES, LectureMetadata, ModuleInfo } from '../data/lectures';

@Injectable({ providedIn: 'root' })
export class LectureService {
  private http = inject(HttpClient);

  getAllLectures(): LectureMetadata[] {
    return LECTURES;
  }

  getLecture(id: number): LectureMetadata | undefined {
    return LECTURES.find(l => l.id === id);
  }

  getModules(): ModuleInfo[] {
    return MODULES;
  }

  getLecturesByModule(moduleName: string): LectureMetadata[] {
    return LECTURES.filter(l => l.module === moduleName);
  }

  getAdjacentLectures(id: number): { prev?: LectureMetadata; next?: LectureMetadata } {
    const idx = LECTURES.findIndex(l => l.id === id);
    return {
      prev: idx > 0 ? LECTURES[idx - 1] : undefined,
      next: idx < LECTURES.length - 1 ? LECTURES[idx + 1] : undefined,
    };
  }

  async fetchLectureContent(filename: string): Promise<string> {
    return firstValueFrom(
      this.http.get(`/lectures/${filename}`, { responseType: 'text' })
    );
  }

  searchLectures(query: string): LectureMetadata[] {
    const lower = query.toLowerCase();
    return LECTURES.filter(
      l =>
        l.title.toLowerCase().includes(lower) ||
        l.module.toLowerCase().includes(lower)
    );
  }
}
