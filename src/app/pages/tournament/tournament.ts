import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TeamService, TeamMember } from '../../core/services/team';
import { Move, MOVES_BY_TYPE, getMovesForType } from '../../core/data/moves';

interface BattlePokemon {
  id: number;
  name: string;
  sprite: string;
  type: string;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
  moves: Move[];
  fainted: boolean;
}

interface Trainer {
  name: string;
  sprite: string;
  team: BattlePokemon[];
  potions: number;
}

type Phase = 'setup' | 'battle' | 'action' | 'switch' | 'bag' | 'victory' | 'defeat';

@Component({
  selector: 'app-tournament',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './tournament.html',
  styleUrls: ['./tournament.css'],
})
export class TournamentPage {
  private teamService = inject(TeamService);

  team = this.teamService.team;
  phase = signal<Phase>('setup');

  player = signal<Trainer | null>(null);
  opponent = signal<Trainer | null>(null);

  currentPlayerPokemon = signal<BattlePokemon | null>(null);
  currentOpponentPokemon = signal<BattlePokemon | null>(null);
  battleLog = signal<string[]>([]);
  isPlayerTurn = signal(true);
  isAnimating = signal(false);

  currentRound = signal(1);
  totalRounds = signal(3);
  wins = signal(0);

  private rivalTrainers = [
    { name: 'Entrenador Rojo', sprite: '🔴' },
    { name: 'Entrenador Azul', sprite: '🔵' },
    { name: 'Entrenador Verde', sprite: '🟢' },
    { name: 'Líder Giovanni', sprite: '👔' },
    { name: 'Campeón Lance', sprite: '🐉' },
    { name: 'Elite Lorelei', sprite: '❄️' },
  ];

  private baseStats: Record<number, { hp: number; attack: number; defense: number; speed: number }> = {
    1: { hp: 45, attack: 49, defense: 49, speed: 45 },
    2: { hp: 60, attack: 62, defense: 63, speed: 60 },
    3: { hp: 80, attack: 100, defense: 123, speed: 80 },
    4: { hp: 39, attack: 52, defense: 43, speed: 65 },
    5: { hp: 58, attack: 64, defense: 58, speed: 80 },
    6: { hp: 78, attack: 104, defense: 78, speed: 100 },
    7: { hp: 44, attack: 48, defense: 65, speed: 43 },
    8: { hp: 59, attack: 63, defense: 80, speed: 58 },
    9: { hp: 79, attack: 103, defense: 120, speed: 78 },
    25: { hp: 35, attack: 55, defense: 40, speed: 90 },
    26: { hp: 60, attack: 90, defense: 55, speed: 110 },
    133: { hp: 55, attack: 55, defense: 50, speed: 55 },
    134: { hp: 130, attack: 65, defense: 60, speed: 65 },
    135: { hp: 65, attack: 65, defense: 60, speed: 130 },
    136: { hp: 65, attack: 130, defense: 60, speed: 65 },
    196: { hp: 65, attack: 65, defense: 60, speed: 110 },
    197: { hp: 95, attack: 65, defense: 110, speed: 65 },
    59: { hp: 90, attack: 110, defense: 80, speed: 95 },
    65: { hp: 55, attack: 50, defense: 45, speed: 120 },
    68: { hp: 90, attack: 130, defense: 80, speed: 55 },
    76: { hp: 80, attack: 120, defense: 130, speed: 45 },
    89: { hp: 105, attack: 105, defense: 75, speed: 50 },
    91: { hp: 50, attack: 95, defense: 180, speed: 70 },
    94: { hp: 60, attack: 65, defense: 60, speed: 110 },
    95: { hp: 35, attack: 45, defense: 160, speed: 70 },
    103: { hp: 95, attack: 95, defense: 85, speed: 55 },
    112: { hp: 105, attack: 130, defense: 120, speed: 40 },
    123: { hp: 70, attack: 110, defense: 80, speed: 105 },
    130: { hp: 95, attack: 125, defense: 79, speed: 81 },
    131: { hp: 130, attack: 85, defense: 80, speed: 60 },
    142: { hp: 80, attack: 105, defense: 65, speed: 130 },
    143: { hp: 160, attack: 110, defense: 65, speed: 30 },
    45: { hp: 75, attack: 80, defense: 85, speed: 50 },
    149: { hp: 91, attack: 134, defense: 95, speed: 80 },
    248: { hp: 100, attack: 134, defense: 110, speed: 61 },
    373: { hp: 95, attack: 135, defense: 80, speed: 100 },
    376: { hp: 80, attack: 135, defense: 130, speed: 70 },
    445: { hp: 108, attack: 130, defense: 95, speed: 102 },
    144: { hp: 90, attack: 85, defense: 100, speed: 85 },
    145: { hp: 90, attack: 90, defense: 85, speed: 100 },
    146: { hp: 90, attack: 100, defense: 90, speed: 90 },
    150: { hp: 106, attack: 150, defense: 90, speed: 130 },
    151: { hp: 100, attack: 100, defense: 100, speed: 100 },
    243: { hp: 90, attack: 85, defense: 75, speed: 115 },
    244: { hp: 115, attack: 115, defense: 85, speed: 100 },
    245: { hp: 100, attack: 75, defense: 115, speed: 85 },
    249: { hp: 106, attack: 90, defense: 130, speed: 110 },
    250: { hp: 106, attack: 130, defense: 90, speed: 90 },
    251: { hp: 100, attack: 100, defense: 100, speed: 100 },
    382: { hp: 100, attack: 150, defense: 90, speed: 90 },
    383: { hp: 100, attack: 150, defense: 140, speed: 90 },
    384: { hp: 105, attack: 150, defense: 90, speed: 95 },
    483: { hp: 100, attack: 120, defense: 120, speed: 90 },
    484: { hp: 90, attack: 120, defense: 100, speed: 100 },
    487: { hp: 150, attack: 120, defense: 100, speed: 90 },
    493: { hp: 120, attack: 120, defense: 120, speed: 120 },
  };

  private pokemonPool = [
    { id: 6, name: 'charizard', type: 'fire' },
    { id: 9, name: 'blastoise', type: 'water' },
    { id: 3, name: 'venusaur', type: 'grass' },
    { id: 25, name: 'pikachu', type: 'electric' },
    { id: 94, name: 'gengar', type: 'ghost' },
    { id: 149, name: 'dragonite', type: 'dragon' },
    { id: 130, name: 'gyarados', type: 'water' },
    { id: 143, name: 'snorlax', type: 'normal' },
    { id: 65, name: 'alakazam', type: 'psychic' },
    { id: 68, name: 'machamp', type: 'fighting' },
    { id: 134, name: 'vaporeon', type: 'water' },
    { id: 136, name: 'flareon', type: 'fire' },
    { id: 135, name: 'jolteon', type: 'electric' },
    { id: 59, name: 'arcanine', type: 'fire' },
    { id: 131, name: 'lapras', type: 'ice' },
    { id: 112, name: 'rhydon', type: 'ground' },
    { id: 103, name: 'exeggutor', type: 'grass' },
    { id: 76, name: 'golem', type: 'rock' },
    { id: 45, name: 'vileplume', type: 'poison' },
    { id: 89, name: 'muk', type: 'poison' },
    { id: 142, name: 'aerodactyl', type: 'flying' },
    { id: 123, name: 'scyther', type: 'bug' },
    { id: 95, name: 'onix', type: 'rock' },
    { id: 91, name: 'cloyster', type: 'ice' },
  ];

  private legendaryPool = [
    { id: 150, name: 'mewtwo', type: 'psychic' },
    { id: 149, name: 'dragonite', type: 'dragon' },
    { id: 144, name: 'articuno', type: 'ice' },
    { id: 145, name: 'zapdos', type: 'electric' },
    { id: 146, name: 'moltres', type: 'fire' },
    { id: 248, name: 'tyranitar', type: 'dark' },
    { id: 373, name: 'salamence', type: 'dragon' },
    { id: 376, name: 'metagross', type: 'steel' },
    { id: 384, name: 'rayquaza', type: 'dragon' },
    { id: 383, name: 'groudon', type: 'ground' },
    { id: 382, name: 'kyogre', type: 'water' },
  ];

  private movesByType = MOVES_BY_TYPE;

  typeColors: Record<string, string> = {
    fire: '#F08030',
    water: '#6890F0',
    grass: '#78C850',
    electric: '#F8D030',
    psychic: '#F85888',
    fighting: '#C03028',
    ghost: '#705898',
    dragon: '#7038F8',
    ice: '#98D8D8',
    ground: '#E0C068',
    rock: '#B8A038',
    poison: '#A040A0',
    flying: '#A890F0',
    bug: '#A8B820',
    normal: '#A8A878',
    dark: '#705848',
    steel: '#B8B8D0',
    fairy: '#EE99AC',
  };

  playerAliveCount = computed(() => {
    const p = this.player();
    return p ? p.team.filter(pk => !pk.fainted).length : 0;
  });

  opponentAliveCount = computed(() => {
    const o = this.opponent();
    return o ? o.team.filter(pk => !pk.fainted).length : 0;
  });

  teamAverageStats = computed(() => {
    const t = this.team();
    if (t.length === 0) return 0;
    const totalStats = t.reduce((sum, p) => {
      const stats = this.baseStats[p.id] || { hp: 60, attack: 60, defense: 60, speed: 60 };
      return sum + stats.hp + stats.attack + stats.defense + stats.speed;
    }, 0);
    return Math.floor(totalStats / t.length);
  });

  getSpriteUrl(id: number): string {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
  }

  getTypeColor(type: string): string {
    return this.typeColors[type.toLowerCase()] || '#A8A878';
  }

  startTournament(): void {
    const teamData = this.team();
    if (teamData.length === 0) return;

    const playerTeam = teamData.map(p =>
      this.createBattlePokemon(p.id, p.name, p.sprite, p.type || 'normal', true, 0, p.moves)
    );

    this.player.set({
      name: 'Tú',
      sprite: '🎮',
      team: playerTeam,
      potions: 3
    });

    this.currentRound.set(1);
    this.wins.set(0);
    this.startNewRound();
  }

  private startNewRound(): void {
    const round = this.currentRound();
    const totalRounds = this.totalRounds();

    const rivalIdx = Math.min(round - 1, this.rivalTrainers.length - 1);
    const rival = this.rivalTrainers[rivalIdx];

    const levelBoost = (round - 1) * 5;

    const teamSize = this.team().length;

    const isFinalRound = round === totalRounds;
    const pool = isFinalRound
      ? [...this.legendaryPool].sort(() => Math.random() - 0.5)
      : [...this.pokemonPool].sort(() => Math.random() - 0.5);

    const rivalTeam = pool.slice(0, teamSize).map(p =>
      this.createBattlePokemon(p.id, p.name, this.getSpriteUrl(p.id), p.type, false, levelBoost)
    );

    this.opponent.set({
      name: rival.name,
      sprite: rival.sprite,
      team: rivalTeam,
      potions: round
    });

    const player = this.player()!;
    const restoredTeam = player.team.map(p => ({
      ...p,
      hp: p.maxHp,
      fainted: false
    }));
    this.player.set({ ...player, team: restoredTeam, potions: 3 });

    this.currentPlayerPokemon.set(restoredTeam[0]);
    this.currentOpponentPokemon.set(rivalTeam[0]);

    this.battleLog.set([
      `¡Ronda ${round} del Torneo!`,
      `${rival.name} quiere luchar!`,
      `${rival.name} envía a ${rivalTeam[0].name}!`,
      `¡Adelante, ${restoredTeam[0].name}!`
    ]);

    this.isPlayerTurn.set(restoredTeam[0].speed >= rivalTeam[0].speed);
    this.phase.set('action');
  }

  private createBattlePokemon(
    id: number,
    name: string,
    sprite: string,
    type: string,
    isPlayer: boolean,
    levelBoost = 0,
    customMoves?: Move[]
  ): BattlePokemon {
    const stats = this.baseStats[id] || { hp: 60, attack: 60, defense: 60, speed: 60 };

    const level = 50 + levelBoost;
    const variance = () => Math.floor(Math.random() * 10) - 5;

    const hp = Math.floor((stats.hp * 2 * level) / 100) + level + 10 + variance();
    const attack = Math.floor((stats.attack * 2 * level) / 100) + 5 + variance();
    const defense = Math.floor((stats.defense * 2 * level) / 100) + 5 + variance();
    const speed = Math.floor((stats.speed * 2 * level) / 100) + 5 + variance();

    const moves = this.getMovesForPokemon(type, customMoves);

    return {
      id,
      name,
      sprite,
      type: type.toLowerCase(),
      hp,
      maxHp: hp,
      attack,
      defense,
      speed,
      moves,
      fainted: false
    };
  }

  private getMovesForPokemon(type: string, customMoves?: Move[]): Move[] {
    if (customMoves?.length) return [...customMoves];
    return getMovesForType(type);
  }

  showActions(): void {
    this.phase.set('action');
  }

  showMoves(): void {
    this.phase.set('battle');
  }

  showBag(): void {
    this.phase.set('bag');
  }

  showSwitch(): void {
    this.phase.set('switch');
  }

  useMove(move: Move): void {
    if (this.isAnimating()) return;
    this.isAnimating.set(true);

    const attacker = this.currentPlayerPokemon()!;
    const defender = this.currentOpponentPokemon()!;

    this.executeMove(attacker, defender, move, true);
  }

  private executeMove(attacker: BattlePokemon, defender: BattlePokemon, move: Move, isPlayer: boolean): void {
    const log = [...this.battleLog()];

    if (move.category === 'status') {
      if (move.power === 0) {
        const healAmount = Math.floor(attacker.maxHp * 0.3);
        const newHp = Math.min(attacker.maxHp, attacker.hp + healAmount);
        log.push(`${attacker.name} usa ${move.name}!`);
        log.push(`${attacker.name} recupera ${healAmount} HP!`);

        if (isPlayer) {
          this.currentPlayerPokemon.set({ ...attacker, hp: newHp });
          this.updatePlayerTeam({ ...attacker, hp: newHp });
        } else {
          this.currentOpponentPokemon.set({ ...attacker, hp: newHp });
          this.updateOpponentTeam({ ...attacker, hp: newHp });
        }
      }
    } else {
      const hit = Math.random() * 100 < move.accuracy;

      if (hit) {
        const damage = this.calculateDamage(attacker, defender, move);
        const newHp = Math.max(0, defender.hp - damage);

        log.push(`${attacker.name} usa ${move.name}!`);

        if (damage > attacker.attack * 1.5) {
          log.push(`¡Golpe crítico!`);
        }
        log.push(`Causa ${damage} de daño!`);

        if (isPlayer) {
          const updated = { ...defender, hp: newHp, fainted: newHp <= 0 };
          this.currentOpponentPokemon.set(updated);
          this.updateOpponentTeam(updated);
        } else {
          const updated = { ...defender, hp: newHp, fainted: newHp <= 0 };
          this.currentPlayerPokemon.set(updated);
          this.updatePlayerTeam(updated);
        }

        if (newHp <= 0) {
          log.push(`${defender.name} se ha debilitado!`);
          this.battleLog.set(log);
          setTimeout(() => this.handleFaint(!isPlayer), 1500);
          return;
        }
      } else {
        log.push(`${attacker.name} usa ${move.name}...`);
        log.push(`¡Pero ha fallado!`);
      }
    }

    this.battleLog.set(log);

    if (isPlayer) {
      setTimeout(() => this.opponentTurn(), 1200);
    } else {
      this.isAnimating.set(false);
      this.phase.set('action');
    }
  }

  private calculateDamage(attacker: BattlePokemon, defender: BattlePokemon, move: Move): number {
    const critical = Math.random() < 0.1 ? 1.5 : 1;
    const random = 0.85 + Math.random() * 0.15;
    const attackStat = move.category === 'physical' ? attacker.attack : attacker.attack * 1.1;
    const base = ((attackStat * move.power) / (defender.defense * 2)) * critical * random;
    return Math.max(1, Math.floor(base));
  }

  private opponentTurn(): void {
    const opponent = this.currentOpponentPokemon()!;
    const player = this.currentPlayerPokemon()!;

    if (opponent.fainted) {
      this.isAnimating.set(false);
      return;
    }

    const availableMoves = opponent.moves.filter(m => m.category !== 'status');
    const move = availableMoves.length > 0
      ? availableMoves[Math.floor(Math.random() * availableMoves.length)]
      : opponent.moves[0];

    this.executeMove(opponent, player, move, false);
  }

  private handleFaint(isPlayerPokemon: boolean): void {
    if (isPlayerPokemon) {
      const alive = this.player()!.team.filter(p => !p.fainted);
      if (alive.length === 0) {
        this.phase.set('defeat');
      } else {
        this.addLog('¡Elige otro Pokémon!');
        this.phase.set('switch');
      }
    } else {
      const alive = this.opponent()!.team.filter(p => !p.fainted);
      if (alive.length === 0) {
        this.handleRoundWin();
      } else {
        const next = alive[0];
        this.currentOpponentPokemon.set(next);
        this.addLog(`${this.opponent()!.name} envía a ${next.name}!`);
        setTimeout(() => {
          this.isAnimating.set(false);
          this.phase.set('action');
        }, 1000);
      }
    }
    this.isAnimating.set(false);
  }

  private handleRoundWin(): void {
    const round = this.currentRound();
    this.wins.update(w => w + 1);

    if (round >= this.totalRounds()) {
      this.addLog('¡Has ganado el torneo!');
      this.phase.set('victory');
    } else {
      this.addLog(`¡Has ganado la Ronda ${round}!`);
      setTimeout(() => {
        this.currentRound.update(r => r + 1);
        this.startNewRound();
      }, 2000);
    }
  }

  switchPokemon(pokemon: BattlePokemon): void {
    if (pokemon.fainted || pokemon.id === this.currentPlayerPokemon()?.id) return;

    this.currentPlayerPokemon.set(pokemon);
    this.addLog(`¡Adelante, ${pokemon.name}!`);

    setTimeout(() => this.opponentTurn(), 800);
  }

  usePotion(pokemon: BattlePokemon): void {
    const player = this.player()!;
    if (player.potions <= 0 || pokemon.fainted) return;

    const healAmount = Math.floor(pokemon.maxHp * 0.5);
    const newHp = Math.min(pokemon.maxHp, pokemon.hp + healAmount);
    const updated = { ...pokemon, hp: newHp };

    this.updatePlayerTeam(updated);
    if (this.currentPlayerPokemon()?.id === pokemon.id) {
      this.currentPlayerPokemon.set(updated);
    }

    this.player.set({ ...player, potions: player.potions - 1 });
    this.addLog(`Usas una Poción en ${pokemon.name}! Recupera ${healAmount} HP.`);

    setTimeout(() => this.opponentTurn(), 800);
  }

  private updatePlayerTeam(updated: BattlePokemon): void {
    const player = this.player()!;
    const newTeam = player.team.map(p => p.id === updated.id ? updated : p);
    this.player.set({ ...player, team: newTeam });
  }

  private updateOpponentTeam(updated: BattlePokemon): void {
    const opp = this.opponent()!;
    const newTeam = opp.team.map(p => p.id === updated.id ? updated : p);
    this.opponent.set({ ...opp, team: newTeam });
  }

  private addLog(msg: string): void {
    this.battleLog.update(log => [...log, msg]);
  }

  getHpPercentage(pokemon: BattlePokemon): number {
    return (pokemon.hp / pokemon.maxHp) * 100;
  }

  getHpColor(pokemon: BattlePokemon): string {
    const pct = this.getHpPercentage(pokemon);
    if (pct > 50) return '#22c55e';
    if (pct > 25) return '#eab308';
    return '#ef4444';
  }

  flee(): void {
    this.addLog('¡No puedes huir de un combate de torneo!');
  }

  resetTournament(): void {
    this.phase.set('setup');
    this.player.set(null);
    this.opponent.set(null);
    this.currentPlayerPokemon.set(null);
    this.currentOpponentPokemon.set(null);
    this.battleLog.set([]);
    this.currentRound.set(1);
    this.wins.set(0);
  }
}
