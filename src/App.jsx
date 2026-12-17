import "./App.css";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { addOnPackages } from "./addOnPackages";

const TAX_A = 0.234956; // BUCD
const TAX_B = 0.420199; // ACF

const PACKAGES_API_URL = process.env.REACT_APP_PACKAGES_API_URL ||
  "https://backend-nameless-sea-7435.fly.dev/api/packages";

function readAmount(value) {
  const amount = value?.$numberDecimal ?? value;
  if (typeof amount === "number") return Number.isFinite(amount) ? amount : null;
  if (typeof amount !== "string" || !amount.trim()) return null;
  const parsed = Number(amount.trim().replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
}

function normalizePackage(pkg) {
  return {
    ...pkg,
    PKG: String(pkg.PKG ?? pkg.Packages ?? "").trim(),
    ACF: readAmount(pkg.ACF),
    BUCD: readAmount(pkg.BUCD),
    Rental: readAmount(pkg.RentalExcludeTax) ?? readAmount(pkg.Rental),
    Free_Dta_Bundle: pkg.Free_Dta_Bundle ?? pkg.Free_Data_Bundle,
  };
}

function calculatePackage(pkg) {
  const { ACF: acf, BUCD: bucd, Rental: rental } = pkg;
  if (acf === null || bucd === null) return null;
  const withoutTax = rental ?? (acf + bucd);
  const withTax = bucd * (1 + TAX_A) + acf * (1 + TAX_B);
  return { bucd, acf, withoutTax, withTax, taxValue: withTax - withoutTax };
}

const rentalFormat = new Intl.NumberFormat("en-LK", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const rateFormat = new Intl.NumberFormat("en-LK", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 20,
});

function displayValue(value, numberFormat) {
  const scalar = value?.$numberDecimal ?? value?.$numberLong ??
    value?.$numberInt ?? value?.$numberDouble ?? value;
  if (numberFormat) {
    const amount = readAmount(scalar);
    if (amount !== null) return numberFormat.format(amount);
  }
  if (typeof scalar === "boolean") return scalar ? "Yes" : "No";
  if (typeof scalar === "number" && Number.isFinite(scalar)) return String(scalar);
  if (typeof scalar === "string" && scalar.trim()) return scalar.trim();
  return "—";
}

const addOnColumns = [
  ["code", "Package Code"],
  ["data", "Anytime Data Bundle"],
  ["voice", "Voice Bundle"],
  ["sms", "SMS Bundle"],
  ["apps", "Special Apps"],
  ["acf", "ACF (Rs.)", rentalFormat],
  ["bucd", "BUCD (Rs.)", rentalFormat],
  ["withoutTax", "Price Without Tax (Rs.)", rentalFormat],
  ["withTax", "Price With Tax (Rs.)", rentalFormat],
  ["validity", "Validity"],
  ["availableAs", "Available As"],
];

function AddOnTable({ searchTerm }) {
  const query = searchTerm.trim().toLowerCase();
  const rows = addOnPackages.filter((pkg) => pkg.code.toLowerCase().includes(query));
  if (!rows.length) return <p role="status">No matching add-ons.</p>;

  return (
    <div className="package-table-scroll">
      <table className="addon-table">
        <thead>
          <tr>{addOnColumns.map(([key, label]) => <th key={key} scope="col">{label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((pkg) => (
            <tr key={pkg.code}>
              {addOnColumns.map(([key, , format]) => (
                <td key={key}>{displayValue(key === "availableAs" ? "Add-Ons" : pkg[key], format)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function App() {
  // ================= BACKEND DATA =================
  const [packages, setPackages] = useState([]);
  const [loadStatus, setLoadStatus] = useState("loading");
  const [refreshVersion, setRefreshVersion] = useState(0);

  // ================= SEARCH STATE =================
  const [searchTerm, setSearchTerm] = useState("");
  const [searchTab, setSearchTab] = useState("base");

  // ================= LEFT SIDE STATES =================
  const [packageCode, setPackageCode] = useState("");
  const [lookupCode, setLookupCode] = useState("");

  // ================= RIGHT SIDE STATES =================
  const [acfPercent, setAcfPercent] = useState("");
  const [bucdPercent, setBucdPercent] = useState("");
  const [inputType, setInputType] = useState("With Tax");
  const [price, setPrice] = useState("");
  const [rightResults, setRightResults] = useState({
    bucd: 0,
    acf: 0,
    withoutTax: 0,
    withTax: 0,
    taxValue: 0,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function fetchPackages() {
      try {
        const { data } = await axios.get(PACKAGES_API_URL, {
          signal: controller.signal,
          timeout: 15000,
        });

        if (!Array.isArray(data) || data.some((pkg) => !pkg || typeof pkg !== "object")) {
          throw new Error("The package API did not return an array of package records.");
        }

        if (controller.signal.aborted) return;
        setPackages(data.map(normalizePackage));
        setLoadStatus("ready");
      } catch {
        if (!controller.signal.aborted) setLoadStatus("error");
      }
    }

    fetchPackages();
    return () => controller.abort();
  }, [refreshVersion]);

  const filteredPackages = packages.filter((pkg) =>
    Object.values(pkg).join(" ").toLowerCase().includes(searchTerm.trim().toLowerCase())
  );
  const selectedPackage = lookupCode && packages.find(
    (pkg) => pkg.PKG.toUpperCase() === lookupCode
  );
  const leftResults = selectedPackage ? calculatePackage(selectedPackage) : null;

  const refreshPackages = () => {
    setLoadStatus("loading");
    setRefreshVersion((version) => version + 1);
  };

  // ================= RIGHT CALCULATION =================
  const handleRightCalculate = () => {
    let numPrice = parseFloat(price);
    let aPct = parseFloat(acfPercent) / 100;
    let bPct = parseFloat(bucdPercent) / 100;

    if (isNaN(numPrice) || numPrice <= 0) {
      alert("Enter a valid price!");
      return;
    }

    let bucd = 0,
      acf = 0,
      withTaxPrice = 0,
      withoutTaxPrice = 0;

    if (inputType === "With Tax") {
      withTaxPrice = numPrice;
      bucd = (withTaxPrice * bPct) / (1 + TAX_A);
      acf = (withTaxPrice * aPct) / (1 + TAX_B);
    } else {
      bucd = numPrice * bPct;
      acf = numPrice * aPct;
      withTaxPrice = bucd * (1 + TAX_A) + acf * (1 + TAX_B);
    }

    withoutTaxPrice = bucd + acf;
    const taxValue = withTaxPrice - withoutTaxPrice;

    setRightResults({ bucd, acf, withoutTax: withoutTaxPrice, withTax: withTaxPrice, taxValue });
  };

  return (
    <div className="full-screen">
      <div className="background-image christmas-background" aria-hidden="true">
        <div className="winter-treeline" />
        <div className="snow-layer snow-layer-far" />
        <div className="snow-layer snow-layer-near" />
      </div>

      <div className="logo">NN.</div>

      <div className="main-container">
        {/* LEFT SIDE */}
        <div className="calculator-card">
          <h2>LOOKUP</h2>
          <label>Package Code</label>
          <input
            type="text"
            value={packageCode}
            onChange={(e) => {
              setPackageCode(e.target.value);
              setLookupCode("");
            }}
            placeholder="Enter package code"
          />
          <button
            disabled={!packageCode.trim() || loadStatus === "loading" ||
              (loadStatus === "error" && packages.length === 0)}
            onClick={() => setLookupCode(packageCode.trim().toUpperCase())}
          >
            View
          </button>

          {lookupCode && (
            <div className="results" aria-live="polite">
              {!selectedPackage && <p>Package code not found.</p>}
              {selectedPackage && (
                <>
                  {leftResults ? (
                    <>
                      <p>BUCD: {leftResults.bucd.toFixed(2)}</p>
                      <p>ACF: {leftResults.acf.toFixed(2)}</p>
                      <p>Without Tax: {leftResults.withoutTax.toFixed(2)}</p>
                      <p>With Tax: {leftResults.withTax.toFixed(2)}</p>
                      <p>Tax Value: {leftResults.taxValue.toFixed(2)}</p>
                    </>
                  ) : (
                    <p>Tax calculation requires numeric ACF and BUCD values.</p>
                  )}
                  <p>Decision: {selectedPackage.Decision ?? "-"}</p>
                  <p>Type: {selectedPackage.Type ?? "-"}</p>
                  <p>TRC Approval: {selectedPackage.TRC_Approval ?? "-"}</p>
                  <p>Available New Activation: {selectedPackage.Available_New_Activation ?? "-"}</p>
                  <p>Free Voice Bundle: {selectedPackage.Free_Voice_Bundle ?? "-"}</p>
                  <p>Free SMS Bundle: {selectedPackage.Free_SMS_Bundle ?? "-"}</p>
                  <p>Free Data Bundle: {selectedPackage.Free_Dta_Bundle ?? "-"}</p>
                  <p>PCRF: {selectedPackage.PCRF ?? "-"}</p>
                  <p>Voice Rate M2M: {selectedPackage.Voice_Rate_M2M ?? "-"}</p>
                  <p>Voice Rate M2O: {selectedPackage.Voice_Rate_M2O ?? "-"}</p>
                  <p>SMS Rate M2O: {selectedPackage.SMS_Rate_M2O ?? "-"}</p>
                  <p>MMS Rate: {selectedPackage.MMS_Rate ?? "-"}</p>
                  <p>Data Rate: {selectedPackage.Data_Rate ?? "-"}</p>
                  <p>Deposit: {selectedPackage.Deposit ?? "-"}</p>
                </>
              )}
            </div>
          )}
        </div>

        {/* RIGHT SIDE */}
        <div className="calculator-card">
          <h2>TAXCAL</h2>
          <label>Voice Quota%:</label>
          <input
            type="number"
            value={acfPercent}
            onChange={(e) => setAcfPercent(e.target.value)}
            placeholder="Enter ACF %"
          />
          <label>Data Quota%:</label>
          <input
            type="number"
            value={bucdPercent}
            onChange={(e) => setBucdPercent(e.target.value)}
            placeholder="Enter BUCD %"
          />
          <label>Input Type:</label>
          <select
            value={inputType}
            onChange={(e) => setInputType(e.target.value)}
          >
            <option>With Tax</option>
            <option>Without Tax</option>
          </select>
          <label>Package Price (Rs):</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Enter price"
          />
          <button onClick={handleRightCalculate}>Calculate</button>

          <div className="results">
            <p>BUCD: {rightResults.bucd.toFixed(2)}</p>
            <p>ACF: {rightResults.acf.toFixed(2)}</p>
            <p>Without Tax: {rightResults.withoutTax.toFixed(2)}</p>
            <p>With Tax: {rightResults.withTax.toFixed(2)}</p>
            <p>Tax Value: {rightResults.taxValue.toFixed(2)}</p>
          </div>
        </div>

        {/* SEARCH CARD */}
        <div className="calculator-card search-card">
          <h2>SEARCH DETAILS</h2>
          <div className="package-tabs" role="tablist" aria-label="Package categories">
            {[["base", "Base Packages"], ["addons", "Add-ons"]].map(([tab, label]) => (
              <button
                key={tab}
                id={`package-tab-${tab}`}
                type="button"
                role="tab"
                tabIndex={searchTab === tab ? 0 : -1}
                aria-selected={searchTab === tab}
                aria-controls={`package-panel-${tab}`}
                onClick={() => setSearchTab(tab)}
                onKeyDown={(event) => {
                  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                  event.preventDefault();
                  const next = event.key === "Home" ? "base" : event.key === "End" ? "addons" :
                    tab === "base" ? "addons" : "base";
                  setSearchTab(next);
                  document.getElementById(`package-tab-${next}`).focus();
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <input
            type="search"
            aria-label="Search packages"
            placeholder="Search packages"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ padding: "10px", width: "100%", marginBottom: "15px", fontSize: "16px" }}
          />
          <div id="package-panel-base" role="tabpanel" aria-labelledby="package-tab-base" hidden={searchTab !== "base"}>
            <button onClick={refreshPackages} disabled={loadStatus === "loading"}>
              Refresh packages
            </button>
            {loadStatus === "loading" && <p role="status">Loading packages…</p>}
            {loadStatus === "error" && (
              <p role="alert">
                {packages.length
                  ? "Could not refresh packages. Showing the last loaded data."
                  : "Could not load packages. Try refreshing."}
              </p>
            )}
            {loadStatus === "ready" && filteredPackages.length === 0 && (
              <p role="status">{packages.length ? "No matching packages." : "No packages available."}</p>
            )}
            <div style={{ overflowX: "auto" }}>
              <table border="1" cellPadding="6" cellSpacing="0" style={{ width: "100%", fontSize: "14px" }}>
                <thead>
                  <tr>
                    <th>PKG</th>
                    <th>Decision</th>
                    <th>Type</th>
                    <th>TRC Approval</th>
                    <th>Available New Activation</th>
                    <th>ACF</th>
                    <th>BUCD</th>
                    <th>Rental (excl. tax)</th>
                    <th>Rental (with tax)</th>
                    <th>Voice Rate M2M</th>
                    <th>Voice Rate M2O</th>
                    <th>SMS Rate M2O</th>
                    <th>MMS Rate</th>
                    <th>Data Rate</th>
                    <th>Free Voice Bundle</th>
                    <th>Free SMS Bundle</th>
                    <th>Free Data Bundle</th>
                    <th>PCRF</th>
                    <th>Deposit</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPackages.map((pkg) => {
                    const totals = calculatePackage(pkg);
                    return (
                      <tr key={pkg._id?.$oid ?? pkg._id ?? pkg.PKG}>
                        <td>{displayValue(pkg.PKG)}</td>
                        <td>{displayValue(pkg.Decision)}</td>
                        <td>{displayValue(pkg.Type)}</td>
                        <td>{displayValue(pkg.TRC_Approval)}</td>
                        <td>{displayValue(pkg.Available_New_Activation)}</td>
                        <td>{displayValue(pkg.ACF, rentalFormat)}</td>
                        <td>{displayValue(pkg.BUCD, rentalFormat)}</td>
                        <td>{displayValue(totals?.withoutTax ?? pkg.Rental, rentalFormat)}</td>
                        <td>{displayValue(totals?.withTax, rentalFormat)}</td>
                        <td>{displayValue(pkg.Voice_Rate_M2M, rateFormat)}</td>
                        <td>{displayValue(pkg.Voice_Rate_M2O, rateFormat)}</td>
                        <td>{displayValue(pkg.SMS_Rate_M2O, rateFormat)}</td>
                        <td>{displayValue(pkg.MMS_Rate, rateFormat)}</td>
                        <td>{displayValue(pkg.Data_Rate, rateFormat)}</td>
                        <td>{displayValue(pkg.Free_Voice_Bundle)}</td>
                        <td>{displayValue(pkg.Free_SMS_Bundle)}</td>
                        <td>{displayValue(pkg.Free_Dta_Bundle)}</td>
                        <td>{displayValue(pkg.PCRF)}</td>
                        <td>{displayValue(pkg.Deposit, rentalFormat)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          <div id="package-panel-addons" role="tabpanel" aria-labelledby="package-tab-addons" hidden={searchTab !== "addons"}>
            <AddOnTable searchTerm={searchTerm} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
