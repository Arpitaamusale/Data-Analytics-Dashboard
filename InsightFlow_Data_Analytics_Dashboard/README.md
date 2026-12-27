# InsightFlow — Data Analytics Dashboard

A responsive React dashboard for importing, filtering, exploring and exporting CSV/Excel data.

## Requirements
- Node.js 18 or newer
- VS Code (recommended)

## Run locally
1. Extract the ZIP folder.
2. Open the extracted `data-analytics-dashboard` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run `npm install`.
5. Run `npm run dev`.
6. Open the local URL printed in the terminal (usually `http://localhost:5173`).

## Features
- Sample sales dataset included so the dashboard works immediately.
- Upload CSV, XLS and XLSX files (first worksheet is read for Excel files).
- KPI cards for sales, profit, units and average sale.
- Sales trend, category doughnut and regional bar charts.
- Search, region filter and category filter.
- Export filtered rows and a summary CSV.
- Responsive layout.

## Expected column names
The sample dashboard's KPI and chart calculations expect these columns:
- `Sales` — numeric revenue
- `Profit` — numeric profit
- `Quantity` — numeric units sold
- `Date` — date or month
- `Region` — region name
- `Category` — category name

You can upload other datasets and inspect their rows, but KPI calculations work best when the columns above are present. Column names are case-sensitive in this starter version.

## Project structure
```
data-analytics-dashboard/
├── index.html
├── package.json
├── README.md
└── src/
    ├── App.jsx
    ├── main.jsx
    └── styles.css
```

## Important
This is a frontend project. Files are processed in your browser; there is no server, database, account system or AI API connected. Do not upload confidential datasets to a public deployment unless you have reviewed the privacy and security requirements.
