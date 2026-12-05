# Updating an Entry
Frank Solomon · SDC360 · CRUD Booklist

Choose **Edit** on a book row to open its current record. Change the ISBN, title, author, description, published year, or publisher and choose **Save changes**. The updated row appears in the list. **Cancel** discards the edits. MongoDB identifies the record by its permanent ID, so changing the ISBN keeps the same book.

## Run locally
With MongoDB running on the default local port, open the repository in VS Code. Use Node.js 18 and run these commands in a terminal.

```sh
cd mean-crud-booklist
npm ci
npm ci --prefix node-rest-api
node ../scripts/seed.cjs
npx ng build
node node-rest-api/node-backend/index.js
```

Open [the booklist](http://localhost:8000). The seed command adds two example books and preserves existing records. To use a different MongoDB database, set `MONGODB_URI` before seeding and starting the server.

## Update demonstration

1. The original book appears in the last row.
   
   ![Original book details](01-before-update.png)
2. The edit form shows changes to all six fields before saving.
   
   ![Six revised book fields](02-edit-book.png)
3. Reloading the list retrieves the saved edition from MongoDB.
   
   ![Updated record after reload](03-after-reload.png)

The GitHub Actions workflow runs the application with a separate test database. It checks that cancel leaves the original values intact, saving retains the book ID, other records remain unchanged, and invalid updates are rejected.
