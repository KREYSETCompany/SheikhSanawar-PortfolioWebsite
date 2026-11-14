import { queryOptions } from "@tanstack/react-query";
import { getGallery } from "./portfolio.functions";

export const galleryQuery = queryOptions({ queryKey: ["gallery"], queryFn: () => getGallery() });
