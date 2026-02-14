# Polymarket LP Analyzer

A production-ready web application for analyzing liquidity provider (LP) opportunities on Polymarket. Built with Next.js 14, this app provides real-time market data, risk scoring, return calculations, and curated safe LP opportunities.

![Polymarket LP Analyzer](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-18-blue?style=for-the-badge&logo=react)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)

## 🚀 Features

### Core Functionality
- ✅ **Real-time Market Data** - Fetches live data from Polymarket Gamma API
- ✅ **Advanced Filtering** - Filter by category (politics, crypto, sports, etc.) and time until resolution
- ✅ **LP Score Ranking** - Automatically ranks markets by LP reward potential
- ✅ **Return Calculator** - Estimate daily, weekly, and annualized LP returns
- ✅ **Risk Scoring** - Comprehensive risk analysis based on spread, depth, and time factors
- ✅ **Safe Markets** - Curated list of low-risk, high-liquidity opportunities
- ✅ **Orderbook Integration** - Fetches real-time orderbook data from CLOB API
- ✅ **Responsive Design** - Works on desktop, tablet, and mobile

### Technical Features
- 🔥 Next.js 14 with App Router
- ⚡ Server-side API routes for data fetching
- 🎨 Terminal-inspired UI with custom design system
- 📊 Real-time calculations and sorting
- 🔄 Auto-refresh capabilities
- 📱 Fully responsive layout
- ♿ Accessible components

## 📋 Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Modern web browser (Chrome, Firefox, Safari, Edge)

## 🛠️ Installation

### 1. Clone or Download

```bash
# If you have this as a git repo
git clone <repo-url>
cd polymarket-lp-analyzer

# Or if you downloaded the files
cd polymarket-lp-analyzer
```

### 2. Install Dependencies

```bash
npm install
```

This will install:
- Next.js 14
- React 18
- Tailwind CSS 3.4
- PostCSS and Autoprefixer

### 3. Run Development Server

```bash
npm run dev
```

The application will be available at: **http://localhost:3000**

### 4. Build for Production

```bash
npm run build
npm start
```

The production build will be optimized and ready to deploy.

## 📁 Project Structure

```
polymarket-lp-analyzer/
├── app/
│   ├── api/
│   │   ├── markets/
│   │   │   └── route.js        # Gamma API integration
│   │   ├── orderbook/
│   │   │   └── route.js        # CLOB API integration
│   │   └── analyze/
│   │       └── route.js        # Batch analysis endpoint
│   ├── globals.css             # Global styles & design system
│   ├── layout.js               # Root layout
│   └── page.js                 # Main application page
├── components/
│   ├── FilterPanel.js          # Category & time filters
│   ├── MarketTable.js          # Sortable market table
│   ├── LPCalculator.js         # Return estimation calculator
│   ├── RiskScoreCard.js        # Risk analysis display
│   └── SafeMarketsPanel.js     # Safe markets list
├── lib/
│   └── utils.js                # Utility functions & calculations
├── next.config.js              # Next.js configuration
├── tailwind.config.js          # Tailwind CSS configuration
├── postcss.config.js           # PostCSS configuration
├── package.json                # Dependencies
└── README.md                   # This file
```

## 🎯 How to Use

### 1. **Browse Markets**
- The main table shows all active Polymarket markets
- Click column headers to sort by different metrics
- Use the "All Markets" tab to see everything

### 2. **Filter Markets**
- **By Category**: Select one or more categories (Politics, Crypto, Sports, etc.)
- **By Time**: Use the slider to filter markets by time until resolution
- **Sort By**: Choose between LP Score, Volume, or Liquidity

### 3. **Analyze a Market**
- Click "Analyze →" or click on any market row
- The right sidebar will show:
  - **LP Calculator**: Enter your LP amount to see estimated returns
  - **Risk Analysis**: View comprehensive risk breakdown

### 4. **Find Safe Opportunities**
- Click the "Safe Opportunities" tab
- See curated markets that meet safety criteria:
  - Liquidity > $20,000
  - Daily volume > $1,000
  - Volume/liquidity ratio > 2%
  - Time remaining > 3 days

### 5. **Calculate Returns**
- Select a market
- Enter your LP amount in the calculator (or use quick presets)
- View estimated daily, weekly, and annualized returns
- See your expected pool share

## 🔌 API Endpoints

The app uses three Next.js API routes that proxy requests to Polymarket:

### GET `/api/markets`

Fetches markets from Polymarket Gamma API with filtering.

**Query Parameters:**
- `categories` - Comma-separated categories (e.g., "politics,crypto")
- `minHoursLeft` - Minimum hours until resolution
- `maxHoursLeft` - Maximum hours until resolution
- `limit` - Number of markets to return (default: 100)
- `sortBy` - Sort field: "lpScore", "volume", or "liquidity"

**Example:**
```javascript
fetch('/api/markets?categories=politics&maxHoursLeft=720&sortBy=lpScore')
```

### GET `/api/orderbook`

Fetches orderbook data from Polymarket CLOB API.

**Query Parameters:**
- `tokenId` - The CLOB token ID (required)

**Example:**
```javascript
fetch('/api/orderbook?tokenId=21742633143463906290569050155826241533067272736897614950488156847949938836455')
```

### POST `/api/analyze`

Performs comprehensive analysis with orderbook data.

**Body:**
```json
{
  "marketIds": ["market-id-1", "market-id-2"],
  "lpAmount": 1000
}
```

**Response:**
```json
{
  "success": true,
  "count": 2,
  "lpAmount": 1000,
  "markets": [
    {
      "id": "...",
      "question": "...",
      "riskScore": 35,
      "riskLevel": "MEDIUM",
      "lpReturns": {
        "weeklyReturnPercent": 2.5,
        "annualizedReturn": 130,
        ...
      },
      ...
    }
  ]
}
```

## 🧮 Calculation Methods

### LP Return Estimation

```javascript
// Fee rate (Polymarket charges 0.2%)
const FEE_RATE = 0.002;

// Weekly volume
const weeklyVolume = volume1wk || (volume24hr * 7);

// Total fees generated
const weeklyFees = weeklyVolume * FEE_RATE;

// Your share based on pool contribution
const poolShare = lpAmount / (liquidityNum + lpAmount);
const lpWeeklyFees = weeklyFees * poolShare;

// Return percentage
const weeklyReturnPercent = (lpWeeklyFees / lpAmount) * 100;
```

### Risk Score Calculation

Risk score is 0-100 (lower is better) based on three factors:

1. **Spread Risk (0-40 points)**
   - Measures the bid-ask spread
   - 2% spread = 40 points

2. **Depth Risk (0-30 points)**
   - Evaluates orderbook depth
   - Low depth = higher risk

3. **Time Risk (0-30 points)**
   - Markets resolving soon are riskier
   - < 24 hours = 30 points
   - < 72 hours = 20 points

**Risk Levels:**
- **LOW**: Score < 30 (Green)
- **MEDIUM**: Score 30-59 (Yellow)
- **HIGH**: Score ≥ 60 (Red)

## 🌐 Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "Import Project"
4. Select your repository
5. Click "Deploy"

Vercel will automatically:
- Detect Next.js
- Install dependencies
- Build the project
- Deploy to a global CDN

### Deploy to Other Platforms

The app can also be deployed to:
- **Netlify**: Add build command `npm run build` and publish directory `.next`
- **AWS Amplify**: Use the Next.js preset
- **Railway/Render**: Set start command to `npm start`
- **Docker**: Create a Dockerfile with Node 18+ base image

### Environment Variables

No environment variables are required! The app uses public Polymarket APIs.

If you want to add rate limiting or caching, you can optionally add:
```env
REVALIDATE_TIME=60  # Cache duration in seconds (optional)
```

## 🎨 Customization

### Changing Colors

Edit `app/globals.css` to change the color scheme:

```css
:root {
  --terminal-bg: #0a0e14;          /* Background */
  --terminal-accent: #00ff88;      /* Primary accent (green) */
  --terminal-success: #00ff88;     /* Success color */
  --terminal-warning: #ff9500;     /* Warning color */
  --terminal-danger: #ff3b30;      /* Danger color */
}
```

### Adding New Filters

Edit `components/FilterPanel.js` to add new filter options:

```javascript
const categories = [
  { id: 'politics', label: 'Politics' },
  { id: 'your-category', label: 'Your Category' },
  // Add more categories
];
```

### Modifying Calculations

Edit `lib/utils.js` to change calculation logic:

```javascript
export function estimateLPReturns(market, lpAmount) {
  // Modify the FEE_RATE or calculation logic
  const FEE_RATE = 0.003; // Change to 0.3%
  // ... rest of calculation
}
```

## 🐛 Troubleshooting

### Markets Not Loading

1. Check browser console for errors
2. Verify internet connection
3. Check if Polymarket APIs are accessible:
   - https://gamma-api.polymarket.com/markets
   - https://clob.polymarket.com/

### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules .next
npm install
npm run build
```

### Styling Issues

```bash
# Rebuild Tailwind CSS
npx tailwindcss -i ./app/globals.css -o ./output.css
```

## 📚 API Documentation

- **Polymarket Gamma API**: https://docs.polymarket.com/developers/gamma-markets-api/get-markets
- **Polymarket CLOB API**: https://docs.polymarket.com/quickstart/reference/endpoints

## ⚠️ Disclaimer

This tool is for **informational purposes only**. It does not constitute financial advice. Providing liquidity carries risk including:

- Impermanent loss
- Market resolution risk
- Smart contract risk
- Counterparty risk

Always do your own research and never invest more than you can afford to lose.

## 📄 License

MIT License - feel free to use this for any purpose.

## 🤝 Contributing

Contributions are welcome! Feel free to:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 💡 Future Enhancements

Potential features to add:

- [ ] WebSocket integration for real-time updates
- [ ] Historical performance tracking
- [ ] Portfolio management
- [ ] Email/SMS alerts for opportunities
- [ ] Advanced charting with price history
- [ ] Multi-market LP optimization
- [ ] Gas fee estimation
- [ ] Mobile app (React Native)

## 📞 Support

For issues or questions:
- Open an issue on GitHub
- Check the Polymarket Discord
- Review the official Polymarket docs

---

Built with ❤️ using Next.js and Polymarket APIs
