import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-about',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-blue-900 py-16 text-white">
      <div class="mx-auto max-w-6xl px-6">
        <h1 class="text-4xl font-extrabold">About Northwind Corp</h1>
        <p class="mt-3 max-w-2xl text-blue-100">
          Founded in 2009, we build the dependable infrastructure modern businesses run on.
        </p>
      </div>
    </section>

    <section class="bg-white py-16">
      <div class="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-2">
        <div>
          <h2 class="text-2xl font-bold text-blue-900">Our mission</h2>
          <p class="mt-3 text-slate-600">
            We believe great software should be reliable, secure, and invisible. Our teams
            obsess over the details so our customers can focus on their business.
          </p>
          <p class="mt-3 text-slate-600">
            From startups to the Fortune 500, organizations trust Northwind to keep their
            most important systems running.
          </p>
        </div>
        <div class="grid grid-cols-2 gap-4">
          @for (value of values; track value.title) {
            <div class="rounded-xl border border-slate-200 bg-slate-50 p-6">
              <div class="text-2xl">{{ value.icon }}</div>
              <h3 class="mt-2 font-semibold text-blue-900">{{ value.title }}</h3>
              <p class="mt-1 text-sm text-slate-500">{{ value.text }}</p>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class AboutComponent {
  protected readonly values = [
    { icon: '🛡️', title: 'Security first', text: 'Defense in depth across every layer.' },
    { icon: '⚡', title: 'Performance', text: 'Fast by default, at any scale.' },
    { icon: '🤝', title: 'Partnership', text: 'Your success is our success.' },
    { icon: '🌍', title: 'Global', text: 'Serving customers in 40+ countries.' },
  ];
}
