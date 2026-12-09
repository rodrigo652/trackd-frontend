import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe, DecimalPipe, SlicePipe, UpperCasePipe } from '@angular/common';
import { AlbumService } from '../../services/album.service';
import { AuthService } from '../../services/auth.service';
import { AlbumDetails, CreateReviewRequest, Review } from '../../models/album.model';

@Component({
  selector: 'app-album-details',
  standalone: true,
  imports: [RouterLink, FormsModule, DatePipe, DecimalPipe, SlicePipe, UpperCasePipe],
  templateUrl: './album-details.html',
  styleUrl: './album-details.css'
})
export class AlbumDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private albumService = inject(AlbumService);
  readonly authService = inject(AuthService);

  albumId: string = '';
  readonly album = signal<AlbumDetails | null>(null);
  readonly isLoading = signal<boolean>(true);
  readonly errorMessage = signal<string | null>(null);

  // Formulário de Review
  readonly userRating = signal<number>(0);
  readonly hoverRating = signal<number>(0);
  reviewComment: string = '';
  readonly isSubmittingReview = signal<boolean>(false);
  readonly reviewFeedback = signal<{ type: 'success' | 'error'; message: string } | null>(null);

  // Edição / Exclusão inline de Review
  readonly editingReviewId = signal<string | null>(null);
  readonly editRating = signal<number>(0);
  readonly editHoverRating = signal<number>(0);
  editComment: string = '';
  readonly isSavingEdit = signal<boolean>(false);
  readonly deletingReviewId = signal<string | null>(null);

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.albumId = id;
        this.loadAlbumDetails();
      }
    });
  }

  loadAlbumDetails(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.albumService.getAlbumDetails(this.albumId).subscribe({
      next: (data) => {
        this.album.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Falha ao carregar detalhes do álbum.');
        this.isLoading.set(false);
      }
    });
  }

  setRating(rating: number): void {
    this.userRating.set(rating);
  }

  setHoverRating(rating: number): void {
    this.hoverRating.set(rating);
  }

  clearHoverRating(): void {
    this.hoverRating.set(0);
  }

  submitReview(): void {
    if (this.userRating() < 1 || this.userRating() > 5) {
      this.reviewFeedback.set({ type: 'error', message: 'Selecione uma nota entre 1 e 5 estrelas.' });
      return;
    }

    this.isSubmittingReview.set(true);
    this.reviewFeedback.set(null);

    const request: CreateReviewRequest = {
      rating: this.userRating(),
      comment: this.reviewComment.trim()
    };

    this.albumService.createReview(this.albumId, request).subscribe({
      next: () => {
        this.isSubmittingReview.set(false);
        this.reviewFeedback.set({ type: 'success', message: 'Sua avaliação foi publicada com sucesso!' });
        this.userRating.set(0);
        this.reviewComment = '';
        // Recarrega os dados para atualizar a média e a lista de reviews
        this.loadAlbumDetails();
      },
      error: (err) => {
        this.isSubmittingReview.set(false);
        const msg = err.error?.message || 'Não foi possível enviar a avaliação.';
        this.reviewFeedback.set({ type: 'error', message: msg });
      }
    });
  }

  formatDuration(ms: number | null | undefined): string {
    if (ms == null || !Number.isFinite(ms) || ms < 0) {
      return '--:--';
    }
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  }

  startEdit(rev: Review): void {
    this.editingReviewId.set(rev.id);
    this.editRating.set(rev.rating);
    this.editHoverRating.set(0);
    this.editComment = rev.comment || '';
    this.reviewFeedback.set(null);
  }

  cancelEdit(): void {
    this.editingReviewId.set(null);
    this.editRating.set(0);
    this.editHoverRating.set(0);
    this.editComment = '';
  }

  saveEdit(reviewId: string): void {
    if (this.editRating() < 1 || this.editRating() > 5) {
      this.reviewFeedback.set({ type: 'error', message: 'Selecione uma nota entre 1 e 5 estrelas.' });
      return;
    }

    this.isSavingEdit.set(true);
    this.reviewFeedback.set(null);

    this.albumService.updateReview(reviewId, {
      rating: this.editRating(),
      comment: this.editComment.trim()
    }).subscribe({
      next: () => {
        this.isSavingEdit.set(false);
        this.editingReviewId.set(null);
        this.reviewFeedback.set({ type: 'success', message: 'Avaliação atualizada com sucesso!' });
        this.loadAlbumDetails();
      },
      error: (err) => {
        this.isSavingEdit.set(false);
        this.reviewFeedback.set({
          type: 'error',
          message: err.error?.message || 'Não foi possível atualizar a avaliação.'
        });
      }
    });
  }

  deleteReview(reviewId: string): void {
    this.deletingReviewId.set(reviewId);
    this.reviewFeedback.set(null);

    this.albumService.deleteReview(reviewId).subscribe({
      next: () => {
        this.deletingReviewId.set(null);
        this.reviewFeedback.set({ type: 'success', message: 'Avaliação removida com sucesso!' });
        this.loadAlbumDetails();
      },
      error: (err) => {
        this.deletingReviewId.set(null);
        this.reviewFeedback.set({
          type: 'error',
          message: err.error?.message || 'Não foi possível remover a avaliação.'
        });
      }
    });
  }
}
