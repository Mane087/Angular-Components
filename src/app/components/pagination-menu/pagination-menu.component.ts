import {
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-pagination-menu',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagination-menu.component.html',
})
export class PaginationMenuComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  // === Inputs ===
  totalPages = input.required<number>();
  totalItems = input.required<number>();

  // === Output ===
  pageChange = output<number>();

  // === URL state ===

  private queryParams = toSignal(this.route.queryParams);
  page = signal(1);
  pageSize = signal(10);

  constructor() {
    // Sync URL → state
    effect(() => {
      const params = this.queryParams();
      this.page.set(Number(params?.['page']) || 1);
      this.pageSize.set(Number(params?.['pageSize']) || 10);
    });

    // Sync state → URL
    effect(() => {
      this.router.navigate([], {
        queryParams: {
          page: this.page(),
          pageSize: this.pageSize(),
        },
        queryParamsHandling: 'merge',
      });
    });
  }

  // === Derived state ===
  readonly canGoBack = computed(() => this.page() > 1 && this.totalItems() > 0);

  readonly canGoNext = computed(
    () => this.page() < this.totalPages() && this.totalItems() > 0,
  );

  // === Actions ===
  backPage() {
    if (!this.canGoBack()) return;
    this.page.update((p) => p - 1);
    this.pageChange.emit(this.page());
  }

  nextPage() {
    if (!this.canGoNext()) return;
    this.page.update((p) => p + 1);
    this.pageChange.emit(this.page());
  }
}
