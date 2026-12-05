const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 850 } });
    const base = process.env.APP_URL || 'http://127.0.0.1:8000';
    const api = page.request;
    const original = {
      isbn: '9780000000019', title: 'Booklist Workshop', author: 'F. Solomon',
      description: 'Exercises for creating a book list.', published_year: '2025', publisher: 'Workshop Press'
    };
    const revised = {
      isbn: '9780000000026', title: 'Booklist Workshop, Second Edition', author: 'Frank Solomon',
      description: 'Revised exercises covering all four CRUD operations.', published_year: '2026', publisher: 'SDC360 Press'
    };
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const shot = file => page.screenshot({ path: path.resolve(__dirname, '..', file) });
    await page.goto(base);
    await page.getByRole('link', {name:'Add Book'}).click();
    for (const [key, value] of Object.entries(original)) await page.locator('#' + key).fill(value);
    const created = page.waitForResponse(r => r.request().method() === 'POST');
    await page.getByRole('button', {name:'Add book'}).click();
    const response = await created;
    assert.equal(response.status(), 201);
    const id = (await response.json())._id;
    const record = base + '/api/books/' + id;
    const row = page.locator('tbody tr').filter({hasText: original.isbn});
    await row.waitFor();
    const baseline = await (await api.get(base + '/api')).json();
    await shot('01-before-update.png');
    await row.getByRole('link', {name:'Edit'}).click();
    for (const [key, value] of Object.entries(original)) {
      await page.locator('#' + key).waitFor();
      assert.equal(await page.locator('#' + key).inputValue(), value);
    }
    await page.locator('#title').fill('Unsaved draft');
    await page.getByRole('link', {name:'Cancel'}).click();
    await row.getByRole('link', {name:'Edit'}).click();
    assert.equal(await page.locator('#title').inputValue(), original.title);
    await page.locator('#title').fill('');
    assert(await page.getByRole('button', {name:'Save changes'}).isDisabled());
    for (const [key, value] of Object.entries(revised)) await page.locator('#' + key).fill(value);
    await shot('02-edit-book.png');
    const saved = page.waitForResponse(r => r.request().method() === 'PUT');
    await page.getByRole('button', {name:'Save changes'}).click();
    assert.equal((await saved).status(), 200);
    await page.waitForURL('**/books-list');
    await page.reload();
    const updated = page.locator('tbody tr').filter({hasText: revised.isbn});
    await updated.waitFor();
    for (const value of Object.values(revised)) assert(await updated.getByText(value, {exact:true}).isVisible());
    await shot('03-after-reload.png');
    assert.equal((await api.put(record, {data:{...revised, title:'  '}})).status(), 400);
    assert.equal((await api.put(base + '/api/books/000000000000000000000000', {data:revised})).status(), 404);
    const stored = await (await api.get(record)).json();
    assert.equal(stored._id, id);
    for (const [key,value] of Object.entries(revised)) assert.equal(stored[key], value);
    const all = await (await api.get(base + '/api')).json();
    assert.equal(all.length, baseline.length);
    assert.deepEqual(all.filter(b => b._id !== id), baseline.filter(b => b._id !== id));
    await updated.getByRole('button', {name:'Delete'}).click();
    await updated.waitFor({state:'detached'});
    assert.equal((await api.get(record)).status(), 404);
    assert.deepEqual(errors, []);
    console.log('Verified create, prefill, cancel, validation, six-field update, reload, stable ID, unchanged neighbors and delete.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
