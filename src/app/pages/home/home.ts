import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SlicePipe } from '@angular/common';
import { Observable, Subject, catchError, debounceTime, distinctUntilChanged, merge, of, switchMap, tap } from 'rxjs';
import { AlbumService } from '../../services/album.service';
import { AlbumSummary } from '../../models/album.model';

interface SearchTrigger {
  term: string;
  force?: boolean;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, FormsModule, SlicePipe],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent implements OnInit {
  private albumService = inject(AlbumService);
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);

  private searchInput$ = new Subject<SearchTrigger>();
  private immediateSearch$ = new Subject<SearchTrigger>();

  searchQuery: string = '';
  readonly activeQuery = signal<string>('');
  readonly albums = signal<AlbumSummary[]>([]);
  readonly isLoading = signal<boolean>(false);
  readonly hasSearched = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    merge(
      this.searchInput$.pipe(debounceTime(350)),
      this.immediateSearch$
    )
      .pipe(
        distinctUntilChanged((prev, curr) => !curr.force && prev.term === curr.term),
        tap(({ term }) => {
          this.activeQuery.set(term);
          this.isLoading.set(true);
          this.errorMessage.set(null);
          this.hasSearched.set(term.length > 0);
        }),
        switchMap(({ term }) =>
          this.fetchAlbums(term).pipe(
            catchError(() => {
              this.errorMessage.set('Não foi possível carregar os álbuns. Verifique se o backend está em execução.');
              return of<AlbumSummary[] | null>(null);
            })
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((results) => {
        this.isLoading.set(false);
        if (results !== null) {
          this.albums.set(results);
        }
      });

    this.route.queryParams
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const q = (params['q'] ?? '').trim();
        this.searchQuery = q;
        this.immediateSearch$.next({ term: q });
      });
  }

  onSearchInput(value: string): void {
    const trimmed = value.trim();
    if (trimmed.length === 0 || trimmed.length >= 2) {
      this.searchInput$.next({ term: trimmed });
    }
  }

  onSearchSubmit(): void {
    const trimmed = this.searchQuery.trim();
    this.immediateSearch$.next({ term: trimmed, force: true });
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.immediateSearch$.next({ term: '', force: true });
  }

  private fetchAlbums(term: string): Observable<AlbumSummary[]> {
    if (!term) {
      return this.albumService.searchAlbums('tag:new', 10).pipe(
        switchMap((results) => {
          if (results.length > 0) {
            return of(results);
          }
          const currentYear = new Date().getFullYear();
          return this.albumService.searchAlbums(`year:${currentYear}`, 10);
        })
      );
    }
    return this.albumService.searchAlbums(term, 10);
  }
}
