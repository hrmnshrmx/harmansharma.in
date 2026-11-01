# Harman Sharma – Personal Portfolio

A modern, fast, and SEO-friendly personal portfolio website showcasing my work, skills, projects, and blog.

🌐 **Live Website:** https://harmansharma.in

---

## ✨ Features

- Responsive design
- Clean and modern UI
- SEO optimized
- Fast loading static website
- Reusable header & footer (built into every page by `tools/build-includes.py`)
- Blog section
- Project showcase
- Contact page
- Semantic HTML5
- Optimized images
- Social meta tags
- Sitemap & Robots.txt

---

## 🛠️ Tech Stack

- HTML5
- CSS3
- JavaScript (Vanilla)
- Cloudflare Pages
- GitHub
- Cloudflare CDN

---

## 📁 Project Structure

```text
/
├── about/
├── blog/
├── contact/
├── creations/
├── css/
├── js/
├── images/
├── includes/
│   ├── header.html
│   └── footer.html
├── index.html
├── sitemap.xml
├── robots.txt
└── README.md
```

---

## 🚀 Local Development

Clone the repository:

```bash
git clone https://github.com/hrmnshrmx/harmansharma.in.git
```

Open the project in your preferred editor and serve it using a local web server.

Example using Python:

```bash
python -m http.server
```

Then visit:

```
http://localhost:8000
```

### Editing the header or footer

The header and footer are written directly into every page (so they show up
instantly instead of being downloaded by JavaScript). To change them, edit
`includes/header.html` or `includes/footer.html`, then run:

```bash
python3 tools/build-includes.py
```

This refreshes the header/footer in every page. Commit the updated pages.

---

## 📈 SEO

The website includes:

- Semantic HTML
- Accessible navigation
- Meta Title & Description
- Open Graph Tags
- Twitter Cards
- Canonical URLs
- XML Sitemap
- Robots.txt
- Optimized Image Alt Attributes
- Internal Linking

---

## 📱 Pages

- Home
- About
- Creations
- Blog
- Contact

---

## 📬 Contact

Website: https://harmansharma.in

GitHub: https://github.com/hrmnshrmx

---

## 📄 License

This project is the personal portfolio of Harman Sharma.

The source code is provided for reference only. Please do not copy or redistribute the design, content, or assets without permission.

© 2026 Harman Sharma. All rights reserved.