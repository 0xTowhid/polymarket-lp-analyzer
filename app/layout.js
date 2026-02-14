import './globals.css'

export const metadata = {
  title: 'Polymarket LP Analyzer - Real-time Liquidity Provider Opportunities',
  description: 'Analyze and discover the best liquidity provider opportunities on Polymarket with real-time data, risk scoring, and return calculations.',
  keywords: 'Polymarket, LP, liquidity provider, DeFi, prediction markets, crypto',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>₱</text></svg>" />
      </head>
      <body>{children}</body>
    </html>
  )
}
