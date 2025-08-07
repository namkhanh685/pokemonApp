import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormsModule,
  FormBuilder,
  FormGroup,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';

// NG-ZORRO imports
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzUploadModule } from 'ng-zorro-antd/upload';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzSliderModule } from 'ng-zorro-antd/slider';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzCollapseModule } from 'ng-zorro-antd/collapse';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzFormModule } from 'ng-zorro-antd/form';

// Services
import {
  PokemonService,
  Pokemon,
  PokemonListParams,
} from '../../services/pokemon.service';
import { PokemonDetailModalComponent } from './components/pokemon-detail-modal.component';

@Component({
  selector: 'app-pokemon-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    NzCardModule,
    NzButtonModule,
    NzIconModule,
    NzInputModule,
    NzSelectModule,
    NzPaginationModule,
    NzSpinModule,
    NzUploadModule,
    NzModalModule,
    NzSliderModule,
    NzSwitchModule,
    NzCollapseModule,
    NzTagModule,
    NzDividerModule,
    NzFormModule,
    PokemonDetailModalComponent,
    NzCardModule,
  ],
  templateUrl: './pokemon-list.component.html',
  styleUrls: ['./pokemon-list.component.css'],
})
export class PokemonListComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  // Form and filters
  searchForm!: FormGroup;
  advancedForm!: FormGroup;

  // Data
  pokemonList: Pokemon[] = [];
  pokemonTypes: string[] = [];

  // Pagination
  currentPage = 1;
  pageSize = 20;
  total = 0;
  pageSizeOptions = [10, 20, 50, 100];

  // Loading states
  loading = false;
  importLoading = false;

  // Modal
  selectedPokemon: Pokemon | null = null;
  detailModalVisible = false;

  // Speed range
  speedRange = [0, 200];

  constructor(
    private readonly fb: FormBuilder,
    public readonly pokemonService: PokemonService,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly message: NzMessageService
  ) {}

  ngOnInit(): void {
    this.initializeForms();
    this.loadPokemonTypes();
    this.loadFromQueryParams();
    this.setupSearchDebounce();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForms(): void {
    // Search form
    this.searchForm = this.fb.group({
      search: [''],
    });

    // Advanced search form
    this.advancedForm = this.fb.group({
      type1: [''],
      type2: [''],
      generation: [''],
      legendary: [null],
      sortBy: ['id'],
      sortOrder: ['asc'],
      minSpeed: [0],
      maxSpeed: [200],
    });
  }

  private setupSearchDebounce(): void {
    // Debounce search input
    this.searchForm
      .get('search')
      ?.valueChanges.pipe(
        takeUntil(this.destroy$),
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe((searchTerm) => {
        this.currentPage = 1;
        this.loadPokemon();
        this.updateQueryParams();
      });

    // Listen to advanced form changes
    this.advancedForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.currentPage = 1;
        this.loadPokemon();
        this.updateQueryParams();
      });
  }

  private loadFromQueryParams(): void {
    this.route.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe((params) => {
        // Update forms with query params
        this.searchForm.patchValue({
          search: params['search'] || '',
        });

        const legendaryValue = params['legendary'];
        const sortBy = params['sortBy'] || 'id';

        let legendaryStatus = null;
        if (legendaryValue === 'true') {
          legendaryStatus = true;
        } else if (legendaryValue === 'false') {
          legendaryStatus = false;
        }

        this.advancedForm.patchValue({
          type1: params['type1'] || '',
          type2: params['type2'] || '',
          generation: params['generation'] ? +params['generation'] : '',
          legendary: legendaryStatus,
          sortBy: sortBy,
          sortOrder: params['sortOrder'] || 'asc',
          minSpeed: params['minSpeed'] ? +params['minSpeed'] : 0,
          maxSpeed: params['maxSpeed'] ? +params['maxSpeed'] : 200,
        });

        this.currentPage = params['page'] ? +params['page'] : 1;
        this.pageSize = params['limit'] ? +params['limit'] : 20;

        this.loadPokemon();
      });
  }

  private loadPokemonTypes(): void {
    this.pokemonService
      .getPokemonTypes()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.pokemonTypes = response.data;
          }
        },
        error: (error) => {
          console.error('Error loading Pokemon types:', error);
        },
      });
  }

  loadPokemon(): void {
    this.loading = true;

    const searchValue = this.searchForm.get('search')?.value;
    const advancedValues = this.advancedForm.value;

    const params: PokemonListParams = {
      page: this.currentPage,
      limit: this.pageSize,
      search: searchValue || undefined,
      type1: advancedValues.type1 || undefined,
      type2: advancedValues.type2 || undefined,
      generation: advancedValues.generation || undefined,
      legendary: advancedValues.legendary,
      sortBy: advancedValues.sortBy,
      sortOrder: advancedValues.sortOrder,
      minSpeed: advancedValues.minSpeed,
      maxSpeed: advancedValues.maxSpeed,
    };

    this.pokemonService
      .getPokemonList(params)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.pokemonList = response.data.map((pokemon: any) => ({
              ...pokemon,
              image:
                pokemon.image ||
                this.pokemonService.getPokemonImageUrl(pokemon.id),
            }));
            this.total = response.pagination?.totalItems || 0;
          }
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading Pokemon:', error);
          this.message.error('Failed to load Pokémon list');
          this.loading = false;
        },
      });
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadPokemon();
    this.updateQueryParams();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.loadPokemon();
    this.updateQueryParams();
  }

  onImportCsv(event: any): void {
    const file = event.file.originFileObj;

    if (!file) {
      this.message.error('Please select a file');
      return;
    }

    if (!file.name.toLowerCase().endsWith('.csv')) {
      this.message.error('Please select a CSV file');
      return;
    }

    this.importLoading = true;

    this.pokemonService
      .importPokemonFromCsv(file)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.message.success(
              `Successfully imported ${response.data.imported} Pokémon. Skipped: ${response.data.skipped}`
            );
            this.loadPokemon(); // Refresh the list
          }
          this.importLoading = false;
        },
        error: (error) => {
          console.error('Error importing Pokemon:', error);
          this.message.error('Failed to import Pokémon data');
          this.importLoading = false;
        },
      });
  }

  toggleFavorite(pokemon: Pokemon, event: Event): void {
    event.stopPropagation();

    const action = pokemon.isFavorite
      ? this.pokemonService.unmarkFavorite(pokemon.id)
      : this.pokemonService.markFavorite(pokemon.id);

    action.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        pokemon.isFavorite = !pokemon.isFavorite;
        this.message.success(
          pokemon.isFavorite ? 'Added to favorites' : 'Removed from favorites'
        );
      },
      error: (error) => {
        console.error('Error toggling favorite:', error);
        this.message.error('Failed to update favorite status');
      },
    });
  }

  viewPokemonDetail(pokemon: Pokemon): void {
    this.selectedPokemon = pokemon;
    this.detailModalVisible = true;
  }

  onDetailModalClose(): void {
    this.detailModalVisible = false;
    this.selectedPokemon = null;
  }

  clearFilters(): void {
    this.searchForm.reset();
    this.advancedForm.patchValue({
      type1: '',
      type2: '',
      generation: '',
      legendary: null,
      sortBy: 'id',
      sortOrder: 'asc',
      minSpeed: 0,
      maxSpeed: 200,
    });
    this.currentPage = 1;
    this.updateQueryParams();
  }

  private updateQueryParams(): void {
    const searchValue = this.searchForm.get('search')?.value;
    const advancedValues = this.advancedForm.value;

    const queryParams: any = {
      page: this.currentPage,
      limit: this.pageSize,
    };

    if (searchValue) queryParams.search = searchValue;
    if (advancedValues.type1) queryParams.type1 = advancedValues.type1;
    if (advancedValues.type2) queryParams.type2 = advancedValues.type2;
    if (advancedValues.generation)
      queryParams.generation = advancedValues.generation;
    if (advancedValues.legendary !== null)
      queryParams.legendary = advancedValues.legendary;
    if (advancedValues.sortBy !== 'id')
      queryParams.sortBy = advancedValues.sortBy;
    if (advancedValues.sortOrder !== 'asc')
      queryParams.sortOrder = advancedValues.sortOrder;
    if (advancedValues.minSpeed !== 0)
      queryParams.minSpeed = advancedValues.minSpeed;
    if (advancedValues.maxSpeed !== 200)
      queryParams.maxSpeed = advancedValues.maxSpeed;

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'replace',
    });
  }

  beforeUpload = (file: any): boolean => {
    const isCSV = file.type === 'text/csv' || file.name.endsWith('.csv');
    if (!isCSV) {
      this.message.error('You can only upload CSV files!');
    }
    return isCSV;
  };

  onSpeedRangeChange(range: number[]): void {
    this.advancedForm.patchValue({
      minSpeed: range[0],
      maxSpeed: range[1],
    });
  }

  onImageError(event: any, pokemon?: Pokemon): void {
    event.target.src = 'https://via.placeholder.com/128x128?text=Pokemon';
  }

  onFavoriteToggled(pokemon: Pokemon): void {
    // Update the pokemon in the list
    const index = this.pokemonList.findIndex((p) => p.id === pokemon.id);
    if (index !== -1) {
      this.pokemonList[index] = { ...pokemon };
    }
  }

  trackByPokemonId(index: number, pokemon: Pokemon): number {
    return pokemon.id;
  }

  getTypeColor(type: string): string {
    return this.pokemonService.getTypeColor(type);
  }
}
