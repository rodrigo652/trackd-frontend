import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe, SlicePipe, UpperCasePipe } from '@angular/common';
import { AlbumService } from '../../services/album.service';
import { AuthService } from '../../services/auth.service';
import { UserReview } from '../../models/album.model';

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
  readonly authService = inject(AuthService);

  readonly username = signal<string>('');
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

  // Estado de edição inline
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
        this.loadReviews(0);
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
