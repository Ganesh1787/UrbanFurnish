# FurniCommerce (Frontend) — Understanding Guide

This document explains the frontend copy currently stored in `furnicommerce-web` (copied from the working app at `D:\Project\DacProject\app`). It is intended to help a developer quickly understand where things are and how to run the app locally.

## Purpose
- Frontend (React) for the UrbanFurnish FurniCommerce product.
- This folder is a direct copy of the existing app; use it as the web client repository.

## Important locations
- `public/index.html` — HTML shell that contains `<div id="root"></div>`.
- `src/index.js` — App bootstrap: imports `App` and mounts it with `ReactDOM.render`.
- `src/App.js` — Main application component that sets up `react-router-dom` routes and composes screens and `Footer`.
- `src/components/` — Reusable UI components (Header, Footer, Navigation, assets).
- `src/screens/` — Page components grouped by role (common, customer, admin, supplier, delivery_boy).
- `src/services/` — Axios-based API clients (e.g., `ApiCustomerService.js`, `ApiSupplierService.js`).

## How to run (PowerShell)
1. Open PowerShell and navigate to this folder:
```powershell
cd 'D:\Project\DacProject\UrbanFurnish\furnicommerce-web'
```
2. Verify Node/NPM installed:
```powershell
node -v
npm -v
```
3. Install dependencies and start dev server:
```powershell
npm install
npm start
```
- The app will open at `http://localhost:3000` by default.
- Stop the dev server with `Ctrl+C`.

4. Build for production:
```powershell
npm run build
```

Notes: if you encounter peer-dependency resolution errors (npm v7+), run:
```powershell
npm install --legacy-peer-deps
```
or set it permanently with:
```powershell
npm config set legacy-peer-deps true
```

## Entry/Startup flow (quick)
1. Browser requests `index.html` (in `public/`).
2. `src/index.js` mounts `<App />` into `#root`.
3. `src/App.js` renders the router and maps routes to components under `src/screens/`.
4. API calls are made via `src/services/*` (axios wrappers) to the backend.

## Notable details & troubleshooting
- This frontend was copied from an existing app; it includes images under `public/images` and many routes in `App.js`.
- We previously encountered an `ERESOLVE` peer-dependency error caused by `react-slideshow-image@3.x` requiring React 16 while the project uses React 17. The package was upgraded to a 4.x release which resolved that specific error, but other packages (e.g., `mdbreact`) may still warn about React 16 peer-deps. If you see runtime issues, consider using `--legacy-peer-deps` or upgrading/removing incompatible libraries.
- Do not commit `node_modules/` to git. Use `.gitignore` (already present).

## Pushing to GitHub
- If you want this folder as a repo on GitHub, initialize git and push to your remote. Example commands (replace `<your-username>` if required):
```powershell
git init
git add .
git commit -m "Initial: frontend copy"
git branch -M main
git remote add origin https://github.com/Ganesh1787/furnicommerce-web.git
git push -u origin main
```
- We attempted to create private repos with `gh` earlier, but `gh` is not available in this environment; run the above locally or use `gh repo create ...` after installing/authenticating `gh`.

## Where the backend should go
- `furnicommerce-businesslogic` is intended for the Java Spring Boot backend. Currently it contains a placeholder `README.md` and `.gitignore`. Keep backend code separate — do not mix frontend and backend in one repo unless you want a monorepo.

## Suggested next steps
- Run the app locally and navigate through a few routes to verify no runtime errors.
- If you intend to push to GitHub, create a private repo `furnicommerce-web` and push the code (see commands above).
- If you'd like, I can generate a small `start-dev.ps1` helper script to automate `npm install` + `npm start`.

If you'd like me to add anything specific to this README (diagrams, API base URLs, environment variable examples, or a file map), tell me what you want included and I'll update it.