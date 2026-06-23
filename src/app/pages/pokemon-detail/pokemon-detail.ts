import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { PokeapiService } from '../../core/services/pokeapi';
import { TeamService } from '../../core/services/team';
import { PokemonDetail, EvolutionStage, EvolutionChainLink, EvolutionDetail } from '../../core/models/pokemon';
import { switchMap, forkJoin } from 'rxjs';

type PokeType =
  | 'normal' | 'fire' | 'water' | 'electric' | 'grass' | 'ice' | 'fighting'
  | 'poison' | 'ground' | 'flying' | 'psychic' | 'bug' | 'rock' | 'ghost'
  | 'dragon' | 'dark' | 'steel' | 'fairy';

@Component({
  selector: 'app-pokemon-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './pokemon-detail.html',
  styleUrls: ['./pokemon-detail.css'],
})
export class PokemonDetailPage {
  private route = inject(ActivatedRoute);
  private api = inject(PokeapiService);
  private location = inject(Location);
  teamService = inject(TeamService);

  loading = signal(true);
  error = signal<string | null>(null);
  pokemon = signal<PokemonDetail | null>(null);
  imgTransform = signal('translateY(6px) rotateX(0deg) rotateY(0deg)');
  evolutionChain = signal<EvolutionStage[]>([]);
  loadingEvolution = signal(false);

  private readonly SHINY_KEY = 'pokeexplorer:showShiny';
  showShiny = signal(this.readShinyPref());

  artworkUrl = computed(() => {
    const p = this.pokemon();
    if (!p) return null;

    const useShiny = this.showShiny();
    const officialNormal = p.sprites?.other?.['official-artwork']?.front_default ?? null;
    const officialShiny = (p.sprites?.other as any)?.['official-artwork']?.front_shiny ?? null;
    const fallbackNormal = p.sprites.front_default ?? null;
    const fallbackShiny = (p.sprites as any).front_shiny ?? null;

    return useShiny
      ? (officialShiny || fallbackShiny || officialNormal || fallbackNormal)
      : (officialNormal || fallbackNormal || officialShiny || fallbackShiny);
  });

  primaryType = computed<PokeType | null>(() => {
    const p = this.pokemon();
    if (!p || !p.types?.length) return null;
    const primary = [...p.types].sort((a, b) => a.slot - b.slot)[0]?.type?.name;
    return (primary as PokeType) ?? null;
  });

  typeTheme = computed(() => {
    const t = this.primaryType() ?? 'normal';
    const map: Record<PokeType, { bg: string; accent: string; text: string }> = {
      normal: { bg: '#f5f7fb', accent: '#64748b', text: '#111827' },
      fire: { bg: '#fff1f2', accent: '#ef4444', text: '#111827' },
      water: { bg: '#eff6ff', accent: '#3b82f6', text: '#0b1220' },
      electric: { bg: '#fffbeb', accent: '#f59e0b', text: '#111827' },
      grass: { bg: '#ecfdf5', accent: '#10b981', text: '#0b1220' },
      ice: { bg: '#ecfeff', accent: '#06b6d4', text: '#0b1220' },
      fighting: { bg: '#fff7ed', accent: '#f97316', text: '#111827' },
      poison: { bg: '#faf5ff', accent: '#a855f7', text: '#111827' },
      ground: { bg: '#fffbeb', accent: '#b45309', text: '#111827' },
      flying: { bg: '#f5f3ff', accent: '#6366f1', text: '#111827' },
      psychic: { bg: '#fff1f2', accent: '#ec4899', text: '#111827' },
      bug: { bg: '#f7fee7', accent: '#84cc16', text: '#111827' },
      rock: { bg: '#fafaf9', accent: '#a8a29e', text: '#111827' },
      ghost: { bg: '#f5f3ff', accent: '#7c3aed', text: '#111827' },
      dragon: { bg: '#eef2ff', accent: '#4f46e5', text: '#0b1220' },
      dark: { bg: '#0b1220', accent: '#94a3b8', text: '#e5e7eb' },
      steel: { bg: '#f1f5f9', accent: '#64748b', text: '#0b1220' },
      fairy: { bg: '#fdf2f8', accent: '#f472b6', text: '#111827' },
    };
    return map[t];
  });

  constructor() {
    const nameOrId = this.route.snapshot.paramMap.get('nameOrId');
    if (!nameOrId) {
      this.error.set('Falta el parámetro del Pokémon.');
      this.loading.set(false);
      return;
    }
    this.fetch(nameOrId);
  }

  private fetch(nameOrId: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.detail(nameOrId).subscribe({
      next: (p: PokemonDetail) => {
        this.pokemon.set(p);
        this.loading.set(false);
        this.fetchEvolutionChain(p.species.url);
      },
      error: () => {
        this.error.set('No se pudo cargar el detalle del Pokémon.');
        this.loading.set(false);
      },
    });
  }

  private fetchEvolutionChain(speciesUrl: string): void {
    this.loadingEvolution.set(true);
    const speciesId = speciesUrl.split('/').filter(Boolean).pop()!;

    this.api.species(speciesId).pipe(
      switchMap(species => this.api.evolutionChain(species.evolution_chain.url))
    ).subscribe({
      next: (evoChain) => {
        const stages = this.extractEvolutionStages(evoChain.chain);
        this.fetchEvolutionSprites(stages);
      },
      error: () => {
        this.loadingEvolution.set(false);
      }
    });
  }

  private extractEvolutionStages(chain: EvolutionChainLink): EvolutionStage[] {
    const stages: EvolutionStage[] = [];

    const traverse = (link: EvolutionChainLink, evolutionDetails: EvolutionDetail[] | null = null) => {
      const id = parseInt(link.species.url.split('/').filter(Boolean).pop()!, 10);
      stages.push({
        name: link.species.name,
        id,
        sprite: '',
        evolutionTrigger: this.formatEvolutionTrigger(evolutionDetails)
      });

      if (link.evolves_to.length > 0) {
        traverse(link.evolves_to[0], link.evolves_to[0].evolution_details);
      }
    };

    traverse(chain, null);
    return stages;
  }

  private formatEvolutionTrigger(details: EvolutionDetail[] | null): string | null {
    if (!details || details.length === 0) return null;

    const detail = details[0];
    const trigger = detail.trigger?.name;

    if (trigger === 'level-up') {
      if (detail.min_level) {
        return `Nv. ${detail.min_level}`;
      }
      if (detail.min_happiness) {
        return `Felicidad ${detail.min_happiness}`;
      }
      if (detail.min_beauty) {
        return `Belleza ${detail.min_beauty}`;
      }
      if (detail.known_move) {
        return `Mov: ${detail.known_move.name}`;
      }
      if (detail.known_move_type) {
        return `Tipo: ${detail.known_move_type.name}`;
      }
      if (detail.location) {
        return `Lugar especial`;
      }
      if (detail.time_of_day) {
        return detail.time_of_day === 'day' ? 'De día' : 'De noche';
      }
      return 'Subir nivel';
    }

    if (trigger === 'trade') {
      if (detail.held_item) {
        return `Intercambio + ${detail.held_item.name}`;
      }
      if (detail.trade_species) {
        return `Intercambio por ${detail.trade_species.name}`;
      }
      return 'Intercambio';
    }

    if (trigger === 'use-item' && detail.item) {
      return detail.item.name.replace(/-/g, ' ');
    }

    if (trigger === 'shed') {
      return 'Especial';
    }

    return trigger?.replace(/-/g, ' ') || null;
  }

  private fetchEvolutionSprites(stages: EvolutionStage[]): void {
    const requests = stages.map(stage =>
      this.api.detail(stage.id.toString())
    );

    forkJoin(requests).subscribe({
      next: (pokemons) => {
        const stagesWithSprites = stages.map((stage, i) => ({
          ...stage,
          sprite: pokemons[i].sprites?.other?.['official-artwork']?.front_default
                  || pokemons[i].sprites.front_default
                  || ''
        }));
        this.evolutionChain.set(stagesWithSprites);
        this.loadingEvolution.set(false);
      },
      error: () => {
        this.evolutionChain.set(stages);
        this.loadingEvolution.set(false);
      }
    });
  }

  setShiny(value: boolean): void {
    this.showShiny.set(value);
    this.saveShinyPref(value);
  }
  private readShinyPref(): boolean {
    try {
      return localStorage.getItem(this.SHINY_KEY) === '1';
    } catch {
      return false;
    }
  }
  private saveShinyPref(value: boolean): void {
    try {
      localStorage.setItem(this.SHINY_KEY, value ? '1' : '0');
    } catch {}
  }

  onParallax(ev: MouseEvent): void {
    const el = ev.currentTarget as HTMLElement | null;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (ev.clientX - rect.left) / rect.width;
    const y = (ev.clientY - rect.top) / rect.height;
    const dx = x - 0.5;
    const dy = y - 0.5;
    const moveX = Math.round(dx * 10);
    const moveY = Math.round(dy * 10);
    const rotY = dx * 6;
    const rotX = -dy * 6;
    this.imgTransform.set(`translate(${moveX}px, ${moveY + 6}px) rotateX(${rotX}deg) rotateY(${rotY}deg)`);
  }

  resetParallax(): void {
    this.imgTransform.set('translateY(6px) rotateX(0deg) rotateY(0deg)');
  }

  goBack(): void {
    this.location.back();
  }

  isInTeam(): boolean {
    const p = this.pokemon();
    return p ? this.teamService.isInTeam(p.id) : false;
  }

  toggleTeam(): void {
    const p = this.pokemon();
    if (!p) return;

    if (this.isInTeam()) {
      this.teamService.removeFromTeam(p.id);
    } else {
      this.teamService.addToTeam({
        id: p.id,
        name: p.name,
        sprite: this.artworkUrl() || '',
        type: this.primaryType() || 'normal'
      });
    }
  }
}
