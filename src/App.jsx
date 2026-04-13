import { useState } from "react";

const PRIOR_YEARS = [
  { label: "2022/23", aa: 40000 },
  { label: "2023/24", aa: 60000 },
  { label: "2024/25", aa: 60000 },
];

function calcCorpTax(profit) {
  if (profit <= 0) return 0;
  if (profit <= 50000) return profit * 0.19;
  if (profit >= 250000) return profit * 0.25;
  return profit * 0.25 - (3 / 200) * (250000 - profit);
}

function fmt(n) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency", currency: "GBP", maximumFractionDigits: 0,
  }).format(Math.max(0, n));
}

const M = "ui-monospace, 'Cascadia Code', 'Source Code Pro', Menlo, Consolas, monospace";

const C = {
  bg: "#0d0d0d", card: "#141414", border: "#1e1e1e",
  text: "#f0ede8", muted: "#888",
  green: "#b8e88a", greenBg: "#0c1c08", greenBorder: "#1d3a10", greenMid: "#6aaa50",
  warn: "#e8a44a", red: "#e87070",
};

function NumInput({ label, value, min, max, step, onChange, warn, note }) {
  const s = step || 500;
  const dec = () => onChange(Math.max(min, value - s));
  const inc = () => onChange(Math.min(max, value + s));
  const btn = (onClick, ch) => (
    <button onClick={onClick} style={{
      width: 44, height: 44, borderRadius: 6, border: "1px solid #2a2a2a",
      background: "#1e1e1e", color: C.text, fontSize: 20, fontFamily: M,
      cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
      flexShrink: 0, userSelect: "none", WebkitUserSelect: "none",
    }}>{ch}</button>
  );
  return (
    <div style={{ marginBottom: 22 }}>
      <div style={{ fontSize: 11, color: C.muted, fontFamily: M, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {btn(dec, "−")}
        <input
          type="number" inputMode="numeric" value={value} min={min} max={max} step={s}
          onChange={e => { const v = Number(e.target.value); if (!isNaN(v)) onChange(Math.min(max, Math.max(min, v))); }}
          style={{
            flex: 1, height: 44, background: "#1e1e1e", border: "1px solid #2a2a2a",
            borderRadius: 6, color: C.text, fontSize: 18, fontWeight: 600,
            fontFamily: M, textAlign: "center", padding: "0 8px",
          }}
        />
        {btn(inc, "+")}
      </div>
      {note && !warn && <div style={{ marginTop: 6, fontSize: 11, color: "#777", fontFamily: M }}>{note}</div>}
      {warn && <div style={{ marginTop: 6, fontSize: 11, color: C.warn, fontFamily: M }}>⚠ {warn}</div>}
    </div>
  );
}

function Card({ children, style }) {
  return <div style={{ background: C.card, border: "1px solid " + C.border, borderRadius: 8, padding: "18px 16px 12px", marginBottom: 12, ...style }}>{children}</div>;
}

function SHead({ children }) {
  return <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", color: "#666", fontFamily: M, marginBottom: 16 }}>{children}</div>;
}

function LRow({ label, value, green, dim, large, indent }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: (indent ? "3px 0 3px 12px" : "8px 0"), borderBottom: (indent || dim) ? "none" : "1px solid #181818" }}>
      <span style={{ fontSize: indent ? 11 : 12, color: dim ? "#666" : green ? C.greenMid : "#888", fontFamily: M }}>{label}</span>
      <span style={{ fontSize: large ? 20 : indent ? 11 : 13, fontWeight: large ? 700 : 400, color: dim ? "#666" : green ? C.green : C.text, fontFamily: M }}>{value}</span>
    </div>
  );
}

function StatCard({ label, value, sub, green }) {
  return (
    <div style={{ background: green ? C.greenBg : C.card, border: "1px solid " + (green ? C.greenBorder : C.border), borderRadius: 8, padding: "14px 14px" }}>
      <div style={{ fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", color: green ? C.greenMid : "#666", fontFamily: M, marginBottom: 5 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 700, color: green ? C.green : C.text, fontFamily: M }}>{value}</div>
      {sub != null && <div style={{ fontSize: 10, color: green ? C.greenMid : "#777", fontFamily: M, marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

function TaxBand({ profit }) {
  if (profit <= 0) return <span style={{ fontSize: 10, color: "#666", fontFamily: M }}>no taxable profit</span>;
  if (profit <= 50000) return <span style={{ fontSize: 10, color: C.green, fontFamily: M }}>small profits · 19%</span>;
  if (profit < 250000) return <span style={{ fontSize: 10, color: C.warn, fontFamily: M }}>marginal relief · ~26.5% marginal</span>;
  return <span style={{ fontSize: 10, color: C.red, fontFamily: M }}>main rate · 25%</span>;
}

export default function App() {
  const [prior, setPrior] = useState([0, 0, 0]);
  const [grossProfit, setGrossProfit] = useState(120000);
  const [pension, setPension] = useState(40000);
  const [equipment, setEquipment] = useState(5000);
  const [warChest, setWarChest] = useState(20000);

  const carryFwd = PRIOR_YEARS.reduce((sum, { aa }, i) => sum + Math.max(0, aa - prior[i]), 0);
  const totalAllowance = 60000 + carryFwd;
  const pensionCapped = Math.min(pension, totalAllowance, grossProfit);
  const taxable = Math.max(0, grossProfit - pensionCapped - equipment);
  const ct = calcCorpTax(taxable);
  const baseline = calcCorpTax(grossProfit);
  const saved = baseline - ct;
  const net = grossProfit - ct - pensionCapped - equipment;
  const wc = Math.min(warChest, Math.max(0, net));
  const drawable = Math.max(0, net - wc);
  const effRate = taxable > 0 ? (ct / taxable) * 100 : 0;

  const pensionWarn =
    pension > totalAllowance ? `Exceeds total allowance of ${fmt(totalAllowance)}`
    : pension > grossProfit ? "Exceeds company profit — may fail the \'wholly & exclusively\' test"
    : null;

  // VAT Flat Rate Scheme
  const [vatOn, setVatOn] = useState(false);
  const [vatTurnover, setVatTurnover] = useState(120000);
  const [vatRate, setVatRate] = useState(14.5);
  const [vatFirstYear, setVatFirstYear] = useState(false);
  const [vatLimitedCost, setVatLimitedCost] = useState(false);
  const effectiveVatRate = vatLimitedCost ? 16.5 : vatFirstYear ? Math.max(0, vatRate - 1) : vatRate;
  const vatGross = vatTurnover * 1.2;
  const vatCharged = vatTurnover * 0.2;
  const vatPaid = vatGross * (effectiveVatRate / 100);
  const vatBenefit = vatCharged - vatPaid;
  const ctRate = taxable > 0 ? ct / taxable : 0.19;
  const vatBenefitAfterTax = Math.max(0, vatBenefit) * (1 - ctRate);

  function setPriorYear(i, val) {
    const next = [...prior];
    next[i] = Math.max(0, val);
    setPrior(next);
  }

  return (
    <div style={{ background: C.bg, padding: "28px 16px 72px" }}>
      <style>{`
        * { box-sizing: border-box; }
        input[type=number] { -moz-appearance: textfield; }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%; background: #f0ede8; border: 2px solid #0d0d0d; cursor: pointer; }
        input[type=range]::-moz-range-thumb { width: 14px; height: 14px; border-radius: 50%; background: #f0ede8; border: 2px solid #0d0d0d; cursor: pointer; }
      `}</style>

      <div style={{ maxWidth: 640, margin: "0 auto" }}>

        <div style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 10, color: "#555", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 10, fontFamily: M }}>Your Limited Company · Year end 31 May 2026</div>
          <div style={{ fontSize: 24, fontWeight: 600, color: C.text, letterSpacing: "-0.02em", fontFamily: M }}>Corp Tax Optimiser</div>
          <div style={{ fontSize: 11, color: "#666", marginTop: 6, fontFamily: M }}>FY 2025/26 · UK corp tax · pension carry-forward · AIA</div>
        </div>

        {/* STEP 1 */}
        <Card>
          <SHead>Step 1 — Pension carry-forward</SHead>
          <p style={{ fontSize: 11, color: "#777", margin: "0 0 16px", lineHeight: 1.8, fontFamily: M }}>
            Enter all contributions (employer + personal) paid in each prior year. Unused allowance carries forward, oldest first.
          </p>

          {/* Headers — tighter grid */}
          <div style={{ display: "grid", gridTemplateColumns: "60px 60px 1fr 60px", gap: "0 8px", marginBottom: 8 }}>
            {["Year", "Allow.", "Contributed", "Unused"].map(h => (
              <div key={h} style={{ fontSize: 9, color: "#666", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: M }}>{h}</div>
            ))}
          </div>

          {/* Year rows */}
          {PRIOR_YEARS.map(({ label, aa }, i) => {
            const unused = Math.max(0, aa - prior[i]);
            const over = prior[i] > aa;
            return (
              <div key={label} style={{ display: "grid", gridTemplateColumns: "60px 60px 1fr 60px", gap: "0 8px", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontSize: 12, color: "#c0bdb8", fontFamily: M }}>{label}</div>
                <div style={{ fontSize: 12, color: "#777", fontFamily: M }}>{fmt(aa)}</div>
                <input
                  type="number" min={0} step={500} value={prior[i]}
                  onChange={e => setPriorYear(i, Number(e.target.value))}
                  style={{ width: "100%", background: "#1e1e1e", border: "1px solid " + (over ? C.red : "#252525"), borderRadius: 4, color: C.text, fontSize: 12, padding: "6px 8px", fontFamily: M }}
                />
                <div style={{ fontSize: 11, color: unused > 0 ? C.green : "#666", textAlign: "right", fontFamily: M }}>
                  {fmt(unused)}
                  {over && <div style={{ fontSize: 9, color: C.red }}>over</div>}
                </div>
              </div>
            );
          })}

          <div style={{ borderTop: "1px solid " + C.border, marginTop: 14, paddingTop: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div style={{ background: "#1e1e1e", borderRadius: 6, padding: "12px 14px" }}>
              <div style={{ fontSize: 9, color: "#666", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 5, fontFamily: M }}>Total carry-forward</div>
              <div style={{ fontSize: 20, fontWeight: 600, color: C.text, fontFamily: M }}>{fmt(carryFwd)}</div>
            </div>
            <div style={{ background: C.greenBg, border: "1px solid " + C.greenBorder, borderRadius: 6, padding: "12px 14px" }}>
              <div style={{ fontSize: 9, color: C.greenMid, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 5, fontFamily: M }}>Total allowance 2025/26</div>
              <div style={{ fontSize: 20, fontWeight: 600, color: C.green, fontFamily: M }}>{fmt(totalAllowance)}</div>
              <div style={{ fontSize: 10, color: C.greenMid, marginTop: 3, fontFamily: M }}>£60,000 + {fmt(carryFwd)} c/f</div>
            </div>
          </div>
        </Card>

        <div style={{ borderTop: "1px solid #181818", margin: "20px 0" }} />

        {/* STEP 2 */}
        <Card>
          <SHead>Step 2 — Corp tax planning</SHead>
          <NumInput label="Company profit (pre-deductions)" value={grossProfit} min={0} max={400000} step={1000} onChange={setGrossProfit} />
          <NumInput label={`Employer pension (limit: ${fmt(totalAllowance)})`} value={pension} min={0} max={Math.max(totalAllowance, pension)} step={500} onChange={setPension} warn={pensionWarn} note={`Total allowance: ${fmt(totalAllowance)}`} />
          <NumInput label="Equipment purchases (AIA 100%)" value={equipment} min={0} max={50000} step={500} onChange={setEquipment} />
          <NumInput label="War chest — retain in company" value={warChest} min={0} max={Math.max(0, net + wc)} step={1000} onChange={setWarChest} />
        </Card>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
          <StatCard label="Taxable profit" value={fmt(taxable)} sub={<TaxBand profit={taxable} />} />
          <StatCard label="Corp tax due" value={fmt(ct)} sub={`${effRate.toFixed(1)}% effective`} />
          <StatCard label="Tax saved" value={fmt(saved)} sub={`vs ${fmt(baseline)} baseline`} green />
          <StatCard label="Pension funded" value={fmt(pensionCapped)} sub="employer contribution" green />
        </div>

        <Card>
          <SHead>Breakdown</SHead>
          <LRow label="Gross profit" value={fmt(grossProfit)} />
          <LRow label="↳ Employer pension" value={`− ${fmt(pensionCapped)}`} indent dim />
          <LRow label="↳ Equipment (AIA)" value={`− ${fmt(equipment)}`} indent dim />
          <LRow label="Taxable profit" value={fmt(taxable)} />
          <LRow label="Corporation tax" value={`− ${fmt(ct)}`} />
          <LRow label="Tax saving vs baseline" value={fmt(saved)} green />
          <LRow label="Net cash (post-tax + deductions)" value={fmt(net)} />
          <LRow label="War chest retained" value={fmt(wc)} />
          <LRow label="Available to draw / distribute" value={fmt(drawable)} large green />
        </Card>

        <Card style={{ paddingBottom: 16 }}>
          <SHead>Rules & deadlines</SHead>
          {[
            ["Pension deadline", "Employer contribution must clear the company account before 31 May to be deductible this FY."],
            ["Carry-forward order", "Current year allowance (£60k) used first. Carry-forward applied oldest-first: 2022/23 → 2023/24 → 2024/25."],
            ["No NI on employer contributions", "Avoids employer and employee NI — far more efficient than equivalent salary."],
            ["AIA equipment", "100% first-year relief on qualifying plant & machinery — purchased and in use before year-end."],
            ["Wholly & exclusively", "Contributions must be commercially justifiable relative to your role and the company's profits."],
          ].map(([t, b]) => (
            <div key={t} style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, color: C.green, marginBottom: 3, fontFamily: M }}>{t}</div>
              <div style={{ fontSize: 11, color: "#777", lineHeight: 1.7, fontFamily: M }}>{b}</div>
            </div>
          ))}
        </Card>

        {/* VAT FLAT RATE TOGGLE */}
        <div style={{ borderTop: "1px solid #181818", margin: "20px 0" }} />
        <div
          onClick={() => setVatOn(v => !v)}
          style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", background: vatOn ? "#0c1c08" : "#141414", border: "1px solid " + (vatOn ? "#1d3a10" : "#1e1e1e"), borderRadius: 8, cursor: "pointer", marginBottom: 12, userSelect: "none" }}
        >
          <div>
            <div style={{ fontSize: 12, color: C.text, fontFamily: M, fontWeight: 600 }}>Flat Rate VAT Scheme</div>
            <div style={{ fontSize: 10, color: "#777", fontFamily: M, marginTop: 3 }}>Tap to {vatOn ? "hide" : "calculate your FRS benefit"}</div>
          </div>
          <div style={{ fontSize: 20, color: vatOn ? C.green : "#666" }}>{vatOn ? "−" : "+"}</div>
        </div>

        {vatOn && (
          <>
            <Card>
              <SHead>VAT — Flat Rate Scheme</SHead>
              <div style={{ fontSize: 11, color: "#777", fontFamily: M, marginBottom: 16, lineHeight: 1.8 }}>
                Under FRS you charge clients 20% VAT but pay HMRC a lower flat rate on your gross (VAT-inclusive) turnover. The difference is profit — but it is subject to corp tax.
              </div>

              <NumInput label="VAT-exclusive turnover (£)" value={vatTurnover} min={0} max={500000} step={1000} onChange={setVatTurnover} />

              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 11, color: C.muted, fontFamily: M, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>Your sector / flat rate</div>
                {[
                  ["IT / computer consultancy", 14.5],
                  ["Design services", 14.5],
                  ["Management consultancy", 14],
                  ["Advertising", 11],
                  ["Accountancy", 14.5],
                  ["Engineering / surveying", 14.5],
                ].map(([label, rate]) => (
                  <button key={label} onClick={() => { setVatRate(rate); setVatLimitedCost(false); }}
                    style={{ display: "block", width: "100%", textAlign: "left", padding: "10px 12px", marginBottom: 6, background: vatRate === rate && !vatLimitedCost ? "#1a3a10" : "#1e1e1e", border: "1px solid " + (vatRate === rate && !vatLimitedCost ? "#2a5a20" : "#252525"), borderRadius: 6, color: vatRate === rate && !vatLimitedCost ? C.green : C.muted, fontSize: 12, fontFamily: M, cursor: "pointer" }}>
                    {label} <span style={{ float: "right" }}>{rate}%</span>
                  </button>
                ))}
                <button onClick={() => setVatLimitedCost(true)}
                  style={{ display: "block", width: "100%", textAlign: "left", padding: "10px 12px", marginBottom: 6, background: vatLimitedCost ? "#2a1a00" : "#1e1e1e", border: "1px solid " + (vatLimitedCost ? "#4a3000" : "#252525"), borderRadius: 6, color: vatLimitedCost ? C.warn : C.muted, fontSize: 12, fontFamily: M, cursor: "pointer" }}>
                  Limited cost trader (goods &lt; 2% of turnover) <span style={{ float: "right" }}>16.5%</span>
                </button>
              </div>

              <div
                onClick={() => setVatFirstYear(v => !v)}
                style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: "#1e1e1e", border: "1px solid #252525", borderRadius: 6, cursor: "pointer", marginBottom: 4 }}
              >
                <div style={{ width: 18, height: 18, borderRadius: 4, border: "1px solid #3a3a3a", background: vatFirstYear ? C.greenBg : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {vatFirstYear && <span style={{ color: C.green, fontSize: 12 }}>✓</span>}
                </div>
                <span style={{ fontSize: 12, color: C.muted, fontFamily: M }}>First year of VAT registration (−1% discount)</span>
              </div>
            </Card>

            {vatLimitedCost && (
              <div style={{ background: "#1a1000", border: "1px solid #3a2800", borderRadius: 8, padding: "12px 14px", marginBottom: 12 }}>
                <div style={{ fontSize: 11, color: C.warn, fontFamily: M, fontWeight: 600, marginBottom: 4 }}>⚠ Limited cost trader warning</div>
                <div style={{ fontSize: 11, color: "#906040", fontFamily: M, lineHeight: 1.7 }}>
                  Most service businesses (design, consulting, tech) have minimal goods spend and are classed as limited cost traders at 16.5%. At this rate FRS rarely saves money — you may be better off on standard VAT. Check with your accountant before registering.
                </div>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
              <div style={{ background: C.card, border: "1px solid " + C.border, borderRadius: 8, padding: "14px 14px" }}>
                <div style={{ fontSize: 9, color: "#666", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: M, marginBottom: 5 }}>Flat rate used</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: vatLimitedCost ? C.warn : C.text, fontFamily: M }}>{effectiveVatRate}%</div>
                <div style={{ fontSize: 10, color: "#777", fontFamily: M, marginTop: 3 }}>{vatFirstYear && !vatLimitedCost ? "incl. first-year −1%" : "of gross (VAT-inc.) turnover"}</div>
              </div>
              <div style={{ background: vatBenefit > 0 ? C.greenBg : "#1a1000", border: "1px solid " + (vatBenefit > 0 ? C.greenBorder : "#3a2800"), borderRadius: 8, padding: "14px 14px" }}>
                <div style={{ fontSize: 9, color: vatBenefit > 0 ? C.greenMid : "#a07040", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: M, marginBottom: 5 }}>FRS benefit (gross)</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: vatBenefit > 0 ? C.green : C.warn, fontFamily: M }}>{fmt(Math.abs(vatBenefit))}</div>
                <div style={{ fontSize: 10, color: vatBenefit > 0 ? C.greenMid : "#a07040", fontFamily: M, marginTop: 3 }}>{vatBenefit >= 0 ? "you keep" : "you lose vs standard VAT"}</div>
              </div>
            </div>

            <Card>
              <SHead>VAT breakdown</SHead>
              <LRow label="VAT-exclusive turnover" value={fmt(vatTurnover)} />
              <LRow label="Gross (VAT-inc.) turnover" value={fmt(vatGross)} />
              <LRow label="VAT charged to clients (20%)" value={fmt(vatCharged)} />
              <LRow label={`VAT paid to HMRC (${effectiveVatRate}% of gross)`} value={`− ${fmt(vatPaid)}`} />
              <LRow label="FRS gross benefit" value={fmt(vatBenefit)} green={vatBenefit > 0} />
              <LRow label="Corp tax on FRS benefit" value={`− ${fmt(Math.max(0, vatBenefit) * ctRate)}`} />
              <LRow label="Net benefit after corp tax" value={fmt(vatBenefitAfterTax)} large green={vatBenefitAfterTax > 0} />
            </Card>
          </>
        )}

        <div style={{ fontSize: 10, color: "#1e1e1e", textAlign: "center", letterSpacing: "0.06em", fontFamily: M }}>
          ILLUSTRATIVE ONLY · NOT FINANCIAL OR TAX ADVICE · CONSULT YOUR ACCOUNTANT
        </div>
      </div>
    </div>
  );
}
