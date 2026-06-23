import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PokemonDetail, PokemonListResponse, PokemonSpecies, EvolutionChain, RegionListResponse, Region, Pokedex } from '../models/pokemon';

@Injectable({ providedIn: 'root' })
export class PokeapiService {
  private http = inject(HttpClient);
  private base = 'https://pokeapi.co/api/v2';

  list(limit = 24, offset = 0): Observable<PokemonListResponse> {
    return this.http.get<PokemonListResponse>(
      `${this.base}/pokemon?limit=${limit}&offset=${offset}`
    );
  }

  detail(nameOrId: string): Observable<PokemonDetail> {
    return this.http.get<PokemonDetail>(`${this.base}/pokemon/${nameOrId}`);
  }

  species(nameOrId: string | number): Observable<PokemonSpecies> {
    return this.http.get<PokemonSpecies>(`${this.base}/pokemon-species/${nameOrId}`);
  }

  evolutionChain(url: string): Observable<EvolutionChain> {
    return this.http.get<EvolutionChain>(url);
  }

  regions(): Observable<RegionListResponse> {
    return this.http.get<RegionListResponse>(`${this.base}/region`);
  }

  region(nameOrId: string | number): Observable<Region> {
    return this.http.get<Region>(`${this.base}/region/${nameOrId}`);
  }

  pokedex(nameOrId: string | number): Observable<Pokedex> {
    return this.http.get<Pokedex>(`${this.base}/pokedex/${nameOrId}`);
  }
}
