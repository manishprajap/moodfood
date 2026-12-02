import PDFDocument from "pdfkit";

export type OrderReceiptDetails = {
  orderNumber: string;
  customerName: string;
  phone: string;
  deliveryAddress: string;
  requestedDeliveryAt: Date;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  subtotal: number;
  gstAmount: number;
  total: number;
  createdAt: Date;
  items: {
    productName: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
};

const money = (amount: number) =>
  `INR ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount)}`;

function formatDate(value: Date) {
  return value.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
}

function formatStatus(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatPaymentMethod(value: string) {
  if (value === "cod") return "Cash on Delivery";
  if (value === "razorpay") return "Razorpay";
  return formatStatus(value);
}

export function generateOrderReceiptPdf(order: OrderReceiptDetails): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const document = new PDFDocument({ size: "A4", margin: 48 });
    const chunks: Buffer[] = [];

    document.on("data", (chunk: Buffer) => chunks.push(Buffer.from(chunk)));
    document.once("end", () => resolve(Buffer.concat(chunks)));
    document.once("error", reject);

    document.fillColor("#712a82").font("Helvetica-Bold").fontSize(22).text("Mood Food");
    document.moveDown(0.25);
    document.fillColor("#51465a").fontSize(10).text("ORDER RECEIPT - NOT A TAX INVOICE");
    document.moveDown(1.2);

    document.fillColor("#222222").fontSize(12).text(`Order #${order.orderNumber}`, { continued: true });
    document.font("Helvetica").fontSize(9).text(`     Placed: ${formatDate(order.createdAt)}`);
    document.moveDown(0.7);

    document.font("Helvetica-Bold").fontSize(10).text("Customer");
    document.font("Helvetica").fontSize(9).text(order.customerName);
    document.text(order.phone);
    document.moveDown(0.6);

    document.font("Helvetica-Bold").text("Delivery address");
    document.font("Helvetica").text(order.deliveryAddress, { width: 495 });
    document.moveDown(0.4);
    document.font("Helvetica-Bold").text("Requested delivery");
    document.font("Helvetica").text(formatDate(order.requestedDeliveryAt));
    document.moveDown(0.4);
    document.font("Helvetica-Bold").text("Order and payment status", { continued: true });
    document.font("Helvetica").text(
      `     ${formatStatus(order.status)} / ${formatPaymentMethod(order.paymentMethod)} - ${formatStatus(order.paymentStatus)}`,
    );
    document.moveDown(1);

    const columns = { name: 48, quantity: 325, unit: 370, total: 465 };
    const drawTableHeader = () => {
      const headerY = document.y;
      document.font("Helvetica-Bold").fontSize(8).fillColor("#712a82");
      document.text("ITEM", columns.name, headerY, { width: 265 });
      document.text("QTY", columns.quantity, headerY, { width: 35, align: "right" });
      document.text("UNIT", columns.unit, headerY, { width: 80, align: "right" });
      document.text("AMOUNT", columns.total, headerY, { width: 82, align: "right" });
      document.moveDown(0.4);
      document.moveTo(48, document.y).lineTo(547, document.y).strokeColor("#e9e1ef").stroke();
      document.moveDown(0.5);
      document.fillColor("#222222").font("Helvetica");
    };

    drawTableHeader();
    for (const item of order.items) {
      const itemHeight = document.font("Helvetica").fontSize(9).heightOfString(item.productName, { width: 265 });
      const rowHeight = Math.max(19, itemHeight + 8);
      if (document.y + rowHeight > document.page.height - document.page.margins.bottom) {
        document.addPage();
        drawTableHeader();
      }

      const rowY = document.y;
      document.fontSize(9).text(item.productName, columns.name, rowY, { width: 265 });
      document.text(String(item.quantity), columns.quantity, rowY, { width: 35, align: "right" });
      document.text(money(item.unitPrice), columns.unit, rowY, { width: 80, align: "right" });
      document.text(money(item.lineTotal), columns.total, rowY, { width: 82, align: "right" });
      document.y = rowY + rowHeight;
    }

    document.moveDown(0.5);
    document.moveTo(330, document.y).lineTo(547, document.y).strokeColor("#e9e1ef").stroke();
    document.moveDown(0.6);
    const drawTotal = (label: string, value: string, bold = false) => {
      const totalY = document.y;
      document.font(bold ? "Helvetica-Bold" : "Helvetica").fontSize(bold ? 11 : 9);
      document.text(label, 330, totalY, { width: 110 });
      document.text(value, 440, totalY, { width: 107, align: "right" });
      document.moveDown(0.55);
    };
    drawTotal("Subtotal", money(order.subtotal));
    drawTotal("Taxes", money(order.gstAmount));
    drawTotal("Total", money(order.total), true);

    document.moveDown(1);
    document.fillColor("#766b7d").font("Helvetica").fontSize(8).text(
      "This is a non-tax order receipt and is not a GST tax invoice.",
      { width: 495 },
    );
    document.end();
  });
}
