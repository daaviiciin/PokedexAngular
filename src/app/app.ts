import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TeamPanelComponent } from './components/team-panel/team-panel';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, TeamPanelComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('Pokedex');
}
