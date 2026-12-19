import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe, SlicePipe, UpperCasePipe } from '@angular/common';
import { AlbumService } from '../../services/album.service';
import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { AlbumSummary, UserReview } from '../../models/album.model';
import { ExtendedUserProfile } from '../../models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [RouterLink, FormsModule, DatePipe, SlicePipe, UpperCasePipe],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class ProfileComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private albumService = inject(AlbumService);
  private userService = inject(UserService);
  readonly authService = inject(AuthService);

  readonly username = signal<string>('');
  readonly profile = signal<ExtendedUserProfile | null>(null);
  readonly reviews = signal<UserReview[]>([]);
  readonly currentPage = signal<number>(0);
  readonly totalPages = signal<number>(0);
  readonly totalElements = signal<number>(0);
  readonly isFirst = signal<boolean>(true);
  readonly isLast = signal<boolean>(true);
  readonly isLoading = signal<boolean>(true);
  readonly errorMessage = signal<string | null>(null);

  readonly isOwnProfile = computed(
    () => this.authService.currentUser()?.username === this.username()
  );

  // Estado de edição do perfil (bio, avatar, Top 4 favoritos)
  readonly isEditingProfile = signal<boolean>(false);
  editBio: string = '';
  editAvatarUrl: string = '';
  readonly editFavorites = signal<AlbumSummary[]>([]);
  favSearchQuery: string = '';
  readonly favSearchResults = signal<AlbumSummary[]>([]);
  readonly isSearchingFavs = signal<boolean>(false);
  readonly isSavingProfile = signal<boolean>(false);

  // Estado de edição inline de review
  readonly editingReviewId = signal<string | null>(null);
  readonly editRating = signal<number>(0);
  readonly editHoverRating = signal<number>(0);
  editComment: string = '';
  readonly isSavingEdit = signal<boolean>(false);
  readonly deletingReviewId = signal<string | null>(null);
  readonly actionFeedback = signal<{ type: 'success' | 'error'; message: string } | null>(null);

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const user = params.get('username');
      if (user) {
        this.username.set(user);
        this.isEditingProfile.set(false);
        this.loadProfile();
        this.loadReviews(0);
      }
    });
  }

  loadProfile(): void {
    this.userService.getPublicProfile(this.username()).subscribe({
      next: (data) => {
        this.profile.set(data);
      },
      error: () => {
        // O erro de usuário inexistente já é tratado no loadReviews se necessário
      }
    });
  }

  loadReviews(page: number): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.albumService.getUserReviews(this.username(), page, 10).subscribe({
      next: (res) => {
        this.reviews.set(res.content);
        this.currentPage.set(res.number);
        this.totalPages.set(res.totalPages);
        this.totalElements.set(res.totalElements);
        this.isFirst.set(res.first);
        this.isLast.set(res.last);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Não foi possível carregar as avaliações deste usuário.');
        this.isLoading.set(false);
      }
    });
  }

  openProfileEditor(): void {
    const p = this.profile();
    this.editBio = p?.bio || '';
    this.editAvatarUrl = p?.avatarUrl || '';
    this.editFavorites.set(p?.favoriteAlbums ? [...p.favoriteAlbums] : []);
    this.favSearchQuery = '';
    this.favSearchResults.set([]);
    this.actionFeedback.set(null);
    this.isEditingProfile.set(true);
  }

  cancelProfileEditor(): void {
    this.isEditingProfile.set(false);
    this.favSearchResults.set([]);
  }

  searchFavoriteAlbums(): void {
    const q = this.favSearchQuery.trim();
    if (!q) return;

    this.isSearchingFavs.set(true);
    this.albumService.searchAlbums(q, 8).subscribe({
      next: (results) => {
        this.favSearchResults.set(results);
        this.isSearchingFavs.set(false);
      },
      error: () => {
        this.isSearchingFavs.set(false);
      }
    });
  }

  addFavoriteAlbum(album: AlbumSummary): void {
    const current = this.editFavorites();
    if (current.some(a => a.spotifyAlbumId === album.spotifyAlbumId)) {
      return;
    }
    if (current.length >= 4) {
      this.actionFeedback.set({ type: 'error', message: 'Você pode selecionar no máximo 4 álbuns favoritos.' });
      return;
    }
    this.editFavorites.set([...current, album]);
  }

  removeFavoriteAlbum(spotifyAlbumId: string): void {
    this.editFavorites.set(
      this.editFavorites().filter(a => a.spotifyAlbumId !== spotifyAlbumId)
    );
  }

  moveFavorite(index: number, direction: -1 | 1): void {
    const list = [...this.editFavorites()];
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    this.editFavorites.set(list);
  }

  saveProfile(): void {
    if (this.editBio.length > 240) {
      this.actionFeedback.set({ type: 'error', message: 'A bio deve ter no máximo 240 caracteres.' });
      return;
    }

    this.isSavingProfile.set(true);
    this.actionFeedback.set(null);

    this.userService.updateMyProfile({
      bio: this.editBio,
      avatarUrl: this.editAvatarUrl,
      favoriteAlbumIds: this.editFavorites().map(a => a.spotifyAlbumId)
    }).subscribe({
      next: (updated) => {
        this.profile.set(updated);
        this.isSavingProfile.set(false);
        this.isEditingProfile.set(false);
        this.actionFeedback.set({ type: 'success', message: 'Perfil atualizado com sucesso!' });
      },
      error: (err) => {
        this.isSavingProfile.set(false);
        this.actionFeedback.set({
          type: 'error',
          message: err.error?.message || 'Não foi possível atualizar o perfil.'
        });
      }
    });
  }

  startEdit(review: UserReview): void {
    this.editingReviewId.set(review.id);
    this.editRating.set(review.rating);
    this.editHoverRating.set(0);
    this.editComment = review.comment || '';
    this.actionFeedback.set(null);
  }

  cancelEdit(): void {
    this.editingReviewId.set(null);
    this.editRating.set(0);
    this.editHoverRating.set(0);
    this.editComment = '';
  }

  saveEdit(reviewId: string): void {
    if (this.editRating() < 1 || this.editRating() > 5) {
      this.actionFeedback.set({ type: 'error', message: 'Selecione uma nota entre 1 e 5 estrelas.' });
      return;
    }

    this.isSavingEdit.set(true);
    this.actionFeedback.set(null);

    this.albumService.updateReview(reviewId, {
      rating: this.editRating(),
      comment: this.editComment.trim()
    }).subscribe({
      next: () => {
        this.isSavingEdit.set(false);
        this.editingReviewId.set(null);
        this.actionFeedback.set({ type: 'success', message: 'Avaliação atualizada com sucesso!' });
        this.loadReviews(this.currentPage());
      },
      error: (err) => {
        this.isSavingEdit.set(false);
        this.actionFeedback.set({
          type: 'error',
          message: err.error?.message || 'Não foi possível atualizar a avaliação.'
        });
      }
    });
  }

  deleteReview(reviewId: string): void {
    this.deletingReviewId.set(reviewId);
    this.actionFeedback.set(null);

    this.albumService.deleteReview(reviewId).subscribe({
      next: () => {
        this.deletingReviewId.set(null);
        this.actionFeedback.set({ type: 'success', message: 'Avaliação removida com sucesso!' });
        const nextPage = this.reviews().length === 1 && this.currentPage() > 0
          ? this.currentPage() - 1
          : this.currentPage();
        this.loadReviews(nextPage);
      },
      error: (err) => {
        this.deletingReviewId.set(null);
        this.actionFeedback.set({
          type: 'error',
          message: err.error?.message || 'Não foi possível remover a avaliação.'
        });
      }
    });
  }
}
