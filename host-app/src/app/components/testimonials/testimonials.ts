import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-testimonials',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-white py-20">
      <div class="mx-auto max-w-6xl px-6">
        <h2 class="text-center text-3xl font-bold text-blue-900">What our customers say</h2>
        <p class="mx-auto mt-2 max-w-xl text-center text-slate-500">
          Trusted by industry leaders to deliver business-critical software.
        </p>

        <div class="mt-12 grid gap-6 md:grid-cols-3">
          @for (t of testimonials; track t.name) {
            <figure class="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
              <div class="text-amber-400">★★★★★</div>
              <blockquote class="mt-3 flex-1 text-slate-700">"{{ t.quote }}"</blockquote>
              <figcaption class="mt-5 flex items-center gap-3">
                <span class="grid h-10 w-10 place-items-center rounded-full bg-blue-900 font-bold text-white">
                  {{ t.initials }}
                </span>
                <span>
                  <span class="block font-semibold text-blue-900">{{ t.name }}</span>
                  <span class="block text-xs text-slate-500">{{ t.role }}</span>
                </span>
              </figcaption>
            </figure>
          }
        </div>
      </div>
    </section>
  `,
})
export class TestimonialsComponent {
  protected readonly testimonials = [
    {
      quote: 'Northwind transformed how we ship products. Rock-solid and a joy to work with.',
      name: 'Sarah Chen',
      role: 'CTO, Vela Logistics',
      initials: 'SC',
    },
    {
      quote: 'The reliability is unmatched. We migrated in a weekend and never looked back.',
      name: 'Marcus Reed',
      role: 'VP Engineering, Brightline',
      initials: 'MR',
    },
    {
      quote: 'Support is incredible and the platform just scales. Highly recommended.',
      name: 'Aisha Khan',
      role: 'Head of Ops, Meridian',
      initials: 'AK',
    },
  ];
}
