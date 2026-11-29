import { createServerFn } from "@tanstack/react-start";
import { leadSubmissionSchema } from "./leads";

export const submitLead = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => leadSubmissionSchema.parse(input))
  .handler(async ({ data }) => {
    // Honeypot: bots get a fake success and nothing is stored.
    if (data.website) return { ok: true as const };

    const fields =
      data.leadType === "catering"
        ? { event_type: data.eventType, guests: data.guests, event_date: data.eventDate ?? "", branch: data.branch }
        : { email: data.email, city: data.city, budget: data.budget, has_property: data.hasProperty, experience: data.experience ?? "" };

    try {
      const { callSheet } = await import("./sheets.server");
      await callSheet({ type: data.leadType, name: data.name, phone: data.phone, message: data.message ?? "", ...fields });
    } catch (error) {
      console.error("[leads] Sheet save failed", error);
      if (error instanceof Error && error.message === "too_many") {
        throw new Error("Please wait a minute before sending another enquiry.");
      }
      throw new Error("We couldn't save your enquiry. Please try again or contact us on WhatsApp.");
    }
    return { ok: true as const };
  });