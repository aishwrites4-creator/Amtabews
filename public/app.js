// Global Variables
let currentPage = 1;
let currentCategory = 'general';
let currentSearchQuery = '';
let isLoading = false;
let totalPages = 0;

// DOM Elements
const newsGrid = document.getElementById('newsGrid');
const loadingSpinner = document.getElementById('loadingSpinner');
const errorMessage = document.getElementById('errorMessage');
const categoryBtns = document.querySelectorAll('.category-btn');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const refreshBtn = document.getElementById('refreshBtn');
const themeBtn = document.getElementById('themeBtn');
const modal = document.getElementById('articleModal');
const closeModal = document.getElementById('closeModal');
const pagination = document.getElementById('pagination');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const pageInfo = document.getElementById('pageInfo');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    fetchNews();
    setupEventListeners();
    setupAutoRefresh();
});

// Setup Event Listeners
function setupEventListeners() {
    // Category Buttons
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentCategory = e.target.getAttribute('data-category');
            currentPage = 1;
            currentSearchQuery = '';
            searchInput.value = '';
            fetchNews();
        });
    });

    // Search
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });

    // Refresh
    refreshBtn.addEventListener('click', () => {
        currentPage = 1;
        fetchNews();
    });

    // Theme Toggle
    themeBtn.addEventListener('click', toggleTheme);

    // Modal
    closeModal.addEventListener('click', () => modal.classList.remove('active'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') modal.classList.remove('active');
    });

    // Pagination
    prevBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            fetchNews();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });

    nextBtn.addEventListener('click', () => {
        if (currentPage < totalPages) {
            currentPage++;
            fetchNews();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
}

// Fetch News
async function fetchNews() {
    if (isLoading) return;
    isLoading = true;
    showLoading();
    hideError();

    try {
        let endpoint = '/api/news';
        if (currentSearchQuery) {
            endpoint = `/api/search?q=${encodeURIComponent(currentSearchQuery)}&page=${currentPage}`;
        } else {
            endpoint = `/api/category/${currentCategory}?page=${currentPage}`;
        }

        const response = await fetch(endpoint);
        if (!response.ok) throw new Error('Failed to fetch news');

        const data = await response.json();

        if (data.success) {
            displayNews(data.articles);
            totalPages = data.totalPages;
            updatePagination();
        } else {
            showError('Failed to load news. Please try again.');
        }
    } catch (error) {
        console.error('Error:', error);
        showError('An error occurred while fetching news. Please try again.');
    } finally {
        isLoading = false;
        hideLoading();
    }
}

// Display News
function displayNews(articles) {
    newsGrid.innerHTML = '';

    if (articles.length === 0) {
        newsGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--primary-text); padding: 2rem;">No articles found. Try a different search or category.</p>';
        return;
    }

    articles.forEach(article => {
        const card = createNewsCard(article);
        newsGrid.appendChild(card);
    });
}

// Create News Card
function createNewsCard(article) {
    const card = document.createElement('div');
    card.className = 'news-card';

    const imageUrl = article.image || 'https://via.placeholder.com/500x300?text=No+Image';
    const date = new Date(article.publishedAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });

    card.innerHTML = `
        <img src="${imageUrl}" alt="${article.title}" class="news-card-image" onerror="this.src='https://via.placeholder.com/500x300?text=News'">
        <div class="news-card-content">
            <div class="news-card-source">
                <i class="fas fa-newspaper"></i> ${article.source}
            </div>
            <h3 class="news-card-title">${article.title}</h3>
            <p class="news-card-description">${article.description || 'No description available.'}</p>
            <div class="news-card-footer">
                <span><i class="fas fa-calendar"></i> ${date}</span>
                <button class="btn-read" onclick="openModal(event, ${JSON.stringify(article).replace(/"/g, '&quot;')})">
                    Read More
                </button>
            </div>
        </div>
    `;

    return card;
}

// Open Modal
function openModal(event, article) {
    event.stopPropagation();
    document.getElementById('modalImage').src = article.image || 'https://via.placeholder.com/800x400?text=No+Image';
    document.getElementById('modalTitle').textContent = article.title;
    document.getElementById('modalSource').innerHTML = `<i class="fas fa-newspaper"></i> ${article.source}`;
    document.getElementById('modalDate').innerHTML = `<i class="fas fa-calendar"></i> ${new Date(article.publishedAt).toLocaleDateString()}`;
    document.getElementById('modalDescription').textContent = article.description || 'No description available.';
    document.getElementById('modalContent').textContent = article.content || 'Full content not available.';
    document.getElementById('modalLink').href = article.url;
    modal.classList.add('active');
}

// Search Function
function performSearch() {
    const query = searchInput.value.trim();
    if (!query) {
        showError('Please enter a search query.');
        return;
    }
    currentSearchQuery = query;
    currentPage = 1;
    categoryBtns.forEach(btn => btn.classList.remove('active'));
    fetchNews();
}

// Update Pagination
function updatePagination() {
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages;
}

// Loading & Error
function showLoading() {
    loadingSpinner.classList.add('active');
}

function hideLoading() {
    loadingSpinner.classList.remove('active');
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('active');
}

function hideError() {
    errorMessage.classList.remove('active');
}

// Theme Toggle
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.body.className = savedTheme + '-mode';
    updateThemeButton();
}

function toggleTheme() {
    const currentTheme = document.body.className;
    const newTheme = currentTheme === 'dark-mode' ? 'light-mode' : 'dark-mode';
    document.body.className = newTheme;
    localStorage.setItem('theme', newTheme.split('-')[0]);
    updateThemeButton();
}

function updateThemeButton() {
    const isDark = document.body.className === 'dark-mode';
    themeBtn.innerHTML = isDark 
        ? '<i class="fas fa-sun"></i>' 
        : '<i class="fas fa-moon"></i>';
}

// Auto Refresh (every 5 minutes)
function setupAutoRefresh() {
    setInterval(() => {
        if (!currentSearchQuery && currentPage === 1) {
            fetchNews();
        }
    }, 5 * 60 * 1000);
}
