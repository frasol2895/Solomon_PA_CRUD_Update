import { Component, OnInit } from '@angular/core';
import { CrudService } from './../../service/crud.service';

@Component({
  selector: 'app-books-list',
  templateUrl: './books-list.component.html',
  styleUrls: ['./books-list.component.css']
})
export class BooksListComponent implements OnInit {

  Books:any = [];
  deleteError = '';

  onDelete(id: string): void {
    this.deleteError = '';
    this.crudService.DeleteBook(id).subscribe({
      next: () => { this.Books = this.Books.filter((book: {_id: string}) => book._id !== id); },
      error: () => { this.deleteError = 'Could not delete the book. Refresh the list and try again.'; }
    });
  }
 
  constructor(private crudService: CrudService) { }
 
  ngOnInit(): void {
    this.crudService.GetBooks().subscribe(res => {
      console.log(res)
      this.Books =res;
    });    
  }
}
