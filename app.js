import { SHORT_TERM_TRACK_RECORD, SUBSCRIPTION_PLANS, ADVISORY_CATEGORIES, MARKET_ARTICLES } from "./data.js";

const PLAN_RANK = { free: 0, starter: 1 };
let currentPlan = localStorage.getItem("niveshpulse_plan") || "free";
if (currentPlan !== "free" && currentPlan !== "starter") currentPlan = "starter";
let activeCategory = "mutualfunds";
let pendingCheckoutPlan = "starter";
let pendingProfileData = null;
let activeCalc = "sip";

const formatINR = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

const CALC_CONFIG = {
  sip: { label1: "Monthly SIP", min1: 1000, max1: 200000, step1: 1000, val1: 10000, label2: "Expected Return (p.a.)", val2: 14, label3: "Time Period", val3: 10, extra: false },
  lumpsum: { label1: "One-Time Investment", min1: 25000, max1: 5000000, step1: 25000, val1: 500000, label2: "Expected Return (p.a.)", val2: 12, label3: "Time Period", val3: 10, extra: false },
  fd: { label1: "FD / Bond Principal", min1: 25000, max1: 5000000, step1: 25000, val1: 500000, label2: "Interest / Yield (p.a.)", val2: 8.2, label3: "Tenure (Years)", val3: 5, extra: false },
  swp: { label1: "Total Corpus", min1: 500000, max1: 20000000, step1: 100000, val1: 5000000, label2: "Expected Return (p.a.)", val2: 9, label3: "Withdrawal Period", val3: 15, extra: true },
  goal: { label1: "Target Goal Amount", min1: 500000, max1: 50000000, step1: 500000, val1: 10000000, label2: "Expected Return (p.a.)", val2: 12, label3: "Years to Goal", val3: 10, extra: false }
};

function setupCalcTab(type) {
  activeCalc = type;
  const cfg = CALC_CONFIG[type];
  const r1 = document.getElementById("cRange1");
  const r2 = document.getElementById("cRange2");
  const r3 = document.getElementById("cRange3");

  document.getElementById("cLabel1").textContent = cfg.label1;
  r1.min = cfg.min1; r1.max = cfg.max1; r1.step = cfg.step1; r1.value = cfg.val1;

  document.getElementById("cLabel2").textContent = cfg.label2;
  r2.min = type === "fd" ? 5 : 6; r2.max = type === "fd" ? 13 : 24; r2.step = 0.2; r2.value = cfg.val2;

  document.getElementById("cLabel3").textContent = cfg.label3;
  r3.min = 1; r3.max = 30; r3.step = 1; r3.value = cfg.val3;

  document.getElementById("cFieldExtra").classList.toggle("hidden", !cfg.extra);
  computeCalc();
}

function computeCalc() {
  const v1 = Number(document.getElementById("cRange1").value);
  const v2 = Number(document.getElementById("cRange2").value);
  const v3 = Number(document.getElementById("cRange3").value);
  const vExtra = Number(document.getElementById("cRangeExtra").value);

  document.getElementById("cVal1").textContent = formatINR(v1);
  document.getElementById("cVal2").textContent = `${v2}%`;
  document.getElementById("cVal3").textContent = `${v3} Years`;
  document.getElementById("cValExtra").textContent = formatINR(vExtra);

  let out1 = 0, out2 = 0, out3 = 0;
  let l1 = "Invested Amount", l2 = "Est. Returns", l3 = "Total Value";

  if (activeCalc === "sip") {
    const m = v3 * 12, mr = v2 / 12 / 100;
    out1 = v1 * m;
    out3 = v1 * (((Math.pow(1 + mr, m) - 1) / mr) * (1 + mr));
    out2 = Math.max(0, out3 - out1);
  } else if (activeCalc === "lumpsum") {
    out1 = v1;
    out3 = v1 * Math.pow(1 + v2 / 100, v3);
    out2 = Math.max(0, out3 - out1);
  } else if (activeCalc === "fd") {
    l1 = "Principal"; l2 = "Interest Earned"; l3 = "Maturity Value";
    out1 = v1;
    out3 = v1 * Math.pow(1 + v2 / 400, 4 * v3); // Quarterly compounding
    out2 = Math.max(0, out3 - out1);
  } else if (activeCalc === "swp") {
    l1 = "Initial Corpus"; l2 = "Total Withdrawn"; l3 = "Final Balance";
    const m = v3 * 12, mr = v2 / 12 / 100;
    let bal = v1;
    for (let i = 0; i < m; i++) {
      bal = bal * (1 + mr) - vExtra;
      if (bal < 0) { bal = 0; break; }
    }
    out1 = v1;
    out2 = vExtra * m;
    out3 = bal;
  } else if (activeCalc === "goal") {
    l1 = "Required Monthly SIP"; l2 = "Total You Invest"; l3 = "Target Goal";
    const m = v3 * 12, mr = v2 / 12 / 100;
    const reqSip = v1 / (((Math.pow(1 + mr, m) - 1) / mr) * (1 + mr));
    out1 = reqSip;
    out2 = reqSip * m;
    out3 = v1;
  }

  document.getElementById("rLabel1").textContent = l1;
  document.getElementById("rLabel2").textContent = l2;
  document.getElementById("rLabel3").textContent = l3;
  document.getElementById("rVal1").textContent = formatINR(out1);
  document.getElementById("rVal2").textContent = formatINR(out2);
  document.getElementById("rVal3").textContent = formatINR(out3);

  const barPct = out3 > 0 ? Math.min(100, Math.max(5, Math.round((out1 / out3) * 100))) : 50;
  document.getElementById("cBar1").style.width = `${barPct}%`;
  document.getElementById("cBar2").style.width = `${100 - barPct}%`;

  const gainPct = Math.max(0, 100 - barPct);
  const circumference = 289;
  document.getElementById("donutArc").style.strokeDashoffset = circumference - (circumference * gainPct) / 100;
  document.getElementById("donutPct").textContent = `${gainPct}%`;

  renderCalcSuggestions(v1, v2, v3);
}

function renderCalcSuggestions(amount, rate, years) {
  const box = document.getElementById("calcSuggestions");
  if (!box) return;

  // Gate AI Fund Suggestions behind paid plan (₹49 Starter or ₹99 Wealth Creation)
  if (currentPlan === "free") {
    box.innerHTML = `
      <div class="ai-locked-box">
        <div>
          <h4>🔒 AI Fund &amp; Asset Suggestions Locked</h4>
          <p>Buy the <strong>₹49 Starter Advisor</strong> plan to unlock personalized AI picks for your ${formatINR(amount)} (${years}Y @ ${rate}%) goal.</p>
        </div>
        <button id="unlockCalcAiBtn" class="btn btn-primary btn-sm">Buy ₹49 Plan to Unlock AI →</button>
      </div>
    `;
    document.getElementById("unlockCalcAiBtn").addEventListener("click", () => startPlanFlow("starter"));
    return;
  }

  let items = [];
  let aiAnalysis = "";
  const savedAdvice = localStorage.getItem("niveshpulse_advice");
  const riskLabel = savedAdvice ? JSON.parse(savedAdvice).data.risk : "Moderate";

  if (activeCalc === "fd") {
    aiAnalysis = `For <strong>${formatINR(amount)}</strong> over <strong>${years} years</strong> at <strong>${rate}%</strong> (${riskLabel} profile), split deposits across DICGC-insured SFB FDs (≤₹5L per bank) and AAA PSU Bonds to maximize safety and yield.`;
    items = [
      { name: "Suryoday Small Finance Bank FD", type: "Bank FD (DICGC ₹5L)", ret: "Up to 8.60% p.a." },
      { name: "PFC / REC AAA PSU Bonds", type: "Core Debt · 3–5Y", ret: "7.5% – 8.5% YTM" },
      { name: "2–5 Yr AAA Corporate NCDs", type: "Listed NCD", ret: "8.0% – 8.5% YTM" }
    ];
  } else if (activeCalc === "swp") {
    aiAnalysis = `To sustain monthly SWP from a <strong>${formatINR(amount)}</strong> corpus for <strong>${years} years</strong> at ~<strong>${rate}%</strong>, pair a Balanced Advantage Fund with a low-volatility Corporate Bond bucket.`;
    items = [
      { name: "HDFC Balanced Advantage Fund", type: "Dynamic Hybrid", ret: "22.4% 5Y CAGR" },
      { name: "ICICI Pru Equity & Debt Fund", type: "Aggressive Hybrid", ret: "Steady Monthly SWP" },
      { name: "Kotak Corporate Bond Fund", type: "Low-Volatility Debt", ret: "7.5%–8.2% Stability" }
    ];
  } else if (rate >= 16) {
    aiAnalysis = `Targeting <strong>${rate}%</strong> over <strong>${years} years</strong> with <strong>${formatINR(amount)}</strong> requires high-growth equity. Since mid/small caps are volatile, stay invested for 5+ years and stagger lump sums.`;
    items = [
      { name: "Motilal Oswal Midcap Fund", type: "Mid Cap · 5+ Yrs", ret: "19.5% 5Y CAGR" },
      { name: "Invesco India Smallcap Fund", type: "Small Cap · 7+ Yrs", ret: "19.4% 5Y CAGR" },
      { name: "Nippon India Multi Cap", type: "Multi Cap · 5+ Yrs", ret: "25.9% 5Y CAGR" }
    ];
  } else if (rate >= 11) {
    aiAnalysis = `For a balanced <strong>${rate}%</strong> target over <strong>${years} years</strong> (${riskLabel} profile), a Core Large-Cap + Hybrid allocation keeps drawdowns lower while compounding steadily.`;
    items = [
      { name: "Nippon India Large Cap Fund", type: "Large Cap · 5+ Yrs", ret: "16%–25% 5Y CAGR" },
      { name: "HDFC Balanced Advantage Fund", type: "Hybrid · 3–5 Yrs", ret: "22.4% 5Y CAGR" },
      { name: "ICICI Pru NASDAQ 100 Index", type: "Offshore Tech", ret: "Global Growth" }
    ];
  } else {
    aiAnalysis = `For a conservative <strong>${rate}%</strong> target over <strong>${years} years</strong>, prioritize capital protection via AAA Corporate Bonds and DICGC-insured FDs.`;
    items = [
      { name: "HDFC Corporate Bond Fund", type: "AAA Debt · 3+ Yrs", ret: "7.5% – 8.2% YTM" },
      { name: "Suryoday Small Finance Bank FD", type: "DICGC Insured", ret: "Up to 8.60% p.a." },
      { name: "ICICI Pru Money Market Fund", type: "Short Term (3–12M)", ret: "Low Rate Risk" }
    ];
  }

  box.innerHTML = `
    <div class="ai-agent-bar">
      <div class="ai-agent-head">
        <span style="display:flex;align-items:center;gap:7px;"><span class="ai-dot"></span> MAKECAPITAL AI ADVISOR</span>
        <button id="fetchGeminiBtn" class="btn-ai-refresh">✨ Refresh AI</button>
      </div>
      <div id="aiAnalysisMsg" class="ai-agent-msg">${aiAnalysis}</div>
    </div>
    <div id="aiFundsGrid" class="calc-sug-grid">
      ${items.map((it) => `
        <div class="calc-sug-card">
          <strong>${it.name}</strong>
          <span>${it.type}</span>
          <em>${it.ret}</em>
        </div>
      `).join("")}
    </div>
    <form id="aiAskForm" class="ai-ask-row">
      <input type="text" id="aiAskInput" class="input" placeholder="Ask AI Advisor (e.g., stocks, MF, bonds, tax, or split ₹${Math.round(amount).toLocaleString("en-IN")})..." required />
      <button type="submit" id="aiAskBtn" class="btn btn-primary btn-sm">Ask AI</button>
    </form>
    <div id="aiReplyBox" class="ai-reply-box hidden"></div>
  `;

  async function runLiveAiFetch(silent = false) {
    const btn = document.getElementById("fetchGeminiBtn");
    const msgEl = document.getElementById("aiAnalysisMsg");
    const gridEl = document.getElementById("aiFundsGrid");
    if (!btn || !msgEl || !gridEl) return;
    btn.textContent = "Analyzing...";
    btn.disabled = true;
    try {
      const res = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ calcType: activeCalc, amount, rate, years, riskProfile: riskLabel })
      });
      const data = await res.json();
      if (!res.ok || !data.analysis) throw new Error(data.error || "API unavailable");
      msgEl.innerHTML = data.analysis;
      if (Array.isArray(data.funds)) {
        gridEl.innerHTML = data.funds.map((it) => `
          <div class="calc-sug-card">
            <strong>${it.name}</strong>
            <span>${it.type}</span>
            <em>${it.ret}</em>
          </div>
        `).join("");
      }
      if (!silent) showToast("AI recommendations updated!");
    } catch (err) {
      if (!silent) showToast("Showing curated AI picks.");
    } finally {
      if (btn) {
        btn.textContent = "✨ Refresh AI";
        btn.disabled = false;
      }
    }
  }

  document.getElementById("fetchGeminiBtn").addEventListener("click", () => runLiveAiFetch(false));

  // Auto-fetch live AI suggestions whenever calculator values settle
  clearTimeout(window._aiCalcTimer);
  window._aiCalcTimer = setTimeout(() => runLiveAiFetch(true), 650);

  document.getElementById("aiAskForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const q = document.getElementById("aiAskInput").value.trim();
    const replyEl = document.getElementById("aiReplyBox");
    const askBtn = document.getElementById("aiAskBtn");
    askBtn.textContent = "...";
    askBtn.disabled = true;
    replyEl.textContent = "Analyzing...";
    replyEl.classList.remove("hidden");

    try {
      const res = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ calcType: activeCalc, amount, rate, years, riskProfile: riskLabel, question: q })
      });
      const data = await res.json();
      if (!res.ok || !data.reply) throw new Error(data.error || "API unavailable");
      replyEl.textContent = "AI Advisor: " + data.reply;
    } catch (err) {
      const ql = q.toLowerCase();
      let ans = `Based on your ${activeCalc.toUpperCase()} (${formatINR(amount)}, ${years}Y @ ${rate}%), stick to 3–4 core funds above and review semi-annually.`;
      if (ql.includes("tax")) {
        ans = `Equity MFs (>1Y) qualify for 12.5% LTCG (₹1.25L/yr exempt). Bank FD & Bond interest is taxed at your income slab.`;
      } else if (ql.includes("risk") || ql.includes("safe")) {
        ans = `To reduce risk for ${years}Y, keep at least 30–40% in DICGC-insured SFB FDs (≤₹5L/bank) or AAA PSU Bonds, and stagger equity entries over 3–6 months.`;
      } else if (ql.includes("split") || ql.includes("allocat")) {
        ans = `Suggested split for ${formatINR(amount)}: 50% in ${items[0].name}, 30% in ${items[1].name}, and 20% in ${items[2].name}.`;
      }
      replyEl.textContent = "AI Advisor: " + ans;
    } finally {
      askBtn.textContent = "Ask AI";
      askBtn.disabled = false;
    }
  });
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 3200);
}

function hasAccess(minPlan) {
  return PLAN_RANK[currentPlan] >= PLAN_RANK[minPlan];
}

function updatePlanBadge() {
  const badge = document.getElementById("planStatusBadge");
  const labels = {
    free: "Free",
    starter: "₹49 ✓"
  };
  badge.textContent = labels[currentPlan] || "Free";
}

function renderPricing() {
  const grid = document.getElementById("pricingGrid");
  grid.innerHTML = SUBSCRIPTION_PLANS.map((plan) => {
    const isCurrent = currentPlan === plan.id;
    return `
      <div class="price-card ${plan.popular ? "popular" : ""}">
        ${plan.popular ? '<span class="popular-tag">POPULAR</span>' : ""}
        <h3>${plan.name}</h3>
        <div class="price-tagline">${plan.tagline}</div>
        <div class="price-amount">₹${plan.price} <span>/ month</span></div>
        <ul class="price-features">
          ${plan.features.map((f) => `<li>${f}</li>`).join("")}
        </ul>
        <button class="btn ${isCurrent ? "btn-active-plan" : plan.popular ? "btn-gold" : "btn-primary"} btn-full subscribe-btn" data-plan="${plan.id}">
          ${isCurrent ? "Active Plan ✓" : `Subscribe ₹${plan.price}/mo`}
        </button>
      </div>
    `;
  }).join("");

  document.querySelectorAll(".subscribe-btn").forEach((btn) => {
    btn.addEventListener("click", () => startPlanFlow(btn.dataset.plan));
  });
}

function renderCategoryTabs() {
  const container = document.getElementById("categoryTabs");
  container.innerHTML = Object.entries(ADVISORY_CATEGORIES)
    .map(
      ([key, cat]) => `
      <button class="cat-tab ${key === activeCategory ? "active" : ""}" data-cat="${key}">
        ${cat.label}
      </button>
    `
    )
    .join("");

  container.querySelectorAll(".cat-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeCategory = tab.dataset.cat;
      renderCategoryTabs();
      renderAdvisoryTable();
    });
  });
}

function renderAdvisoryTable() {
  const cat = ADVISORY_CATEGORIES[activeCategory];
  document.getElementById("panelTitle").textContent = cat.title;
  document.getElementById("panelSubtitle").textContent = cat.subtitle;

  const unlocked = hasAccess(cat.minPlan);
  const accessBadge = document.getElementById("panelAccessBadge");
  const planPrices = { starter: "₹49" };

  if (unlocked) {
    accessBadge.textContent = "Unlocked ✓";
    accessBadge.className = "access-pill unlocked";
  } else {
    accessBadge.textContent = `Requires ${planPrices[cat.minPlan]}/mo`;
    accessBadge.className = "access-pill locked";
  }

  const grid = document.getElementById("picksGrid");
  if (!grid) return;

  const box = document.getElementById("picksAiBox");
  if (box) {
    if (unlocked) {
      box.classList.remove("hidden");
      box.innerHTML = `
        <div class="ai-agent-bar" style="margin-bottom:14px;">
          <div class="ai-agent-head">
            <span style="display:flex;align-items:center;gap:7px;"><span class="ai-dot"></span> AI TOP PICK · ${cat.label.toUpperCase()}</span>
            <button id="picksAiBtn" class="btn-ai-refresh">✨ Get AI Pick</button>
          </div>
          <div id="picksAiMsg" class="ai-agent-msg">AI-selected top pick in ${cat.label} based on your active ₹49 plan &amp; risk profile.</div>
        </div>
      `;
      document.getElementById("picksAiBtn").addEventListener("click", async () => {
        const btn = document.getElementById("picksAiBtn");
        const msg = document.getElementById("picksAiMsg");
        btn.textContent = "Analyzing...";
        btn.disabled = true;
        try {
          const savedAdvice = localStorage.getItem("niveshpulse_advice");
          const risk = savedAdvice ? JSON.parse(savedAdvice).data.risk : "Moderate";
          const res = await fetch("/api/gemini", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              calcType: cat.label,
              amount: 25000,
              rate: 14,
              years: 5,
              riskProfile: risk,
              question: `Suggest the #1 best ${cat.label} option in India right now for a ${risk} investor and why in 2 short sentences.`
            })
          });
          const data = await res.json();
          if (!res.ok || !data.reply) throw new Error("API unavailable");
          msg.textContent = data.reply;
        } catch (err) {
          msg.textContent = `Top AI Pick in ${cat.label}: ${cat.rows[0].name} (${cat.rows[0].price} · ${cat.rows[0].call}).`;
        } finally {
          btn.textContent = "✨ Get AI Pick";
          btn.disabled = false;
        }
      });
    } else {
      box.classList.add("hidden");
    }
  }

  grid.innerHTML = `
    <div class="picks-header-row">
      <span>Instrument</span>
      <span>Price / Call</span>
    </div>
    ${cat.rows
      .map((item, idx) => {
        const isLocked = !unlocked && (activeCategory === "mutualfunds" ? idx >= 2 : true);
        return `
          <div class="pick-row ${isLocked ? "locked-card" : ""}">
            <div class="pick-left">
              <div class="comp-logo-wrap">
                <img src="https://www.google.com/s2/favicons?domain=${item.domain}&sz=128" alt="${item.name}" class="comp-logo-img" onerror="this.style.display='none';this.nextElementSibling.style.display='grid';" />
                <div class="comp-logo" style="display:none;background:${item.color};">${item.logo}</div>
              </div>
              <div class="pick-info">
                <strong>${item.name}</strong>
                <span>${item.ticker}</span>
              </div>
            </div>
            <div class="pick-right">
              <span class="pick-price">${item.price}</span>
              <span class="pick-action">${item.call} · ${item.sub}</span>
            </div>
          </div>
        `;
      })
      .join("")}
  `;

  const paywall = document.getElementById("paywallBanner");
  if (!unlocked) {
    paywall.classList.remove("hidden");
    const planObj = SUBSCRIPTION_PLANS.find((p) => p.id === cat.minPlan);
    document.getElementById("paywallTitle").textContent =
      activeCategory === "mutualfunds"
        ? "2 Free Mutual Funds Unlocked — Unlock All Picks"
        : `Unlock all ${cat.label} picks`;
    document.getElementById("paywallDesc").textContent = `Included in ${planObj.name} (₹${planObj.price}/month).`;
    const btn = document.getElementById("paywallBtn");
    btn.textContent = `Unlock @ ₹${planObj.price}/mo`;
    btn.onclick = () => startPlanFlow(cat.minPlan);
  } else {
    paywall.classList.add("hidden");
  }
}

function startPlanFlow(planId) {
  pendingCheckoutPlan = planId;
  openAdvisorModal(false); // Step 1: Select Risk Profile BEFORE payment
}

function openCheckout(planId) {
  pendingCheckoutPlan = planId;
  const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId);
  if (!plan) return;
  document.getElementById("modalPlanName").textContent = plan.name;
  document.getElementById("modalPlanPrice").textContent = `₹${plan.price} / month`;
  document.getElementById("confirmPayBtn").textContent = `Pay ₹${plan.price} to View Advisory Reports →`;
  if (pendingProfileData) {
    document.getElementById("payRiskSummary").textContent = `Risk Profile: ${pendingProfileData.risk} · Goal: ${pendingProfileData.goal}`;
  }
  document.getElementById("checkoutModal").classList.remove("hidden");
}

function closeCheckout() {
  document.getElementById("checkoutModal").classList.add("hidden");
}

function openAdvisorModal(showReportDirectly = false) {
  document.getElementById("advisorModal").classList.remove("hidden");
  document.getElementById("advisorForm").classList.toggle("hidden", showReportDirectly);
  document.getElementById("advisorReport").classList.toggle("hidden", !showReportDirectly);
}

function generateRecommendation(data) {
  const surplus = Math.max(0, data.income - data.expenses);
  const savingsRate = data.income > 0 ? Math.round((surplus / data.income) * 100) : 0;
  const targetEmergency = data.expenses * 6;

  let strategyName = "Balanced Core + Satellite";
  let allocation = [];
  let picks = [];

  if (data.horizon === "<1" || data.horizon === "1-3" || data.risk === "Conservative" || data.goal === "Monthly Income") {
    strategyName = "Capital Safety & Regular Income Plan";
    allocation = ["60% Bank FDs / Short-Term Debt", "30% AAA Corporate Bonds", "10% Balanced Advantage / Gold"];
    picks = [
      ["Suryoday SFB FD (DICGC ₹5L limit)", "Up to 8.60% p.a."],
      ["PFC / REC AAA Corporate Bonds", "7.5% – 8.5% YTM"],
      ["HDFC Balanced Advantage Fund", "Low-volatility growth"]
    ];
  } else if (data.risk === "Aggressive" && data.horizon === "5+") {
    strategyName = "High-Growth Wealth Compounder";
    allocation = ["40% Large / Flexi Cap MF", "35% Mid & Small Cap MF + Stocks", "15% AAA Bonds / FD", "10% Pre-IPO / Gold"];
    picks = [
      ["Nippon India Large Cap + HDFC/ICICI Bank", "Core Equity (40%)"],
      ["Motilal Oswal Midcap + Invesco Smallcap", "SIP Growth (35%)"],
      ["2–5 Yr AAA Corporate Bonds", "8.0%+ Stability (15%)"]
    ];
    if (data.lumpsum >= 200000) {
      picks.push(["Pre-IPO / Unlisted Satellite (Haldiram / NSE)", "Max 10% of Lumpsum"]);
    }
  } else {
    strategyName = "Balanced Wealth Builder (3–5+ Years)";
    allocation = ["50% Large & Flexi Cap MF", "20% Mid Cap MF / Stocks", "20% AAA Bonds & SFB FDs", "10% Gold / Hybrid"];
    picks = [
      ["Nippon India Large Cap + HDFC Balanced Advantage", "Core (50%)"],
      ["Motilal Oswal Midcap", "Growth SIP (20%)"],
      ["Suryoday SFB FD / PFC AAA Bond", "7.5% – 8.6% Fixed (20%)"]
    ];
  }

  const allocColors = ["#001E5A", "#3263B0", "#0E8A5D", "#C99738"];
  let html = `
    <div class="rep-hero">
      <div class="rep-hero-meta">${data.profession} · Goal: <strong>${data.goal}</strong> (${data.horizon} yrs) · Risk: <strong>${data.risk}</strong></div>
      <div class="rep-kpis">
        <div class="rep-kpi"><span>Monthly Surplus</span><strong>${formatINR(surplus)}/mo</strong></div>
        <div class="rep-kpi"><span>Savings Rate</span><strong>${savingsRate}%</strong></div>
        <div class="rep-kpi"><span>Planned SIP</span><strong>${formatINR(data.sip)}/mo</strong></div>
      </div>
    </div>
  `;

  if (data.emergency === "no") {
    html += `
      <div class="rep-alert">
        <strong>Priority #1 — Emergency Fund First:</strong> Before locking money into equity, build a 6-month buffer of <strong>${formatINR(targetEmergency)}</strong> in liquid Money Market funds or DICGC-insured Bank FDs.
      </div>
    `;
  } else if (data.sip > surplus && surplus > 0) {
    html += `
      <div class="rep-alert">
        <strong>Cashflow Tip:</strong> Your planned SIP (${formatINR(data.sip)}) is higher than your monthly surplus (${formatINR(surplus)}). Consider starting with <strong>${formatINR(Math.round(surplus * 0.8))}</strong>/mo so expenses stay comfortable.
      </div>
    `;
  }

  html += `
    <div class="rep-box">
      <strong>Recommended Allocation Split</strong>
      <div class="alloc-bar">
        ${allocation.map((a, i) => {
          const pct = parseInt(a, 10) || 25;
          return `<div style="width:${pct}%;background:${allocColors[i % allocColors.length]};"></div>`;
        }).join("")}
      </div>
      <div class="alloc-chips">
        ${allocation.map((a, i) => `<span class="alloc-chip" style="border-left:3px solid ${allocColors[i % allocColors.length]};">${a}</span>`).join("")}
      </div>
    </div>
    <div class="rep-box">
      <strong>Actionable Picks For You</strong>
      <ul class="rep-picks">
        ${picks.map(([name, note]) => `<li><span>${name}</span><strong>${note}</strong></li>`).join("")}
      </ul>
    </div>
  `;

  document.getElementById("repTitle").textContent = strategyName;
  document.getElementById("repBody").innerHTML = html;
  localStorage.setItem("niveshpulse_advice", JSON.stringify({ data, html, strategyName }));
  document.getElementById("myAdviceBtn").classList.remove("hidden");
  openAdvisorModal(true);
}

function renderTrackRecord() {
  const grid = document.getElementById("trackGrid");
  if (!grid) return;
  grid.innerHTML = SHORT_TERM_TRACK_RECORD.map(
    (s) => `
    <div class="track-card">
      <div class="track-top">
        <div style="display:flex;align-items:center;gap:8px;">
          <div class="comp-logo-wrap" style="width:28px;height:28px;border-radius:7px;padding:3px;">
            <img src="https://www.google.com/s2/favicons?domain=${s.domain}&sz=64" alt="${s.name}" class="comp-logo-img" onerror="this.style.display='none';this.nextElementSibling.style.display='grid';" />
            <span class="comp-logo" style="display:none;width:28px;height:28px;font-size:10px;border-radius:7px;background:${s.color};">${s.ticker.slice(0, 2)}</span>
          </div>
          <span class="track-sector">${s.sector}</span>
        </div>
        <svg width="36" height="16" viewBox="0 0 36 16" fill="none" aria-hidden="true">
          <path d="M2 13L11 9L19 11L27 4L34 2" stroke="#0E8A5D" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <strong>${s.name}</strong>
      <div class="track-prices">
        <span>${s.entry} → <b>${s.exit}</b></span>
      </div>
      <div class="track-bottom">
        <span class="track-horizon">${s.horizon}</span>
        <span class="track-gain">${s.gain}</span>
      </div>
    </div>
  `
  ).join("");
}

function renderBlog() {
  const grid = document.getElementById("blogGrid");
  if (!grid) return;
  grid.innerHTML = MARKET_ARTICLES.map(
    (art) => `
    <article class="blog-card">
      <img src="${art.image}" alt="${art.title}" class="blog-img" loading="lazy" />
      <div class="blog-content">
        <div class="blog-meta">${art.tag} · ${art.date} · ${art.readTime}</div>
        <h3>${art.title}</h3>
        <p>${art.summary}</p>
        <button class="btn btn-outline btn-sm read-art-btn" data-id="${art.id}">Read Article →</button>
      </div>
    </article>
  `
  ).join("");

  grid.querySelectorAll(".read-art-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const art = MARKET_ARTICLES.find((a) => a.id === btn.dataset.id);
      if (!art) return;
      document.getElementById("artImg").src = art.image;
      document.getElementById("artImg").alt = art.title;
      document.getElementById("artTag").textContent = art.tag;
      document.getElementById("artTitle").textContent = art.title;
      document.getElementById("artMeta").textContent = `${art.date} · ${art.readTime}`;
      document.getElementById("artBody").innerHTML = art.content.map((p) => `<p>${p}</p>`).join("");
      document.getElementById("articleModal").classList.remove("hidden");
    });
  });
}

function init() {
  const preloader = document.getElementById("preloader");
  if (preloader) {
    setTimeout(() => preloader.classList.add("hide"), 850);
  }

  updatePlanBadge();
  renderTrackRecord();
  renderBlog();
  renderPricing();
  renderCategoryTabs();
  renderAdvisoryTable();

  const savedAdvice = localStorage.getItem("niveshpulse_advice");
  if (savedAdvice) {
    const parsed = JSON.parse(savedAdvice);
    document.getElementById("repTitle").textContent = parsed.strategyName;
    document.getElementById("repBody").innerHTML = parsed.html;
    document.getElementById("myAdviceBtn").classList.remove("hidden");
  }

  document.getElementById("myAdviceBtn").addEventListener("click", () => {
    window.location.href = "report.html";
  });
  document.getElementById("closeModal").addEventListener("click", closeCheckout);
  document.querySelector("#checkoutModal .modal-backdrop").addEventListener("click", closeCheckout);

  document.getElementById("confirmPayBtn").addEventListener("click", () => {
    currentPlan = pendingCheckoutPlan;
    localStorage.setItem("niveshpulse_plan", currentPlan);
    updatePlanBadge();
    renderPricing();
    renderAdvisoryTable();
    computeCalc(); // Unlock AI Fund Suggestions in Calculator immediately!
    closeCheckout();
    showToast("Payment successful! Opening your advisory report...");
    if (pendingProfileData) {
      generateRecommendation(pendingProfileData);
    }
    window.location.href = "report.html";
  });

  document.getElementById("closeAdvisorModal").addEventListener("click", () => {
    document.getElementById("advisorModal").classList.add("hidden");
  });
  document.querySelector("#advisorModal .modal-backdrop").addEventListener("click", () => {
    document.getElementById("advisorModal").classList.add("hidden");
  });
  document.getElementById("editProfileBtn").addEventListener("click", () => openAdvisorModal(false));
  document.getElementById("doneReportBtn").addEventListener("click", () => {
    document.getElementById("advisorModal").classList.add("hidden");
    document.getElementById("picks").scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("advisorForm").addEventListener("submit", (e) => {
    e.preventDefault();
    pendingProfileData = {
      profession: document.getElementById("qProfession").value,
      income: Number(document.getElementById("qIncome").value),
      expenses: Number(document.getElementById("qExpenses").value),
      emergency: document.getElementById("qEmergency").value,
      sip: Number(document.getElementById("qSip").value),
      lumpsum: Number(document.getElementById("qLumpsum").value),
      goal: document.getElementById("qGoal").value,
      horizon: document.getElementById("qHorizon").value,
      risk: document.getElementById("qRisk").value
    };
    document.getElementById("advisorModal").classList.add("hidden");
    if (PLAN_RANK[currentPlan] >= PLAN_RANK[pendingCheckoutPlan]) {
      generateRecommendation(pendingProfileData);
    } else {
      openCheckout(pendingCheckoutPlan); // Step 2: Payment after Risk Profile
    }
  });

  document.getElementById("deskForm").addEventListener("submit", (e) => {
    e.preventDefault();
    document.getElementById("deskSuccess").classList.remove("hidden");
    showToast("Quote request sent! Our desk will contact you shortly.");
    e.target.reset();
  });

  document.getElementById("closeArticleModal").addEventListener("click", () => {
    document.getElementById("articleModal").classList.add("hidden");
  });
  document.querySelector("#articleModal .modal-backdrop").addEventListener("click", () => {
    document.getElementById("articleModal").classList.add("hidden");
  });
  document.getElementById("artCta").addEventListener("click", () => {
    document.getElementById("articleModal").classList.add("hidden");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCheckout();
      document.getElementById("advisorModal").classList.add("hidden");
      document.getElementById("articleModal").classList.add("hidden");
    }
  });

  // 5-in-1 Calculator init & events
  setupCalcTab("sip");
  document.querySelectorAll(".calc-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".calc-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      setupCalcTab(tab.dataset.calc);
    });
  });
  ["cRange1", "cRange2", "cRange3", "cRangeExtra"].forEach((id) => {
    document.getElementById(id).addEventListener("input", computeCalc);
  });

  // Mobile menu toggle
  const menuBtn = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  menuBtn.addEventListener("click", () => mobileNav.classList.toggle("hidden"));
  mobileNav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => mobileNav.classList.add("hidden"));
  });
}

document.addEventListener("DOMContentLoaded", init);
