import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type TableCreateInput } from "@shared/routes";

export function useTables() {
  return useQuery({
    queryKey: [api.tables.list.path],
    queryFn: async () => {
      const res = await fetch(api.tables.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch tables");
      return api.tables.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateTable() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: TableCreateInput) => {
      const res = await fetch(api.tables.create.path, {
        method: api.tables.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create table");
      return api.tables.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.tables.list.path] });
    },
  });
}

export function useDeleteTable() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.tables.delete.path, { id });
      const res = await fetch(url, { 
        method: api.tables.delete.method,
        credentials: "include" 
      });
      if (!res.ok) throw new Error("Failed to delete table");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.tables.list.path] });
    },
  });
}
