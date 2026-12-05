import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CrudService } from '../../service/crud.service';

@Component({
  selector: 'app-add-book',
  templateUrl: './add-book.component.html',
  styleUrls: ['./add-book.component.css']
})
export class AddBookComponent implements OnInit {
  readonly id = this.route.snapshot.paramMap.get('id');
  ready = !this.id;
  saving = false;
  error = '';
  readonly bookForm = this.fb.nonNullable.group({
    isbn: ['', Validators.required], title: ['', Validators.required],
    author: ['', Validators.required], description: ['', Validators.required],
    published_year: ['', Validators.required], publisher: ['', Validators.required]
  });

  constructor(private fb: FormBuilder, private service: CrudService,
              private route: ActivatedRoute, private router: Router) {}

  ngOnInit(): void {
    if (this.id) {
      this.service.getBook(this.id).subscribe({
        next: book => { this.bookForm.patchValue(book); this.ready = true; },
        error: () => { this.error = 'Could not load this book. Return to the list and try again.'; }
      });
    }
  }

  onSubmit(): void {
    if (!this.ready || this.bookForm.invalid || this.saving) return;
    this.saving = true;
    this.error = '';
    const fields = this.bookForm.getRawValue();
    const request = this.id ? this.service.updateBook(this.id, fields) : this.service.AddBook(fields);
    request.subscribe({
      next: () => this.router.navigateByUrl('/books-list'),
      error: () => { this.saving = false; this.error = 'Could not save. Check all six fields and try again.'; }
    });
  }
}
