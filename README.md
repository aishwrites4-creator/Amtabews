# 📰 Amtabews - News Aggregator

A modern, responsive news aggregation website that fetches and displays the latest news from multiple sources including **NewsAPI**, **BBC News**, and **The Guardian**.

## ✨ Features

- 🌍 **Multi-Source Aggregation** - Combines news from 3+ reliable sources
- 🔍 **Real-Time Search** - Search news articles across all sources
- 📱 **Fully Responsive** - Works seamlessly on desktop, tablet, and mobile devices
- 🎯 **Category Filtering** - Browse news by categories (Business, Entertainment, Health, Science, Sports, Technology)
- ⚡ **Smart Caching** - Optimized performance with intelligent caching system
- 🌙 **Dark Mode** - Toggle between light and dark themes
- 📄 **Article Preview** - View full articles in an interactive modal
- 🔄 **Auto-Refresh** - Automatically refreshes news every 5 minutes
- 🛡️ **Rate Limiting** - API rate limiting for security
- 📊 **Pagination** - Browse through paginated results

## 🛠️ Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **Axios** - HTTP client for API requests
- **Dotenv** - Environment variable management
- **Cors** - Cross-Origin Resource Sharing
- **Helmet** - Security middleware
- **Express Rate Limit** - Rate limiting middleware

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with animations
- **Vanilla JavaScript** - Interactive functionality
- **Font Awesome** - Icon library

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v14.0 or higher)
- npm (v6.0 or higher)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/aishwrites4-creator/Amtabews.git
cd Amtabews
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Get API Keys

You need to obtain free API keys from:

#### NewsAPI
- Visit: [https://newsapi.org](https://newsapi.org)
- Sign up for a free account
- Get your API key from the dashboard

#### The Guardian
- Visit: [https://open.guardian.com/documentation/](https://open.guardian.com/documentation/)
- Register and request an API key
- Confirm your email

### 4. Configure Environment Variables
```bash
cp .env.example .env
```

Edit `.env` file and add your API keys:
```env
NEWSAPI_KEY=your_newsapi_key_here
GUARDIAN_API_KEY=your_guardian_api_key_here
PORT=5000
NODE_ENV=development
CACHE_DURATION=15
```

### 5. Start the Server

**For Development:**
```bash
npm run dev
```

**For Production:**
```bash
npm start
```

The server will start on `http://localhost:5000`

## 📖 API Endpoints

### Get Top Headlines
```
GET /api/news?source=all
```

**Query Parameters:**
- `source` - News source (newsapi, bbc, guardian, all)
- `page` - Page number (default: 1)

**Response:**
```json
{
  "success": true,
  "count": 20,
  "totalCount": 250,
  "totalPages": 13,
  "currentPage": 1,
  "articles": [
    {
      "id": "newsapi_1234567890",
      "title": "Article Title",
      "description": "Article description...",
      "url": "https://example.com/article",
      "image": "https://example.com/image.jpg",
      "source": "BBC News",
      "publishedAt": "2026-05-06T12:00:00Z",
      "content": "Full article content...",
      "category": "general"
    }
  ]
}
```

### Get News by Category
```
GET /api/category/:category?page=1
```

**Categories:** general, business, entertainment, health, science, sports, technology

**Example:**
```
GET /api/category/technology?page=1
```

### Search News
```
GET /api/search?q=artificial+intelligence&page=1
```

**Query Parameters:**
- `q` - Search query (required)
- `page` - Page number (default: 1)

### Health Check
```
GET /api/health
```

## 🎨 Frontend Features

### Navigation
- Sticky navbar with logo and theme toggle
- Refresh button to manually update news
- Dark mode toggle

### Search & Filter
- Real-time search bar
- 7 category buttons for quick filtering
- Multi-source aggregation

### News Display
- Responsive grid layout
- News cards with image, title, description, and metadata
- Hover effects and animations
- Click to view full article in modal

### Article Modal
- Full article preview
- Source and publication date
- Link to read original article
- Close button and escape key support

### Pagination
- Previous/Next buttons
- Current page indicator
- Automatic pagination updates

### Responsive Design
- Mobile-first approach
- Tablet and desktop optimizations
- Touch-friendly buttons
- Adaptive grid layout

## 📦 Project Structure

```
Amtabews/
├── public/
│   ├── index.html          # Main HTML file
│   ├── styles.css          # CSS styling
│   └── app.js              # Frontend JavaScript
├── server.js               # Express server & API routes
├── package.json            # Project dependencies
├── .env.example            # Environment variables template
├── .gitignore              # Git ignore rules
└── README.md               # This file
```

## 🔧 Configuration Options

### Cache Duration
Adjust cache duration in `.env`:
```env
CACHE_DURATION=15  # In minutes
```

### Server Port
```env
PORT=5000
```

### Environment
```env
NODE_ENV=development  # or production
```

## 🌐 Supported Categories

1. **General** - General news
2. **Business** - Business news
3. **Entertainment** - Entertainment & celebrity news
4. **Health** - Health & medical news
5. **Science** - Science & research news
6. **Sports** - Sports news
7. **Technology** - Tech news & updates

## 🔐 Security Features

- ✅ CORS protection
- ✅ Helmet.js for HTTP headers
- ✅ Rate limiting (100 requests per 15 minutes)
- ✅ Environment variable protection
- ✅ SQL injection prevention (no database)
- ✅ XSS protection through proper sanitization

## 🐛 Troubleshooting

### "API Key is invalid"
- Verify your API keys in `.env` file
- Check for typos or extra spaces
- Ensure you've confirmed your email for Guardian API

### "News not loading"
- Check internet connection
- Verify API service status
- Check browser console for errors
- Ensure Port 5000 is not in use

### "CORS error"
- This is likely fixed by proper server configuration
- Clear browser cache
- Try in incognito/private mode

### "Rate limit exceeded"
- Wait 15 minutes for rate limit to reset
- Upgrade to paid API tier for higher limits

## 📈 Performance Optimization

- **Smart Caching** - Reduces redundant API calls
- **Lazy Loading** - Images load on demand
- **Compression** - Gzip compression enabled
- **Minification** - Optimized CSS and JavaScript
- **Responsive Images** - Proper image sizing
- **Code Splitting** - Modular JavaScript

## 🌟 Future Enhancements

- [ ] User preferences & saved articles
- [ ] Social media sharing
- [ ] Article bookmarking system
- [ ] Reading time estimation
- [ ] Advanced filtering & sorting
- [ ] Multi-language support
- [ ] PWA functionality
- [ ] Database integration for user data
- [ ] AI-powered news recommendations
- [ ] Comment section

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📧 Contact & Support

For support, please open an issue on the GitHub repository or contact the project maintainer.

- 🐙 GitHub: [@aishwrites4-creator](https://github.com/aishwrites4-creator)
- 📦 Project: [Amtabews](https://github.com/aishwrites4-creator/Amtabews)

## 🙏 Acknowledgments

- [NewsAPI.org](https://newsapi.org) - For news data
- [The Guardian API](https://open.guardian.com) - For news content
- [Font Awesome](https://fontawesome.com) - For icons
- Open source community for amazing tools and libraries

---

**Made with ❤️ by aishwrites4-creator**

⭐ If you found this helpful, please consider giving it a star!
