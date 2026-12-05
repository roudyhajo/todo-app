import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  resolveTodoColor,
  Todo,
  TODO_COLORS,
  UpdateTodoPayload,
} from '../models/todo.model';

@Component({
  selector: 'app-todo-item',
  imports: [DatePipe, FormsModule],
  templateUrl: './todo-item.html',
  styleUrl: './todo-item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TodoItem {
  readonly todo = input.required<Todo>();
  readonly busy = input(false);

  readonly toggle = output<number>();
  readonly save = output<{ id: number; payload: UpdateTodoPayload }>();
  readonly remove = output<number>();

  readonly colors = TODO_COLORS;
  readonly isEditing = signal(false);
  readonly editText = signal('');
  readonly editColor = signal('slate');

  readonly colorOption = computed(() => resolveTodoColor(this.todo().color));

  private readonly editInput = viewChild<ElementRef<HTMLInputElement>>('editInput');

  startEdit(): void {
    if (this.busy()) return;
    const current = this.todo();
    this.editText.set(current.text);
    this.editColor.set(resolveTodoColor(current.color).value);
    this.isEditing.set(true);
    queueMicrotask(() => this.editInput()?.nativeElement.focus());
  }

  cancelEdit(): void {
    this.isEditing.set(false);
  }

  submitEdit(): void {
    const trimmed = this.editText().trim();
    if (!trimmed) {
      return;
    }

    const current = this.todo();
    const color = this.editColor();

    if (trimmed === current.text && color === current.color) {
      this.isEditing.set(false);
      return;
    }

    this.save.emit({
      id: current.id,
      payload: {
        text: trimmed,
        color,
        completed: current.completed,
        date: current.date,
      },
    });
    this.isEditing.set(false);
  }

  onToggle(): void {
    if (this.busy()) return;
    this.toggle.emit(this.todo().id);
  }

  onDelete(): void {
    if (this.busy()) return;
    this.remove.emit(this.todo().id);
  }
}
