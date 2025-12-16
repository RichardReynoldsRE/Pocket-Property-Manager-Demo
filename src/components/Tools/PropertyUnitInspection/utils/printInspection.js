import {
  PROPERTY_INSPECTION_SECTIONS,
  UNIT_INSPECTION_SECTIONS,
  SEASONS
} from './inspectionTemplates'

/**
 * Generate printable HTML for property inspection
 */
export function generatePropertyInspectionPrint(inspection, property) {
  const seasonInfo = SEASONS.find(s => s.id === inspection.season)

  let html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Property Inspection - ${property.address}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: Arial, sans-serif; font-size: 11pt; line-height: 1.4; padding: 0.5in; }
        .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #333; padding-bottom: 15px; }
        .header h1 { font-size: 18pt; margin-bottom: 5px; }
        .header .season { font-size: 14pt; color: #666; }
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; }
        .info-item { padding: 8px; background: #f5f5f5; border-radius: 4px; }
        .info-item label { font-size: 9pt; color: #666; display: block; }
        .info-item span { font-weight: bold; }
        .section { margin-bottom: 20px; page-break-inside: avoid; }
        .section h2 { font-size: 12pt; background: #333; color: white; padding: 8px 12px; margin-bottom: 0; }
        .items-table { width: 100%; border-collapse: collapse; }
        .items-table th, .items-table td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; }
        .items-table th { background: #f0f0f0; font-size: 9pt; }
        .items-table td:first-child { width: 30%; }
        .items-table td:nth-child(2) { width: 15%; text-align: center; }
        .items-table td:nth-child(3) { width: 55%; }
        .status-ok { color: green; font-weight: bold; }
        .status-action { color: red; font-weight: bold; }
        .notes-section { margin-top: 20px; }
        .notes-section h3 { font-size: 11pt; margin-bottom: 8px; }
        .notes-box { border: 1px solid #ccc; padding: 10px; min-height: 80px; background: #fafafa; }
        .signature-section { margin-top: 30px; page-break-inside: avoid; }
        .signature-box { display: inline-block; width: 45%; margin-right: 5%; vertical-align: top; }
        .signature-line { border-bottom: 1px solid #333; height: 50px; margin-bottom: 5px; }
        .signature-label { font-size: 9pt; color: #666; }
        .signature-image { max-height: 40px; max-width: 200px; }
        .footer { margin-top: 30px; padding-top: 15px; border-top: 1px solid #ccc; font-size: 9pt; color: #666; text-align: center; }
        @media print {
          body { padding: 0; }
          .section { page-break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>SEASONAL PROPERTY INSPECTION</h1>
        <div class="season">${seasonInfo?.name || inspection.season} ${new Date(inspection.inspectionDate).getFullYear()}</div>
      </div>

      <div class="info-grid">
        <div class="info-item">
          <label>Property Address</label>
          <span>${property.address}</span>
        </div>
        <div class="info-item">
          <label>Inspection Date</label>
          <span>${formatDate(inspection.inspectionDate)}</span>
        </div>
        <div class="info-item">
          <label>Inspector</label>
          <span>${inspection.inspectorName || '-'}</span>
        </div>
        <div class="info-item">
          <label>Season</label>
          <span>${seasonInfo?.name || inspection.season} (${seasonInfo?.months || ''})</span>
        </div>
      </div>
  `

  // Add sections
  PROPERTY_INSPECTION_SECTIONS.forEach(section => {
    const sectionData = inspection.sections?.[section.id]

    html += `
      <div class="section">
        <h2>${section.name.toUpperCase()}</h2>
        <table class="items-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Status</th>
              <th>Action Needed / Notes</th>
            </tr>
          </thead>
          <tbody>
    `

    section.items.forEach(item => {
      const itemData = sectionData?.items?.[item.id] || {}
      const status = itemData.status || ''
      const statusDisplay = status === 'ok'
        ? '<span class="status-ok">OK</span>'
        : status === 'action-needed'
        ? '<span class="status-action">Action Needed</span>'
        : '-'

      html += `
        <tr>
          <td>
            <strong>${item.name}</strong>
            <br><span style="font-size: 9pt; color: #666;">${item.description}</span>
          </td>
          <td>${statusDisplay}</td>
          <td>${itemData.actionNeeded || ''}</td>
        </tr>
      `
    })

    html += `
          </tbody>
        </table>
      </div>
    `
  })

  // Maintenance notes
  html += `
    <div class="notes-section">
      <h3>Maintenance Notes</h3>
      <div class="notes-box">${inspection.maintenanceNotes || '(No notes)'}</div>
    </div>
  `

  // Signature
  html += `
    <div class="signature-section">
      <div class="signature-box">
        <div class="signature-line">
          ${inspection.signatures?.inspector?.signatureImage
            ? `<img src="${inspection.signatures.inspector.signatureImage}" class="signature-image" />`
            : ''
          }
        </div>
        <div class="signature-label">
          Inspector: ${inspection.inspectorName || '_______________'}
          ${inspection.signatures?.inspector?.date ? `<br>Date: ${formatDate(inspection.signatures.inspector.date)}` : ''}
        </div>
      </div>
    </div>
  `

  // Footer
  html += `
      <div class="footer">
        Generated by Pocket Property Manager • ${new Date().toLocaleDateString()}
      </div>
    </body>
    </html>
  `

  return html
}

/**
 * Generate printable HTML for unit inspection
 */
export function generateUnitInspectionPrint(inspection, property, unit) {
  const unitName = unit?.name || 'Unit'

  let html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Unit Inspection - ${property.address} ${unitName}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: Arial, sans-serif; font-size: 11pt; line-height: 1.4; padding: 0.5in; }
        .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #333; padding-bottom: 15px; }
        .header h1 { font-size: 18pt; margin-bottom: 5px; }
        .header .subtitle { font-size: 12pt; color: #666; }
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; }
        .info-item { padding: 8px; background: #f5f5f5; border-radius: 4px; }
        .info-item label { font-size: 9pt; color: #666; display: block; }
        .info-item span { font-weight: bold; }
        .section { margin-bottom: 20px; page-break-inside: avoid; }
        .section h2 { font-size: 12pt; background: #2563eb; color: white; padding: 8px 12px; margin-bottom: 0; }
        .items-table { width: 100%; border-collapse: collapse; }
        .items-table th, .items-table td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; }
        .items-table th { background: #f0f0f0; font-size: 9pt; }
        .items-table td:first-child { width: 30%; }
        .items-table td:nth-child(2) { width: 15%; text-align: center; }
        .items-table td:nth-child(3) { width: 55%; }
        .status-ok { color: green; font-weight: bold; }
        .status-attention { color: #d97706; font-weight: bold; }
        .notes-section { margin-top: 20px; }
        .notes-section h3 { font-size: 11pt; margin-bottom: 8px; }
        .notes-box { border: 1px solid #ccc; padding: 10px; min-height: 80px; background: #fafafa; }
        .signature-section { margin-top: 30px; page-break-inside: avoid; }
        .signature-box { display: inline-block; width: 45%; margin-right: 5%; vertical-align: top; }
        .signature-line { border-bottom: 1px solid #333; height: 50px; margin-bottom: 5px; }
        .signature-label { font-size: 9pt; color: #666; }
        .signature-image { max-height: 40px; max-width: 200px; }
        .footer { margin-top: 30px; padding-top: 15px; border-top: 1px solid #ccc; font-size: 9pt; color: #666; text-align: center; }
        @media print {
          body { padding: 0; }
          .section { page-break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>ANNUAL UNIT INSPECTION</h1>
        <div class="subtitle">Preventive Maintenance Check</div>
      </div>

      <div class="info-grid">
        <div class="info-item">
          <label>Property Address</label>
          <span>${property.address}</span>
        </div>
        <div class="info-item">
          <label>Unit</label>
          <span>${unitName}</span>
        </div>
        <div class="info-item">
          <label>Inspection Date</label>
          <span>${formatDate(inspection.inspectionDate)}</span>
        </div>
        <div class="info-item">
          <label>Inspector</label>
          <span>${inspection.inspectorName || '-'}</span>
        </div>
        <div class="info-item">
          <label>Tenant</label>
          <span>${inspection.tenantName || 'N/A'}</span>
        </div>
        <div class="info-item">
          <label>Tenant Present</label>
          <span>${inspection.tenantPresent ? 'Yes' : 'No'}</span>
        </div>
      </div>
  `

  // Add sections
  UNIT_INSPECTION_SECTIONS.forEach(section => {
    const sectionData = inspection.sections?.[section.id]

    html += `
      <div class="section">
        <h2>${section.name.toUpperCase()}</h2>
        <table class="items-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Status</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
    `

    section.items.forEach(item => {
      const itemData = sectionData?.items?.[item.id] || {}
      const status = itemData.status || ''
      const statusDisplay = status === 'ok'
        ? '<span class="status-ok">OK</span>'
        : status === 'needs-attention'
        ? '<span class="status-attention">Needs Attention</span>'
        : '-'

      html += `
        <tr>
          <td>
            <strong>${item.name}</strong>
            <br><span style="font-size: 9pt; color: #666;">${item.description}</span>
          </td>
          <td>${statusDisplay}</td>
          <td>${itemData.notes || ''}</td>
        </tr>
      `
    })

    html += `
          </tbody>
        </table>
      </div>
    `
  })

  // Maintenance notes
  html += `
    <div class="notes-section">
      <h3>Maintenance Notes</h3>
      <div class="notes-box">${inspection.maintenanceNotes || '(No notes)'}</div>
    </div>
  `

  // Signatures
  html += `
    <div class="signature-section">
      <div class="signature-box">
        <div class="signature-line">
          ${inspection.signatures?.inspector?.signatureImage
            ? `<img src="${inspection.signatures.inspector.signatureImage}" class="signature-image" />`
            : ''
          }
        </div>
        <div class="signature-label">
          Inspector: ${inspection.inspectorName || '_______________'}
          ${inspection.signatures?.inspector?.date ? `<br>Date: ${formatDate(inspection.signatures.inspector.date)}` : ''}
        </div>
      </div>
      <div class="signature-box">
        <div class="signature-line">
          ${inspection.signatures?.tenant?.signatureImage
            ? `<img src="${inspection.signatures.tenant.signatureImage}" class="signature-image" />`
            : ''
          }
        </div>
        <div class="signature-label">
          Tenant: ${inspection.tenantName || '_______________'}
          ${inspection.signatures?.tenant?.date ? `<br>Date: ${formatDate(inspection.signatures.tenant.date)}` : ''}
        </div>
      </div>
    </div>
  `

  // Footer
  html += `
      <div class="footer">
        Generated by Pocket Property Manager • ${new Date().toLocaleDateString()}
      </div>
    </body>
    </html>
  `

  return html
}

/**
 * Open print preview in new window
 */
export function openPrintPreview(html) {
  const printWindow = window.open('', '_blank')
  if (printWindow) {
    printWindow.document.write(html)
    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => printWindow.print(), 500)
  }
}

function formatDate(dateString) {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })
}
