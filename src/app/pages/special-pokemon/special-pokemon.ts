import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PokeapiService } from '../../core/services/pokeapi';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

type SpecialCategory = 'legendary' | 'mythical' | 'ultra-beast' | 'regional' | 'paradox' | 'mega' | 'gigantamax';

interface SpecialPokemon {
  id: number;
  name: string;
  sprite: string;
}

interface CategoryData {
  key: SpecialCategory;
  label: string;
  description: string;
  color: string;
  pokemon: SpecialPokemon[];
  loading: boolean;
}

@Component({
  selector: 'app-special-pokemon',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './special-pokemon.html',
  styleUrls: ['./special-pokemon.css'],
})
export class SpecialPokemonPage {
  private api = inject(PokeapiService);

  categories = signal<CategoryData[]>([
    {
      key: 'legendary',
      label: 'Legendarios',
      description: 'Pokémon legendarios de todas las generaciones',
      color: '#f59e0b',
      pokemon: [],
      loading: true
    },
    {
      key: 'mythical',
      label: 'Singulares',
      description: 'Pokémon míticos y singulares',
      color: '#ec4899',
      pokemon: [],
      loading: true
    },
    {
      key: 'ultra-beast',
      label: 'Ultraentes',
      description: 'Criaturas del Ultraespacio',
      color: '#8b5cf6',
      pokemon: [],
      loading: true
    },
    {
      key: 'regional',
      label: 'Formas Regionales',
      description: 'Formas de Alola, Galar, Hisui y Paldea',
      color: '#10b981',
      pokemon: [],
      loading: true
    },
    {
      key: 'paradox',
      label: 'Formas Paradoja',
      description: 'Pokémon del pasado y futuro',
      color: '#6366f1',
      pokemon: [],
      loading: true
    },
    {
      key: 'mega',
      label: 'Mega Evoluciones',
      description: 'Pokémon con Mega Evolución',
      color: '#ef4444',
      pokemon: [],
      loading: true
    },
    {
      key: 'gigantamax',
      label: 'Gigantamax',
      description: 'Pokémon con forma Gigantamax',
      color: '#3b82f6',
      pokemon: [],
      loading: true
    }
  ]);

  activeCategory = signal<SpecialCategory>('legendary');
  filter = signal('');

  filteredPokemon = computed(() => {
    const category = this.getActiveCategory();
    if (!category) return [];

    const q = this.filter().trim().toLowerCase();
    if (!q) return category.pokemon;

    return category.pokemon.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.id.toString() === q
    );
  });

  private readonly LEGENDARY_IDS = [
    144, 145, 146, 150,
    243, 244, 245, 249, 250,
    377, 378, 379, 380, 381, 382, 383, 384,
    480, 481, 482, 483, 484, 485, 486, 487, 488,
    638, 639, 640, 641, 642, 643, 644, 645, 646,
    716, 717, 718,
    785, 786, 787, 788, 789, 790, 791, 792, 800,
    888, 889, 890, 891, 892, 895, 896, 897, 898,
    1001, 1002, 1003, 1004, 1007, 1008, 1014, 1015, 1016, 1017, 1024
  ];

  private readonly MYTHICAL_IDS = [
    151,
    251,
    385, 386,
    489, 490, 491, 492, 493,
    494, 647, 648, 649,
    719, 720, 721,
    801, 802, 807, 808, 809,
    893,
    1025
  ];

  private readonly ULTRA_BEAST_IDS = [
    793, 794, 795, 796, 797, 798, 799,
    803, 804, 805, 806
  ];

  private readonly PARADOX_IDS = [
    984, 985, 986, 987, 988, 989, 990, 991, 992, 993, 994, 995,
    1005, 1006, 1009, 1010, 1020, 1021, 1022, 1023
  ];

  constructor() {
    this.loadCategory('legendary');
  }

  setCategory(category: SpecialCategory): void {
    this.activeCategory.set(category);
    this.filter.set('');
    const cat = this.categories().find(c => c.key === category);
    if (cat && cat.pokemon.length === 0) {
      this.loadCategory(category);
    }
  }

  setFilter(value: string): void {
    this.filter.set(value);
  }

  private loadCategory(category: SpecialCategory): void {
    switch (category) {
      case 'legendary':
        this.loadByIds(category, this.LEGENDARY_IDS);
        break;
      case 'mythical':
        this.loadByIds(category, this.MYTHICAL_IDS);
        break;
      case 'ultra-beast':
        this.loadByIds(category, this.ULTRA_BEAST_IDS);
        break;
      case 'paradox':
        this.loadByIds(category, this.PARADOX_IDS);
        break;
      case 'regional':
        this.loadRegionalForms();
        break;
      case 'mega':
        this.loadMegaEvolutions();
        break;
      case 'gigantamax':
        this.loadGigantamax();
        break;
    }
  }

  private loadByIds(category: SpecialCategory, ids: number[]): void {
    this.updateCategoryLoading(category, true);

    const requests = ids.map(id =>
      this.api.detail(id.toString()).pipe(
        map(p => ({
          id: p.id,
          name: p.name,
          sprite: p.sprites?.other?.['official-artwork']?.front_default || p.sprites.front_default || ''
        })),
        catchError(() => of(null))
      )
    );

    forkJoin(requests).subscribe(results => {
      const pokemon = results.filter((p): p is SpecialPokemon => p !== null);
      this.updateCategoryPokemon(category, pokemon);
    });
  }

  private loadRegionalForms(): void {
    this.updateCategoryLoading('regional', true);

    const regionalPatterns = ['-alola', '-galar', '-hisui', '-paldea'];
    const knownRegional = [
      10091, 10092, 10093, 10094, 10095, 10096, 10097, 10098, 10099, 10100,
      10101, 10102, 10103, 10104, 10105,
      10158, 10159, 10160, 10161, 10162, 10163, 10164, 10165, 10166, 10167,
      10168, 10169, 10170, 10171, 10172, 10173, 10174, 10175, 10176, 10177,
      10221, 10222, 10223, 10224, 10225, 10226, 10227, 10228, 10229, 10230,
      10231, 10232, 10233, 10234, 10235, 10236, 10237,
      10250, 10251, 10252
    ];

    this.loadByIds('regional', knownRegional);
  }

  private loadMegaEvolutions(): void {
    this.updateCategoryLoading('mega', true);

    const megaIds = [
      10033, 10034, 10035, 10036, 10037, 10038, 10039, 10040, 10041, 10042,
      10043, 10044, 10045, 10046, 10047, 10048, 10049, 10050, 10051, 10052,
      10053, 10054, 10055, 10056, 10057, 10058, 10059, 10060, 10061, 10062,
      10063, 10064, 10065, 10066, 10067, 10068, 10069, 10070, 10071, 10072,
      10073, 10074, 10075, 10076, 10077, 10078, 10079, 10080, 10081, 10082,
      10083, 10084, 10085, 10086, 10087, 10088, 10089, 10090
    ];

    this.loadByIds('mega', megaIds);
  }

  private loadGigantamax(): void {
    this.updateCategoryLoading('gigantamax', true);

    const gmaxIds = [
      10195, 10196, 10197, 10198, 10199, 10200, 10201, 10202, 10203, 10204,
      10205, 10206, 10207, 10208, 10209, 10210, 10211, 10212, 10213, 10214,
      10215, 10216, 10217, 10218, 10219, 10220
    ];

    this.loadByIds('gigantamax', gmaxIds);
  }

  private updateCategoryLoading(key: SpecialCategory, loading: boolean): void {
    this.categories.update(cats =>
      cats.map(c => c.key === key ? { ...c, loading } : c)
    );
  }

  private updateCategoryPokemon(key: SpecialCategory, pokemon: SpecialPokemon[]): void {
    this.categories.update(cats =>
      cats.map(c => c.key === key ? { ...c, pokemon, loading: false } : c)
    );
  }

  getActiveCategory(): CategoryData | undefined {
    return this.categories().find(c => c.key === this.activeCategory());
  }

  spriteUrl(id: number): string {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
  }
}
