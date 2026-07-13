import React, { useEffect, useRef } from "react";

/**
 * TradingView lightweight chart widget embedded via iframe.
 * Falls back gracefully for private/unknown companies.
 */
export function StockChart({ companyName, symbol }) {
  const containerRef = useRef(null);
  const widgetRef    = useRef(null);

  // Try to guess a ticker symbol from company name if not provided
  const ticker = symbol || guessTicker(companyName);

  useEffect(() => {
    if (!ticker || !containerRef.current) return;
    if (widgetRef.current) return; // already mounted

    const script = document.createElement("script");
    script.src   = "https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js";
    script.type  = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      symbol:          ticker,
      width:           "100%",
      height:          "220",
      locale:          "en",
      dateRange:       "3M",
      colorTheme:      "dark",
      isTransparent:   true,
      autosize:        true,
      largeChartUrl:   "",
    });

    containerRef.current.appendChild(script);
    widgetRef.current = script;

    return () => {
      if (containerRef.current && widgetRef.current) {
        try { containerRef.current.removeChild(widgetRef.current); } catch {}
        widgetRef.current = null;
      }
    };
  }, [ticker]);

  if (!ticker) return null;

  return (
    <div className="card animate-fade-in-up" id="stock-chart-section">
      <div className="card-title">
        <span style={{
          background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.25)",
          borderRadius: 10, width: 32, height: 32,
          display: "inline-flex", alignItems: "center", justifyContent: "center",
        }}>📈</span>
        Live Price Chart
        <span style={{
          fontFamily: "var(--font-mono)", fontSize: "0.68rem",
          background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.25)",
          color: "var(--brand-cyan)", padding: "0.12rem 0.55rem", borderRadius: 99,
        }}>
          {ticker}
        </span>
      </div>
      <div
        ref={containerRef}
        className="tradingview-widget-container"
        style={{ minHeight: 220, borderRadius: 12, overflow: "hidden" }}
      />
      <p style={{
        fontFamily: "var(--font-mono)", fontSize: "0.62rem",
        color: "var(--text-muted)", marginTop: "0.5rem", textAlign: "right",
      }}>
        Powered by TradingView
      </p>
    </div>
  );
}

// Simple ticker lookup for common companies
function guessTicker(name) {
  if (!name) return null;
  const MAP = {
    nvidia: "NASDAQ:NVDA", apple: "NASDAQ:AAPL", tesla: "NASDAQ:TSLA",
    microsoft: "NASDAQ:MSFT", amazon: "NASDAQ:AMZN", meta: "NASDAQ:META",
    google: "NASDAQ:GOOGL", alphabet: "NASDAQ:GOOGL", netflix: "NASDAQ:NFLX",
    tcs: "BSE:TCS", "reliance industries": "BSE:RELIANCE", reliance: "BSE:RELIANCE",
    infosys: "BSE:INFY", wipro: "BSE:WIPRO", samsung: "KRX:005930",
    "berkshire hathaway": "NYSE:BRK.B", jpmorgan: "NYSE:JPM",
    "johnson & johnson": "NYSE:JNJ", visa: "NYSE:V", mastercard: "NYSE:MA",
    walmart: "NYSE:WMT", disney: "NYSE:DIS", intel: "NASDAQ:INTC",
    amd: "NASDAQ:AMD", salesforce: "NYSE:CRM", adobe: "NASDAQ:ADBE",
    uber: "NYSE:UBER", airbnb: "NASDAQ:ABNB", shopify: "NYSE:SHOP",
    palantir: "NYSE:PLTR", snowflake: "NYSE:SNOW", openai: null,
  };
  const key = name.toLowerCase().trim();
  // Try full name first, then first word
  return MAP[key] || MAP[key.split(" ")[0]] || null;
}
