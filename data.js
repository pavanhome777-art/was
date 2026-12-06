// Simple, editable dataset — add your own picks anytime!

export const SHORT_TERM_TRACK_RECORD = [
  { name: "Gokaldas Exports", ticker: "GOKEX", domain: "gokaldasexports.com", color: "#0E8A5D", sector: "Textiles", horizon: "4M", entry: "₹820", exit: "₹1,054", gain: "+28.5%" },
  { name: "Avenue Supermarts", ticker: "DMART", domain: "dmartindia.com", color: "#004C8F", sector: "Retail", horizon: "5M", entry: "₹3,640", exit: "₹4,594", gain: "+26.2%" },
  { name: "Crompton Greaves", ticker: "CROMPTON", domain: "crompton.co.in", color: "#1D4ED8", sector: "Electricals", horizon: "3M", entry: "₹310", exit: "₹395", gain: "+27.4%" },
  { name: "Trent Ltd", ticker: "TRENT", domain: "trentlimited.com", color: "#001E5A", sector: "Retail", horizon: "4M", entry: "₹4,120", exit: "₹5,397", gain: "+31.0%" },
  { name: "Dixon Technologies", ticker: "DIXON", domain: "dixoninfo.com", color: "#0369A1", sector: "Electronics", horizon: "5M", entry: "₹9,200", exit: "₹11,942", gain: "+29.8%" },
  { name: "Bharat Electronics", ticker: "BEL", domain: "bel-india.in", color: "#047857", sector: "Defence", horizon: "4M", entry: "₹245", exit: "₹308", gain: "+25.6%" },
  { name: "KPIT Technologies", ticker: "KPITTECH", domain: "kpit.com", color: "#4338CA", sector: "Auto Tech", horizon: "6M", entry: "₹1,380", exit: "₹1,751", gain: "+26.9%" },
  { name: "Kaynes Technology", ticker: "KAYNES", domain: "kaynestechnology.co.in", color: "#0F766E", sector: "EMS", horizon: "3M", entry: "₹3,850", exit: "₹5,012", gain: "+30.2%" },
  { name: "Persistent Systems", ticker: "PERSISTENT", domain: "persistent.com", color: "#B45309", sector: "IT Midcap", horizon: "5M", entry: "₹4,450", exit: "₹5,580", gain: "+25.4%" },
  { name: "Polycab India", ticker: "POLYCAB", domain: "polycab.com", color: "#B91C1C", sector: "Cables", horizon: "4M", entry: "₹5,420", exit: "₹6,889", gain: "+27.1%" }
];

export const SUBSCRIPTION_PLANS = [
  {
    id: "starter",
    name: "Starter Advisor",
    price: 49,
    tagline: "Mutual Funds, FDs & Core Debt",
    popular: false,
    features: [
      "Top Large, Mid & Small Cap MF picks",
      "Bank & NBFC FD Rate Tracker (up to 8.6%)",
      "G-Secs & Core Bonds Shortlist",
      "Personalized Risk Profile Report"
    ]
  },
  {
    id: "pro",
    name: "Wealth Creation",
    price: 99,
    tagline: "Complete Stocks, IPO, NCD, Offshore & Pre-IPO",
    popular: true,
    features: [
      "Everything in ₹49 Starter Advisor",
      "Direct Stocks & 25%+ Short-Term Calls",
      "IPO Research Reports (Apply / Avoid)",
      "8%+ AAA NCDs, Offshore & Pre-IPO Desk"
    ]
  }
];

export const ADVISORY_CATEGORIES = {
  stocks: {
    label: "Stocks",
    title: "Direct Stock Picks",
    subtitle: "High-conviction equity ideas with clear Buy & Hold calls.",
    minPlan: "pro",
    rows: [
      { name: "HDFC Bank", ticker: "HDFCBANK · Large Cap", domain: "hdfcbank.com", logo: "HB", color: "#004C8F", price: "₹1,742", call: "BUY", sub: "3–5 Years" },
      { name: "Infosys Ltd", ticker: "INFY · IT Large Cap", domain: "infosys.com", logo: "IN", color: "#007CC3", price: "₹1,895", call: "ACCUMULATE", sub: "3+ Years" },
      { name: "Gokaldas Exports", ticker: "GOKEX · Mid Cap", domain: "gokaldasexports.com", logo: "GK", color: "#0E8A5D", price: "₹1,054", call: "25%+ TARGET", sub: "3–6 Months" },
      { name: "Trent Ltd", ticker: "TRENT · Retail", domain: "trentlimited.com", logo: "TR", color: "#001E5A", price: "₹5,397", call: "BUY ON DIPS", sub: "6–12 Months" }
    ]
  },
  mutualfunds: {
    label: "Mutual Funds",
    title: "Mutual Fund Shortlist",
    subtitle: "Top Direct-Plan Growth funds across Large, Mid & Small Cap.",
    minPlan: "starter",
    rows: [
      { name: "Nippon India Large Cap", ticker: "Large Cap · Direct", domain: "nipponindiaim.com", logo: "NI", color: "#DC2626", price: "16%–25% 5Y", call: "CORE BUY", sub: "5+ Years" },
      { name: "Motilal Oswal Midcap", ticker: "Mid Cap · Direct", domain: "motilaloswalmf.com", logo: "MO", color: "#D97706", price: "19.5% 5Y", call: "SIP BUY", sub: "5+ Years" },
      { name: "Invesco India Smallcap", ticker: "Small Cap · Direct", domain: "invescomutualfund.com", logo: "IV", color: "#1D4ED8", price: "19.4% 5Y", call: "SIP ONLY", sub: "7+ Years" },
      { name: "HDFC Balanced Advantage", ticker: "Hybrid · Direct", domain: "hdfcfund.com", logo: "HD", color: "#004C8F", price: "22.4% 5Y", call: "CORE HOLD", sub: "3–5 Years" }
    ]
  },
  fds: {
    label: "Bank FDs",
    title: "Bank & NBFC Fixed Deposits",
    subtitle: "Highest advertised FD rates (DICGC covers up to ₹5L per bank).",
    minPlan: "starter",
    rows: [
      { name: "Suryoday Small Finance Bank", ticker: "SFB FD · DICGC ₹5L", domain: "suryodaybank.com", logo: "SB", color: "#059669", price: "Up to 8.60%", call: "SENIOR / 5Y", sub: "8.25% Reg" },
      { name: "Jana Small Finance Bank", ticker: "SFB FD · DICGC ₹5L", domain: "janabank.com", logo: "JB", color: "#0E8A5D", price: "8.20%", call: "5-YR LOCK", sub: "DICGC Safe" },
      { name: "Ujjivan Small Finance Bank", ticker: "SFB FD · DICGC ₹5L", domain: "ujjivansfb.in", logo: "UJ", color: "#047857", price: "Up to 8.60%", call: "SELECT TENOR", sub: "8.10% Reg" },
      { name: "Shriram Finance FD", ticker: "NBFC FD · No DICGC", domain: "shriramfinance.in", logo: "SF", color: "#B45309", price: "7.35%–7.81%", call: "3-YR LOCK", sub: "AAA Rated" }
    ]
  },
  bonds: {
    label: "Bonds",
    title: "Government & PSU Bonds",
    subtitle: "Sovereign and AAA-rated PSU bonds for core fixed income.",
    minPlan: "starter",
    rows: [
      { name: "PFC / REC AAA PSU Bonds", ticker: "PSU Bond · AAA", domain: "pfcindia.com", logo: "PF", color: "#001E5A", price: "7.5% – 8.5%", call: "CORE DEBT", sub: "3–5 Years" },
      { name: "Government Securities (G-Sec)", ticker: "2035 Sovereign · Zero Default", domain: "rbi.org.in", logo: "GS", color: "#1D4ED8", price: "7.1%+ YTM", call: "HOLD MATURITY", sub: "Conservative" },
      { name: "Treasury Bills (T-Bills)", ticker: "91–364 Days · Sovereign", domain: "rbi.org.in", logo: "TB", color: "#0369A1", price: "6.7%–6.9%", call: "PARK CASH", sub: "Short Term" },
      { name: "SBI Bank Tier 2 Bonds", ticker: "Subordinated Debt · AAA", domain: "sbi.co.in", logo: "SB", color: "#004C8F", price: "7.05%+", call: "MODERATE", sub: "Long Term" }
    ]
  },
  ncd: {
    label: "NCDs",
    title: "Corporate NCDs (Non-Convertible Debentures)",
    subtitle: "Listed 2–5 year corporate NCDs with 8%–12% yields. Check credit rating before buying.",
    minPlan: "pro",
    rows: [
      { name: "2–5 Yr AAA Corporate NCDs", ticker: "Listed NCD · AAA", domain: "gripinvest.in", logo: "AA", color: "#3263B0", price: "8.0% – 8.5%", call: "CORE ACCRUAL", sub: "2–5 Years" },
      { name: "NBFC & SFB Listed NCDs", ticker: "AA / A+ Rated · High Yield", domain: "goldenpi.com", logo: "NB", color: "#D97706", price: "10.4% – 13%", call: "SMALL SLICE", sub: "Aggressive" },
      { name: "NABARD / NHAI Tax-Free", ticker: "Secondary Market · AAA", domain: "nabard.org", logo: "NA", color: "#0E8A5D", price: "Tax-Free Int.", call: "30% TAX SLAB", sub: "Low Liquidity" },
      { name: "BBB / Perpetual AT-1 Bonds", ticker: "High Risk / Write-Down", domain: "sebi.gov.in", logo: "AT", color: "#DC2626", price: "High Yield", call: "AVOID", sub: "High Risk" }
    ]
  },
  offshore: {
    label: "Offshore",
    title: "Offshore & GIFT City Investments",
    subtitle: "US/Global equity & dollar exposure via Indian International MFs or LRS ($250k/yr).",
    minPlan: "pro",
    rows: [
      { name: "ICICI Pru NASDAQ 100 Index", ticker: "Indian MF · International", domain: "icicipruamc.com", logo: "NQ", color: "#001E5A", price: "Top 5 5Y CAGR", call: "GLOBAL TECH", sub: "Check Inflows" },
      { name: "GIFT City (IFSC) Funds", ticker: "USD Denominated · IFSCA", domain: "giftgujarat.in", logo: "GC", color: "#3263B0", price: "USD Returns", call: "LRS ROUTE", sub: "Check TCS" },
      { name: "Global Equity Index (via LRS)", ticker: "Direct Overseas · S&P 500", domain: "vanguard.com", logo: "GL", color: "#059669", price: "Low Cost ETF", call: "DIVERSIFY", sub: "$250K/yr Cap" },
      { name: "Overseas Dollar Bond Funds", ticker: "Direct Overseas · Fixed Inc.", domain: "ishares.com", logo: "OB", color: "#B45309", price: "USD Yield", call: "DOLLAR INCOME", sub: "Currency Risk" }
    ]
  },
  preipo: {
    label: "Pre-IPO",
    title: "Pre-IPO & Unlisted Shares",
    subtitle: "Buy & sell unlisted shares with direct NSDL/CDSL demat delivery.",
    minPlan: "pro",
    rows: [
      { name: "Haldiram Snacks", ticker: "FMCG · Unlisted", domain: "haldiram.com", logo: "HS", color: "#DC2626", price: "Quote Live", call: "BUY / SELL", sub: "6M post-IPO" },
      { name: "NSE India", ticker: "Exchange · Unlisted", domain: "nseindia.com", logo: "NS", color: "#001E5A", price: "Quote Live", call: "BUY / SELL", sub: "6M post-IPO" },
      { name: "Tata Capital", ticker: "NBFC · Unlisted", domain: "tatacapital.com", logo: "TC", color: "#0369A1", price: "Quote Live", call: "ON REQUEST", sub: "6M post-IPO" },
      { name: "Custom Unlisted Share", ticker: "Any Sector", domain: "sebi.gov.in", logo: "MC", color: "#C99738", price: "Best Quote", call: "SUBMIT DESK", sub: "Demat Delivery" }
    ]
  }
};

export const MARKET_ARTICLES = [
  {
    id: "short-term-stocks",
    tag: "STOCKS",
    date: "6 Dec 2026",
    readTime: "3 min read",
    image: "assets/blog-stocks.svg",
    title: "How to Spot 25%+ Short-Term Momentum Stocks in India",
    summary: "Learn the 3-factor checklist behind our recent Gokaldas Exports, Avenue Supermarts & Crompton Greaves calls.",
    content: [
      "Short-term equity investing (3 to 6 months) requires combining quarterly earnings momentum with clean technical breakouts.",
      "1. Sector Tailwinds: Look for sectors with strong domestic or export order books (such as Textiles, Consumer Electricals, and Organised Retail).",
      "2. Volume Confirmation: Institutional accumulation on rising volume is key before entering a swing trade.",
      "3. Strict Risk Management: Always size each short-term position responsibly and pair it with a long-term Core Mutual Fund portfolio."
    ]
  },
  {
    id: "bonds-vs-fds",
    tag: "BONDS & FDs",
    date: "4 Dec 2026",
    readTime: "4 min read",
    image: "assets/blog-bonds.svg",
    title: "8%+ AAA Corporate Bonds vs Small Finance Bank FDs in 2026",
    summary: "Where to park 1–5 year money safely after the RBI rate-hike cycle while maximizing post-tax yield.",
    content: [
      "With AAA-rated 2–5 year corporate bonds crossing 8% YTM and Small Finance Banks offering up to 8.60% on FDs, fixed-income investors have strong options.",
      "Bank FDs up to ₹5 lakh per depositor per bank are insured by DICGC, making them ideal for emergency funds and conservative capital.",
      "For larger fixed-income allocations, listed PSU and AAA corporate bonds (like PFC, REC, NABARD) offer predictable accrual without chasing risky AT-1 or low-rated paper."
    ]
  },
  {
    id: "pre-ipo-guide",
    tag: "PRE-IPO",
    date: "2 Dec 2026",
    readTime: "3 min read",
    image: "assets/blog-preipo.svg",
    title: "Pre-IPO & Unlisted Shares: Demat Delivery, Lock-In & Tax Rules",
    summary: "Everything Indian investors must check before buying or selling unlisted Pre-IPO shares.",
    content: [
      "Unlisted Pre-IPO shares (such as Haldiram Snacks or NSE) allow investors to participate before an IPO, but they carry liquidity and pricing risks.",
      "Always compare multiple broker quotes (spreads can be 10–30%), insist on direct NSDL/CDSL demat delivery, and factor in the mandatory 6-month post-IPO lock-in period.",
      "Treat Pre-IPO shares as a small satellite allocation (5–10% of portfolio) rather than a core holding."
    ]
  }
];
