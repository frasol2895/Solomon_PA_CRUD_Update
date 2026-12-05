const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const { db } = require('./database/db');
const books = require('./routes/book.routes');

const app = express();
const dist = path.resolve(__dirname, '../../dist/mean-crud-booklist');
app.use(express.json());
app.use('/api', books);
app.use('/api', (req, res) => res.sendStatus(404));
app.use(express.static(dist));
app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ message: 'The request could not be completed.' });
});

mongoose.connect(db).then(() => {
  const port = process.env.PORT || 8000;
  app.listen(port, () => console.log('Booklist listening on port ' + port));
}).catch(err => { console.error(err.message); process.exitCode = 1; });

