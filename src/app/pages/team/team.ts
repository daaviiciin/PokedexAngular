import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TeamService, TeamMember } from '../../core/services/team';
import { Move, MOVES_BY_TYPE, getMovesForType } from '../../core/data/moves';

type PokeType =
  | 'normal' | 'fire' | 'water' | 'electric' | 'grass' | 'ice' | 'fighting'
  | 'poison' | 'ground' | 'flying' | 'psychic' | 'bug' | 'rock' | 'ghost'
  | 'dragon' | 'dark' | 'steel' | 'fairy';

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './team.html',
  styleUrls: ['./team.css'],
})
export class TeamPage {
  teamService = inject(TeamService);

  editingId = signal<number | null>(null);

  private typeColors: Record<PokeType, { bg: string; accent: string }> = {
    normal: { bg: '#f5f7fb', accent: '#64748b' },
    fire: { bg: '#fff1f2', accent: '#ef4444' },
    water: { bg: '#eff6ff', accent: '#3b82f6' },
    electric: { bg: '#fffbeb', accent: '#f59e0b' },
    grass: { bg: '#ecfdf5', accent: '#10b981' },
    ice: { bg: '#ecfeff', accent: '#06b6d4' },
    fighting: { bg: '#fff7ed', accent: '#f97316' },
    poison: { bg: '#faf5ff', accent: '#a855f7' },
    ground: { bg: '#fffbeb', accent: '#b45309' },
    flying: { bg: '#f5f3ff', accent: '#6366f1' },
    psychic: { bg: '#fff1f2', accent: '#ec4899' },
    bug: { bg: '#f7fee7', accent: '#84cc16' },
    rock: { bg: '#fafaf9', accent: '#a8a29e' },
    ghost: { bg: '#f5f3ff', accent: '#7c3aed' },
    dragon: { bg: '#eef2ff', accent: '#4f46e5' },
    dark: { bg: '#1e293b', accent: '#94a3b8' },
    steel: { bg: '#f1f5f9', accent: '#64748b' },
    fairy: { bg: '#fdf2f8', accent: '#f472b6' },
  };

  private moveTypeColors: Record<string, string> = {
    fire: '#F08030', water: '#6890F0', grass: '#78C850', electric: '#F8D030',
    psychic: '#F85888', fighting: '#C03028', ghost: '#705898', dragon: '#7038F8',
    ice: '#98D8D8', ground: '#E0C068', rock: '#B8A038', poison: '#A040A0',
    flying: '#A890F0', bug: '#A8B820', normal: '#A8A878', dark: '#705848',
    steel: '#B8B8D0', fairy: '#EE99AC',
  };

  getTypeColor(type: string): { bg: string; accent: string } {
    return this.typeColors[type as PokeType] || this.typeColors['normal'];
  }

  getMoveTypeColor(type: string): string {
    return this.moveTypeColors[type.toLowerCase()] || this.moveTypeColors['normal'];
  }

  getMoves(pokemon: TeamMember): Move[] {
    return pokemon.moves?.length ? pokemon.moves : getMovesForType(pokemon.type);
  }

  typeNames: Record<string, string> = {
    fire: 'Fuego', water: 'Agua', grass: 'Planta', electric: 'Eléctrico',
    psychic: 'Psíquico', fighting: 'Lucha', ghost: 'Fantasma', dragon: 'Dragón',
    ice: 'Hielo', ground: 'Tierra', rock: 'Roca', poison: 'Veneno',
    flying: 'Volador', bug: 'Bicho', normal: 'Normal', dark: 'Siniestro',
    steel: 'Acero', fairy: 'Hada',
  };

  moveTypes = Object.keys(MOVES_BY_TYPE);

  getMovesOfType(type: string): Move[] {
    return MOVES_BY_TYPE[type] || [];
  }

  isMoveSelected(pokemon: TeamMember, move: Move): boolean {
    const currentMoves = this.getMoves(pokemon);
    return currentMoves.some(m => m.name === move.name);
  }

  toggleEditing(pokemonId: number): void {
    this.editingId.set(this.editingId() === pokemonId ? null : pokemonId);
  }

  toggleMove(pokemon: TeamMember, move: Move): void {
    const currentMoves = [...this.getMoves(pokemon)];
    const idx = currentMoves.findIndex(m => m.name === move.name);

    if (idx >= 0) {
      if (currentMoves.length <= 1) return;
      currentMoves.splice(idx, 1);
    } else {
      if (currentMoves.length >= 4) return;
      currentMoves.push(move);
    }

    this.teamService.updateMoves(pokemon.id, currentMoves);
  }

  canAddMove(pokemon: TeamMember): boolean {
    return this.getMoves(pokemon).length < 4;
  }

  removePokemon(id: number): void {
    if (this.editingId() === id) this.editingId.set(null);
    this.teamService.removeFromTeam(id);
  }

  clearTeam(): void {
    this.editingId.set(null);
    this.teamService.clearTeam();
  }
}
