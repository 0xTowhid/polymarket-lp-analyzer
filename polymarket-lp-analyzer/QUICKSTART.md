# 🚀 Quick Start Guide

Get the Polymarket LP Analyzer running in 3 minutes!

## Step 1: Install Dependencies

```bash
npm install
```

Wait for all packages to install (~30 seconds).

## Step 2: Start Development Server

```bash
npm run dev
```

## Step 3: Open Your Browser

Navigate to: **http://localhost:3000**

That's it! The app is now running with live Polymarket data.

---

## What You'll See

### Main Dashboard
- **Left**: Filter panel to filter markets by category and time
- **Center**: Table of all active markets with key metrics
- **Right**: LP Calculator and Risk Analysis for selected markets

### Quick Actions

1. **Browse Markets**: Scroll through the table to see all markets
2. **Filter**: Select categories like "Politics" or "Crypto"
3. **Analyze**: Click any market to see detailed analysis
4. **Calculate**: Enter your LP amount to estimate returns
5. **Find Safe Markets**: Click "Safe Opportunities" tab

---

## Key Features to Try

### 1. Filter by Category
- Check boxes for "Politics", "Crypto", or "Sports"
- Click to see only markets in those categories

### 2. Sort Markets
- Click column headers to sort by:
  - LP Score (best returns)
  - Liquidity
  - Volume
  - Time remaining

### 3. Calculate Returns
- Click "Analyze" on any market
- Enter your LP amount (try $1,000)
- See estimated daily, weekly, and annualized returns

### 4. Check Risk Score
- View the risk analysis on the right
- See breakdown of spread, depth, and time risks
- Risk levels: LOW (green), MEDIUM (yellow), HIGH (red)

### 5. Find Safe Markets
- Click "Safe Opportunities" tab
- See curated markets with:
  - High liquidity (> $20K)
  - Good volume (> $1K daily)
  - Low risk
  - Time remaining > 3 days

---

## Common Questions

**Q: Why are some markets missing risk scores?**
A: Risk scores require orderbook data. The app fetches this when you click "Analyze" on a market.

**Q: How often does data refresh?**
A: Data is cached for 60 seconds. Click the "Refresh" button for latest data.

**Q: Are the return estimates accurate?**
A: They're estimates based on current volume. Actual returns may vary based on market conditions.

**Q: What does LP Score mean?**
A: Higher LP Score = better fee generation potential relative to liquidity required.

---

## Next Steps

### Deploy to Production

```bash
npm run build
npm start
```

Or deploy to Vercel:
1. Push code to GitHub
2. Import project on vercel.com
3. Click Deploy

### Customize

- Edit colors in `app/globals.css`
- Modify calculations in `lib/utils.js`
- Add new filters in `components/FilterPanel.js`

---

## Need Help?

Check the full README.md for:
- Detailed API documentation
- Troubleshooting guide
- Customization options
- Deployment instructions

---

**Happy LP Analyzing! 📊**
