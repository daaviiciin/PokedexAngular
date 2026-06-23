import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { PokeapiService } from '../../core/services/pokeapi';
import { NamedAPIResource } from '../../core/models/pokemon';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-region-pokemon',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './region-pokemon.html',
  styleUrls: ['./region-pokemon.css'],
})
export class RegionPokemonPage {
  private route = inject(ActivatedRoute);
  private api = inject(PokeapiService);

  regionName = signal('');
  loading = signal(true);
  error = signal<string | null>(null);
  allPokemon = signal<NamedAPIResource[]>([]);
  searchResult = signal<NamedAPIResource[] | null>(null);
  filter = signal('');
  limit = signal(24);
  offset = signal(0);
  regionInfo: Record<string, { gen: string; color: string }> = {
    kanto: { gen: 'Gen I', color: '#ef4444' },
    johto: { gen: 'Gen II', color: '#f59e0b' },
    hoenn: { gen: 'Gen III', color: '#10b981' },
    sinnoh: { gen: 'Gen IV', color: '#6366f1' },
    unova: { gen: 'Gen V', color: '#8b5cf6' },
    kalos: { gen: 'Gen VI', color: '#ec4899' },
    alola: { gen: 'Gen VII', color: '#f97316' },
    galar: { gen: 'Gen VIII', color: '#06b6d4' },
    paldea: { gen: 'Gen IX', color: '#a855f7' },
    hisui: { gen: 'Gen VIII', color: '#64748b' },
  };

  total = computed(() => this.allPokemon().length);

  paginatedItems = computed(() => {
    const items = this.allPokemon();
    return items.slice(this.offset(), this.offset() + this.limit());
  });

  displayItems = computed(() => {
    if (this.searchResult() !== null) {
      return this.searchResult()!;
    }
    return this.paginatedItems();
  });

  constructor() {
    const regionName = this.route.snapshot.paramMap.get('regionName');
    if (!regionName) {
      this.error.set('Falta el nombre de la region.');
      this.loading.set(false);
      return;
    }
    this.regionName.set(regionName);
    this.fetchRegionPokemon(regionName);
  }

  private fetchRegionPokemon(regionName: string): void {
    this.loading.set(true);
    this.error.set(null);

    this.api.region(regionName).subscribe({
      next: (region) => {
        if (region.pokedexes.length === 0) {
          this.error.set('Esta region no tiene Pokedex asociada.');
          this.loading.set(false);
          return;
        }
        const pokedexName = region.pokedexes[0].name;
        this.fetchPokedex(pokedexName);
      },
      error: () => {
        this.error.set('No se pudo cargar la region.');
        this.loading.set(false);
      },
    });
  }

  private fetchPokedex(pokedexName: string): void {
    this.api.pokedex(pokedexName).subscribe({
      next: (pokedex) => {
        const pokemonList: NamedAPIResource[] = pokedex.pokemon_entries.map((entry) => ({
          name: entry.pokemon_species.name,
          url: entry.pokemon_species.url.replace('pokemon-species', 'pokemon'),
        }));
        this.allPokemon.set(pokemonList);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el Pokedex de la region.');
        this.loading.set(false);
      },
    });
  }

  getIdFromUrl(url: string): number {
    const match = url.match(/\/pokemon\/(\d+)\/?/) || url.match(/\/pokemon-species\/(\d+)\/?/);
    return match ? Number(match[1]) : 0;
  }

  spriteUrl(id: number): string {
    return id ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png` : '';
  }

  getRegionColor(): string {
    return this.regionInfo[this.regionName()]?.color || '#64748b';
  }

  getRegionGen(): string {
    return this.regionInfo[this.regionName()]?.gen || '?';
  }

  prev(): void {
    const nextOffset = Math.max(0, this.offset() - this.limit());
    if (nextOffset !== this.offset()) {
      this.offset.set(nextOffset);
    }
  }

  next(): void {
    const nextOffset = this.offset() + this.limit();
    if (nextOffset < this.total()) {
      this.offset.set(nextOffset);
    }
  }

  setLimit(value: string): void {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return;
    this.limit.set(n);
    this.offset.set(0);
  }

  async setFilter(value: string): Promise<void> {
    const q = value.trim().toLowerCase();
    this.filter.set(q);
    this.offset.set(0);

    if (!q) {
      this.searchResult.set(null);
      return;
    }
    const filtered = this.allPokemon().filter((p) => {
      const id = this.getIdFromUrl(p.url).toString();
      return p.name.toLowerCase().includes(q) || id === q;
    });

    this.searchResult.set(filtered);
  }
}
