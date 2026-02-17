const express = require('express');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;

// 允许跨域
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// 搜索代理端点
app.get('/search', async (req, res) => {
  try {
    const { q, format = 'json', language = 'zh-CN' } = req.query;
    
    if (!q) {
      return res.status(400).json({ error: 'Missing query parameter "q"' });
    }

    // 使用可靠的公共 SearXNG 实例（带 User-Agent）
    const searchUrl = `https://searx.work/search?q=${encodeURIComponent(q)}&format=${format}&language=${language}`;
    
    const response = await fetch(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; SearXNG-Vercel/1.0)'
      },
      timeout: 10000
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: error.message });
  }
});

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'SearXNG-Vercel' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});