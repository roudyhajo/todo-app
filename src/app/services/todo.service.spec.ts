import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Todo } from '../models/todo.model';
import { TodoService } from './todo.service';

describe('TodoService', () => {
  let service: TodoService;
  let httpMock: HttpTestingController;

  const sampleTodo: Todo = {
    id: 1,
    text: 'Faire les courses',
    color: 'blue',
    date: '2026-10-25T15:30:00Z',
    completed: false,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TodoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch all todos', () => {
    let result: Todo[] | undefined;
    service.getAll().subscribe((todos) => (result = todos));

    const req = httpMock.expectOne('/api/v1/todos');
    expect(req.request.method).toBe('GET');
    req.flush([sampleTodo]);

    expect(result).toEqual([sampleTodo]);
  });

  it('should pass completed query param when filtering', () => {
    service.getAll(true).subscribe();

    const req = httpMock.expectOne('/api/v1/todos?completed=true');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('should create a todo', () => {
    const payload = { text: 'Nouvelle tâche', color: 'green', completed: false };
    let created: Todo | undefined;
    service.create(payload).subscribe((t) => (created = t));

    const req = httpMock.expectOne('/api/v1/todos');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ ...sampleTodo, ...payload, id: 2 });

    expect(created?.id).toBe(2);
  });

  it('should update a todo', () => {
    const payload = { text: 'Modifiée', color: 'red', completed: true, date: sampleTodo.date };
    service.update(1, payload).subscribe();

    const req = httpMock.expectOne('/api/v1/todos/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(payload);
    req.flush({ ...sampleTodo, ...payload });
  });

  it('should toggle a todo', () => {
    service.toggle(1).subscribe();

    const req = httpMock.expectOne('/api/v1/todos/1/toggle');
    expect(req.request.method).toBe('PATCH');
    req.flush({ ...sampleTodo, completed: true });
  });

  it('should delete a todo by id', () => {
    service.delete(1).subscribe();

    const req = httpMock.expectOne('/api/v1/todos/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('should delete all completed todos', () => {
    service.deleteCompleted().subscribe();

    const req = httpMock.expectOne('/api/v1/todos/completed');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
