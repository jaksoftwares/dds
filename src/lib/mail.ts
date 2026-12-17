import * as postmark from "postmark";

export type OutgoingMail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  attachments?: { name: string; contentType: string; content: Buffer }[];
};

/**
 * Sends one email through Postmark. Returns false instead of throwing, so a
 * mail failure never undoes a saved enquiry or booking. Without a token
 * (local development) it logs and skips.
 */
export async function sendMail(message: OutgoingMail): Promise<boolean> {
  const token = process.env.POSTMARK_API_TOKEN;
  const from = process.env.POSTMARK_FROM ?? "info@dovepeaktechnologies.com";
  if (!token) {
    console.warn(`[mail] POSTMARK_API_TOKEN not set; skipped "${message.subject}"`);
    return false;
  }
  try {
    const client = new postmark.ServerClient(token);
    await client.sendEmail({
      From: from,
      To: message.to,
      Subject: message.subject,
      HtmlBody: message.html,
      TextBody: message.text,
      ReplyTo: message.replyTo,
      Attachments: message.attachments?.map((a) => ({
        Name: a.name,
        Content: a.content.toString("base64"),
        ContentType: a.contentType,
        ContentID: null,
      })),
    });
    return true;
  } catch (err) {
    console.error(`[mail] failed to send "${message.subject}":`, err);
    return false;
  }
}
