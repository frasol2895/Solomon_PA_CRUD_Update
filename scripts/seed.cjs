const mongoose = require('../mean-crud-booklist/node-rest-api/node_modules/mongoose');
const rows = require('../books.json');
(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mean-booklist');
  for (const { _id, updated_date, ...book } of rows) {
    await mongoose.connection.collection('books').updateOne(
      { _id: new mongoose.Types.ObjectId(_id.$oid) },
      { $setOnInsert: { ...book, updated_date: new Date(updated_date.$date) } }, { upsert: true });
  }
  await mongoose.disconnect();
})().catch(err => { console.error(err); process.exit(1); });

