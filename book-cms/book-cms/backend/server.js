const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Supabase client
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

// Middleware
app.use(express.json());
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/auth.html'));
});
  const user = localStorage.getItem("user");

  if (!user) {
    window.location.href = "/";
  }
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});  
// ===== BOOKS API =====
// Get all books
app.get('/api/books', async (req, res) => {
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// Get single book
app.get('/api/books/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .eq('id', req.params.id)
    .single();
  if (error) return res.status(404).json({ error: 'Book not found' });
  res.json(data);
});

// Create a new book
app.post('/api/books', async (req, res) => {
  const { title, description, coverUrl } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }
  const { data, error } = await supabase
    .from('books')
    .insert([{ title, description, image_url: coverUrl }])
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

// Update book
app.put('/api/books/:id', async (req, res) => {
  const { title, description } = req.body;
  const updateObj = {};
  if (title !== undefined) updateObj.title = title;
  if (description !== undefined) updateObj.description = description;
  const { data, error } = await supabase
    .from('books')
    .update(updateObj)
    .eq('id', req.params.id)
    .select()
    .single();
  if (error || !data) return res.status(404).json({ error: 'Book not found or update failed' });
  res.json(data);
});

// Delete a book
app.delete('/api/books/:id', async (req, res) => {
  const { error } = await supabase
    .from('books')
    .delete()
    .eq('id', req.params.id);
  if (error) return res.status(404).json({ error: 'Book not found or delete failed' });
  res.json({ message: 'Book deleted successfully' });
});

// ===== CHAPTERS API (metadata only) =====
// Get all chapters for a specific book
app.get('/api/books/:id/chapters', async (req, res) => {
  const { id } = req.params;
  const { data, error } = await supabase
    .from('chapters')
    .select('*')
    .eq('book_id', id)
    .order('order', { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
// Create a new chapter (metadata only)
app.post('/api/chapters', async (req, res) => {
  const { book_id, title } = req.body;
  if (!book_id || !title) {
    return res.status(400).json({ error: 'book_id and title are required' });
  }
  // Find max order for this book
  const { data: maxOrderData, error: maxOrderError } = await supabase
    .from('chapters')
    .select('order')
    .eq('book_id', book_id)
    .order('order', { ascending: false })
    .limit(1);
  let order = 1;
  if (maxOrderData && maxOrderData.length > 0) {
    order = maxOrderData[0].order + 1;
  }
  const { data, error } = await supabase
    .from('chapters')
    .insert([{ book_id, title, order }])
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

// Update chapter title (metadata only)
app.put('/api/chapters/:id', async (req, res) => {
  const { title, order } = req.body;
  const updateObj = {};
  if (title !== undefined) updateObj.title = title;
  if (order !== undefined) updateObj.order = order;
  const { data, error } = await supabase
    .from('chapters')
    .update(updateObj)
    .eq('id', req.params.id)
    .select()
    .single();
  if (error || !data) return res.status(404).json({ error: 'Chapter not found or update failed' });
  res.json(data);
});

// Delete chapter (metadata only)
app.delete('/api/chapters/:id', async (req, res) => {
  const { error } = await supabase
    .from('chapters')
    .delete()
    .eq('id', req.params.id);
  if (error) return res.status(404).json({ error: 'Chapter not found or delete failed' });
  res.json({ message: 'Chapter deleted successfully' });
});

// Get a single chapter by ID
app.get('/api/chapters/:id', async (req, res) => {
  const { id } = req.params;
  const { data, error } = await supabase
    .from('chapters')
    .select('*')
    .eq('id', id)
    .single();
  if (error || !data) return res.status(404).json({ error: 'Chapter not found' });
  res.json(data);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
