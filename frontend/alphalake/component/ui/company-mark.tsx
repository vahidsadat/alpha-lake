const BRAND: Record<string, { bg: string; fg: string }> = {
  NVDA: { bg: "#76B900", fg: "#ffffff" },
  MSFT: { bg: "#0B1C33", fg: "#ffffff" },
  AAPL: { bg: "#2A2A2E", fg: "#F5F5F7" },
  AMZN: { bg: "#232F3E", fg: "#FF9900" },
  GOOGL: { bg: "#1A73E8", fg: "#ffffff" },
  META: { bg: "#0668E1", fg: "#ffffff" },
  TSLA: { bg: "#CC0000", fg: "#ffffff" },
  INTC: { bg: "#0071C5", fg: "#ffffff" },
  NFLX: { bg: "#E50914", fg: "#ffffff" },
  COST: { bg: "#E31837", fg: "#ffffff" },
  JPM: { bg: "#0B3D2E", fg: "#ffffff" },
  JNJ: { bg: "#D51900", fg: "#ffffff" },
  AVGO: { bg: "#CC092F", fg: "#ffffff" },
  AMD: { bg: "#ED1C24", fg: "#ffffff" },
  ASML: { bg: "#005EB8", fg: "#ffffff" },
  SAP: { bg: "#008FD3", fg: "#ffffff" },
};

function MicrosoftSquares() {
  return (
    <span className="grid grid-cols-2 gap-[1px]">
      <i className="block h-2 w-2 bg-[#F35325]" />
      <i className="block h-2 w-2 bg-[#81BC06]" />
      <i className="block h-2 w-2 bg-[#05A6F0]" />
      <i className="block h-2 w-2 bg-[#FFBA08]" />
    </span>
  );
}

export default function CompanyMark({
  ticker,
  size = 28,
}: {
  ticker: string;
  size?: number;
}) {
  const brand = BRAND[ticker] ?? { bg: "#123056", fg: "#ffffff" };
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-md font-bold leading-none"
      style={{ width: size, height: size, background: brand.bg, color: brand.fg, fontSize: size * 0.34 }}
      aria-hidden
    >
      {ticker === "MSFT" ? <MicrosoftSquares /> : ticker === "INTC" ? "in" : ticker.slice(0, 1)}
    </span>
  );
}
