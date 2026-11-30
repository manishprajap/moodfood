export type WhatsAppNotificationStatus = "sent" | "not_opted_in" | "not_configured" | "failed";

type OrderConfirmation = {
  phone: string;
  customerName: string;
  orderNumber: string;
  total: number;
  optedIn: boolean;
};

type WhatsAppApiResponse = {
  messages?: { id?: string }[];
};

export async function sendOrderConfirmedWhatsApp(
  order: OrderConfirmation,
): Promise<WhatsAppNotificationStatus> {
  if (!order.optedIn) return "not_opted_in";

  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const templateName = process.env.WHATSAPP_ORDER_CONFIRMATION_TEMPLATE?.trim();
  const language = process.env.WHATSAPP_TEMPLATE_LANGUAGE?.trim() || "en_US";
  const apiVersion = process.env.WHATSAPP_GRAPH_API_VERSION?.trim() || "v27.0";
  if (!accessToken || !phoneNumberId || !templateName || !/^v\d+\.\d+$/.test(apiVersion)) {
    return "not_configured";
  }

  const recipient = order.phone.replace(/\D/g, "");
  if (!/^91\d{10}$/.test(recipient)) {
    console.error("WhatsApp order confirmation skipped because the customer phone number is invalid.");
    return "failed";
  }

  const total = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(order.total);

  try {
    const response = await fetch(
      `https://graph.facebook.com/${apiVersion}/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: `+${recipient}`,
          type: "template",
          template: {
            name: templateName,
            language: { code: language },
            components: [{
              type: "body",
              parameters: [
                { type: "text", text: order.customerName },
                { type: "text", text: order.orderNumber },
                { type: "text", text: total },
              ],
            }],
          },
        }),
        cache: "no-store",
      },
    );
    if (!response.ok) {
      console.error(`WhatsApp order confirmation was rejected by the provider (${response.status}).`);
      return "failed";
    }

    const result = (await response.json()) as WhatsAppApiResponse;
    if (!result.messages?.some((message) => message.id)) {
      console.error("WhatsApp provider returned no message ID for the order confirmation.");
      return "failed";
    }
    return "sent";
  } catch (error) {
    console.error("Could not send order confirmation via WhatsApp:", error);
    return "failed";
  }
}
