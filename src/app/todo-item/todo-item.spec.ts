import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Todo } from '../models/todo.model';
import { TodoItem } from './todo-item';

registerLocaleData(localeFr);

describe('TodoItem', () => {
  let component: TodoItem;
  let fixture: ComponentFixture<TodoItem>;

  const mockTodo: Todo = {
    id: 42,
    text: 'Acheter du café',
    color: 'blue',
    date: '2026-10-25T15:30:00Z',
    completed: false,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TodoItem],
      providers: [{ provide: LOCALE_ID, useValue: 'fr-FR' }],
    }).compileComponents();

    fixture = TestBed.createComponent(TodoItem);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('todo', mockTodo);
    fixture.detectChanges();
  });

  it('should display the todo text', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.text')?.textContent?.trim()).toBe('Acheter du café');
  });

  it('should emit toggle with todo id when checkbox is clicked', () => {
    const spy = spyOn(component.toggle, 'emit');
    const button = fixture.nativeElement.querySelector('.checkbox') as HTMLButtonElement;
    button.click();
    expect(spy).toHaveBeenCalledWith(42);
  });

  it('should emit save when editing and submitting new text', () => {
    const spy = spyOn(component.save, 'emit');
    component.startEdit();
    component.editText.set('Acheter du café en grains');
    component.editColor.set('green');
    component.submitEdit();

    expect(spy).toHaveBeenCalledWith({
      id: 42,
      payload: {
        text: 'Acheter du café en grains',
        color: 'green',
        completed: false,
        date: mockTodo.date,
      },
    });
  });

  it('should emit remove when delete button is clicked', () => {
    const spy = spyOn(component.remove, 'emit');
    const button = fixture.nativeElement.querySelector('.icon-btn.danger') as HTMLButtonElement;
    button.click();
    expect(spy).toHaveBeenCalledWith(42);
  });
});
