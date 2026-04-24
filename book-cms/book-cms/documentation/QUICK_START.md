# 📚 Book & Chapter CMS - Complete Quick Start Guide

## 🎯 What You've Built

A full-featured content management system with:
- **Dashboard** (`index.html`) - Create and list books
- **Book Manager** (`book.html`) - Manage chapters
- **Chapter Editor** (`chapter.html`) - Write headings & paragraphs
- **Backend API** (`server.js`) - Node.js/Express API
- **Database** - Supabase PostgreSQL

---

## ⚡ Quick Start (5 Minutes)

### Step 1: Supabase Setup (2 min)

1. Go to [supabase.com](https://supabase.com)
2. Create account → New project
3. Go to **Settings → API**
4. Copy:
   - **Project URL** → `SUPABASE_URL`
   - **anon key** → `SUPABASE_ANON_KEY`

### Step 2: Create Database Tables (1 min)

1. In Supabase, go to **SQL Editor**
2. Click **New Query**
3. Paste this SQL:

```sql
-- Create books table
CREATE TABLE books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create chapters table
CREATE TABLE chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  "order" INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create content_blocks table
CREATE TABLE content_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id UUID NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('heading', 'paragraph')),
  content TEXT NOT NULL,
  "order" INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_chapters_book_id ON chapters(book_id);
CREATE INDEX idx_content_blocks_chapter_id ON content_blocks(chapter_id);
CREATE INDEX idx_chapters_order ON chapters(book_id, "order");
CREATE INDEX idx_content_blocks_order ON content_blocks(chapter_id, "order");

-- Enable RLS
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_blocks ENABLE ROW LEVEL SECURITY;

-- Create policies (MVP - allow all)
CREATE POLICY "Allow all operations on books" ON books 
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on chapters" ON chapters 
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on content_blocks" ON content_blocks 
  FOR ALL USING (true) WITH CHECK (true);
```

4. Click **RUN**

### Step 3: Backend Setup (2 min)

```bash
# 1. Create folder
mkdir book-cms
cd book-cms

# 2. Install dependencies
npm init -y
npm install express cors @supabase/supabase-js dotenv

# 3. Create .env file
echo "SUPABASE_URL=https://YOUR-PROJECT.supabase.co" > .env
echo "SUPABASE_ANON_KEY=YOUR-KEY-HERE" >> .env
echo "PORT=5000" >> .env

# 4. Copy server.js to this folder

# 5. Start server
node server.js
```

You should see:
```
🚀 Server running on http://localhost:5000
📚 API ready at http://localhost:5000/api
```

### Step 4: Open Frontend

1. Save all HTML files (`index.html`, `book.html`, `chapter.html`)
2. Open `index.html` in your browser
3. Start creating books!

---

## 📖 How to Use

### Creating a Book
1. Click **"✨ Create New Book"** button
2. Enter title and description
3. Click **"Create Book"**

### Managing Chapters
1. Click **"Open"** on any book card
2. Click **"➕ Add Chapter"**
3. Enter chapter title
4. Click **"Create Chapter"**

### Editing Content
1. Click the **→** button on a chapter
2. Click **"📌 Add Heading"** or **"📝 Add Paragraph"**
3. Write your content
4. Click **"Add Content"**
5. Content updates automatically as you type!

---

## 🔌 API Endpoints Reference

### Books
```
GET    /api/books              - Get all books
POST   /api/books              - Create book
GET    /api/books/:id          - Get single book
PUT    /api/books/:id          - Update book
DELETE /api/books/:id          - Delete book
```

### Chapters
```
GET    /api/books/:bookId/chapters  - Get chapters
POST   /api/chapters                - Create chapter
GET    /api/chapters/:id            - Get chapter
PUT    /api/chapters/:id            - Update chapter
DELETE /api/chapters/:id            - Delete chapter
```

### Content
```
GET    /api/chapters/:chapterId/content  - Get content
POST   /api/content                      - Create content
PUT    /api/content/:id                  - Update content
DELETE /api/content/:id                  - Delete content
```

---

## 🧪 Test API with cURL

```bash
# Create a book
curl -X POST http://localhost:5000/api/books \
  -H "Content-Type: application/json" \
  -d '{"title":"My First Book","description":"Test book"}'

# Get all books
curl http://localhost:5000/api/books

# Create chapter (replace BOOK_ID)
curl -X POST http://localhost:5000/api/chapters \
  -H "Content-Type: application/json" \
  -d '{"book_id":"BOOK_ID","title":"Chapter 1"}'
```

---

## 🗂️ File Structure

```
book-cms/
├── server.js           # Backend API
├── .env                # Environment variables
├── package.json        # Dependencies
├── index.html          # Dashboard (Book listing)
├── book.html           # Book detail (Chapters)
├── chapter.html        # Chapter editor (Content)
└── database-setup.sql  # SQL schema
```

---

## ⚙️ Configuration

### .env Variables
```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-key
PORT=5000
NODE_ENV=development
```

### Change API URL (if backend on different port)
Edit the `API_URL` in each HTML file:
```javascript
const API_URL = 'http://localhost:5000/api'; // Change port here
```

---

## 🐛 Troubleshooting

### "Cannot reach server"
- Make sure backend is running: `node server.js`
- Check port 5000 is available
- Try: `curl http://localhost:5000/api/health`

### "Tables don't exist"
- Run the SQL in Supabase SQL Editor
- Check tables appear in Table Editor
- Verify you clicked **RUN**

### "CORS error"
- Backend has CORS enabled
- Make sure you're using correct API URL
- Check `.env` has correct Supabase credentials

### "Connection refused"
- Check `.env` has correct `SUPABASE_URL` and `SUPABASE_ANON_KEY`
- Run `npm install` again
- Restart server

### Can't change port
Edit `.env`:
```env
PORT=3000  # Change from 5000
```

Then update API_URL in HTML files to `http://localhost:3000/api`

---

## 🚀 Next Steps / Future Features

### Short Term
- [ ] Rich text editor (bold, italic, links)
- [ ] Image uploads
- [ ] Drag-and-drop reordering
- [ ] Search functionality

### Medium Term
- [ ] User authentication (Supabase Auth)
- [ ] Public reader mode
- [ ] Comments on content
- [ ] Version history

### Long Term
- [ ] Export to PDF
- [ ] Collaboration (multiple authors)
- [ ] Publishing workflow
- [ ] Advanced analytics

---

## 📚 Database Schema

### books
```sql
id        UUID PRIMARY KEY
title     TEXT NOT NULL
description TEXT
created_at TIMESTAMP
updated_at TIMESTAMP
```

### chapters
```sql
id         UUID PRIMARY KEY
book_id    UUID FOREIGN KEY → books
title      TEXT NOT NULL
order      INTEGER
created_at TIMESTAMP
updated_at TIMESTAMP
```

### content_blocks
```sql
id          UUID PRIMARY KEY
chapter_id  UUID FOREIGN KEY → chapters
type        TEXT (heading|paragraph)
content     TEXT NOT NULL
order       INTEGER
created_at  TIMESTAMP
updated_at  TIMESTAMP
```

---

## 🔐 Security Notes

### Current MVP
- No authentication (everyone can see/edit everything)
- RLS policies allow all operations
- Use locally only

### For Production
- Add Supabase Auth
- Implement proper RLS policies
- Add input validation
- Use HTTPS
- Rate limiting
- CORS whitelisting
- Audit logging

---

## 💡 Tips & Tricks

### Auto-saving
Content blocks auto-update as you blur the textarea (click outside)

### Reordering
Use up/down arrows to move content blocks

### Quick Add
Use the toolbar buttons for faster content creation

### Keyboard Shortcuts (Coming Soon)
- `Ctrl+S` - Save
- `Ctrl+N` - New section
- `Tab` - Move to next block

---

## 📞 Support

If you encounter issues:

1. Check browser console for errors (F12)
2. Check server logs in terminal
3. Verify Supabase connection
4. Try refreshing the page
5. Clear browser cache (Ctrl+Shift+Delete)

---

## 📝 License

MIT - Feel free to use and modify!

---

## 🎉 You're All Set!

Start building amazing books with your CMS!

Questions? Check the code comments or the API docs above.

Happy creating! 📖✨
