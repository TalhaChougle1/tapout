# Accounts — Multi-Business Accounting Demo

A fully client-side accounting and finance app for a client who owns multiple businesses. Built with React 18 + Vite + TypeScript + Tailwind CSS.

## Setup

```bash
cd eTapout
npm install
npm run dev        # http://localhost:5173
npm run build      # production build
```

## Businesses & Branches

| Business | Branches | Accent |
|---|---|---|
| Tapout Fitness (gym) | Andheri, Bandra, Kothrud, Naupada, Vashi | #00AEEF |
| Urban Thread (clothing) | Linking Road, Phoenix Mall, Pune Camp, Thane | #6366F1 |
| Fuel Nutrition (supplements) | Andheri, Powai, Vashi | #0D9488 |

Switch business and branch at the top of the sidebar. "All Businesses" shows the Group dashboard.

## Modules

1. **Dashboard** — KPIs, charts (sales vs expenses, inflow/outflow, expense donut), recent transactions, alerts. Group view shows business comparison.
2. **Account Master** — Ledger accounts, vendors (with detail page, aging, transaction history), customers/members, bank accounts. Full CRUD.
3. **Transaction** — Sales (with invoice view), receipts, credit sheet (outstanding dues), inflow, outflow, bank reconciliation.
4. **Salary** — Employee master, monthly payroll with process button, payslip modal.
5. **Outlet Petty Cash** — Per-outlet balance, top-ups, expenses, low-balance alert, comparison chart.
6. **P&L** — Revenue, COGS, gross profit, operating expense breakdown, net profit. Period comparison, branch comparison, 6-month trend chart, CSV export.

## Business Config

Each business has vocabulary configured in `/src/config/businesses.ts`:
- Customer label (Member vs Customer)
- Expense/income categories
- Vendor categories
- Employee roles
- Petty cash categories

## Data & State

- All demo data is in `/src/data/seed.ts`
- State managed by Zustand with `persist` middleware (`localStorage`)
- Dashboard and P&L are computed from live transaction data — adding a sale/expense/payroll immediately updates all pages
- **Reset demo data**: sidebar footer button, or Settings page

## Connecting a Real Backend

1. Replace the Zustand store action bodies with `fetch`/`axios` calls to your API
2. Remove the `persist` middleware wrapper in `appStore.ts`
3. Add authentication (the login screen is a stub — wire it to your auth provider)

## Seed Story

- Tapout Andheri: top gym branch, January spike in memberships
- Tapout Naupada: weakest branch, petty cash low balance
- Urban Thread: peaks Oct–Nov (festive), Pune Camp underperforms
- One overdue vendor per business, one bank account with unreconciled entries
