export interface BookFields {
  isbn: string;
  title: string;
  author: string;
  description: string;
  published_year: string;
  publisher: string;
}

export interface Book extends BookFields {
  _id: string;
  updated_date: string;
}
