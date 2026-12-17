/**
 * Sends due consultation reminders. Run every 10 minutes:
 *
 *   npm run booking:reminders
 *
 * Each reminder is sent once. Requires DATABASE_URL and POSTMARK_API_TOKEN.
 */
import { sendDueReminders } from "../src/lib/booking/reminders";

sendDueReminders()
  .then((r) => {
    console.log(`Reminders sent: ${r.day} day-ahead, ${r.hour} one-hour.`);
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
