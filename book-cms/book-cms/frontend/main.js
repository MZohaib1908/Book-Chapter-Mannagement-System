import supabase from './supabaseConfig.js';

const API_URL = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', loadBooks);

async function loadBooks() {
    try {
        const response = await fetch(`${API_URL}/books`);
        const books = await response.json();
        const container = document.getElementById('booksContainer');
        if (books.length === 0) {
            container.innerHTML = `
                <div class="col-span-full">
                    <div class="glass-card rounded-xl p-12 flex flex-col items-center justify-center text-slate-400">
                        <i class="fas fa-book-open text-5xl mb-4"></i>
                        <h2 class="text-xl font-bold mb-2">No books yet</h2>
                        <p class="mb-4">Create your first book to get started with content management</p>
                        <button class="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700" onclick="openCreateModal()">Create First Book</button>
                    </div>
                </div>
            `;
            return;
        }
        container.innerHTML = books.map(book => `
            <div class="glass-card rounded-xl overflow-hidden group hover:shadow-xl transition-all cursor-pointer flex flex-col" onclick="openBook('${book.id}')">
                <div class="h-32 bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center relative">
                    ${book.image_url ? `<img src="${book.image_url}" alt="Cover" class="object-cover w-full h-full absolute inset-0" style="z-index:1;" />` : `<i class=\"fas fa-scroll text-white text-4xl opacity-30 group-hover:scale-110 transition-all\"></i>`}
                </div>
                <div class="p-5 flex-1 flex flex-col">
                    <h3 class="font-bold text-lg mb-1 group-hover:text-blue-600">${escapeHtml(book.title)}</h3>
                    <p class="text-slate-500 text-sm mb-4 flex-1">${escapeHtml(book.description || 'No description')}</p>
                    <div class="flex justify-between text-xs text-slate-400 mb-2">
                        <span>${new Date(book.created_at).toLocaleDateString()}</span>
                        <span class="">0 chapters</span>
                    </div>
                    <div class="flex gap-2 mt-2">
                        <button class="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-medium hover:bg-blue-100" onclick="event.stopPropagation();openBook('${book.id}')"><i class="fas fa-book-open mr-1"></i>Open</button>
                        <button class="px-3 py-1 bg-red-50 text-red-600 rounded-lg text-xs font-medium hover:bg-red-100" onclick="event.stopPropagation();deleteBook('${book.id}', '${escapeHtml(book.title)}')"><i class="fas fa-trash mr-1"></i>Delete</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading books:', error);
        document.getElementById('booksContainer').innerHTML = `
            <div class="col-span-full">
                <div class="glass-card rounded-xl p-12 flex flex-col items-center justify-center text-slate-400">
                    <i class="fas fa-exclamation-triangle text-5xl mb-4"></i>
                    <h2 class="text-xl font-bold mb-2">Connection Error</h2>
                    <p class="mb-4">Could not connect to the server. Make sure backend is running on http://localhost:5000</p>
                </div>
            </div>
        `;
    }
}

function openCreateModal() {
    document.getElementById('createModal').classList.remove('hidden');
}

function closeCreateModal() {
    document.getElementById('createModal').classList.add('hidden');
    document.getElementById('bookTitle').value = '';
    document.getElementById('bookDescription').value = '';
}

async function createBook(e) {
    e.preventDefault();
    const title = document.getElementById('bookTitle').value.trim();
    const description = document.getElementById('bookDescription').value.trim();
    const coverInput = document.getElementById('bookCover');
    if (!title) {
        showToast('Title is required', 'error');
        return;
    }
    let coverUrl = '';
    if (coverInput.files && coverInput.files[0]) {
        const file = coverInput.files[0];
        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
            // Upload file to Supabase Storage
            const { data: uploadData, error: uploadError } = await supabase.storage.from('book-covers').upload(fileName, file);
            if (uploadError) {
                console.error('Supabase upload error:', uploadError);
                showToast('Error uploading cover image', 'error');
                return;
            }
            // Get public URL
            const { data: publicUrlData, error: publicUrlError } = supabase.storage.from('book-covers').getPublicUrl(fileName);
            if (publicUrlError || !publicUrlData || !publicUrlData.publicUrl) {
                console.error('Supabase public URL error:', publicUrlError, publicUrlData);
                showToast('Error getting cover image URL', 'error');
                return;
            }
            coverUrl = publicUrlData.publicUrl;
        } catch (err) {
            console.error('Cover upload unexpected error:', err);
            showToast('Error uploading cover image', 'error');
            return;
        }
    }
    try {
        const response = await fetch(`${API_URL}/books`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, description, coverUrl })
        });
        if (!response.ok) throw new Error('Failed to create book');
        showToast('Book created successfully!', 'success');
        closeCreateModal();
        loadBooks();
    } catch (error) {
        console.error('Error creating book:', error);
        showToast('Error creating book', 'error');
    }
}

function openBook(bookId) {
    window.location.href = `book.html?id=${bookId}`;
}

async function deleteBook(bookId, bookTitle) {
    if (!confirm(`Are you sure you want to delete "${bookTitle}"? This will also delete all chapters and content.`)) {
        return;
    }
    try {
        const response = await fetch(`${API_URL}/books/${bookId}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('Failed to delete book');
        showToast('Book deleted successfully', 'success');
        loadBooks();
    } catch (error) {
        console.error('Error deleting book:', error);
        showToast('Error deleting book', 'error');
    }
}

function escapeHtml(text) {
    if (!text) return '';
    return text.replace(/[&<>'"]/g, function (c) {
        return {'&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'}[c];
    });
}

function showToast(message, type = 'success') {
    let toast = document.createElement('div');
    toast.className = `toast fixed bottom-6 right-6 px-6 py-4 rounded-lg shadow-lg z-50 ${type === 'error' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => { toast.remove(); }, 2500);
}

window.createBook = createBook;
window.openCreateModal = openCreateModal;
window.closeCreateModal = closeCreateModal;
window.openBook = openBook;
window.deleteBook = deleteBook;
