import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { OrderConfirmation } from '../types';
import {
  formatPKR,
  STORE_PHONE_DISPLAY,
  STORE_EMAIL,
  STORE_LOCATION,
} from './formatters';

function escapeHtml(str: string): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Returns inner HTML fragment for receipt content
 */
export function getReceiptInnerHtml(order: OrderConfirmation): string {
  const itemsRows = order.items
    .map(
      (item, idx) => `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 10px 12px; text-align: center; color: #64748b; font-family: monospace; font-size: 11px;">${idx + 1}</td>
        <td style="padding: 10px 12px;">
          <div style="font-weight: 700; color: #0f172a; font-size: 13px;">${escapeHtml(item.product.name)}</div>
          <div style="font-size: 11px; color: #64748b; margin-top: 2px;">
            Category: ${escapeHtml(item.product.category.toUpperCase())} &bull; Warranty: ${escapeHtml(item.product.warranty)}
          </div>
        </td>
        <td style="padding: 10px 12px; text-align: center; font-weight: 700; color: #0f172a; font-family: monospace; font-size: 12px;">
          ${item.quantity}
        </td>
        <td style="padding: 10px 12px; text-align: right; font-family: monospace; color: #334155; font-size: 12px;">
          ${formatPKR(item.product.price)}
        </td>
        <td style="padding: 10px 12px; text-align: right; font-family: monospace; font-weight: 700; color: #0f172a; font-size: 12px;">
          ${formatPKR(item.product.price * item.quantity)}
        </td>
      </tr>
    `
    )
    .join('');

  return `
    <div style="max-width: 800px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 28px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0f172a;">
      <!-- Header -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 16px; margin-bottom: 20px;">
        <div>
          <div style="font-size: 24px; font-weight: 900; letter-spacing: -0.5px; color: #0f172a;">HM COMPUTER</div>
          <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #0369a1; margin-top: 2px;">
            Online Hardware Store &bull; Pakistan
          </div>
          <div style="font-size: 11px; color: #475569; margin-top: 6px; line-height: 1.6;">
            <strong>Dispatch Hub:</strong> ${escapeHtml(STORE_LOCATION)}<br>
            <strong>Contact / WhatsApp:</strong> ${escapeHtml(STORE_PHONE_DISPLAY)} &nbsp;|&nbsp; <strong>Email:</strong> ${escapeHtml(STORE_EMAIL)}
          </div>
        </div>
        <div style="text-align: right;">
          <div style="display: inline-block; padding: 4px 10px; background-color: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 4px; font-family: monospace; font-weight: 700; font-size: 11px; text-transform: uppercase; margin-bottom: 6px;">
            Official Order Receipt
          </div>
          <div style="font-size: 14px; font-weight: 800; color: #0f172a;">Order #${escapeHtml(order.orderId)}</div>
          <div style="font-size: 11px; color: #475569; margin-top: 2px;">Date: <strong>${escapeHtml(order.timestamp)}</strong></div>
          <div style="font-size: 11px; color: #059669; font-weight: 700; margin-top: 2px;">Mode: Cash on Delivery (COD)</div>
        </div>
      </div>

      <!-- Customer & Shipping -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; padding: 14px 16px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; margin-bottom: 20px;">
        <div>
          <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: #64748b; letter-spacing: 0.5px; margin-bottom: 4px;">
            Customer &amp; Contact:
          </div>
          <div style="font-size: 14px; font-weight: 700; color: #0f172a;">${escapeHtml(order.customer.fullName)}</div>
          <div style="font-family: monospace; color: #334155; margin-top: 2px; font-size: 12px;">Phone: ${escapeHtml(order.customer.phone)}</div>
          ${
            order.customer.alternatePhone
              ? `<div style="font-family: monospace; color: #64748b; font-size: 11px; margin-top: 2px;">Alt Phone: ${escapeHtml(order.customer.alternatePhone)}</div>`
              : ''
          }
        </div>
        <div>
          <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: #64748b; letter-spacing: 0.5px; margin-bottom: 4px;">
            Delivery Destination:
          </div>
          <div style="color: #0f172a; font-weight: 500; font-size: 12px; line-height: 1.4;">${escapeHtml(order.customer.deliveryAddress)}</div>
          <div style="font-weight: 700; color: #0284c7; margin-top: 3px; font-size: 12px;">City: ${escapeHtml(order.customer.city)}, Pakistan</div>
          ${
            order.customer.orderNotes
              ? `<div style="font-size: 11px; color: #64748b; font-style: italic; margin-top: 3px;">Note: &quot;${escapeHtml(order.customer.orderNotes)}&quot;</div>`
              : ''
          }
        </div>
      </div>

      <!-- Itemized Table -->
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <thead>
          <tr>
            <th style="background-color: #f1f5f9; border-bottom: 2px solid #0f172a; padding: 8px 12px; font-size: 11px; font-weight: 700; color: #0f172a; text-align: center; width: 40px;">#</th>
            <th style="background-color: #f1f5f9; border-bottom: 2px solid #0f172a; padding: 8px 12px; font-size: 11px; font-weight: 700; color: #0f172a; text-align: left;">Item Description &amp; Warranty</th>
            <th style="background-color: #f1f5f9; border-bottom: 2px solid #0f172a; padding: 8px 12px; font-size: 11px; font-weight: 700; color: #0f172a; text-align: center; width: 50px;">Qty</th>
            <th style="background-color: #f1f5f9; border-bottom: 2px solid #0f172a; padding: 8px 12px; font-size: 11px; font-weight: 700; color: #0f172a; text-align: right; width: 110px;">Unit Price</th>
            <th style="background-color: #f1f5f9; border-bottom: 2px solid #0f172a; padding: 8px 12px; font-size: 11px; font-weight: 700; color: #0f172a; text-align: right; width: 120px;">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
        </tbody>
      </table>

      <!-- Totals & COD Terms -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-top: 1px solid #e2e8f0; padding-top: 16px; margin-bottom: 24px;">
        <div style="width: 48%; font-size: 11px; color: #64748b; line-height: 1.6;">
          <strong style="color: #0f172a; text-transform: uppercase; font-size: 10px;">Cash on Delivery Instructions:</strong>
          <p style="margin-top: 4px;">&bull; Amount is payable in full upon courier handover at your doorstep.</p>
          <p>&bull; Please inspect the parcel flyer packaging before making payment.</p>
          <p>&bull; For courier tracking updates or warranty inquiries, WhatsApp: <strong>${escapeHtml(STORE_PHONE_DISPLAY)}</strong>.</p>
        </div>
        <div style="width: 46%;">
          <div style="display: flex; justify-content: space-between; padding: 4px 0; font-size: 12px; color: #475569;">
            <span>Items Subtotal:</span>
            <span style="font-family: monospace; font-weight: 600;">${formatPKR(order.subtotal)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; padding: 4px 0; font-size: 12px; color: #475569;">
            <span>Courier Shipping (COD):</span>
            <span style="font-family: monospace; font-weight: 600;">${order.shippingFee === 0 ? 'FREE' : formatPKR(order.shippingFee)}</span>
          </div>
          ${
            order.discount > 0
              ? `
            <div style="display: flex; justify-content: space-between; padding: 4px 0; font-size: 12px; color: #059669; font-weight: 600;">
              <span>Discount Voucher:</span>
              <span style="font-family: monospace;">-${formatPKR(order.discount)}</span>
            </div>
          `
              : ''
          }
          <div style="display: flex; justify-content: space-between; padding-top: 10px; margin-top: 8px; border-top: 2px solid #0f172a; font-size: 15px; font-weight: 800; color: #0f172a;">
            <span>Grand Total Payable:</span>
            <span style="font-family: monospace; font-size: 16px;">${formatPKR(order.total)}</span>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div style="border-top: 1px dashed #cbd5e1; padding-top: 14px; text-align: center; font-size: 11px; color: #64748b; line-height: 1.5;">
        <p><strong>Thank you for choosing HM Computer Pakistan!</strong></p>
        <p style="margin-top: 2px;">Dispatched from Karachi &bull; 100% Genuine Quality Guarantee &bull; 7-Day Replacement Warranty</p>
      </div>
    </div>
  `;
}

/**
 * Generates full HTML page for printing in a standalone window or new tab.
 */
export function generateReceiptHTML(order: OrderConfirmation): string {
  const inner = getReceiptInnerHtml(order);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>HM-Computer-Receipt-${order.orderId}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: #f8fafc;
      color: #0f172a;
      padding: 24px 16px;
      font-size: 12px;
    }
    @media print {
      body { background: white !important; padding: 0 !important; }
      .no-print-bar { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="no-print-bar" style="max-width: 800px; margin: 0 auto 16px auto; display: flex; justify-content: space-between; align-items: center; background: #0f172a; color: white; padding: 12px 18px; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
    <div>
      <div style="font-weight: bold; font-size: 13px;">HM Computer Official Receipt</div>
      <div style="font-size: 11px; color: #94a3b8;">Order #${escapeHtml(order.orderId)}</div>
    </div>
    <div style="display: flex; gap: 8px;">
      <button onclick="window.print()" style="background: #0284c7; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: bold; cursor: pointer; font-size: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.15);">
        🖨️ Print Receipt / Save as PDF
      </button>
    </div>
  </div>

  ${inner}
</body>
</html>`;
}

/**
 * Triggers a dedicated, cleanly styled print window that iframe sandboxing cannot interfere with.
 * Falls back to window.print() if popup blocker prevents opening a new window.
 */
export function openPrintReceiptWindow(order: OrderConfirmation): boolean {
  try {
    const printHtml = generateReceiptHTML(order);
    const printWindow = window.open('', '_blank', 'width=850,height=950,scrollbars=yes,status=no,toolbar=no');
    
    if (printWindow && !printWindow.closed) {
      printWindow.document.open();
      printWindow.document.write(printHtml);
      printWindow.document.close();
      
      printWindow.onload = () => {
        try {
          printWindow.focus();
          printWindow.print();
        } catch {
          // Ignore
        }
      };

      setTimeout(() => {
        try {
          printWindow.focus();
          printWindow.print();
        } catch {
          // Ignore
        }
      }, 350);

      return true;
    }
  } catch {
    // Popup window blocked or iframe restricted
  }

  // Fallback: trigger standard print with title
  const prevTitle = document.title;
  document.title = `HM-Computer-Receipt-${order.orderId}`;
  try {
    window.print();
  } finally {
    setTimeout(() => {
      document.title = prevTitle;
    }, 1000);
  }
  return false;
}

/**
 * Directly generates and downloads a real, high-resolution PDF document
 * using html2canvas & jsPDF, saving it immediately to the user's files.
 */
export async function generateAndDownloadReceiptPDF(
  order: OrderConfirmation
): Promise<void> {
  // Create an offscreen render box so it renders cleanly and independently of modal states
  const container = document.createElement('div');
  container.id = 'temp-pdf-render-box';
  container.style.position = 'fixed';
  container.style.left = '0';
  container.style.top = '0';
  container.style.width = '800px';
  container.style.zIndex = '-99999';
  container.style.background = '#ffffff';
  container.style.color = '#0f172a';
  container.style.padding = '0px';
  container.style.boxSizing = 'border-box';
  container.style.opacity = '1';
  container.style.pointerEvents = 'none';

  container.innerHTML = getReceiptInnerHtml(order);
  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container, {
      scale: 2, // High resolution for crisp vector-quality text
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 1024,
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgProps = pdf.getImageProperties(imgData);
    const margin = 10;
    const usableWidth = pdfWidth - margin * 2;
    const imgHeight = (imgProps.height * usableWidth) / imgProps.width;

    if (imgHeight <= pdfHeight - margin * 2) {
      pdf.addImage(imgData, 'PNG', margin, margin, usableWidth, imgHeight);
    } else {
      const scaleFactor = (pdfHeight - margin * 2) / imgHeight;
      const finalWidth = usableWidth * scaleFactor;
      const finalHeight = pdfHeight - margin * 2;
      const centeredX = (pdfWidth - finalWidth) / 2;
      pdf.addImage(imgData, 'PNG', centeredX, margin, finalWidth, finalHeight);
    }

    pdf.save(`HM-Computer-Invoice-${order.orderId}.pdf`);
  } catch (err) {
    console.error('Error generating PDF with canvas, opening print window fallback:', err);
    openPrintReceiptWindow(order);
  } finally {
    if (container.parentNode) {
      container.parentNode.removeChild(container);
    }
  }
}
