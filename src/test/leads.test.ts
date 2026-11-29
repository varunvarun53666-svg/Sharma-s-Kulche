import { describe, expect, it } from "vitest";
import { BUDGET_OPTIONS, cateringLeadSchema, franchiseLeadSchema } from "@/lib/leads";
import { brand, whatsappUrl } from "@/data/branches";
import { filterAdminLeads } from "@/lib/admin-leads";

const catering = {
  leadType: "catering" as const,
  name: "Asha Rao",
  phone: "9110478212",
  eventType: "Wedding",
  guests: "80",
  eventDate: "",
  branch: "Not sure",
  message: "",
  sourcePage: "/",
  website: "",
};

describe("Lead validation", () => {
  it("accepts a valid 10-digit phone and rejects 9 or 11 digits", () => {
    expect(cateringLeadSchema.safeParse(catering).success).toBe(true);
    expect(cateringLeadSchema.safeParse({ ...catering, phone: "911047821" }).success).toBe(false);
    expect(cateringLeadSchema.safeParse({ ...catering, phone: "91104782123" }).success).toBe(false);
  });

  it("requires at least one catering guest and an allowed event type", () => {
    expect(cateringLeadSchema.safeParse({ ...catering, guests: "0" }).success).toBe(false);
    expect(cateringLeadSchema.safeParse({ ...catering, eventType: "Farewell" }).success).toBe(false);
  });

  it("allows an empty optional event date and rejects an invalid date shape", () => {
    expect(cateringLeadSchema.safeParse({ ...catering, eventDate: "" }).success).toBe(true);
    expect(cateringLeadSchema.safeParse({ ...catering, eventDate: "12/31/2027" }).success).toBe(false);
  });

  it("requires franchise email, location, budget and property choice", () => {
    const franchise = {
      leadType: "franchise" as const,
      name: "Rahul Sharma",
      phone: "9110478212",
      email: "rahul@example.com",
      city: "Mysuru",
      budget: BUDGET_OPTIONS[0],
      hasProperty: "yes",
      experience: "",
      message: "",
      sourcePage: "/franchise",
      website: "",
    };
    expect(franchiseLeadSchema.safeParse(franchise).success).toBe(true);
    expect(franchiseLeadSchema.safeParse({ ...franchise, email: "not-an-email" }).success).toBe(false);
    expect(franchiseLeadSchema.safeParse({ ...franchise, hasProperty: "" }).success).toBe(false);
  });
});

describe("Admin lead filters", () => {
  it("shows only catering leads with contacted status when both filters are selected", () => {
    const rows = [
      { id: "1", lead_type: "catering", status: "contacted" },
      { id: "2", lead_type: "catering", status: "new" },
      { id: "3", lead_type: "franchise", status: "contacted" },
    ];
    expect(filterAdminLeads(rows, { leadType: "catering", status: "contacted" }).map((row) => row.id)).toEqual(["1"]);
  });
});

describe("Public contact links", () => {
  it("uses the requested WhatsApp number and URL-encoded message", () => {
    expect(whatsappUrl("Hi Sharma's Kulche! I'd like to know more.")).toBe("https://wa.me/919110478212?text=Hi%20Sharma's%20Kulche!%20I'd%20like%20to%20know%20more.");
  });

  it("uses the supplied Google review CID", () => {
    expect(brand.googleReviewLink).toBe("https://www.google.com/maps?cid=13229269514299659261");
  });
});
