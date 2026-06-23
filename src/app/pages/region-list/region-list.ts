import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PokeapiService } from '../../core/services/pokeapi';
import { NamedAPIResource } from '../../core/models/pokemon';

@Component({
  selector: 'app-region-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './region-list.html',
  styleUrls: ['./region-list.css'],
})
export class RegionListPage {
  private api = inject(PokeapiService);

  loading = signal(true);
  error = signal<string | null>(null);
  regions = signal<NamedAPIResource[]>([]);

  regionInfo: Record<string, { gen: string; games: string; color: string }> = {
    kanto: { gen: 'Gen I', games: 'Rojo/Azul/Amarillo', color: '#ef4444' },
    johto: { gen: 'Gen II', games: 'Oro/Plata/Cristal', color: '#f59e0b' },
    hoenn: { gen: 'Gen III', games: 'Rubí/Zafiro/Esmeralda', color: '#10b981' },
    sinnoh: { gen: 'Gen IV', games: 'Diamante/Perla/Platino', color: '#6366f1' },
    unova: { gen: 'Gen V', games: 'Blanco/Negro', color: '#8b5cf6' },
    kalos: { gen: 'Gen VI', games: 'X/Y', color: '#ec4899' },
    alola: { gen: 'Gen VII', games: 'Sol/Luna', color: '#f97316' },
    galar: { gen: 'Gen VIII', games: 'Espada/Escudo', color: '#06b6d4' },
    paldea: { gen: 'Gen IX', games: 'Escarlata/Púrpura', color: '#a855f7' },
    hisui: { gen: 'Gen VIII', games: 'Leyendas Arceus', color: '#64748b' },
  };

  constructor() {
    this.fetchRegions();
  }

  private fetchRegions(): void {
    this.loading.set(true);
    this.error.set(null);

    this.api.regions().subscribe({
      next: (res) => {
        this.regions.set(res.results);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar las regiones.');
        this.loading.set(false);
      },
    });
  }

  getRegionId(url: string): number {
    const match = url.match(/\/region\/(\d+)\//);
    return match ? Number(match[1]) : 0;
  }

  getRegionInfo(name: string): { gen: string; games: string; color: string } {
    return this.regionInfo[name] || { gen: '?', games: 'Desconocido', color: '#64748b' };
  }
}
