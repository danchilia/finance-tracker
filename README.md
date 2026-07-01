# Personal Finance Tracker (Demo)

A demo project by Dan Chilia — track income and expenses, see your balance at a glance,
and visualize spending by category. All data is stored locally in the browser
(`localStorage`); nothing is sent to a server.

Live demo (after GitHub Pages is enabled): https://danchilia.github.io/finance-tracker/

## Features
- Add income/expense transactions with description, amount, and category
- Running balance, total income, and total expenses
- Doughnut chart of expenses by category (Chart.js)
- Delete individual transactions or clear all
- Data persisted in `localStorage`

## Tech
Plain HTML, CSS, and JavaScript, plus [Chart.js](https://www.chartjs.org/) via CDN. No build step, no backend.

## Running locally
Open `index.html` in a browser, or serve the folder with any static server.
