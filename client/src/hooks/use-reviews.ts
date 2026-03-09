import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type ReviewCreateInput } from "@shared/routes";

export function useReviews() {
  return useQuery({
    queryKey: [api.reviews.list.path],
    queryFn: async () => {
      const res = await fetch(api.reviews.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch reviews");
      return api.reviews.list.responses[200].parse(await res.json());
    },
  });
}

export function useTopReviews() {
  return useQuery({
    queryKey: [api.printing.getTopReviews.path],
    queryFn: async () => {
      const res = await fetch(api.printing.getTopReviews.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch top reviews");
      return api.printing.getTopReviews.responses[200].parse(await res.json());
    },
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ReviewCreateInput) => {
      const res = await fetch(api.reviews.create.path, {
        method: api.reviews.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create review");
      return api.reviews.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.reviews.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.dashboard.get.path] });
    },
  });
}
