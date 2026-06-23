import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TeamService } from '../../core/services/team';

@Component({
  selector: 'app-team-panel',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <button class="team-toggle" [class.has-pokemon]="teamService.teamCount() > 0" (click)="togglePanel()">
      <span class="team-icon">★</span>
      <span class="team-count">{{ teamService.teamCount() }}/6</span>
    </button>

    <div class="team-panel" [class.open]="isOpen()">
      <div class="panel-header">
        <h3>Mi Equipo</h3>
        <button class="close-btn" (click)="togglePanel()">×</button>
      </div>

      <div class="team-slots">
        @for (slot of [0,1,2,3,4,5]; track slot) {
          @if (teamService.team()[slot]; as pokemon) {
            <a class="slot filled" [routerLink]="['/pokemon', pokemon.name]">
              <img [src]="pokemon.sprite" [alt]="pokemon.name" class="slot-img" />
              <span class="slot-name">{{ pokemon.name }}</span>
              <button class="remove-btn" (click)="removePokemon($event, pokemon.id)">×</button>
            </a>
          } @else {
            <div class="slot empty">
              <span class="empty-icon">+</span>
            </div>
          }
        }
      </div>

      @if (teamService.teamCount() > 0) {
        <button class="clear-btn" (click)="clearTeam()">Vaciar equipo</button>
      }
    </div>

    <div class="overlay" [class.visible]="isOpen()" (click)="togglePanel()"></div>
  `,
  styles: [`
    .team-toggle {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 1000;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 16px;
      border: none;
      border-radius: 50px;
      background: #fff;
      color: #64748b;
      font-weight: 800;
      font-size: 14px;
      cursor: pointer;
      box-shadow: 0 4px 20px rgba(0,0,0,0.15);
      transition: all 150ms ease;
    }

    .team-toggle:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 24px rgba(0,0,0,0.2);
    }

    .team-toggle.has-pokemon {
      background: #f59e0b;
      color: #fff;
    }

    .team-icon {
      font-size: 18px;
    }

    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.3);
      z-index: 1001;
      opacity: 0;
      visibility: hidden;
      transition: all 200ms ease;
    }

    .overlay.visible {
      opacity: 1;
      visibility: visible;
    }

    .team-panel {
      position: fixed;
      bottom: 80px;
      right: 20px;
      z-index: 1002;
      width: 320px;
      background: #fff;
      border-radius: 20px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
      padding: 16px;
      transform: translateY(20px) scale(0.95);
      opacity: 0;
      visibility: hidden;
      transition: all 200ms ease;
    }

    .team-panel.open {
      transform: translateY(0) scale(1);
      opacity: 1;
      visibility: visible;
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 14px;
    }

    .panel-header h3 {
      margin: 0;
      font-size: 18px;
      color: #1e293b;
    }

    .close-btn {
      width: 32px;
      height: 32px;
      border: none;
      border-radius: 50%;
      background: #f1f5f9;
      color: #64748b;
      font-size: 20px;
      cursor: pointer;
      transition: all 120ms ease;
    }

    .close-btn:hover {
      background: #e2e8f0;
      color: #334155;
    }

    .team-slots {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-bottom: 14px;
    }

    .slot {
      aspect-ratio: 1;
      border-radius: 14px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      transition: all 150ms ease;
      position: relative;
      text-decoration: none;
      color: inherit;
    }

    .slot.empty {
      background: #f8fafc;
      border: 2px dashed #e2e8f0;
    }

    .slot.filled {
      background: #fffbeb;
      border: 2px solid #fcd34d;
    }

    .slot.filled:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(245,158,11,0.2);
    }

    .slot-img {
      width: 52px;
      height: 52px;
      object-fit: contain;
    }

    .slot-name {
      font-size: 10px;
      font-weight: 700;
      text-transform: capitalize;
      color: #92400e;
      margin-top: 2px;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      padding: 0 4px;
    }

    .empty-icon {
      font-size: 24px;
      color: #cbd5e1;
      font-weight: 300;
    }

    .remove-btn {
      position: absolute;
      top: 4px;
      right: 4px;
      width: 20px;
      height: 20px;
      border: none;
      border-radius: 50%;
      background: #ef4444;
      color: #fff;
      font-size: 14px;
      cursor: pointer;
      opacity: 0;
      transition: opacity 120ms ease;
      display: flex;
      align-items: center;
      justify-content: center;
      line-height: 1;
    }

    .slot.filled:hover .remove-btn {
      opacity: 1;
    }

    .clear-btn {
      width: 100%;
      padding: 10px;
      border: 1px solid #ef4444;
      border-radius: 12px;
      background: #fff;
      color: #ef4444;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      transition: all 120ms ease;
    }

    .clear-btn:hover {
      background: #ef4444;
      color: #fff;
    }
  `]
})
export class TeamPanelComponent {
  teamService = inject(TeamService);
  isOpen = signal(false);

  togglePanel(): void {
    this.isOpen.update(v => !v);
  }

  removePokemon(event: Event, id: number): void {
    event.preventDefault();
    event.stopPropagation();
    this.teamService.removeFromTeam(id);
  }

  clearTeam(): void {
    this.teamService.clearTeam();
  }
}
