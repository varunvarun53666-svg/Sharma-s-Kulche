import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { MapPin, Phone } from "lucide-react";
import making from "@/assets/making-kulcha.jpg";
import { branches, whatsappUrl } from "@/data/branches";
import { pageHead } from "@/components/site/seo";
import { PageHero } from "@/components/site/PageHero";
import { FadeUp } from "@/components/site/FadeUp";
import { SocialLinks, WhatsAppIcon } from "@/components/site/BrandIcons";

export const Route = createFileRoute("/contact")({
  head: () => pageHead("Contact Us", "Call, WhatsApp or send an enquiry to Sharma's Kulche in Bengaluru. Ask about orders, feedback, catering and bulk orders."),
  component: Contact,
});

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(60),
  phone: z.string().trim().regex(/^[0-9+\s-]{10,15}$/, "Enter a valid phone number"),
  branch: z.string({ message: "Pick a branch" }).min(1, "Pick a branch"),
  type: z.enum(["General", "Catering / Bulk order"]),
  message: z.string().trim().min(5, "Add a short message").max(800),
});

function Contact() {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = contactSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      return;
    }
    setErrors({});
    const data = parsed.data;
    const greeting = data.type === "Catering / Bulk order" ? "Hi! I'd like a quote for catering / bulk order." : "Hi Sharma's Kulche! I have an enquiry.";
    const text = `${greeting}\nName: ${data.name}\nPhone: ${data.phone}\nBranch: ${data.branch}\n\n${data.message}`;
    window.open(whatsappUrl(text), "_blank", "noopener");
  };

  const field = "mt-1.5 w-full rounded-2xl border border-input bg-card px-4 py-3 focus:border-primary focus:outline-hidden";
  const main = branches[0]!;

  return (
    <>
      <PageHero title="Contact Us" sub="Questions, feedback or a big gathering? Our team is ready to help." image={making} />
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
        <FadeUp>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary">Talk to our team</p>
          <h2 className="mt-2 text-4xl sm:text-5xl">Get in touch</h2>
          <p className="mt-4 text-muted-foreground">Questions, feedback, or planning a party? Catering and bulk orders for offices, weddings and events are welcome.</p>
          <div className="mt-7 space-y-4">
            <a href={`tel:+${main.phone}`} className="flex items-center gap-3 font-semibold text-secondary"><Phone className="size-5 text-primary" />{main.phoneDisplay}</a>
            <div className="flex items-start gap-3 text-sm text-muted-foreground"><MapPin className="mt-0.5 size-5 shrink-0 text-primary" /><span>{branches.map((branch) => branch.name).join(" · ")}</span></div>
          </div>
          <a href={whatsappUrl("Hi Sharma's Kulche! I have an enquiry.")} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex items-center gap-2 rounded-full bg-veg px-6 py-4 font-semibold text-primary-foreground shadow-warm"><WhatsAppIcon className="size-5" /> Chat on WhatsApp</a>
          <SocialLinks className="mt-8" />
        </FadeUp>
        <FadeUp delay={0.1}>
          <form onSubmit={onSubmit} noValidate className="rounded-[2rem] bg-card p-6 shadow-warm sm:p-8">
            <label className="block text-sm font-medium">Name<input name="name" autoComplete="name" maxLength={60} className={field} /></label>
            {errors["name"] && <p className="mt-1 text-sm text-destructive">{errors["name"]}</p>}
            <label className="mt-4 block text-sm font-medium">Phone<input name="phone" type="tel" autoComplete="tel" maxLength={15} className={field} /></label>
            {errors["phone"] && <p className="mt-1 text-sm text-destructive">{errors["phone"]}</p>}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium">Branch
                <select name="branch" defaultValue="" className={field}>
                  <option value="" disabled>Choose</option>
                  {branches.map((branch) => <option key={branch.slug}>{branch.name}</option>)}
                </select>
              </label>
              <label className="block text-sm font-medium">Enquiry type
                <select name="type" defaultValue="General" className={field}><option>General</option><option>Catering / Bulk order</option></select>
              </label>
            </div>
            {errors["branch"] && <p className="mt-1 text-sm text-destructive">{errors["branch"]}</p>}
            <label className="mt-4 block text-sm font-medium">Message<textarea name="message" rows={5} maxLength={800} className={field} /></label>
            {errors["message"] && <p className="mt-1 text-sm text-destructive">{errors["message"]}</p>}
            <button className="mt-6 w-full rounded-full bg-fire py-4 font-semibold text-primary-foreground shadow-warm">Send via WhatsApp</button>
          </form>
        </FadeUp>
      </section>
    </>
  );
}
