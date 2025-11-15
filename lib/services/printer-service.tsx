// Thermal printer service for receipt printing
export interface PrintReceiptData {
  orderNumber: number;
  customerName?: string;
  customerPhone?: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
    customizations?: string[];
    subtotal: number;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  timestamp: Date;
  storeName: string;
  storeAddress?: string;
}

export class PrinterService {
  private static instance: PrinterService;
  private printerConnected: boolean = false;

  private constructor() {
    this.initializePrinter();
  }

  static getInstance(): PrinterService {
    if (!PrinterService.instance) {
      PrinterService.instance = new PrinterService();
    }
    return PrinterService.instance;
  }

  private async initializePrinter() {
    try {
      // Check if Web Serial API is available
      if ('serial' in navigator) {
        this.printerConnected = true;
        console.log('[v0] Printer service initialized');
      } else {
        console.log('[v0] Web Serial API not supported');
      }
    } catch (error) {
      console.error('[v0] Printer initialization error:', error);
    }
  }

  // Print receipt using thermal printer
  async printReceipt(data: PrintReceiptData): Promise<boolean> {
    try {
      // Send to backend API for thermal printer
      const response = await fetch('/api/printer/print-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to print receipt');
      }

      console.log('[v0] Receipt sent to printer successfully');
      return true;
    } catch (error) {
      console.error('[v0] Print error:', error);
      // Fallback: Open browser print dialog
      this.printReceiptFallback(data);
      return false;
    }
  }

  // Fallback: Browser print dialog
  private printReceiptFallback(data: PrintReceiptData) {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const receiptHtml = this.generateReceiptHtml(data);
    printWindow.document.write(receiptHtml);
    printWindow.document.close();
    
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  }

  // Generate HTML for receipt
  private generateReceiptHtml(data: PrintReceiptData): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt #${data.orderNumber}</title>
          <style>
            @media print {
              @page { margin: 0; size: 80mm auto; }
              body { margin: 0; padding: 10mm; }
            }
            body {
              font-family: 'Courier New', monospace;
              font-size: 12px;
              line-height: 1.4;
              max-width: 80mm;
              margin: 0 auto;
            }
            .header {
              text-align: center;
              border-bottom: 1px dashed #000;
              padding-bottom: 10px;
              margin-bottom: 10px;
            }
            .header h1 {
              margin: 0 0 5px 0;
              font-size: 18px;
            }
            .order-info {
              margin-bottom: 10px;
              border-bottom: 1px dashed #000;
              padding-bottom: 10px;
            }
            .items {
              margin-bottom: 10px;
            }
            .item {
              margin-bottom: 8px;
            }
            .item-name {
              font-weight: bold;
            }
            .item-customizations {
              font-size: 10px;
              margin-left: 10px;
              color: #666;
            }
            .item-price {
              display: flex;
              justify-content: space-between;
              margin-top: 2px;
            }
            .totals {
              border-top: 1px dashed #000;
              padding-top: 10px;
              margin-top: 10px;
            }
            .total-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 5px;
            }
            .total-row.grand {
              font-weight: bold;
              font-size: 14px;
              border-top: 1px solid #000;
              padding-top: 5px;
              margin-top: 5px;
            }
            .footer {
              text-align: center;
              margin-top: 15px;
              padding-top: 10px;
              border-top: 1px dashed #000;
              font-size: 10px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${data.storeName}</h1>
            ${data.storeAddress ? `<div>${data.storeAddress}</div>` : ''}
          </div>

          <div class="order-info">
            <div><strong>Order #${data.orderNumber}</strong></div>
            <div>${new Date(data.timestamp).toLocaleString()}</div>
            ${data.customerName ? `<div>Customer: ${data.customerName}</div>` : ''}
            ${data.customerPhone ? `<div>Phone: ${data.customerPhone}</div>` : ''}
          </div>

          <div class="items">
            ${data.items.map(item => `
              <div class="item">
                <div class="item-name">${item.name}</div>
                ${item.customizations && item.customizations.length > 0 ? `
                  <div class="item-customizations">
                    ${item.customizations.join(', ')}
                  </div>
                ` : ''}
                <div class="item-price">
                  <span>${item.quantity} x $${item.price.toFixed(2)}</span>
                  <span>$${item.subtotal.toFixed(2)}</span>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="totals">
            <div class="total-row">
              <span>Subtotal:</span>
              <span>$${data.subtotal.toFixed(2)}</span>
            </div>
            <div class="total-row">
              <span>Tax:</span>
              <span>$${data.tax.toFixed(2)}</span>
            </div>
            <div class="total-row grand">
              <span>TOTAL:</span>
              <span>$${data.total.toFixed(2)}</span>
            </div>
            <div class="total-row" style="margin-top: 10px;">
              <span>Payment Method:</span>
              <span>${data.paymentMethod}</span>
            </div>
          </div>

          <div class="footer">
            <div>Thank you for your order!</div>
            <div>Please come again</div>
          </div>
        </body>
      </html>
    `;
  }
}
