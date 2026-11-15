import { queryOptions } from "@tanstack/react-query";
import { getBlogPost, getBlogPosts, getGallery } from "./portfolio.functions";

export const galleryQuery = queryOptions({ queryKey: ["gallery"], queryFn: () => getGallery() });
export const blogQuery = queryOptions({ queryKey: ["blog"], queryFn: () => getBlogPosts() });
export const blogPostQuery = (slug: string) =>
  queryOptions({ queryKey: ["blog", slug], queryFn: () => getBlogPost({ data: { slug } }) });
