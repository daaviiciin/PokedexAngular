import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PokeapiService } from '../../core/services/pokeapi';
import { NamedAPIResource, PokemonListResponse } from '../../core/models/pokemon';

@Component({
  selector: 'app-pokemon-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './pokemon-list.html',
  styleUrls: ['./pokemon-list.css'],
})
export class PokemonList {
  private api = inject(PokeapiService);

  loading = signal(true);
  searchResult = signal<any[] | null>(null);
  error = signal<string | null>(null);
  items = signal<NamedAPIResource[]>([]);
  total = signal(0);
  limit = signal(24);
  offset = signal(0);
  filter = signal('');


  constructor() {
    this.fetch();
  }

  

  fetch(): void {
    this.loading.set(true);
    this.error.set(null);

    this.api.list(this.limit(), this.offset()).subscribe({
      next: (res: PokemonListResponse) => {
        this.items.set(res.results);
        this.total.set(res.count);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar la lista.');
        this.loading.set(false);
      },
    });
  }

  prev(): void {
    const nextOffset = Math.max(0, this.offset() - this.limit());
    if (nextOffset !== this.offset()) {
      this.offset.set(nextOffset);
      this.fetch();
    }
  }

  next(): void {
    const nextOffset = this.offset() + this.limit();
    if (nextOffset < this.total()) {
      this.offset.set(nextOffset);
      this.fetch();
    }
  }

setLimit(value: string): void {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return;

  this.limit.set(n);
  this.offset.set(0);

  this.fetch();
}


  getIdFromUrl(url: string): number {
    const match = url.match(/\/pokemon\/(\d+)\//);
    return match ? Number(match[1]) : 0;
  }

  filteredItems = computed(() => {
  const q = this.filter().trim().toLowerCase();
  if (!q) return this.items();

  return this.items().filter(p => {
    const id = this.getIdFromUrl(p.url).toString();
    return (
      p.name.toLowerCase().includes(q) ||
      id === q
    );
  });
});

    async setFilter(value: string): Promise<void> {
  const q = value.trim().toLowerCase();
  this.filter.set(q);
  this.offset.set(0);

  if (!q) {
    this.searchResult.set(null);
    return;
  }

  this.loading.set(true);

  try {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${q}`);

    if (!res.ok) {
      this.searchResult.set([]);
      return;
    }

    const data = await res.json();

    this.searchResult.set([
      {
        name: data.name,
        url: `https://pokeapi.co/api/v2/pokemon/${data.id}/`,
      },
    ]);
  } catch {
    this.searchResult.set([]);
  } finally {
    this.loading.set(false);
  }
}






  spriteUrl(id: number): string {
    return id ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png` : '';
  }
}
