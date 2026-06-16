import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-contact',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-blue-900 py-16 text-white">
      <div class="mx-auto max-w-6xl px-6">
        <h1 class="text-4xl font-extrabold">Contact us</h1>
        <p class="mt-3 max-w-2xl text-blue-100">
          We'd love to hear from you. Reach out and our team will get back within one business day.
        </p>
      </div>
    </section>

    <section class="bg-white py-16">
      <div class="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-2">
        <form class="space-y-4" (submit)="$event.preventDefault()">
          <div>
            <label class="block text-sm font-medium text-slate-700">Name</label>
            <input class="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-600 focus:outline-none" placeholder="Jane Doe" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700">Email</label>
            <input type="email" class="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-600 focus:outline-none" placeholder="jane@company.com" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700">Message</label>
            <textarea rows="4" class="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-blue-600 focus:outline-none" placeholder="How can we help?"></textarea>
          </div>
          <button class="rounded-md bg-blue-700 px-6 py-2.5 font-semibold text-white transition hover:bg-blue-800">
            Send message
          </button>
        </form>

        <div class="space-y-6">
          @for (item of details; track item.label) {
            <div class="flex items-start gap-3">
              <span class="text-2xl">{{ item.icon }}</span>
              <div>
                <div class="font-semibold text-blue-900">{{ item.label }}</div>
                <div class="text-slate-600">{{ item.value }}</div>
              </div>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class ContactComponent {
  protected readonly details = [
    { icon: '📧', label: 'Email', value: 'hello@northwind.example' },
    { icon: '📞', label: 'Phone', value: '+1 (555) 012-3456' },
    { icon: '🏢', label: 'Office', value: '500 Market St, Suite 1200, San Francisco, CA' },
  ];
}
