import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

// NG-ZORRO imports
import { NzCarouselModule } from 'ng-zorro-antd/carousel';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzMessageService } from 'ng-zorro-antd/message';

// Services
import { PokemonService } from '../../services/pokemon.service';

interface CarouselVideo {
  id: string;
  title: string;
  thumbnail: string;
  videoUrl: string;
  description: string;
}

interface Pokemon {
  id: number;
  name: string;
  image?: string;
  types?: string[];
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    NzCarouselModule,
    NzCardModule,
    NzButtonModule,
    NzIconModule,
    NzSpinModule,
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  pokemonList: Pokemon[] = [];
  loading = false;

  // YouTube video trailers
  carouselVideos: CarouselVideo[] = [];

  constructor(
    private readonly pokemonService: PokemonService,
    private readonly router: Router,
    private readonly message: NzMessageService
  ) {}

  ngOnInit(): void {
    this.loadFeaturedPokemon();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadFeaturedPokemon(): void {
    this.loading = true;

    // Load first 10 Pokemon from database
    this.pokemonService
      .getPokemonList({ page: 1, limit: 10 })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.pokemonList = response.data.map((pokemon: any) => ({
              id: pokemon.id,
              name: pokemon.name,
              image:
                pokemon.image ||
                `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`,
              types: pokemon.type1
                ? [pokemon.type1, pokemon.type2].filter(Boolean)
                : [],
            }));
            this.carouselVideos = response.data
              .slice(0, 5) // Limit to 5 videos
              .map((pokemon: any) => ({
                id: pokemon.id.toString(),
                title: pokemon.name,
                thumbnail:
                  pokemon.image ||
                  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`,
                videoUrl:
                  pokemon.ytbUrl ||
                  `https://www.youtube.com/watch?v=${pokemon.id}`,
                description: `Watch the trailer for ${pokemon.name}`,
              }));
          }
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading Pokemon:', error);
          this.message.error('Failed to load featured Pokémon');
          this.loading = false;
        },
      });
  }

  openVideo(video: CarouselVideo): void {
    window.open(video.videoUrl, '_blank');
  }

  viewPokemonDetail(pokemon: Pokemon): void {
    this.router.navigate(['/pokemon', pokemon.id]);
  }

  navigateToPokemonList(): void {
    this.router.navigate(['/pokemon']);
  }

  getTypeColor(type: string): string {
    const typeColors: { [key: string]: string } = {
      normal: '#A8A878',
      fighting: '#C03028',
      flying: '#A890F0',
      poison: '#A040A0',
      ground: '#E0C068',
      rock: '#B8A038',
      bug: '#A8B820',
      ghost: '#705898',
      steel: '#B8B8D0',
      fire: '#F08030',
      water: '#6890F0',
      grass: '#78C850',
      electric: '#F8D030',
      psychic: '#F85888',
      ice: '#98D8D8',
      dragon: '#7038F8',
      dark: '#705848',
      fairy: '#EE99AC',
    };
    return typeColors[type?.toLowerCase()] || '#68A090';
  }
}
