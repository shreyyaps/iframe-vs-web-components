import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="sticky top-0 z-20 border-b border-blue-800 bg-blue-900 text-white shadow-md">
      <div class="mx-auto flex max-w-6xl items-center gap-6 px-6 py-4">
        <a routerLink="/" class="flex items-center gap-2 text-xl font-bold tracking-tight">
          <span class="grid h-8 w-8 place-items-center rounded-md bg-white text-blue-900">N</span>
          Northwind Corp
        </a>

        <nav class="ml-auto flex items-center gap-1 text-sm font-medium">
          <a
            routerLink="/"
            routerLinkActive="bg-white/15"
            [routerLinkActiveOptions]="{ exact: true }"
            class="rounded-md px-3 py-2 transition hover:bg-white/10">Home</a>
          <a routerLink="/about" routerLinkActive="bg-white/15" class="rounded-md px-3 py-2 transition hover:bg-white/10">About</a>
          <a routerLink="/contact" routerLinkActive="bg-white/15" class="rounded-md px-3 py-2 transition hover:bg-white/10">Contact</a>
          <a routerLink="/performance" routerLinkActive="bg-white/15" class="rounded-md px-3 py-2 transition hover:bg-white/10">Performance</a>
          <button class="ml-2 rounded-md bg-amber-400 px-4 py-2 font-semibold text-blue-950 transition hover:bg-amber-300">
            Get a Quote
          </button>
        </nav>
      </div>
    </header>
  `,
})
export class NavbarComponent {}
