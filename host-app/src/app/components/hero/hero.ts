import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white">
      <div class="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-2 md:items-center">
        <div>
          <span class="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-200">
            Enterprise Solutions
          </span>
          <h1 class="mt-4 text-4xl font-extrabold leading-tight md:text-5xl">
            Powering modern business with reliable software.
          </h1>
          <p class="mt-4 max-w-md text-blue-100">
            Northwind Corp builds dependable platforms trusted by teams worldwide.
            Scalable, secure, and built to grow with you.
          </p>
          <div class="mt-8 flex flex-wrap gap-3">
            <button class="rounded-md bg-amber-400 px-6 py-3 font-semibold text-blue-950 transition hover:bg-amber-300">
              Start Free Trial
            </button>
            <button class="rounded-md border border-white/30 px-6 py-3 font-semibold transition hover:bg-white/10">
              Watch Demo
            </button>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          @for (stat of stats; track stat.label) {
            <div class="rounded-xl bg-white/10 p-6 backdrop-blur">
              <div class="text-3xl font-bold text-amber-400">{{ stat.value }}</div>
              <div class="mt-1 text-sm text-blue-100">{{ stat.label }}</div>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class HeroComponent {
  protected readonly stats = [
    { value: '12k+', label: 'Active customers' },
    { value: '99.9%', label: 'Uptime SLA' },
    { value: '40+', label: 'Countries served' },
    { value: '24/7', label: 'Support' },
  ];
}
