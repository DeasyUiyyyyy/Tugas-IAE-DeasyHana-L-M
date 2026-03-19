const mealContainer = document.getElementById('mealContainer');
const favoriteContainer = document.getElementById('favoriteContainer');
const searchBtn = document.getElementById('searchBtn');
const searchInput = document.getElementById('searchInput');

// Elemen Modal
const modal = document.getElementById('resepModal');
const modalBody = document.getElementById('modalBody');
const closeBtn = document.querySelector('.close-btn');

// Fungsi untuk mengambil data favorit dari penyimpanan browser
function getFavorites() {
    const favs = localStorage.getItem('mealFavs');
    return favs ? JSON.parse(favs) : [];
}

// Fungsi untuk menambah atau menghapus dari favorit
function toggleFavorite(id, name, img) {
    let favs = getFavorites();
    const index = favs.findIndex(f => f.id === id);

    if (index > -1) {
        // Jika sudah ada, maka hapus
        favs.splice(index, 1);
    } else {
        // Jika belum ada, maka tambah
        favs.push({ id, name, img });
    }

    localStorage.setItem('mealFavs', JSON.stringify(favs));
    renderFavorites(); 
}

// Menampilkan daftar favorit di area khusus
function renderFavorites() {
    const favs = getFavorites();
    favoriteContainer.innerHTML = favs.length ? "" : '<p class="empty-msg">Belum ada menu favorit.</p>';

    favs.forEach(meal => {
        const card = document.createElement('div');
        card.className = 'card';
        
        // Membersihkan nama masakan dari tanda kutip untuk parameter tombol hapus
        const cleanName = meal.name.replace(/'/g, "\\'");

        card.innerHTML = `
            <img src="${meal.img}" alt="${meal.name}">
            <div class="card-info">
                <h3>${meal.name}</h3>
                <button onclick="lihatDetail(${meal.id})">Detail</button>
                <button class="fav-btn" onclick="toggleFavorite('${meal.id}', '${cleanName}', '${meal.img}')">Hapus</button>
            </div>
        `;
        favoriteContainer.appendChild(card);
    });
}

// Fungsi Utama untuk mengambil data dari Public API
async function getMeals(searchTerm = "") {
    try {
        let url;
        if (searchTerm) {
            url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${searchTerm}`;
        } else {
            url = `https://www.themealdb.com/api/json/v1/1/filter.php?c=Seafood`;
        }

        const response = await fetch(url);
        const data = await response.json();
        
        mealContainer.innerHTML = "";
        displayMeals(data.meals);
    } catch (error) {
        console.error("Gagal mengambil data:", error);
        mealContainer.innerHTML = "<p>Terjadi kesalahan saat mengambil data.</p>";
    }
}

// Menampilkan kartu makanan hasil pencarian/filter
function displayMeals(meals) {
    if (!meals) {
        mealContainer.innerHTML = "<p style='grid-column: 1/-1; text-align: center;'>Maaf, menu tidak ditemukan. Coba kata kunci lain!</p>";
        return;
    }

    mealContainer.innerHTML = ""; // Bersihkan kontainer utama
    meals.forEach(meal => {
        const card = document.createElement('div');
        card.className = 'card';
        
        // Proteksi: Membersihkan nama masakan dari tanda kutip agar tombol onclick tidak rusak
        const cleanName = meal.strMeal.replace(/'/g, "\\'"); 

        card.innerHTML = `
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
            <div class="card-info">
                <h3>${meal.strMeal}</h3>
                <button onclick="lihatDetail(${meal.idMeal})">Lihat Detail</button>
                <button class="fav-btn" onclick="toggleFavorite('${meal.idMeal}', '${cleanName}', '${meal.strMealThumb}')">❤️ Favorit</button>
            </div>
        `;
        mealContainer.appendChild(card);
    });
}


async function lihatDetail(id) {
    try {
        const response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
        const data = await response.json();
        const meal = data.meals[0];

        modalBody.innerHTML = `
            <h2>${meal.strMeal}</h2>
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
            <p><strong>Asal:</strong> ${meal.strArea}</p>
            <p><strong>Kategori:</strong> ${meal.strCategory}</p>
            <hr style="margin: 10px 0; border: 0; border-top: 1px solid #eee;">
            <p><strong>Instruksi Singkat:</strong></p>
            <p style="text-align: justify;">${meal.strInstructions.substring(0, 350)}...</p>
        `;

        modal.style.display = 'flex'; 

    } catch (error) {
        console.error("Gagal memuat detail:", error);
        alert("Gagal memuat detail masakan.");
    }
}

// Logika Tutup Modal
closeBtn.onclick = () => modal.style.display = "none";
window.onclick = (event) => {
    if (event.target == modal) modal.style.display = "none";
}


searchBtn.addEventListener('click', () => {
    getMeals(searchInput.value.trim());
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') getMeals(searchInput.value.trim());
});

// Jalankan fungsi saat pertama kali halaman dibuka
getMeals();
renderFavorites();