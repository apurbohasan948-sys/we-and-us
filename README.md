# 🌸 Our Story - Open-World Memory Experience

An interactive 3D open-world memory landscape crafted with React 19, Three.js (@react-three/fiber), and Tailwind CSS.

---

## 🚀 Quick Start (Local Development)

```bash
# 1. Clone the repository
git clone https://github.com/your-username/our-story-memory-world.git
cd our-story-memory-world

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🌐 Deploy to Netlify

### Option A: Automatic GitHub Integration (Recommended)
1. Push this project repository to **GitHub**.
2. Log into [Netlify](https://app.netlify.com/) and click **Add new site** > **Import an existing project**.
3. Select your GitHub repository.
4. Netlify will automatically detect the pre-configured settings in `netlify.toml`:
   - **Build Command:** `npm run build`
   - **Publish Directory:** `dist`
5. Click **Deploy site**.

### Option B: Drag and Drop (Manual Build)
1. Run `npm run build` locally.
2. Drag and drop the generated `dist/` folder into Netlify's **Deploy via Drag and Drop** interface.

---

## 🐙 Deploy to GitHub Pages

### Automatic Deployment via GitHub Actions
This project includes a ready-to-use GitHub Actions workflow at `.github/workflows/deploy.yml`.

1. Push your code to your GitHub repository on the `main` or `master` branch.
2. In your GitHub Repository, go to **Settings** > **Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Push a commit or trigger the workflow manually under the **Actions** tab.
5. Your app will automatically deploy to `https://<your-username>.github.io/<repository-name>/`.

---

## 🛠 Features & Architecture

- **Interactive 3D World**: Exploration village with dynamic third-person camera physics and collision avoidance.
- **In-World Photos**: Photos displayed inside houses, signboards, easels, and hanging frames.
- **Environment Lighting**: Real-time Day, Sunset, and Starry Night modes with volumetric lighting and particle systems.
- **Audio Soundscapes**: Procedural WebAudio chimes, step sounds, and rain ambiance.
- **Responsive Layout**: Designed for landscape orientation across Desktop and Mobile devices.

---

## 📄 Build & Production Commands

- `npm run dev`: Starts local development server on port 3000.
- `npm run build`: Bundles production assets into `dist/`.
- `npm run lint`: Runs TypeScript type validation.
