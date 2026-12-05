import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import {
  Todo,
  TODO_COLORS,
  TodoFilter,
  UpdateTodoPayload,
} from './models/todo.model';
import { TodoService } from './services/todo.service';
import { TodoItem } from './todo-item/todo-item';

@Component({
  selector: 'app-root',
  imports: [DatePipe, FormsModule, TodoItem],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App implements OnInit {
  private readonly todoService = inject(TodoService);

  readonly today = new Date();
  readonly colors = TODO_COLORS;

  readonly todos = signal<Todo[]>([]);
  readonly filter = signal<TodoFilter>('all');
  readonly newText = signal('');
  readonly newColor = signal<string>('blue');

  readonly isLoading = signal(true);
  readonly isRefreshing = signal(false);
  readonly isSubmitting = signal(false);
  readonly isClearing = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly busyIds = signal<ReadonlySet<number>>(new Set());

  readonly totalCount = computed(() => this.todos().length);
  readonly completedCount = computed(
    () => this.todos().filter((t) => t.completed).length,
  );
  readonly activeCount = computed(
    () => this.totalCount() - this.completedCount(),
  );
  readonly completionPercent = computed(() => {
    const total = this.totalCount();
    return total === 0 ? 0 : Math.round((this.completedCount() / total) * 100);
  });

  readonly filteredTodos = computed(() => {
    const currentFilter = this.filter();
    const list = this.todos();

    const filtered =
      currentFilter === 'active'
        ? list.filter((t) => !t.completed)
        : currentFilter === 'completed'
          ? list.filter((t) => t.completed)
          : list;

    return [...filtered].sort((a, b) => {
      const dateDiff =
        new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
      return dateDiff !== 0 ? dateDiff : b.id - a.id;
    });
  });

  ngOnInit(): void {
    this.loadTodos();
  }

  loadTodos(refresh = false): void {
    this.errorMessage.set(null);
    if (refresh) {
      this.isRefreshing.set(true);
    } else {
      this.isLoading.set(true);
    }

    this.todoService
      .getAll()
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
          this.isRefreshing.set(false);
        }),
      )
      .subscribe({
        next: (todos) => this.todos.set(todos),
        error: (err) => this.handleError(err, 'Impossible de charger les tâches.'),
      });
  }

  addTodo(): void {
    const text = this.newText().trim();
    if (!text || this.isSubmitting()) {
      return;
    }

    this.errorMessage.set(null);
    this.isSubmitting.set(true);

    this.todoService
      .create({
        text,
        color: this.newColor(),
        completed: false,
      })
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: (created) => {
          this.todos.update((list) => [created, ...list]);
          this.newText.set('');
          if (this.filter() === 'completed') {
            this.filter.set('all');
          }
        },
        error: (err) => this.handleError(err, "Impossible d'ajouter la tâche."),
      });
  }

  toggleTodo(id: number): void {
    this.setBusy(id, true);
    this.errorMessage.set(null);

    this.todoService
      .toggle(id)
      .pipe(finalize(() => this.setBusy(id, false)))
      .subscribe({
        next: (updated) => {
          this.todos.update((list) =>
            list.map((t) => (t.id === updated.id ? updated : t)),
          );
        },
        error: (err) =>
          this.handleError(err, 'Impossible de modifier le statut de la tâche.'),
      });
  }

  updateTodo(event: { id: number; payload: UpdateTodoPayload }): void {
    const { id, payload } = event;
    this.setBusy(id, true);
    this.errorMessage.set(null);

    this.todoService
      .update(id, payload)
      .pipe(finalize(() => this.setBusy(id, false)))
      .subscribe({
        next: (updated) => {
          this.todos.update((list) =>
            list.map((t) => (t.id === updated.id ? updated : t)),
          );
        },
        error: (err) =>
          this.handleError(err, 'Impossible de mettre à jour la tâche.'),
      });
  }

  deleteTodo(id: number): void {
    this.setBusy(id, true);
    this.errorMessage.set(null);

    this.todoService
      .delete(id)
      .pipe(finalize(() => this.setBusy(id, false)))
      .subscribe({
        next: () => {
          this.todos.update((list) => list.filter((t) => t.id !== id));
        },
        error: (err) =>
          this.handleError(err, 'Impossible de supprimer la tâche.'),
      });
  }

  clearCompleted(): void {
    if (this.completedCount() === 0 || this.isClearing()) {
      return;
    }

    this.errorMessage.set(null);
    this.isClearing.set(true);

    this.todoService
      .deleteCompleted()
      .pipe(finalize(() => this.isClearing.set(false)))
      .subscribe({
        next: () => {
          this.todos.update((list) => list.filter((t) => !t.completed));
        },
        error: (err) =>
          this.handleError(err, 'Impossible de supprimer les tâches terminées.'),
      });
  }

  setFilter(next: TodoFilter): void {
    this.filter.set(next);
  }

  isBusy(id: number): boolean {
    return this.busyIds().has(id);
  }

  dismissError(): void {
    this.errorMessage.set(null);
  }

  private setBusy(id: number, busy: boolean): void {
    this.busyIds.update((prev) => {
      const next = new Set(prev);
      if (busy) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  }

  private handleError(err: unknown, fallback: string): void {
    if (err instanceof HttpErrorResponse && err.status === 0) {
      this.errorMessage.set(
        "Impossible de joindre l'API (http://localhost:8080). Vérifiez que le backend est démarré.",
      );
      return;
    }
    this.errorMessage.set(fallback);
  }
}
