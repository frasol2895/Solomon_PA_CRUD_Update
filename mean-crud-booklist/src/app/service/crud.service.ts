import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Book, BookFields } from './Book';

@Injectable({ providedIn: 'root' })
export class CrudService {
  private readonly api = '/api';

  constructor(private http: HttpClient) {}

  GetBooks() { return this.http.get<Book[]>(this.api); }
  getBook(id: string) { return this.http.get<Book>(this.api + '/books/' + encodeURIComponent(id)); }
  AddBook(fields: BookFields) { return this.http.post<Book>(this.api + '/add-book', fields); }
  updateBook(id: string, fields: BookFields) {
    return this.http.put<Book>(this.api + '/books/' + encodeURIComponent(id), fields);
  }
  DeleteBook(id: string) { return this.http.delete(this.api + '/delete-book/' + encodeURIComponent(id)); }
}
