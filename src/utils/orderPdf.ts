import { jsPDF } from 'jspdf';
import { Order, RestaurantInfo } from '../types';

function sanitizePdfText(value?: string | null): string {
  if (!value) return '';
  return String(value)
    .replace(/£/g, 'GBP ')
    .replace(/[^\x20-\x7E\n\r\t]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatCurrencyGBP(amount: number): string {
  return `£${Number(amount || 0).toFixed(2)}`;
}

function formatOrderStatusLabel(status: Order['orderStatus']): string {
  switch (status) {
    case 'new':
    case 'accepted':
      return 'ORDER ACCEPTED';
    case 'preparing':
      return 'COOKING IN PROGRESS';
    case 'ready_for_collection':
      return 'READY FOR COLLECTION';
    case 'completed':
      return 'COMPLETED';
    case 'cancelled':
      return 'CANCELLED';
    default:
      return String(status).toUpperCase();
  }
}

function formatPaymentStatusLabel(order: Order): string {
  const method =
    order.paymentProvider === 'stripe'
      ? 'Stripe Online'
      : order.paymentProvider === 'cash'
        ? 'Cash'
        : 'Pay on Collection';

  switch (order.paymentStatus) {
    case 'paid':
      return `PAID ONLINE (${method})`;
    case 'unpaid':
      return `PAY UPON COLLECTION (${formatCurrencyGBP(order.totalAmount)} DUE)`;
    case 'pending':
      return `PAYMENT PENDING (${method})`;
    case 'failed':
      return `PAYMENT FAILED (${method})`;
    case 'refunded':
      return `REFUNDED (${method})`;
    case 'cancelled':
      return `CANCELLED (${method})`;
    default:
      return `${String(order.paymentStatus).toUpperCase()} (${method})`;
  }
}

export function downloadOrderKitchenPdf(order: Order, restaurantInfo?: RestaurantInfo | null): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = 14;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage();
      y = 14;
    }
  };

  const restName = sanitizePdfText(restaurantInfo?.name || 'Rashoi Restaurant').toUpperCase();
  const restAddress = sanitizePdfText(
    restaurantInfo
      ? `${restaurantInfo.address}, ${restaurantInfo.city}, ${restaurantInfo.county}, ${restaurantInfo.postcode}`
      : '58 Updown Hill, Windlesham, Surrey, GU20 6DX'
  );
  const restPhone = sanitizePdfText(restaurantInfo?.phone || '01276 473000');

  // --- Header Banner ---
  doc.setFillColor(128, 0, 32); // Rashoi Burgundy
  doc.rect(margin, y, contentWidth, 22, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(`${restName} - KITCHEN ORDER TICKET`, margin + 5, y + 8.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`THE INDIAN KITCHEN  |  ESTABLISHED 1989  |  ${restAddress}  |  Tel: ${restPhone}`, margin + 5, y + 15.5);

  y += 27;

  // --- Order Summary Strip ---
  const createdDate = order.createdAt ? new Date(order.createdAt) : new Date();
  const formattedCreated = `${createdDate.toLocaleDateString('en-GB')} at ${createdDate.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;

  doc.setFillColor(246, 244, 245);
  doc.setDrawColor(190, 180, 185);
  doc.roundedRect(margin, y, contentWidth, 20, 2, 2, 'FD');

  doc.setTextColor(20, 20, 20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`ORDER #${order.orderId}`, margin + 4, y + 7.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(128, 0, 32);
  doc.text(formatOrderStatusLabel(order.orderStatus), pageWidth - margin - 4, y + 7.5, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(55, 55, 55);
  doc.text(`Placed: ${formattedCreated}   |   Order Type: Takeaway Collection`, margin + 4, y + 14.5);
  doc.setFont('helvetica', 'bold');
  doc.text(
    `Total Items: ${order.items.reduce((sum, item) => sum + item.quantity, 0)}`,
    pageWidth - margin - 4,
    y + 14.5,
    { align: 'right' }
  );

  y += 25;

  // --- Ordered By / Customer Details Box ---
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(180, 180, 180);
  doc.roundedRect(margin, y, contentWidth, 26, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(128, 0, 32);
  doc.text('ORDERED BY (CUSTOMER DETAILS)', margin + 4, y + 5.5);

  doc.setDrawColor(230, 225, 228);
  doc.line(margin + 4, y + 7.5, pageWidth - margin - 4, y + 7.5);

  doc.setTextColor(20, 20, 20);
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.text(`Name: `, margin + 4, y + 13);
  doc.setFont('helvetica', 'normal');
  doc.text(sanitizePdfText(order.customerName) || 'Customer', margin + 17, y + 13);

  doc.setFont('helvetica', 'bold');
  doc.text(`Phone: `, pageWidth / 2 + 2, y + 13);
  doc.setFont('helvetica', 'normal');
  doc.text(sanitizePdfText(order.customerPhone) || 'Not provided', pageWidth / 2 + 16, y + 13);

  doc.setFont('helvetica', 'bold');
  doc.text(`Email: `, margin + 4, y + 19.5);
  doc.setFont('helvetica', 'normal');
  doc.text(sanitizePdfText(order.customerEmail) || 'Not provided', margin + 17, y + 19.5);

  doc.setFont('helvetica', 'bold');
  doc.text(`Payment: `, pageWidth / 2 + 2, y + 19.5);
  doc.setFont('helvetica', 'normal');
  doc.text(formatPaymentStatusLabel(order), pageWidth / 2 + 19, y + 19.5);

  y += 32;

  // --- Kitchen Preparation Items Table Header ---
  doc.setFillColor(30, 24, 28);
  doc.rect(margin, y, contentWidth, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('QTY', margin + 4, y + 5.5);
  doc.text('DISH / KITCHEN OPTIONS & SAUCES', margin + 20, y + 5.5);
  doc.text('PRICE', pageWidth - margin - 4, y + 5.5, { align: 'right' });

  y += 10;

  // --- Items Rows ---
  order.items.forEach((item, index) => {
    const cleanName = sanitizePdfText(item.name);
    const nameLines = doc.splitTextToSize(cleanName, contentWidth - 46);

    const detailLines: string[] = [];
    if (item.categoryName) {
      detailLines.push(`Category: ${sanitizePdfText(item.categoryName)}`);
    }
    if (item.selectedProtein) {
      detailLines.push(`OPTION: ${sanitizePdfText(item.selectedProtein).toUpperCase()}`);
    }
    if (item.selectedCondiments && item.selectedCondiments.length > 0) {
      const cleanedSauces = item.selectedCondiments.map((c) => {
        if (c.includes('None')) return 'PLAIN PAPADAM - NO SAUCE';
        return sanitizePdfText(c);
      });
      detailLines.push(`SAUCES / CHUTNEYS: ${cleanedSauces.join(', ')}`);
    }
    if (item.notes) {
      detailLines.push(`ITEM NOTE: ${sanitizePdfText(item.notes)}`);
    }

    const wrappedDetails = detailLines.flatMap((line) =>
      doc.splitTextToSize(line, contentWidth - 46)
    );

    const rowHeight = Math.max(11, nameLines.length * 5 + wrappedDetails.length * 4.5 + 5);
    ensureSpace(rowHeight + 4);

    if (index % 2 === 0) {
      doc.setFillColor(251, 250, 250);
    } else {
      doc.setFillColor(244, 241, 242);
    }
    doc.setDrawColor(220, 214, 217);
    doc.rect(margin, y, contentWidth, rowHeight, 'FD');

    // Bold Qty badge
    doc.setFillColor(128, 0, 32);
    doc.roundedRect(margin + 3, y + 2.5, 12, 6.5, 1, 1, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(`${item.quantity}x`, margin + 9, y + 7, { align: 'center' });

    // Dish Name
    doc.setTextColor(15, 15, 15);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    let textY = y + 6.5;
    nameLines.forEach((line: string) => {
      doc.text(line, margin + 20, textY);
      textY += 5;
    });

    // Dish Options, Chutneys & Notes
    if (wrappedDetails.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(115, 20, 42);
      wrappedDetails.forEach((line: string) => {
        doc.text(line, margin + 20, textY);
        textY += 4.5;
      });
    }

    // Price column
    doc.setTextColor(20, 20, 20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(formatCurrencyGBP(item.price * item.quantity), pageWidth - margin - 4, y + 6.8, {
      align: 'right',
    });

    y += rowHeight;
  });

  y += 5;

  // --- Special Instructions Box ---
  const cleanInstructions = sanitizePdfText(order.specialInstructions);
  const instructionText = cleanInstructions || 'None';
  const instructionLines = doc.splitTextToSize(instructionText, contentWidth - 10);
  const instructionBoxHeight = Math.max(14, instructionLines.length * 4.8 + 9);

  ensureSpace(instructionBoxHeight + 36);

  doc.setFillColor(cleanInstructions ? 255 : 248, cleanInstructions ? 248 : 248, cleanInstructions ? 235 : 248);
  doc.setDrawColor(cleanInstructions ? 180 : 200, cleanInstructions ? 120 : 200, cleanInstructions ? 20 : 200);
  doc.roundedRect(margin, y, contentWidth, instructionBoxHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(128, 0, 32);
  doc.text('SPECIAL KITCHEN INSTRUCTIONS / ALLERGY NOTES:', margin + 4, y + 5.5);

  doc.setFont('helvetica', cleanInstructions ? 'bold' : 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(20, 20, 20);
  let instY = y + 10.5;
  instructionLines.forEach((line: string) => {
    doc.text(line, margin + 4, instY);
    instY += 4.8;
  });

  y += instructionBoxHeight + 5;

  // --- Totals Summary Box ---
  ensureSpace(34);
  doc.setFillColor(246, 244, 245);
  doc.setDrawColor(190, 180, 185);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(60, 60, 60);
  doc.text('Subtotal:', pageWidth - margin - 45, y + 6.5);
  doc.text(formatCurrencyGBP(order.subtotal), pageWidth - margin - 4, y + 6.5, { align: 'right' });

  if (order.discount > 0) {
    doc.setTextColor(20, 120, 70);
    doc.text('Collection Discount:', pageWidth - margin - 45, y + 12);
    doc.text(`-${formatCurrencyGBP(order.discount)}`, pageWidth - margin - 4, y + 12, { align: 'right' });
  }

  doc.setDrawColor(180, 170, 175);
  doc.line(pageWidth - margin - 65, y + 14.5, pageWidth - margin - 4, y + 14.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(128, 0, 32);
  doc.text('TOTAL:', pageWidth - margin - 45, y + 20.5);
  doc.text(formatCurrencyGBP(order.totalAmount), pageWidth - margin - 4, y + 20.5, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(25, 25, 25);
  doc.text(
    order.paymentStatus === 'paid'
      ? 'PAYMENT STATUS: PAID IN FULL'
      : `COLLECT AT COUNTER: ${formatCurrencyGBP(order.totalAmount)}`,
    margin + 4,
    y + 13
  );

  y += 30;

  // --- Kitchen Verification Footer ---
  ensureSpace(16);
  doc.setDrawColor(180, 180, 180);
  doc.line(margin, y, pageWidth - margin, y);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(40, 40, 40);
  doc.text(
    '[  ] Dishes Cooked    [  ] Sauces & Chutneys Checked    [  ] Packed & Labelled',
    margin,
    y + 5.5
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(110, 110, 110);
  doc.text(
    `Printed ${new Date().toLocaleString('en-GB')}  |  Rashoi Restaurant Kitchen Copy`,
    pageWidth - margin,
    y + 5.5,
    { align: 'right' }
  );

  const safeOrderId = sanitizePdfText(order.orderId).replace(/[^a-zA-Z0-9_-]/g, '') || 'order';
  doc.save(`Rashoi-Kitchen-Order-${safeOrderId}.pdf`);
}
