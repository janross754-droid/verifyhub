"use client";

import { useState } from "react";

function money(value: number, currency: "GHS" | "NGN") {
  return new Intl.NumberFormat("en", { style: "currency", currency }).format(value);
}

export default function WalletMarketSwitcher({ ghanaBalance, nigeriaBalance }: { ghanaBalance: number; nigeriaBalance: number }) {
  const [market, setMarket] = useState<"GH" | "NG">("GH");
  const isGhana = market === "GH";

  return (
    <div className="wallet-market-switcher">
      <div className="wallet-market-tabs" role="group" aria-label="Choose wallet currency">
        <button type="button" className={isGhana ? "active" : ""} aria-pressed={isGhana} onClick={() => setMarket("GH")}>🇬🇭 Ghana · GHS</button>
        <button type="button" className={!isGhana ? "active" : ""} aria-pressed={!isGhana} onClick={() => setMarket("NG")}>🇳🇬 Nigeria · NGN</button>
      </div>
      <div className="wallet-selected-market">
        <span>{isGhana ? "GHANA WALLET" : "NIGERIA WALLET"}</span>
        <strong>{money(isGhana ? ghanaBalance : nigeriaBalance, isGhana ? "GHS" : "NGN")}</strong>
        <small>{isGhana ? "Ghana cedi (GHS)" : "Nigerian naira (NGN)"}</small>
      </div>
    </div>
  );
}
