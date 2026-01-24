/**
 * WhatsApp Business API Client
 * Uses Meta's Cloud API to send messages
 */

const WHATSAPP_API_URL = "https://graph.facebook.com/v18.0";

interface WhatsAppMessageResponse {
    messaging_product: string;
    contacts: Array<{ input: string; wa_id: string }>;
    messages: Array<{ id: string }>;
}

interface InvoiceData {
    id: number;
    date: Date;
    customerName: string;
    totalAmount: string;
    items: Array<{
        name: string;
        quantity: number;
        price: string;
    }>;
}

/**
 * Format invoice data into a WhatsApp message
 */
export function formatInvoiceMessage(invoice: InvoiceData): string {
    const dateStr = new Date(invoice.date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });

    let message = `🧾 *Invoice #${invoice.id}*\n\n`;
    message += `📅 Date: ${dateStr}\n`;
    message += `👤 Customer: ${invoice.customerName}\n\n`;
    message += `📦 Items:\n`;

    invoice.items.forEach(item => {
        message += `• ${item.name} x${item.quantity} - ₹${item.price}\n`;
    });

    message += `\n💰 *Total: ₹${invoice.totalAmount}*\n\n`;
    message += `Thank you for your business! 🙏`;

    return message;
}

/**
 * Send a WhatsApp message using Meta's Cloud API
 */
export async function sendWhatsAppMessage(
    phoneNumber: string,
    message: string
): Promise<WhatsAppMessageResponse> {
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;

    if (!phoneNumberId || !accessToken) {
        throw new Error("WhatsApp credentials not configured. Please set WHATSAPP_PHONE_NUMBER_ID and WHATSAPP_ACCESS_TOKEN in .env");
    }

    // Remove any non-digit characters and ensure it starts with country code
    const cleanPhone = phoneNumber.replace(/\D/g, '');

    // If phone doesn't start with country code, assume India (+91)
    const formattedPhone = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;

    const response = await fetch(
        `${WHATSAPP_API_URL}/${phoneNumberId}/messages`,
        {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${accessToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                messaging_product: "whatsapp",
                to: formattedPhone,
                type: "text",
                text: {
                    body: message,
                },
            }),
        }
    );

    if (!response.ok) {
        const error = await response.json();
        throw new Error(`WhatsApp API error: ${error.error?.message || 'Unknown error'}`);
    }

    return response.json();
}

/**
 * Send invoice to customer via WhatsApp
 */
export async function sendInvoiceViaWhatsApp(
    phoneNumber: string,
    invoiceData: InvoiceData
): Promise<WhatsAppMessageResponse> {
    const message = formatInvoiceMessage(invoiceData);
    return sendWhatsAppMessage(phoneNumber, message);
}
