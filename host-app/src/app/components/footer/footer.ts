import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="bg-blue-950 text-blue-200">
      <div class="mx-auto grid max-w-6xl gap-8 px-6 py-12 md:grid-cols-4">
        <div>
          <div class="flex items-center gap-2 text-lg font-bold text-white">
            <span class="grid h-7 w-7 place-items-center rounded-md bg-white text-blue-900">N</span>
            Northwind Corp
          </div>
          <p class="mt-3 text-sm">Dependable software for modern business.</p>
        </div>

        @for (col of columns; track col.title) {
          <div>
            <h3 class="text-sm font-semibold uppercase tracking-wider text-white">{{ col.title }}</h3>
            <ul class="mt-3 space-y-2 text-sm">
              @for (link of col.links; track link) {
                <li><a href="#" class="transition hover:text-white">{{ link }}</a></li>
              }
            </ul>
          </div>
        }
      </div>
      <div class="border-t border-white/10 py-4 text-center text-xs text-blue-300">
        © 2026 Northwind Corp. All rights reserved.
      </div>
    </footer>
  `,
})
export class FooterComponent {
  protected readonly columns = [
    { title: 'Product', links: ['Features', 'Pricing', 'Integrations', 'Changelog'] },
    { title: 'Company', links: ['About', 'Careers', 'Press', 'Contact'] },
    { title: 'Resources', links: ['Docs', 'Blog', 'Support', 'Status'] },
  ];
}
