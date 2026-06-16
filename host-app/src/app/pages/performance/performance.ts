import { DecimalPipe } from '@angular/common';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { PerfMetrics, ProfilerService } from '../../services/profiler.service';

@Component({
  selector: 'app-performance',
  imports: [DecimalPipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-blue-900 py-12 text-white">
      <div class="mx-auto max-w-6xl px-6">
        <h1 class="text-4xl font-extrabold">Performance Lab</h1>
        <p class="mt-3 max-w-3xl text-blue-100">
          The same <strong>heavy</strong> marketplace (a {{ catalogNote }} catalog), embedded two ways:
          as <strong>Angular Elements Web Components</strong> (shared runtime) and as
          <strong>&lt;iframe&gt;s</strong> (a full duplicate runtime each). Mount several and watch
          the iframe cost scale.
        </p>

        <div class="mt-6 flex flex-wrap items-center gap-3">
          <span class="text-sm text-blue-200">Instances to mount:</span>
          @for (n of [1, 2, 3, 5]; track n) {
            <button (click)="setCount(n)" [class]="count() === n ? activeBtn : idleBtn">{{ n }}×</button>
          }
          <button
            (click)="run()"
            [disabled]="running()"
            class="ml-2 rounded-md bg-amber-400 px-6 py-2 font-semibold text-blue-950 transition hover:bg-amber-300 disabled:opacity-60">
            {{ running() ? 'Profiling…' : 'Run profiling' }}
          </button>
        </div>
      </div>
    </section>

    <!-- metrics -->
    <section class="bg-slate-100 py-10">
      <div class="mx-auto grid max-w-6xl gap-6 px-6 md:grid-cols-2">
        @for (m of [wc(), frame()]; track $index) {
          <div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            @if (m) {
              <div class="flex items-baseline justify-between">
                <h2 class="text-lg font-bold text-blue-900">{{ m.approach }}</h2>
                <span class="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                  {{ m.instances }}× mounted
                </span>
              </div>
              <div class="mt-4 space-y-2">
                @for (s of m.steps; track s.label) {
                  <div class="flex items-baseline justify-between gap-4 border-b border-slate-100 pb-2">
                    <span class="text-sm text-slate-600">{{ s.label }}</span>
                    <span class="whitespace-nowrap font-mono text-sm font-semibold text-blue-700">
                      {{ s.ms != null ? s.ms + ' ms' : '—' }}
                    </span>
                  </div>
                }
                <div class="flex items-baseline justify-between gap-4 pt-1">
                  <span class="text-sm font-semibold text-slate-800">Total wall-clock</span>
                  <span class="whitespace-nowrap font-mono text-base font-bold text-emerald-600">{{ m.totalMs }} ms</span>
                </div>
                <div class="flex items-baseline justify-between gap-4">
                  <span class="text-sm text-slate-600">Cost per instance</span>
                  <span class="whitespace-nowrap font-mono text-sm font-semibold text-indigo-600">{{ m.perInstanceMs }} ms</span>
                </div>
              </div>

              <dl class="mt-4 grid grid-cols-3 gap-2 text-center">
                <div class="rounded-lg bg-slate-50 p-3">
                  <dt class="text-xs text-slate-500">Bundle</dt>
                  <dd class="font-mono text-sm font-semibold">{{ m.bundleKB != null ? m.bundleKB + ' KB' : 'hidden' }}</dd>
                </div>
                <div class="rounded-lg bg-slate-50 p-3">
                  <dt class="text-xs text-slate-500">Host DOM nodes</dt>
                  <dd class="font-mono text-sm font-semibold">{{ m.hostDomNodes | number }}</dd>
                </div>
                <div class="rounded-lg bg-slate-50 p-3">
                  <dt class="text-xs text-slate-500">Host heap Δ</dt>
                  <dd class="font-mono text-sm font-semibold">{{ m.hostHeapDeltaMB != null ? m.hostHeapDeltaMB + ' MB' : 'n/a' }}</dd>
                </div>
              </dl>

              <ul class="mt-4 list-disc space-y-1 pl-5 text-xs text-slate-500">
                @for (n of m.notes; track n) { <li>{{ n }}</li> }
              </ul>
            } @else {
              <div class="py-10 text-center text-slate-400">Press “Run profiling”.</div>
            }
          </div>
        }
      </div>

      @if (note()) {
        <div class="mx-auto mt-6 max-w-6xl px-6">
          <div class="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
            {{ note() }}
          </div>
        </div>
      }
    </section>

    <!-- the live embeds, side by side -->
    <section class="bg-white py-10">
      <div class="mx-auto grid max-w-6xl gap-6 px-6 lg:grid-cols-2">
        <div>
          <h3 class="mb-2 font-semibold text-blue-900">① Web Component embeds ({{ count() }}×)</h3>
          <div #wcHost class="space-y-3"></div>
        </div>
        <div>
          <h3 class="mb-2 font-semibold text-blue-900">② iframe embeds ({{ count() }}×)</h3>
          <div #frameHost class="space-y-3"></div>
        </div>
      </div>
    </section>
  `,
})
export class PerformanceComponent implements AfterViewInit {
  private readonly profiler = inject(ProfilerService);

  private readonly wcHost = viewChild.required<ElementRef<HTMLDivElement>>('wcHost');
  private readonly frameHost = viewChild.required<ElementRef<HTMLDivElement>>('frameHost');

  protected readonly catalogNote = '400-product';
  protected readonly activeBtn =
    'rounded-md px-4 py-1.5 text-sm font-semibold transition bg-amber-400 text-blue-950';
  protected readonly idleBtn =
    'rounded-md px-4 py-1.5 text-sm font-semibold transition bg-white/10 text-white hover:bg-white/20';
  protected readonly count = signal(3);
  protected readonly running = signal(false);
  protected readonly wc = signal<PerfMetrics | null>(null);
  protected readonly frame = signal<PerfMetrics | null>(null);
  protected readonly note = signal<string>('');

  ngAfterViewInit(): void {
    void this.run();
  }

  setCount(n: number): void {
    this.count.set(n);
  }

  async run(): Promise<void> {
    if (this.running()) return;
    this.running.set(true);
    this.wc.set(null);
    this.frame.set(null);
    this.note.set('');

    const n = this.count();

    // Sequential so heap deltas don't overlap.
    try {
      this.wc.set(await this.profiler.profileWebComponent(this.wcHost().nativeElement, n));
    } catch (e) {
      console.error(e);
    }
    try {
      this.frame.set(await this.profiler.profileIframe(this.frameHost().nativeElement, n));
    } catch (e) {
      console.error(e);
      this.note.set('Could not load the iframe(s) — is the marketplace running on http://localhost:4300?');
    }

    const wc = this.wc();
    const fr = this.frame();
    if (wc && fr) {
      const ratio = (fr.totalMs / Math.max(1, wc.totalMs)).toFixed(1);
      this.note.set(
        `Mounting ${n}× : Web Components booted the runtime once and shared it, so each extra embed was ` +
          `~${wc.perInstanceMs} ms. Each iframe booted a full duplicate runtime (~${fr.perInstanceMs} ms each), ` +
          `making the iframe path ~${ratio}× slower overall — and its memory lives in separate renderer ` +
          `processes the host can't see, so the real RAM gap is larger than "Host heap Δ" shows. ` +
          `Numbers vary per machine/run.`,
      );
    }
    this.running.set(false);
  }
}
