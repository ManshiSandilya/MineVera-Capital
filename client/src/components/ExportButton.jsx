import React, { useState } from "react";

export function ExportButton({ companyName, disabled }) {
  const [exporting, setExporting] = useState(false);

  const handleExport = () => {
    setExporting(true);
    // Slight delay so button animates, then trigger print
    setTimeout(() => {
      window.print();
      setExporting(false);
    }, 300);
  };

  return (
    <button
      className="export-btn"
      onClick={handleExport}
      disabled={disabled || exporting}
      id="export-pdf-btn"
      title="Export full report as PDF"
    >
      {exporting ? (
        <><span className="animate-spin" style={{ display: "inline-block" }}>⚙️</span> Preparing...</>
      ) : (
        <><span>📄</span> Export PDF</>
      )}
    </button>
  );
}
