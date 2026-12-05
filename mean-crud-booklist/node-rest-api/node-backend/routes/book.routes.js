const express = require('express');
const Book = require('../model/Book');
const router = express.Router();
const fields = ['isbn', 'title', 'author', 'description', 'published_year', 'publisher'];

function readFields(req, res, next) {
  if (fields.some(key => typeof req.body?.[key] !== 'string' || !req.body[key].trim())) {
    return res.status(400).json({ message: 'Complete all six book fields.' });
  }
  res.locals.book = Object.fromEntries(fields.map(key => [key, req.body[key].trim()]));
  next();
}

router.param('id', (req, res, next, id) => {
  if (!/^[a-f0-9]{24}$/i.test(id)) return res.status(400).json({ message: 'Invalid book ID.' });
  next();
});

const handle = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);
function sendRecord(res, book) {
  if (!book) return res.status(404).json({ message: 'Book not found.' });
  return res.json(book);
}

router.get('/', handle(async (req, res) => res.json(await Book.find())));
router.post('/add-book', readFields, handle(async (req, res) =>
  res.status(201).json(await Book.create(res.locals.book))));
router.get('/books/:id', handle(async (req, res) =>
  sendRecord(res, await Book.findById(req.params.id))));
router.put('/books/:id', readFields, handle(async (req, res) => {
  const book = await Book.findByIdAndUpdate(req.params.id,
    { $set: { ...res.locals.book, updated_date: new Date() } },
    { new: true, runValidators: true });
  return sendRecord(res, book);
}));
router.delete('/delete-book/:id', handle(async (req, res) =>
  sendRecord(res, await Book.findByIdAndDelete(req.params.id))));

module.exports = router;
