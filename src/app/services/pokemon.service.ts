import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaginatedResponse, ApiResponse } from '../cores/interfaces/response.interface';
import { BaseHttpService } from '../cores/services/http.service';


export interface Pokemon {
  id: number;
  name: string;
  species?: string;
  type1?: string;
  type2?: string;
  total?: number;
  hp?: number;
  attack?: number;
  defense?: number;
  spAttack?: number;
  spDefense?: number;
  speed?: number;
  generation?: number;
  legendary?: boolean;
  image?: string;
  isFavorite?: boolean;
}

export interface PokemonListParams {
  page?: number;
  limit?: number;
  search?: string;
  type1?: string;
  type2?: string;
  generation?: number;
  legendary?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  minSpeed?: number;
  maxSpeed?: number;
}

export interface ImportPokemonResponse {
  imported: number;
  skipped: number;
  errors: string[];
}

@Injectable({
  providedIn: 'root'
})
export class PokemonService extends BaseHttpService {
  private readonly apiUrl = 'http://localhost:3000/pokemon';

  constructor(http: HttpClient) {
    super(http);
  }

  /**
   * Get Pokemon list with filters and pagination
   */
  getPokemonList(params: PokemonListParams = {}): Observable<PaginatedResponse<Pokemon[]>> {
    const queryParams = this.buildQueryParams(params);
    return this.get<PaginatedResponse<Pokemon[]>>(`${this.apiUrl}?${queryParams}`);
  }

  /**
   * Get Pokemon by ID
   */
  getPokemonById(id: number): Observable<ApiResponse<Pokemon>> {
    return this.get<ApiResponse<Pokemon>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Get Pokemon types list
   */
  getPokemonTypes(): Observable<ApiResponse<string[]>> {
    return this.get<ApiResponse<string[]>>(`${this.apiUrl}/types`);
  }

  /**
   * Import Pokemon from CSV file
   */
  importPokemonFromCsv(file: File): Observable<ApiResponse<ImportPokemonResponse>> {
    const formData = new FormData();
    formData.append('file', file);
    
    return this.http.post<ApiResponse<ImportPokemonResponse>>(
      `${this.apiUrl}/import`, 
      formData
    );
  }

  /**
   * Mark Pokemon as favorite
   */
  markFavorite(pokemonId: number): Observable<ApiResponse<any>> {
    return this.post<ApiResponse<any>>(`${this.apiUrl}/${pokemonId}/favorite`, {});
  }

  /**
   * Unmark Pokemon as favorite
   */
  unmarkFavorite(pokemonId: number): Observable<ApiResponse<any>> {
    return this.delete<ApiResponse<any>>(`${this.apiUrl}/${pokemonId}/favorite`);
  }

  /**
   * Get user's favorite Pokemon
   */
  getUserFavorites(params: PokemonListParams = {}): Observable<PaginatedResponse<Pokemon[]>> {
    const queryParams = this.buildQueryParams(params);
    return this.get<PaginatedResponse<Pokemon[]>>(`${this.apiUrl}/favorites/list?${queryParams}`);
  }

  /**
   * Build query parameters for API calls
   */
  private buildQueryParams(params: PokemonListParams): string {
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value.toString());
      }
    });
    
    return searchParams.toString();
  }

  /**
   * Get Pokemon image URL
   */
  getPokemonImageUrl(id: number): string {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
  }

  /**
   * Get Pokemon sprite URL
   */
  getPokemonSpriteUrl(id: number): string {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
  }

  /**
   * Get type color for styling
   */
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
      fairy: '#EE99AC'
    };
    return typeColors[type?.toLowerCase()] || '#68A090';
  }
}
