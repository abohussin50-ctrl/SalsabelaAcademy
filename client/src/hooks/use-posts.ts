import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Post } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

const nc = { cache: "no-store" as RequestCache };
const bust = () => `_t=${Date.now()}`;

export function usePosts(lang?: string) {
  return useQuery<Post[]>({
    queryKey: ["/api/posts", lang ?? "all"],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (lang) params.set("lang", lang);
      params.set("_t", String(Date.now()));
      const res = await fetch(`/api/posts?${params}`, nc);
      if (!res.ok) throw new Error("Failed to fetch posts");
      return res.json();
    },
    staleTime: 0,
  });
}

export function useAdminPosts() {
  return useQuery<Post[]>({
    queryKey: ["/api/posts", "admin"],
    queryFn: async () => {
      const res = await fetch("/api/posts?all=1", {
        credentials: "include",
        ...nc,
      });
      if (!res.ok) throw new Error("Failed to fetch posts");
      return res.json();
    },
    staleTime: 0,
  });
}

export function usePost(slug: string) {
  return useQuery<Post>({
    queryKey: ["/api/posts/slug", slug],
    queryFn: async () => {
      const res = await fetch(`/api/posts/${slug}`, nc);
      if (!res.ok) throw new Error("Post not found");
      return res.json();
    },
    enabled: !!slug,
    staleTime: 0,
  });
}

export function usePostById(id: number | null) {
  return useQuery<Post>({
    queryKey: ["/api/posts/id", id],
    queryFn: async () => {
      const res = await fetch(`/api/posts/id/${id}`, {
        credentials: "include",
        ...nc,
      });
      if (!res.ok) throw new Error("Post not found");
      return res.json();
    },
    enabled: id !== null,
    staleTime: 0,
  });
}

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Post>) => {
      const res = await apiRequest("POST", "/api/posts", data);
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/posts"] }),
  });
}

export function useUpdatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Post> }) => {
      const res = await apiRequest("PUT", `/api/posts/${id}`, data);
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/posts"] }),
  });
}

export function useDeletePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/posts/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/posts"] }),
  });
}
