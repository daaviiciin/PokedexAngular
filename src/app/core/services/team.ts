import { Injectable, signal, computed } from '@angular/core';
import { Move } from '../data/moves';

export interface TeamMember {
  id: number;
  name: string;
  sprite: string;
  type: string;
  moves?: Move[];
}

const MEGA_ID_MIN = 10033;
const MEGA_ID_MAX = 10090;

@Injectable({ providedIn: 'root' })
export class TeamService {
  private readonly STORAGE_KEY = 'pokedex:team';
  private readonly MAX_TEAM_SIZE = 6;

  team = signal<TeamMember[]>(this.loadTeam());

  teamCount = computed(() => this.team().length);
  isFull = computed(() => this.team().length >= this.MAX_TEAM_SIZE);

  isInTeam(pokemonId: number): boolean {
    return this.team().some(p => p.id === pokemonId);
  }

  isMega(pokemon: TeamMember): boolean {
    return (pokemon.id >= MEGA_ID_MIN && pokemon.id <= MEGA_ID_MAX)
      || pokemon.name.includes('-mega');
  }

  addToTeam(pokemon: TeamMember): boolean {
    if (this.isFull() || this.isInTeam(pokemon.id)) {
      return false;
    }

    this.team.update(team => [...team, pokemon]);
    this.saveTeam();
    return true;
  }

  removeFromTeam(pokemonId: number): void {
    this.team.update(team => team.filter(p => p.id !== pokemonId));
    this.saveTeam();
  }

  updateMoves(pokemonId: number, moves: Move[]): void {
    this.team.update(team =>
      team.map(p => p.id === pokemonId ? { ...p, moves } : p)
    );
    this.saveTeam();
  }

  clearTeam(): void {
    this.team.set([]);
    this.saveTeam();
  }

  private loadTeam(): TeamMember[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private saveTeam(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.team()));
    } catch {}
  }
}
