import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';

// NG-ZORRO imports
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzProgressModule } from 'ng-zorro-antd/progress';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzMessageService } from 'ng-zorro-antd/message';

// Services and interfaces
import { PokemonService, Pokemon } from '../../../services/pokemon.service';

@Component({
  selector: 'app-pokemon-detail-modal',
  standalone: true,
  imports: [
    CommonModule,
    NzModalModule,
    NzCardModule,
    NzButtonModule,
    NzIconModule,
    NzTagModule,
    NzDividerModule,
    NzProgressModule,
    NzSpinModule
  ],
  templateUrl: './pokemon-detail-modal.component.html',
  styleUrls: ['./pokemon-detail-modal.component.css']
})
export class PokemonDetailModalComponent implements OnChanges {
  @Input() visible = false;
  @Input() pokemon: Pokemon | null = null;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() close = new EventEmitter<void>();

  private readonly destroy$ = new Subject<void>();
  
  pokemonDetail: Pokemon | null = null;
  loading = false;
  favoriteLoading = false;

  constructor(
    private readonly pokemonService: PokemonService,
    private readonly message: NzMessageService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['pokemon'] && this.pokemon) {
      this.loadPokemonDetail();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadPokemonDetail(): void {
    if (!this.pokemon) return;

    this.loading = true;
    this.pokemonService.getPokemonById(this.pokemon.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.pokemonDetail = {
              ...response.data,
              image: response.data.image || this.getPokemonImageUrl(response.data.id)
            };
          }
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading Pokemon detail:', error);
          this.message.error('Failed to load Pokémon details');
          this.loading = false;
        }
      });
  }

  toggleFavorite(): void {
    if (!this.pokemonDetail) return;

    this.favoriteLoading = true;
    const action = this.pokemonDetail.isFavorite ? 
      this.pokemonService.unmarkFavorite(this.pokemonDetail.id) : 
      this.pokemonService.markFavorite(this.pokemonDetail.id);

    action.pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          if (this.pokemonDetail) {
            this.pokemonDetail.isFavorite = !this.pokemonDetail.isFavorite;
            this.message.success(
              this.pokemonDetail.isFavorite ? 'Added to favorites' : 'Removed from favorites'
            );
          }
          this.favoriteLoading = false;
        },
        error: (error) => {
          console.error('Error toggling favorite:', error);
          this.message.error('Failed to update favorite status');
          this.favoriteLoading = false;
        }
      });
  }

  onClose(): void {
    this.visible = false;
    this.visibleChange.emit(false);
    this.close.emit();
  }

  onImageError(event: any): void {
    event.target.src = 'https://via.placeholder.com/192x192?text=Pokemon';
  }

  getPokemonImageUrl(id: number): string {
    return this.pokemonService.getPokemonImageUrl(id);
  }

  getTypeColor(type: string): string {
    return this.pokemonService.getTypeColor(type);
  }

  getStatPercentage(stat: number | undefined, maxStat: number): number {
    if (stat === undefined || stat < 0) return 0;
    return Math.round((stat / maxStat) * 100);
  }
}
