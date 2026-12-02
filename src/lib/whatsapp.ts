import { generateOrderReceiptPdf, type OrderReceiptDetails } from "@/lib/order-invoice";

export type WhatsAppNotificationStatus = "sent" | "not_opted_in" | "not_configured" | "failed";

type CloudApiConfig = {
  accessToken: string;
  phoneNumberId: string;
  apiVersion: string;
};

type OrderConfirmation = {
  phone: string;
  customerName: string;
  orderNumber: string;
  total: number;
  optedIn: boolean;
};

type WhatsAppMessage = {
  type: "template";
  template: {
    name: string;
    language: { code: string };
    components: Record<string, unknown>[];
  };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getCloudApiConfig(): CloudApiConfig | null {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const apiVersion = process.env.WHATSAPP_GRAPH_API_VERSION?.trim() || "v27.0";
  if (!accessToken || !phoneNumberId || !/^v\d+\.\d+$/.test(apiVersion)) return null;
  return { accessToken, phoneNumberId, apiVersion };
}

function recipientFromPhone(phone: string): string | null {
  const recipient = phone.replace(/\D/g, "");
  if (!/^91[6-9]\d{9}$/.test(recipient)) {
    console.error("WhatsApp message skipped because the customer phone number is invalid.");
    return null;
  }
  return recipient;
}

async function sendWhatsAppMessage(
  config: CloudApiConfig,
  phone: string,
  message: WhatsAppMessage,
  templateDetails?: { templateName: string; language: string },
): Promise<WhatsAppNotificationStatus> {
  const recipient = recipientFromPhone(phone);
  if (!recipient) return "failed";

  const url = `https://graph.facebook.com/${config.apiVersion}/${encodeURIComponent(config.phoneNumberId)}/messages`;
  const payload = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: recipient,
    ...message,
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const result: unknown = await response.json();
    const resultRecord = isRecord(result) ? result : {};

    if (!response.ok) {
      const error = isRecord(resultRecord.error) ? resultRecord.error : {};
      console.error(`WhatsApp Cloud API rejected the ${message.type} message:`, {
        status: response.status,
        ...templateDetails,
        errorType: typeof error.type === "string" ? error.type : undefined,
        errorCode: typeof error.code === "number" ? error.code : undefined,
        errorSubcode: typeof error.error_subcode === "number" ? error.error_subcode : undefined,
        errorMessage: typeof error.message === "string" ? error.message : undefined,
        traceId: typeof error.fbtrace_id === "string" ? error.fbtrace_id : undefined,
      });
      return "failed";
    }

    const messages = resultRecord.messages;
    if (!Array.isArray(messages) || !messages.some(
      (message) => isRecord(message) && typeof message.id === "string" && message.id.length > 0,
    )) {
      console.error("WhatsApp Cloud API returned no message ID.");
      return "failed";
    }

    return "sent";
  } catch (error) {
    console.error(`WhatsApp ${message.type} request failed:`, error);
    return "failed";
  }
}

async function sendTemplateMessage(
  config: CloudApiConfig,
  phone: string,
  templateName: string,
  language: string,
  components: Record<string, unknown>[],
): Promise<WhatsAppNotificationStatus> {
  return sendWhatsAppMessage(
    config,
    phone,
    {
      type: "template",
      template: {
        name: templateName,
        language: { code: language },
        components,
      },
    },
    { templateName, language },
  );
}

export async function sendOrderConfirmedWhatsApp(
  order: OrderConfirmation,
): Promise<WhatsAppNotificationStatus> {
  if (!order.optedIn) return "not_opted_in";

  const config = getCloudApiConfig();
  const templateName = process.env.WHATSAPP_ORDER_CONFIRMATION_TEMPLATE?.trim();
  if (!config || !templateName) return "not_configured";

  const total = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(order.total);

  return sendTemplateMessage(
    config,
    order.phone,
    templateName,
    process.env.WHATSAPP_TEMPLATE_LANGUAGE?.trim() || "en_US",
    [{
      type: "body",
      parameters: [
        { type: "text", text: order.customerName },
        { type: "text", text: order.orderNumber },
        { type: "text", text: total },
      ],
    }],
  );
}

export async function sendOrderReceiptWhatsApp(
  order: OrderReceiptDetails & { optedIn: boolean; adminRequested?: boolean },
): Promise<WhatsAppNotificationStatus> {
  if (!order.optedIn && !order.adminRequested) return "not_opted_in";

  const config = getCloudApiConfig();
  const templateName = process.env.WHATSAPP_INVOICE_TEMPLATE?.trim();
  if (!config || !templateName) return "not_configured";

  const recipient = recipientFromPhone(order.phone);
  if (!recipient) return "failed";

  const filename = `moodfood-order-${order.orderNumber.replace(/[^A-Za-z0-9_-]/g, "")}.pdf`;
  try {
    const receipt = await generateOrderReceiptPdf(order);
    const formData = new FormData();
    formData.set("messaging_product", "whatsapp");
    formData.set("type", "application/pdf");
    formData.set("file", new Blob([new Uint8Array(receipt)], { type: "application/pdf" }), filename);

    const uploadResponse = await fetch(
      `https://graph.facebook.com/${config.apiVersion}/${encodeURIComponent(config.phoneNumberId)}/media`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${config.accessToken}` },
        body: formData,
        cache: "no-store",
      },
    );
    if (!uploadResponse.ok) {
      console.error(`WhatsApp receipt upload was rejected by the provider (${uploadResponse.status}).`);
      return "failed";
    }

    const mediaResult: unknown = await uploadResponse.json();
    const media = isRecord(mediaResult) ? mediaResult : {};
    if (typeof media.id !== "string" || !media.id) {
      console.error("WhatsApp Cloud API returned no media ID for the order receipt.");
      return "failed";
    }

    const total = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(order.total);

    return sendTemplateMessage(
      config,
      recipient,
      templateName,
      process.env.WHATSAPP_TEMPLATE_LANGUAGE?.trim() || "en_US",
      [
        {
          type: "header",
          parameters: [{
            type: "document",
            document: { id: media.id, filename },
          }],
        },
        {
          type: "body",
          parameters: [
            { type: "text", text: order.orderNumber },
            { type: "text", text: total },
          ],
        },
      ],
    );
  } catch (error) {
    console.error("Could not create or send the WhatsApp order receipt:", error);
    return "failed";
  }
}

export async function sendOrderRefundWhatsApp(order: {
  phone: string;
  orderNumber: string;
  total: number;
  refundId: string;
  refundStatus: "pending" | "processed";
  adminRequested?: boolean;
}): Promise<WhatsAppNotificationStatus> {
  if (!order.adminRequested) return "not_opted_in";

  const config = getCloudApiConfig();
  const templateName = process.env.WHATSAPP_REFUND_TEMPLATE?.trim();
  if (!config || !templateName) return "not_configured";

  const total = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(order.total);
  const status = order.refundStatus === "processed" ? "processed" : "initiated";

  return sendTemplateMessage(
    config,
    order.phone,
    templateName,
    process.env.WHATSAPP_TEMPLATE_LANGUAGE?.trim() || "en_US",
    [{
      type: "body",
      parameters: [
        { type: "text", text: order.orderNumber },
        { type: "text", text: total },
        { type: "text", text: status },
        { type: "text", text: order.refundId },
      ],
    }],
  );
}
