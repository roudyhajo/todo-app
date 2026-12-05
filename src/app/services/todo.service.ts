import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { CreateTodoPayload, Todo, UpdateTodoPayload } from '../models/todo.model';

@Injectable({
  providedIn: 'root',
})
export class TodoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/todos`;

  getAll(completed?: boolean): Observable<Todo[]> {
    let params = new HttpParams();
    if (completed !== undefined) {
      params = params.set('completed', String(completed));
    }
    return this.http.get<Todo[]>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Todo> {
    return this.http.get<Todo>(`${this.baseUrl}/${id}`);
  }

  create(payload: CreateTodoPayload): Observable<Todo> {
    return this.http.post<Todo>(this.baseUrl, payload);
  }

  update(id: number, payload: UpdateTodoPayload): Observable<Todo> {
    return this.http.put<Todo>(`${this.baseUrl}/${id}`, payload);
  }

  toggle(id: number): Observable<Todo> {
    return this.http.patch<Todo>(`${this.baseUrl}/${id}/toggle`, null);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  deleteCompleted(): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/completed`);
  }
}
