import { CONDITIONS } from './checklistTemplates'
import { getUnitDisplayName } from './conditionHelpers'

/**
 * Generate printable HTML for an inspection report
 */
export function generateInspectionPrintHTML(options) {
  const {
    inspectionData,
    sections,
    tenant,
    property,
    unit,
    moveInInspection = null,
    comparisonSummary = null,
    preferences = {}
  } = options

  const isComparison = inspectionData.type === 'move-out' && moveInInspection

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getConditionLabel = (condition) => {
    return CONDITIONS[condition]?.label || condition || '-'
  }

  const getConditionColor = (condition) => {
    const colors = {
      E: '#10b981',
      G: '#3b82f6',
      F: '#f59e0b',
      P: '#ef4444',
      NA: '#6b7280'
    }
    return colors[condition] || '#6b7280'
  }

  // Generate sections HTML
  const sectionsHTML = sections.map(section => {
    const sectionData = inspectionData.sections?.[section.id]
    const moveInSectionData = moveInInspection?.sections?.[section.id]

    const itemsHTML = section.items.map(item => {
      const itemData = sectionData?.items?.[item.id]
      const moveInData = moveInSectionData?.items?.[item.id]
      const condition = itemData?.condition || ''
      const moveInCondition = moveInData?.condition || ''
      const hasNotes = itemData?.notes?.trim()
      const hasPhotos = itemData?.photos?.length > 0

      // Determine if degraded
      let isDegraded = false
      if (isComparison && moveInCondition && condition) {
        const moveInVal = { E: 4, G: 3, F: 2, P: 1 }[moveInCondition] || 0
        const conditionVal = { E: 4, G: 3, F: 2, P: 1 }[condition] || 0
        isDegraded = conditionVal < moveInVal
      }

      return `
        <tr class="${isDegraded ? 'degraded' : ''}">
          <td>${item.name}</td>
          ${isComparison ? `<td class="condition" style="color: ${getConditionColor(moveInCondition)}">${getConditionLabel(moveInCondition)}</td>` : ''}
          <td class="condition" style="color: ${getConditionColor(condition)}">${getConditionLabel(condition)}</td>
          <td class="notes">${hasNotes ? itemData.notes : ''}</td>
          <td class="photos">${hasPhotos ? `${itemData.photos.length} photo(s)` : ''}</td>
        </tr>
      `
    }).join('')

    return `
      <div class="section">
        <h3>${section.name}</h3>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              ${isComparison ? '<th>Move-In</th>' : ''}
              <th>${isComparison ? 'Move-Out' : 'Condition'}</th>
              <th>Notes</th>
              <th>Photos</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
          </tbody>
        </table>
      </div>
    `
  }).join('')

  // Meter readings section
  const meterReadingsHTML = `
    <div class="section">
      <h3>Utility Meter Readings</h3>
      <table>
        <thead>
          <tr>
            <th>Utility</th>
            ${isComparison ? '<th>Move-In Reading</th>' : ''}
            <th>${isComparison ? 'Move-Out Reading' : 'Reading'}</th>
            ${isComparison ? '<th>Usage</th>' : ''}
          </tr>
        </thead>
        <tbody>
          ${['Electric', 'Gas', 'Water'].map(meter => {
            const key = meter.toLowerCase()
            const current = inspectionData.meterReadings?.[key] || '-'
            const moveIn = moveInInspection?.meterReadings?.[key] || '-'
            const usage = current !== '-' && moveIn !== '-'
              ? (parseFloat(current) - parseFloat(moveIn)).toFixed(2)
              : '-'
            return `
              <tr>
                <td>${meter}</td>
                ${isComparison ? `<td>${moveIn}</td>` : ''}
                <td>${current}</td>
                ${isComparison ? `<td>${usage}</td>` : ''}
              </tr>
            `
          }).join('')}
        </tbody>
      </table>
    </div>
  `

  // Comparison summary for move-out
  const comparisonHTML = isComparison && comparisonSummary ? `
    <div class="section comparison-summary">
      <h3>Condition Comparison Summary</h3>
      <div class="summary-grid">
        <div class="summary-item">
          <span class="label">Items Compared:</span>
          <span class="value">${comparisonSummary.comparedItems}</span>
        </div>
        <div class="summary-item">
          <span class="label">Unchanged:</span>
          <span class="value" style="color: #10b981">${comparisonSummary.unchangedItems}</span>
        </div>
        <div class="summary-item">
          <span class="label">Degraded:</span>
          <span class="value" style="color: #ef4444">${comparisonSummary.degradedItems}</span>
        </div>
        <div class="summary-item">
          <span class="label">Suggested Deductions:</span>
          <span class="value" style="color: #ef4444">$${comparisonSummary.totalSuggestedAmount.toLocaleString()}</span>
        </div>
      </div>
      ${comparisonSummary.suggestedDeductions?.length > 0 ? `
        <div class="deductions-list">
          <h4>Items with Condition Changes:</h4>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Move-In</th>
                <th>Move-Out</th>
                <th>Suggested Amount</th>
              </tr>
            </thead>
            <tbody>
              ${comparisonSummary.suggestedDeductions.map(d => `
                <tr>
                  <td>${d.sectionName} - ${d.itemName}</td>
                  <td style="color: ${getConditionColor(d.moveInCondition)}">${getConditionLabel(d.moveInCondition)}</td>
                  <td style="color: ${getConditionColor(d.moveOutCondition)}">${getConditionLabel(d.moveOutCondition)}</td>
                  <td>$${d.suggestedAmount}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : ''}
    </div>
  ` : ''

  // Signatures section
  const tenantSignature = inspectionData.signatures?.tenant
  const landlordSignature = inspectionData.signatures?.landlord

  const signaturesHTML = `
    <div class="section signatures">
      <h3>Signatures</h3>
      <div class="signature-grid">
        <div class="signature-box">
          <div class="signature-label">Tenant Signature</div>
          <div class="signature-line">
            ${tenantSignature?.signed && tenantSignature?.signatureImage
              ? `<img src="${tenantSignature.signatureImage}" alt="Tenant signature" class="signature-image" />`
              : tenantSignature?.signed
              ? `<span class="signed">Signed</span>`
              : '<span class="not-signed">Not signed</span>'
            }
          </div>
          <div class="signature-name">${tenant?.name || ''}</div>
          ${tenantSignature?.signed ? `<div class="signature-date">Date: ${formatDate(tenantSignature.date)}</div>` : ''}
        </div>
        <div class="signature-box">
          <div class="signature-label">Landlord/Agent Signature</div>
          <div class="signature-line">
            ${landlordSignature?.signed && landlordSignature?.signatureImage
              ? `<img src="${landlordSignature.signatureImage}" alt="Landlord signature" class="signature-image" />`
              : landlordSignature?.signed
              ? `<span class="signed">Signed</span>`
              : '<span class="not-signed">Not signed</span>'
            }
          </div>
          <div class="signature-name">${inspectionData.conductedBy || 'Landlord/Property Manager'}</div>
          ${landlordSignature?.signed ? `<div class="signature-date">Date: ${formatDate(landlordSignature.date)}</div>` : ''}
        </div>
      </div>
    </div>
  `

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${inspectionData.type === 'move-in' ? 'Move-In' : 'Move-Out'} Inspection - ${property?.address || ''}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          font-size: 11pt;
          line-height: 1.4;
          color: #1f2937;
          padding: 0.5in;
        }
        .header {
          text-align: center;
          border-bottom: 2px solid #3b82f6;
          padding-bottom: 15px;
          margin-bottom: 20px;
        }
        .header h1 {
          font-size: 20pt;
          color: #1e40af;
          margin-bottom: 5px;
        }
        .header h2 {
          font-size: 14pt;
          color: #4b5563;
          font-weight: normal;
        }
        .info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
          margin-bottom: 20px;
          padding: 15px;
          background: #f9fafb;
          border-radius: 8px;
        }
        .info-item {
          display: flex;
          flex-direction: column;
        }
        .info-label {
          font-size: 9pt;
          color: #6b7280;
          text-transform: uppercase;
          margin-bottom: 2px;
        }
        .info-value {
          font-weight: 600;
        }
        .section {
          margin-bottom: 25px;
          page-break-inside: avoid;
        }
        .section h3 {
          font-size: 12pt;
          color: #1e40af;
          border-bottom: 1px solid #e5e7eb;
          padding-bottom: 5px;
          margin-bottom: 10px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 10pt;
        }
        th, td {
          border: 1px solid #e5e7eb;
          padding: 6px 8px;
          text-align: left;
        }
        th {
          background: #f3f4f6;
          font-weight: 600;
          font-size: 9pt;
        }
        .condition {
          font-weight: 600;
          text-align: center;
          width: 80px;
        }
        .notes {
          font-size: 9pt;
          color: #4b5563;
          max-width: 200px;
        }
        .photos {
          font-size: 9pt;
          color: #6b7280;
          text-align: center;
          width: 80px;
        }
        .degraded {
          background: #fef2f2;
        }
        .summary-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 15px;
          padding: 15px;
          background: #f9fafb;
          border-radius: 8px;
          margin-bottom: 15px;
        }
        .summary-item {
          text-align: center;
        }
        .summary-item .label {
          font-size: 9pt;
          color: #6b7280;
          display: block;
        }
        .summary-item .value {
          font-size: 16pt;
          font-weight: 700;
        }
        .deductions-list h4 {
          font-size: 10pt;
          margin-bottom: 10px;
        }
        .signatures {
          margin-top: 40px;
        }
        .signature-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
        }
        .signature-box {
          border: 1px solid #e5e7eb;
          padding: 15px;
          border-radius: 8px;
        }
        .signature-label {
          font-size: 9pt;
          color: #6b7280;
          margin-bottom: 10px;
        }
        .signature-line {
          border-bottom: 1px solid #1f2937;
          height: 40px;
          margin-bottom: 5px;
          display: flex;
          align-items: flex-end;
          padding-bottom: 5px;
        }
        .signed {
          color: #10b981;
          font-style: italic;
        }
        .not-signed {
          color: #9ca3af;
          font-style: italic;
        }
        .signature-name {
          font-size: 9pt;
          color: #4b5563;
        }
        .signature-image {
          max-height: 35px;
          width: auto;
        }
        .signature-date {
          font-size: 8pt;
          color: #6b7280;
          margin-top: 4px;
        }
        .legend {
          margin-top: 20px;
          padding: 10px;
          background: #f9fafb;
          border-radius: 8px;
          font-size: 9pt;
        }
        .legend-title {
          font-weight: 600;
          margin-bottom: 5px;
        }
        .legend-items {
          display: flex;
          gap: 15px;
        }
        .legend-item {
          display: flex;
          align-items: center;
          gap: 5px;
        }
        .general-notes {
          padding: 15px;
          background: #f9fafb;
          border-radius: 8px;
          margin-top: 15px;
        }
        .general-notes h4 {
          font-size: 10pt;
          margin-bottom: 5px;
        }
        .general-notes p {
          font-size: 10pt;
          color: #4b5563;
        }
        @media print {
          body {
            padding: 0.25in;
          }
          .section {
            page-break-inside: avoid;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${inspectionData.type === 'move-in' ? 'Move-In' : 'Move-Out'} Inspection Report</h1>
        <h2>${property?.address || 'Property Address'}</h2>
      </div>

      <div class="info-grid">
        <div class="info-item">
          <span class="info-label">Property</span>
          <span class="info-value">${property?.address || '-'}</span>
        </div>
        <div class="info-item">
          <span class="info-label">Unit</span>
          <span class="info-value">${getUnitDisplayName(unit, property)} (${unit?.beds || 0} bed / ${unit?.baths || 0} bath)</span>
        </div>
        <div class="info-item">
          <span class="info-label">Tenant</span>
          <span class="info-value">${tenant?.name || '-'}</span>
        </div>
        <div class="info-item">
          <span class="info-label">Inspection Date</span>
          <span class="info-value">${formatDate(inspectionData.inspectionDate)}</span>
        </div>
        <div class="info-item">
          <span class="info-label">Conducted By</span>
          <span class="info-value">${inspectionData.conductedBy || '-'}</span>
        </div>
        <div class="info-item">
          <span class="info-label">Tenant Present</span>
          <span class="info-value">${inspectionData.tenantPresent ? 'Yes' : 'No'}</span>
        </div>
      </div>

      <div class="legend">
        <div class="legend-title">Condition Ratings</div>
        <div class="legend-items">
          <div class="legend-item"><strong style="color: #10b981">E</strong> = Excellent (Like new)</div>
          <div class="legend-item"><strong style="color: #3b82f6">G</strong> = Good (Minor wear)</div>
          <div class="legend-item"><strong style="color: #f59e0b">F</strong> = Fair (Moderate wear)</div>
          <div class="legend-item"><strong style="color: #ef4444">P</strong> = Poor (Significant damage)</div>
          <div class="legend-item"><strong style="color: #6b7280">N/A</strong> = Not Applicable</div>
        </div>
      </div>

      ${comparisonHTML}

      ${sectionsHTML}

      ${meterReadingsHTML}

      ${inspectionData.generalNotes ? `
        <div class="general-notes">
          <h4>General Notes</h4>
          <p>${inspectionData.generalNotes}</p>
        </div>
      ` : ''}

      ${signaturesHTML}
    </body>
    </html>
  `
}

/**
 * Open print preview window
 */
export function printInspection(options) {
  const html = generateInspectionPrintHTML(options)
  const printWindow = window.open('', '_blank')

  if (printWindow) {
    printWindow.document.write(html)
    printWindow.document.close()
    printWindow.focus()

    // Auto-print after a short delay
    setTimeout(() => {
      printWindow.print()
    }, 500)
  }
}

export default {
  generateInspectionPrintHTML,
  printInspection
}
