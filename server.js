require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests, please try again later.'
});
app.use('/api/', limiter);

// API Keys
const NEWSAPI_KEY = process.env.NEWSAPI_KEY;
const GUARDIAN_API_KEY = process.env.GUARDIAN_API_KEY;
const PORT = process.env.PORT || 5000;
const CACHE_DURATION = process.env.CACHE_DURATION || 15;

// Cache Configuration
let newsCache = {};
let cacheTimestamps = {};

// Helper function to check cache validity
function isCacheValid(key) {
    const timestamp = cacheTimestamps[key];
    if (!timestamp) return false;
    return Date.now() - timestamp < CACHE_DURATION * 60 * 1000;
}

// Helper function to set cache
function setCache(key, data) {
    newsCache[key] = data;
    cacheTimestamps[key] = Date.now();
}

// Helper function to get cache
function getCache(key) {
    if (isCacheValid(key)) {
        return newsCache[key];
    }
    return null;
}

// NewsAPI - Fetch Top Headlines
async function fetchNewsAPI(category = 'general', page = 1) {
    const cacheKey = `newsapi_${category}_${page}`;
    const cached = getCache(cacheKey);
    if (cached) return cached;

    try {
        const response = await axios.get('https://newsapi.org/v2/top-headlines', {
            params: {
                category: category === 'general' ? 'general' : category,
                country: 'us',
                apiKey: NEWSAPI_KEY,
                page: page,
                pageSize: 20
            }
        });

        const articles = response.data.articles.map((article, index) => ({
            id: `newsapi_${Date.now()}_${index}`,
            title: article.title,
            description: article.description,
            url: article.url,
            image: article.urlToImage,
            source: article.source.name,
            publishedAt: article.publishedAt,
            content: article.content,
            category: category
        }));

        const data = {
            articles,
            totalCount: response.data.totalResults,
            totalPages: Math.ceil(response.data.totalResults / 20)
        };

        setCache(cacheKey, data);
        return data;
    } catch (error) {
        console.error('NewsAPI Error:', error.message);
        return { articles: [], totalCount: 0, totalPages: 0 };
    }
}

// The Guardian API - Fetch News
async function fetchGuardian(category = 'world', page = 1) {
    const cacheKey = `guardian_${category}_${page}`;
    const cached = getCache(cacheKey);
    if (cached) return cached;

    try {
        const response = await axios.get('https://open.guardian.com/api/search', {
            params: {
                section: category === 'general' ? 'world' : category,
                'show-fields': 'thumbnail,trailText,byline',
                apiKey: GUARDIAN_API_KEY,
                page: page,
                'page-size': 20
            }
        });

        const articles = response.data.response.results.map((article, index) => ({
            id: `guardian_${Date.now()}_${index}`,
            title: article.webTitle,
            description: article.fields?.trailText || 'No description available',
            url: article.webUrl,
            image: article.fields?.thumbnail || 'https://via.placeholder.com/500x300?text=Guardian+News',
            source: 'The Guardian',
            publishedAt: article.webPublicationDate,
            content: article.fields?.trailText || 'Content not available',
            category: category
        }));

        const data = {
            articles,
            totalCount: response.data.response.total,
            totalPages: response.data.response.pages
        };

        setCache(cacheKey, data);
        return data;
    } catch (error) {
        console.error('Guardian API Error:', error.message);
        return { articles: [], totalCount: 0, totalPages: 0 };
    }
}

// Combined API endpoint - Get news from multiple sources
app.get('/api/news', async (req, res) => {
    try {
        const { source = 'all', page = 1 } = req.query;
        const pageNum = parseInt(page) || 1;

        let articles = [];
        let totalCount = 0;

        if (source === 'newsapi' || source === 'all') {
            const newsData = await fetchNewsAPI('general', pageNum);
            articles = [...articles, ...newsData.articles];
            totalCount += newsData.totalCount;
        }

        if (source === 'guardian' || source === 'all') {
            const guardianData = await fetchGuardian('world', pageNum);
            articles = [...articles, ...guardianData.articles];
            totalCount += guardianData.totalCount;
        }

        // Sort by date (newest first)
        articles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

        res.json({
            success: true,
            count: articles.length,
            totalCount: totalCount,
            totalPages: Math.ceil(totalCount / 20),
            currentPage: pageNum,
            articles: articles.slice(0, 20)
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch news',
            message: error.message
        });
    }
});

// Get news by category
app.get('/api/category/:category', async (req, res) => {
    try {
        const { category } = req.params;
        const { page = 1 } = req.query;
        const pageNum = parseInt(page) || 1;

        let articles = [];
        let totalCount = 0;

        // Fetch from NewsAPI
        try {
            const newsData = await fetchNewsAPI(category, pageNum);
            articles = [...articles, ...newsData.articles];
            totalCount += newsData.totalCount;
        } catch (error) {
            console.error('NewsAPI fetch error:', error.message);
        }

        // Fetch from Guardian
        try {
            const guardianData = await fetchGuardian(category, pageNum);
            articles = [...articles, ...guardianData.articles];
            totalCount += guardianData.totalCount;
        } catch (error) {
            console.error('Guardian fetch error:', error.message);
        }

        // Sort by date
        articles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

        res.json({
            success: true,
            category: category,
            count: articles.length,
            totalCount: totalCount,
            totalPages: Math.ceil(totalCount / 20),
            currentPage: pageNum,
            articles: articles.slice(0, 20)
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch category news',
            message: error.message
        });
    }
});

// Search endpoint
app.get('/api/search', async (req, res) => {
    try {
        const { q, page = 1 } = req.query;

        if (!q) {
            return res.status(400).json({
                success: false,
                error: 'Search query is required'
            });
        }

        const pageNum = parseInt(page) || 1;
        let articles = [];

        // Search NewsAPI
        try {
            const response = await axios.get('https://newsapi.org/v2/everything', {
                params: {
                    q: q,
                    apiKey: NEWSAPI_KEY,
                    page: pageNum,
                    pageSize: 20,
                    sortBy: 'publishedAt'
                }
            });

            articles = articles.concat(response.data.articles.map((article, index) => ({
                id: `newsapi_search_${Date.now()}_${index}`,
                title: article.title,
                description: article.description,
                url: article.url,
                image: article.urlToImage,
                source: article.source.name,
                publishedAt: article.publishedAt,
                content: article.content,
                category: 'search'
            })));
        } catch (error) {
            console.error('NewsAPI search error:', error.message);
        }

        // Sort by date
        articles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

        res.json({
            success: true,
            searchQuery: q,
            count: articles.length,
            totalPages: Math.ceil(articles.length / 20),
            currentPage: pageNum,
            articles: articles.slice(0, 20)
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            success: false,
            error: 'Search failed',
            message: error.message
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// Serve index.html for all other routes (SPA)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'An error occurred'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`\n📰 Amtabews News Aggregator running on http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`Cache duration: ${CACHE_DURATION} minutes\n`);
});
