import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { reviewSchema } from "./reviews";

export const getApprovedReviews = createServerFn({ method: "GET" }).handler(async () => {
  const { readSheetReviews } = await import("./sheets.server");
  return readSheetReviews();
});

export const submitReview = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => reviewSchema.parse(input))
  .handler(async ({ data }) => {
    try {
      const { callSheet } = await import("./sheets.server");
      await callSheet({
        type: "review",
        name: data.name,
        branch: data.branch,
        rating: data.rating,
        comment: data.comment,
      });
    } catch (error) {
      console.error("[reviews] Sheet save failed", error);
      throw new Error("We couldn't save your review. Please try again.");
    }
    return { ok: true as const };
  });

export const reviewsQuery = queryOptions({
  queryKey: ["reviews", "approved"],
  queryFn: () => getApprovedReviews(),
});