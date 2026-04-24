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
  type TEXT NOT NULL CHECK (type IN ('file_url')),
  content TEXT NOT NULL,
  "order" INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_chapters_book_id ON chapters(book_id);
CREATE INDEX idx_content_blocks_chapter_id ON content_blocks(chapter_id);
CREATE INDEX idx_chapters_order ON chapters(book_id, "order");
CREATE INDEX idx_content_blocks_order ON content_blocks(chapter_id, "order");

-- Enable RLS (Row Level Security) for future auth
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_blocks ENABLE ROW LEVEL SECURITY;

-- Create simple policies (allow all for MVP - add auth later)
CREATE POLICY "Allow all operations on books" ON books 
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on chapters" ON chapters 
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on content_blocks" ON content_blocks 
  FOR ALL USING (true) WITH CHECK (true);
