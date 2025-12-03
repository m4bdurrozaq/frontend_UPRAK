document.addEventListener('DOMContentLoaded', function() {
    loadBooks();

    const bookForm = document.getElementById('bookForm');
    if (bookForm) {
        bookForm.addEventListener('submit', submitBookForm);
    }

    const btnCancel = document.getElementById('btnCancelEdit');
    if (btnCancel) {
        btnCancel.addEventListener('click', cancelEdit);
    }
});

async function loadBooks() {
    try {
        const isLoggedIn = localStorage.getItem('is_logged_in');
        if (!isLoggedIn) { window.location.href = 'index.html'; return; }

        const res = await fetch(`${API_BASE_URL}/books`, { credentials: 'include' });
        const data = await res.json();
        if (data.status === 'success') {
            displayBooks(data.data);
        } else {
            console.error('Failed to load books', data);
            if (data.message && data.message.includes('login')) {
                localStorage.clear(); window.location.href = 'index.html';
            }
        }
    } catch (err) {
        console.error('Error loading books:', err);
    }
}

function displayBooks(books) {
    const booksList = document.getElementById('booksList');
    if (!booksList) return;

    if (!books || books.length === 0) {
        booksList.innerHTML = '<p>Tidak ada buku tersedia</p>';
        return;
    }

    booksList.innerHTML = books.map(book => `
        <div class="book-item" data-id="${book.id}">
            <div class="book-info">
                <h3>${book.judul_buku}</h3>
                <p><strong>Penerbit:</strong> ${book.penerbit}</p>
                <p><strong>Tahun Terbit:</strong> ${book.tahun_terbit}</p>
            </div>
            <div class="book-actions">
                <button class="btn-edit" onclick="startEdit(${book.id})">Edit</button>
                <button class="btn-delete" onclick="deleteBook(${book.id})">Hapus</button>
            </div>
        </div>
    `).join('');
}

/* SUBMIT for create or update */
async function submitBookForm(e) {
    e.preventDefault();
    const isLoggedIn = localStorage.getItem('is_logged_in');
    if (!isLoggedIn) { window.location.href = 'index.html'; return; }

    const id = document.getElementById('book_id').value;
    const payload = {
        judul_buku: document.getElementById('judul_buku').value,
        penerbit: document.getElementById('penerbit').value,
        tahun_terbit: document.getElementById('tahun_terbit').value
    };

    try {
        if (id && id !== '') {
            // UPDATE
            const res = await fetch(`${API_BASE_URL}/books/${id}`, {
                method: 'PUT',
                headers: {'Content-Type': 'application/json'},
                credentials: 'include',
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.status === 'success') {
                resetForm();
                loadBooks();
                alert('Buku berhasil diupdate!');
            } else {
                alert('Gagal mengupdate buku: ' + data.message);
            }
        } else {
            // CREATE
            const res = await fetch(`${API_BASE_URL}/books`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                credentials: 'include',
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.status === 'success') {
                resetForm();
                loadBooks();
                alert('Buku berhasil ditambahkan!');
            } else {
                alert('Gagal menambahkan buku: ' + data.message);
            }
        }
    } catch (err) {
        console.error('Submit book error:', err);
        alert('Terjadi kesalahan saat menyimpan buku');
    }
}

/* Start edit: ambil satu buku dan isi form */
async function startEdit(bookId) {
    try {
        const res = await fetch(`${API_BASE_URL}/books/${bookId}`, {
            method: 'GET',
            credentials: 'include'
        });
        const data = await res.json();
        if (data.status === 'success') {
            const book = data.data;
            document.getElementById('book_id').value = book.id;
            document.getElementById('judul_buku').value = book.judul_buku;
            document.getElementById('penerbit').value = book.penerbit;
            document.getElementById('tahun_terbit').value = book.tahun_terbit;

            document.getElementById('btnSubmit').innerText = 'Simpan Perubahan';
            document.getElementById('btnCancelEdit').style.display = 'inline-block';
            document.getElementById('formTitle').innerText = 'Edit Buku';
            window.scrollTo({ top: 0, behavior: 'smooth' }); // biar form kelihatan
        } else {
            alert('Gagal memuat data buku: ' + data.message);
        }
    } catch (err) {
        console.error('Error startEdit:', err);
        alert('Terjadi kesalahan saat mengambil data buku');
    }
}

/* Cancel edit, balik ke mode tambah */
function cancelEdit() {
    resetForm();
}

/* Reset form to tambah mode */
function resetForm() {
    document.getElementById('bookForm').reset();
    document.getElementById('book_id').value = '';
    document.getElementById('btnSubmit').innerText = 'Tambah Buku';
    document.getElementById('btnCancelEdit').style.display = 'none';
    document.getElementById('formTitle').innerText = 'Tambah Buku Baru';
}

/* Delete (sama seperti sebelumnya) */
async function deleteBook(bookId) {
    if (!confirm('Apakah Anda yakin ingin menghapus buku ini?')) return;
    try {
        const res = await fetch(`${API_BASE_URL}/books/${bookId}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        const data = await res.json();
        if (data.status === 'success') {
            loadBooks();
            alert('Buku berhasil dihapus!');
        } else {
            alert('Gagal menghapus buku: ' + data.message);
        }
    } catch (err) {
        console.error('Delete error:', err);
        alert('Terjadi kesalahan saat menghapus buku');
    }
}
