import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { Todo } from './models/todo.model';

registerLocaleData(localeFr);

describe('App', () => {
  let httpMock: HttpTestingController;

  const mockTodos: Todo[] = [
    {
      id: 1,
      text: 'Acheter du café',
      color: 'blue',
      date: '2026-10-25T15:30:00Z',
      completed: false,
    },
    {
      id: 2,
      text: 'Déployer la v1',
      color: 'green',
      date: '2026-10-25T16:00:00Z',
      completed: true,
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: LOCALE_ID, useValue: 'fr-FR' },
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create the app and load todos from API', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const req = httpMock.expectOne('/api/v1/todos');
    expect(req.request.method).toBe('GET');
    req.flush(mockTodos);

    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Mes tâches');
    expect(compiled.querySelectorAll('app-todo-item').length).toBe(2);
  });

  it('should filter todos by status', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    httpMock.expectOne('/api/v1/todos').flush(mockTodos);
    fixture.detectChanges();

    const app = fixture.componentInstance;
    app.setFilter('active');
    fixture.detectChanges();
    expect(app.filteredTodos().length).toBe(1);
    expect(app.filteredTodos()[0].id).toBe(1);

    app.setFilter('completed');
    fixture.detectChanges();
    expect(app.filteredTodos().length).toBe(1);
    expect(app.filteredTodos()[0].id).toBe(2);
  });

  it('should create a new todo via POST', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    httpMock.expectOne('/api/v1/todos').flush([]);

    const app = fixture.componentInstance;
    app.newText.set('Préparer la démo');
    app.newColor.set('purple');
    app.addTodo();

    const req = httpMock.expectOne('/api/v1/todos');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      text: 'Préparer la démo',
      color: 'purple',
      completed: false,
    });
    req.flush({
      id: 3,
      text: 'Préparer la démo',
      color: 'purple',
      date: '2026-10-25T18:00:00Z',
      completed: false,
    });

    expect(app.todos().length).toBe(1);
    expect(app.newText()).toBe('');
  });
});
