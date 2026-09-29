# 📸 M Studio — Luxury Photography & Creative Agency

[![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub%20Pages-success?style=for-the-badge&logo=github)](https://sarma02.github.io/mstudio/)
[![Three.js](https://img.shields.io/badge/Three.js-r128-black?style=for-the-badge&logo=three.js)](https://threejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

> **M Studio** is an ultra-premium, interactive portfolio website tailored for high-end photography, editorial shoots, fashion campaigns, wedding cinematography, and creative media production. Built with modern web standards, sleek dark-mode aesthetics, custom gold accents, and 60 FPS WebGL 3D effects powered by Three.js.

---

## 🌟 Live Demo

🔗 **Live Website:** [https://sarma02.github.io/mstudio/](https://sarma02.github.io/mstudio/)

---

## ✨ Features

- **🎨 High-End Editorial Aesthetics**
  - Refined zinc-950 dark theme accented with warm champagne gold (`#c5a880`).
  - Fluid typography with Google Fonts (`Inter` & `Poppins`).
  - Smooth micro-interactions, cursor physics, and scroll-triggered reveal animations.

- **🌐 Interactive 3D WebGL Experiences (Three.js)**
  - **Dynamic Particle Waves:** Global background wave canvas dynamically reacting to page scroll.
  - **3D Interactive Glass Prism:** Floating geometric prism with real-time mouse tracking in the Hero collage.
  - **3D Camera Lens:** Interactive lens element in the About section with scroll-reactive aperture mechanism (f/1.2 to f/22).
  - **Optimized for 60 FPS:** Integrated with `IntersectionObserver` to halt rendering when 3D scenes are off-screen, conserving GPU resources.

- **🖼️ Curated Portfolio & Interactive Lightbox**
  - Categorized gallery showcasing editorial, fashion, weddings, portraits, and commercial projects.
  - Full-screen lightbox modal with image previews, category tags, project titles, and keyboard/touch navigation.

- **🎬 Showreel Video Modal**
  - Seamless overlay player for creative showreels and cinematographic highlights.

- **📋 Interactive Booking & Contact Form**
  - Complete session reservation interface with client-side form validation, date picker, subject selection, and animated success feedback.

- **📱 Fully Responsive Design**
  - Tailored experience across mobile, tablet, and desktop devices.
  - Slide-out mobile drawer navigation with expandable accordion menus.

---

## 🛠️ Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **HTML5** | Semantic structure, SEO meta tags, and Open Graph readiness |
| **Tailwind CSS (CDN)** | Utility-first styling with custom palette and animation keyframes |
| **Vanilla JavaScript (ES6+)** | Modular logic, form handling, modal management, and event listeners |
| **Three.js (r128)** | 3D WebGL scenes, interactive canvas shaders, and geometric particle systems |
| **Lucide Icons** | Crisp, scalable SVG iconography |
| **Google Fonts** | `Inter` and `Poppins` typography |

---

## 📁 Project Structure

```text
mstudio/
├── assets/                  # High-resolution optimized photography assets
│   ├── 1/                   # Editorial and portrait assets
│   ├── 2/                   # Fashion collection
│   ├── 3/                   # Studio shoots
│   ├── 4/                   # Wedding & ceremony captures
│   ├── 5/                   # Baby & maternity sessions
│   ├── 6/                   # Commercial & product media
│   ├── 7/                   # Outdoor & event coverage
│   ├── 8/                   # Behind-the-scenes & gear
│   └── 9/                   # Featured campaigns & hero shots
├── favicon.svg              # Vector brand monogram favicon
├── index.html               # Main landing page markup and layout
├── three-effects.js         # Modular Three.js 3D WebGL engine
└── README.md                # Project documentation and deployment guide
```

---

## 🚀 Deploying to GitHub Pages (Step-by-Step)

Follow these simple steps to deploy this repository to **GitHub Pages** for free hosting:

### Method 1: Via GitHub Repository Settings (Recommended)

1. **Push your code to GitHub:**
   ```bash
   git add .
   git commit -m "docs: add README and finalize website"
   git push origin main
   ```

2. **Open your repository on GitHub:**
   - Go to `https://github.com/sarma02/mstudio`

3. **Navigate to Settings:**
   - Click on the **Settings** tab (gear icon at the top of the repo).

4. **Select GitHub Pages:**
   - In the left sidebar menu, click on **Pages** (under the "Code and automation" section).

5. **Configure Build and Deployment:**
   - Under **Source**, choose **Deploy from a branch**.
   - Under **Branch**:
     - Select **`main`** from the branch dropdown.
     - Keep the folder set to **`/(root)`**.
   - Click **Save**.

6. **Access Your Live Site:**
   - GitHub will initiate the deployment workflow.
   - Wait 1 to 2 minutes, then refresh the page.
   - You will see a banner: **"Your site is live at `https://sarma02.github.io/mstudio/`"**.

---

### Method 2: Via GitHub Actions (Custom Workflow)

If you prefer deploying via GitHub Actions workflow:

1. Create a directory `.github/workflows/deploy.yml` with the following content:
   ```yaml
   name: Deploy to GitHub Pages

   on:
     push:
       branches: [ main ]
     workflow_dispatch:

   permissions:
     contents: read
     pages: write
     id-token: write

   concurrency:
     group: "pages"
     cancel-in-progress: false

   jobs:
     deploy:
       environment:
         name: github-pages
         url: ${{ steps.deployment.outputs.page_url }}
       runs-on: ubuntu-latest
       steps:
         - name: Checkout Repository
           uses: actions/checkout@v4

         - name: Setup Pages
           uses: actions/configure-pages@v4

         - name: Upload Artifact
           uses: actions/upload-pages-artifact@v3
           with:
             path: '.'

         - name: Deploy to GitHub Pages
           id: deployment
           uses: actions/deploy-pages@v4
   ```

2. Under **Settings > Pages > Source**, switch from *Deploy from a branch* to **GitHub Actions**.

---

## 💻 Local Development Setup

To run and preview the website on your local machine:

### Option A: VS Code Live Server
1. Open the project folder in **Visual Studio Code**.
2. Install the **Live Server** extension by *Ritwick Dey*.
3. Right-click on [`index.html`](index.html) and select **"Open with Live Server"**.
4. The site will automatically launch at `http://127.0.0.1:5500/`.

### Option B: Python Local Server
If Python is installed:
```bash
# Navigate to the project directory
cd mstudio

# Run local HTTP server
python -m http.server 8000
```
Open [http://localhost:8000](http://localhost:8000) in your web browser.

### Option C: Node.js (npx)
If Node.js is installed:
```bash
npx serve .
# OR
npx http-server -p 8080
```
Open [http://localhost:8080](http://localhost:8080) in your browser.

---

## ⚙️ Customization Guide

- **Update Gallery Images:**
  - Place your new photographs in the respective subfolders under `assets/`.
  - Update the `src` attribute paths in `index.html`.
- **Change Brand Colors:**
  - In `index.html`, locate the `tailwind.config` script block in `<head>`.
  - Modify the `gold` or `studioDark` color values to match your custom brand palette.
- **Tune 3D Effects:**
  - Open `three-effects.js` to tweak particle count, rotation speeds, camera field of view, or aperture sensitivity.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE) — feel free to use and adapt it for personal and commercial projects.

---

<p align="center">
  Crafted with passion for visual storytelling & creative excellence.
</p>
