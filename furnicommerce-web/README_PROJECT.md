# Project Overview — DAC Project (React)

Short summary and quick start for this React app.

**Quick start (PowerShell)**

Install dependencies and run dev server:

```powershell
npm install
npm start
```

Build for production:

```powershell
npm run build
```

Run tests:

```powershell
npm test
```

These scripts are provided by `react-scripts` in `package.json`.

**Entry point**

- `public/index.html` — the single HTML shell; contains `<div id="root"></div>`.
- `src/index.js` — React app bootstrap; calls `ReactDOM.render(<App />, document.getElementById('root'))`.
- `src/App.js` — main application component that configures `react-router-dom` routes and composes screens and `Footer`.

**Project structure (important folders)**

- `public/`
  - Static files served by the dev server, including `index.html`, icons, and other assets.
- `src/`
  - `index.js` — app bootstrap.
  - `App.js` — router and main layout.
  - `App.css`, `index.css` — global styles.
  - `components/` — reusable UI components (`Header.js`, `Footer.js`, `Navigation.js`).
  - `screens/` — pages grouped by role:
    - `common/` — Home, Login, Profile, About, Contact, Terms, Privacy, etc.
    - `customer/` — Cart, ProductCategory, ProductDetails, Payment, Order flows.
    - `admin/` — supplier and delivery admin pages, order lists.
    - `delivery_boy/` — delivery-person views and order details.
    - `supplier/` — supplier views to add/update products.
  - `services/` — API modules that likely wrap `axios` calls (look for `ApiCustomerService.js`, `ApiSupplierService.js`).
  - `reportWebVitals.js` and `setupTests.js` — optional perf and test helpers.

**Scripts (from `package.json`)**

- `start` — runs the development server (`react-scripts start`).
- `build` — creates a production build (`react-scripts build`).
- `test` — runs tests (`react-scripts test`).
- `eject` — expose CRA config (`react-scripts eject`).

**Notes & quick checks**

- React version in `package.json` is 17.x and `react-router-dom` v5 is used in `App.js`.
- Redux libraries are listed in `package.json` (e.g., `redux`, `react-redux`, `redux-thunk`), but I didn't find a `Provider` wrapper or `createStore` in the codebase — Redux may not be wired up or is unused.
- API calls are expected to be in `src/services/` (search for `axios` or open `ApiCustomerService.js`).
- If the app needs environment variables, look for `.env` files or constants inside `services/`.

**Where to look next**

- To see how backend API calls are made, open `src/services/customer/ApiCustomerService.js` and `src/services/supplier/ApiSupplierService.js`.
- To inspect authentication/authorization flows, open `src/screens/common/LoginScreen.js` and `src/components/Navigation.js`/`Header.js`.
- To run the app locally: run the PowerShell commands above, then open `http://localhost:3000` in your browser.

If you want, I can now:
- Generate a short one-line description for every file under `src/screens/` and `src/components/`.
- Summarize API endpoints found in `src/services/`.
- Add or update an existing `README.md` instead of creating this `README_PROJECT.md`.

Tell me which option you prefer, or confirm that this file is what you wanted and I'll mark the remaining tasks done.