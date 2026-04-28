# Multi-Source Financial Portfolio Aggregator

A full-stack dashboard that ingests financial data from three sources, deduplicates overlapping records, and presents a unified portfolio view.

**Stack:** Node.js + Express · React + TypeScript + Vite · Tailwind CSS · Recharts · Docker

---

## Quick Start (Docker)

```bash
# Clone the repo and navigate to the project root
git clone <repo-url>
cd multi-score-assignment

# Place the 3 JSON files in the data/ directory:
# data/order.json
# data/mf_cental.json
# data/finarkein_aa_transactions.json

# Start everything with one command
docker-compose up --build
```

The app will be available at **http://localhost:3000**

---

## Running Locally (without Docker)

### Backend
```bash
cd backend
npm install
node src/server.js
# Runs on http://localhost:3001
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000 (proxies /api → localhost:3001)
```

---

## Data Sources

| File | Description |
|------|-------------|
| `data/order.json` | Mutual fund order placements |
| `data/mf_cental.json` | MF Central transaction & folio data |
| `data/finarkein_aa_transactions.json` | Account Aggregator data (deposits, equities, mutual funds) |

---

## Deduplication Strategy

### Holdings (Mutual Funds)
- **Match key:** ISIN (exact match across AA `mutualfunds.summary` and MF Central `dtTransaction`)
- **Tie-break rule:** Account Aggregator takes precedence. If the same ISIN is found in both MF Central and AA, the MF Central record is discarded.
- MF Central holdings with ISINs not present in AA are kept (non-overlapping).

### Transactions
- **Match key:** ISIN + date (normalized to YYYY-MM-DD) + units (rounded to 3 decimal places)
- Priority order: AA > MF Central > Orders
- Each discarded record is marked with `isDuplicate: true` and `duplicateOf: <winning_id>` — visible in the Deduplication Report page.

### No deduplication needed
- Deposits and Equities are sourced exclusively from Account Aggregator.

---

## Net Worth Calculation

```
Net Worth = Deposits + Equities + Mutual Funds (deduplicated)

Deposits      = SUM of currentBalance from AA deposit summaries
Equities      = SUM of currentValue from AA equity summaries
Mutual Funds  = SUM of currentValue from deduplicated MF holdings
               (AA holdings + MF Central holdings with no matching ISIN in AA)
```

---

## Features Implemented

| Feature | Details |
|---------|---------|
| **Total Net Worth** | Aggregated ₹ value across all asset classes, deduplicated |
| **Asset Allocation Chart** | Pie chart breaking down MF / Equity / Deposit |
| **Summary Cards** | Per-class totals, holding counts, % allocation |
| **Deduplication Banner** | Real-time count of duplicates removed on the Overview |
| **Mutual Fund Holdings** | Table with ISIN, folio, units, NAV, current value, source badge |
| **Duplicate MF toggle** | Show/hide merged MF Central records on the MF Holdings page |
| **Equity Holdings** | 42 stocks with ISIN, units, LTP, current value |
| **Deposit Accounts** | 7 accounts with masked number, balance, IFSC, branch |
| **Unified Transaction History** | 862 transactions across all 3 sources, deduplicated |
| **Transaction Filters** | Filter by type (BUY/SELL), asset class, source, page |
| **Deduplication Report** | Side-by-side table of every merged record with reason |
| **Action mapping** | Deposits: DEBIT→BUY, CREDIT→SELL · MF Central: +→BUY, -→SELL |
| **Docker one-command setup** | `docker-compose up --build` |

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/portfolio/summary` | Net worth, asset allocation, dedup stats |
| GET | `/api/holdings/mutual-funds` | Deduplicated MF holdings |
| GET | `/api/holdings/equities` | Equity holdings |
| GET | `/api/holdings/deposits` | Deposit account summaries |
| GET | `/api/transactions` | Unified transaction list (filterable, paginated) |
| GET | `/api/deduplication/report` | Full deduplication audit report |
