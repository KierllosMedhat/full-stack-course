import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LectureService } from '../../services/lecture.service';
import { MarkdownService, TocEntry } from '../../services/markdown.service';
import { ProgressService } from '../../services/progress.service';
import { LectureMetadata } from '../../data/lectures';

@Component({
  selector: 'app-lecture',
  imports: [RouterLink],
  templateUrl: './lecture.html',
})
export class Lecture implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private lectureService = inject(LectureService);
  private markdownService = inject(MarkdownService);
  progress = inject(ProgressService);

  lecture = signal<LectureMetadata | undefined>(undefined);
  content = signal('');
  toc = signal<TocEntry[]>([]);
  prev = signal<LectureMetadata | undefined>(undefined);
  next = signal<LectureMetadata | undefined>(undefined);
  loading = signal(true);
  tocOpen = signal(false);
  activeTocId = signal('');

  private scrollListener: (() => void) | null = null;

  async ngOnInit() {
    this.route.params.subscribe(async params => {
      const id = +params['id'];
      this.loading.set(true);
      window.scrollTo({ top: 0 });

      const meta = this.lectureService.getLecture(id);
      this.lecture.set(meta);

      if (meta) {
        const { prev, next } = this.lectureService.getAdjacentLectures(id);
        this.prev.set(prev);
        this.next.set(next);

        try {
          const raw = await this.lectureService.fetchLectureContent(meta.filename);
          const tocEntries = this.markdownService.extractToc(raw);
          this.toc.set(tocEntries);
          const html = await this.markdownService.parse(raw);
          this.content.set(html);
        } catch (e) {
          this.content.set('<p class="text-red-500">Failed to load lecture content.</p>');
        }
      }
      this.loading.set(false);
      this.setupScrollSpy();
    });
  }

  ngOnDestroy() {
    if (this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener);
    }
  }

  toggleComplete(): void {
    const l = this.lecture();
    if (l) this.progress.toggleComplete(l.id);
  }

  isCompleted(): boolean {
    const l = this.lecture();
    return l ? this.progress.isCompleted(l.id) : false;
  }

  scrollToSection(id: string): void {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    this.tocOpen.set(false);
  }

  private setupScrollSpy(): void {
    if (this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener);
    }
    this.scrollListener = () => {
      const entries = this.toc();
      if (!entries.length) return;
      let active = entries[0]?.id || '';
      for (const entry of entries) {
        const el = document.getElementById(entry.id);
        if (el && el.getBoundingClientRect().top <= 120) {
          active = entry.id;
        }
      }
      this.activeTocId.set(active);
    };
    window.addEventListener('scroll', this.scrollListener, { passive: true });
  }
}
