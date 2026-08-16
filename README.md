# Personal Finance Dashboard

A modern, responsive personal finance web application built with **Next.js 16**, **React 19**, **TypeScript**, and **Tailwind CSS v4**. This dashboard provides real-time financial tracking, budget allocation, pot savings management, recurring bill status tracking, and transaction filtering.

---

## 🚀 Technical Overview & Architecture

### Tech Stack

| Technology | Role | Reason for Choice |

**Next.js 16 (App Router)** 
 Full-Stack React Framework
 Server-Side Rendering (SSR), 
 Client Hydration, 
 Layout routing, 
 and edge performance optimization. 

**React 19** 
 UI Library 
 Concurrent rendering features, 
 `useId` hooks for safe DOM styling scoping, and modern component model. 

**TypeScript 5** 
 Static Typing 
 Strict type safety for data models (Transactions, Budgets, Pots, Categories) 
 and robust compile-time guarantees. 

**Tailwind CSS v4** 
 Next-gen utility-first styling engine using modern CSS features, 
 custom `@theme` tokens, and 
 performance-optimized stylesheet compilation. 

**Zustand 5** 
 State Management 
 Lightweight, un-boilerplate global state store for central financial data management. 

**Next Image & React Icons** 
 Asset Optimization 
 Automatic WebP/AVIF formatting, 
 responsive image sizing, 
 and lightweight SVG icons. 

---

## 🛠️ Key Architectural Decisions & Engineering Logic

### 1. URL-Driven State Management (`useUrlState`)
All interactive control states including search keywords, sort directions, category filters, and pagination pages are mirrored directly in the browser's URL query parameters (e.g. `?search=spark&sort=latest&page=2`).

* **Why it matters**: 
  * Enables shareable URLs, bookmarking, and native browser navigation support (Back/Forward buttons).
  * Prevents state loss when refreshing or navigating away.
  * Complies with modern web usability standards (RESTful client state representation).

### 2. Responsive CSS Grid Table Architecture (`Table.tsx`)
The application features a custom, reusable `<Table />` component that dynamically adapts column proportions across device viewports.

* **Implementation Logic**:
  * Uses React's `useId()` to generate instance-unique CSS scope identifiers (e.g. `.tbl-r1`).
  * Injects a scoped `<style>` block configuring custom `grid-template-columns` for **mobile** (`< 768px`), **tablet** (`768px–1023px`), and **desktop** (`≥ 1024px`).
* **Why it matters**:
  * Prevents CSS collisions when multiple tables exist on the same page.
  * Guarantees zero Layout Shift (CLS optimization).
  * Gracefully hides less critical columns on smaller screens without breaking grid cell alignment.

### 3. Financial Calculation Engine (`/lib/utils.ts`)
* **Recurring Bills Logic**: Dynamically calculates whether a recurring transaction has been **Paid** or is **Due Soon** by evaluating the transaction's day of the month against the dataset's latest transaction date (`isRecurringPaid` and `isDueSoon`).
* **Sorting & Categorization**: Implements deterministic multi-criteria sorting algorithms (`latest`, `oldest`, `highest`, `lowest`, `a-z`, `z-a`).

---

## ⚡ Modern Web Compliances & Standards

This project strictly adheres to contemporary web standards and performance best practices:

1. **Accessibility (WCAG 2.1 AA Compliance)**
   * Semantic HTML5 landmark tags (`<main>`, `<nav>`, `<section>`, `<header>`).
   * ARIA attributes (`aria-label`, `aria-hidden="true"` for decorative icons, `aria-live="polite"` for dynamic tables).
   * Fully keyboard-navigable interactive controls (dropdowns, search inputs, pagination buttons).

2. **Core Web Vitals & Performance**
   * **Cumulative Layout Shift (CLS)**: Zero layout shift via rigid layout containers and aspect-ratio image pre-reservation.
   * **Rendering Performance**: Uses `[content-visibility: auto]` on table rows to skip off-screen layout rendering for large lists.
   * **On-Demand Utility Compilation**: Powered by Tailwind v4's CSS engine.

3. **Mobile-First Responsive Design**
   * Designed from mobile (`375px`) up to ultra-wide desktop displays (`1440px+`).
   * Seamless adaptive navigation: Bottom navigation bar on mobile, rigid collapsed/expanded sidebar on desktop.

---

## 📁 Directory Structure

```text
personal-finance/
├── app/                      # Next.js App Router pages
│   ├── budgets/              # Budget management & spending breakdowns
│   ├── pots/                 # Savings pots & allocation workflows
│   ├── recurring-bills/      # Recurring bill tracker with payment statuses
│   ├── transactions/         # Filterable, paginated transaction history
│   ├── globals.css           # Core CSS & Tailwind v4 @theme tokens
│   ├── layout.tsx            # Global layout wrapper
│   └── page.tsx              # Main Overview Dashboard
├── components/               # React components
│   ├── ui/                   # Generic UI components (Table, Select, SearchGuidance)
│   ├── AppShell.tsx          # Navigation shell (Sidebar & Mobile Nav)
│   └── TransactionItem.tsx   # Transaction list row item
├── lib/                      # Helper utilities & data models
│   ├── types.ts              # TypeScript interfaces & types
│   └── utils.ts              # Currency, date, and sorting helper functions
├── store/                    # State management
│   └── useFinanceStore.ts    # Zustand global data store
└── public/                   # Static assets (data.json, icons, images)
```

---

## 🚦 Getting Started

### Prerequisites
* **Node.js** 18.17.0 or higher
* **npm** or **yarn** / **pnpm**

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Snowwolf21/personal-finance.git
   cd personal-finance
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Open in browser**:
   Navigate to `http://localhost:3000` to view the application.

### Building for Production

```bash
npm run build
npm run start
```

---

## 📝 License

This project is open source and available under the [MIT License](LICENSE).
