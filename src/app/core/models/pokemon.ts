export type NamedAPIResource = {
  name: string;
  url: string;
};

export type PokemonListResponse = {
  count: number;
  results: NamedAPIResource[];
};

export type PokemonDetail = {
  id: number;
  name: string;
  height: number;
  weight: number;
  sprites: {
    front_default: string | null;
    other?: {
      'official-artwork'?: {
        front_default: string | null;
      };
    };
  };
  types: Array<{
    slot: number;
    type: { name: string };
  }>;
  stats: Array<{
    base_stat: number;
    stat: { name: string };
  }>;
  abilities: Array<{
    is_hidden: boolean;
    ability: { name: string };
  }>;
  species: NamedAPIResource;
};

export type PokemonSpecies = {
  id: number;
  name: string;
  evolution_chain: {
    url: string;
  };
};

export type EvolutionDetail = {
  min_level: number | null;
  trigger: NamedAPIResource;
  item: NamedAPIResource | null;
  held_item: NamedAPIResource | null;
  min_happiness: number | null;
  min_beauty: number | null;
  min_affection: number | null;
  time_of_day: string;
  location: NamedAPIResource | null;
  known_move: NamedAPIResource | null;
  known_move_type: NamedAPIResource | null;
  trade_species: NamedAPIResource | null;
};

export type EvolutionChainLink = {
  species: NamedAPIResource;
  evolves_to: EvolutionChainLink[];
  evolution_details: EvolutionDetail[];
};

export type EvolutionChain = {
  id: number;
  chain: EvolutionChainLink;
};

export type EvolutionStage = {
  name: string;
  id: number;
  sprite: string;
  evolutionTrigger: string | null;
};

export type Region = {
  id: number;
  name: string;
  pokedexes: NamedAPIResource[];
};

export type RegionListResponse = {
  count: number;
  results: NamedAPIResource[];
};

export type Pokedex = {
  id: number;
  name: string;
  pokemon_entries: Array<{
    entry_number: number;
    pokemon_species: NamedAPIResource;
  }>;
};
