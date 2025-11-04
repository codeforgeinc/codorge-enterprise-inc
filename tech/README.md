## Tech Firm Website

Modern, responsive static website for a technology company. Built with Tailwind CSS (CDN) and light JavaScript—no build step required.

### Quick start

- Open `index.html` in your browser.
- Or serve locally for correct routing and CORS behavior:

```bash
# Windows PowerShell
cd C:\Users\hp\Desktop\tech
Start-Process powershell -Verb runAs -ArgumentList "-NoProfile -ExecutionPolicy Bypass -Command \"python -m http.server 5500\""
```

Then visit `http://localhost:5500`.

### Customize

- Branding: Update text/logo in `index.html` and `assets/favicon.svg`.
- Colors: Adjust Tailwind colors in the inline `tailwind.config` inside `index.html`.
- Styles: Extend in `assets/css/custom.css`.
- Images: Replace Unsplash URLs with your assets.
- Contact form: Replace the Formspree endpoint with your own.

### Features

- Responsive layout with sticky header
- Dark mode toggle (persisted)
- Smooth scrolling navigation
- Accessible forms and controls
- SEO and Open Graph meta tags

### Deploy

- Works on any static host (GitHub Pages, Netlify, Vercel, S3, etc.). Upload the folder contents as-is.

