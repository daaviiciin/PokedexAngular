import { Routes } from '@angular/router';
import { PokemonList } from './pages/pokemon-list/pokemon-list';
import { PokemonDetailPage } from './pages/pokemon-detail/pokemon-detail';
import { RegionListPage } from './pages/region-list/region-list';
import { RegionPokemonPage } from './pages/region-pokemon/region-pokemon';
import { SpecialPokemonPage } from './pages/special-pokemon/special-pokemon';
import { TeamPage } from './pages/team/team';
import { TournamentPage } from './pages/tournament/tournament';

export const routes: Routes = [
    {
    path: '',
    children: [
        { path: '', pathMatch: 'full', redirectTo: 'pokemon' },
        { path: 'pokemon', component: PokemonList },
        { path: 'pokemon/:nameOrId', component: PokemonDetailPage },
        { path: 'regions', component: RegionListPage },
        { path: 'region/:regionName', component: RegionPokemonPage },
        { path: 'especiales', component: SpecialPokemonPage },
        { path: 'equipo', component: TeamPage },
        { path: 'torneo', component: TournamentPage },
        { path: '**', redirectTo: 'pokemon' },
        ],
    },
];
