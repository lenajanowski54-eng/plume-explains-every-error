import { describe, expect, it } from "vitest";

import { isPreviewHost } from "@/lib/pwa-register";

describe("isPreviewHost", () => {
  it("refuses Lovable preview and dev hosts", () => {
    expect(isPreviewHost("id-preview--89893827-e380.lovable.app")).toBe(true);
    expect(isPreviewHost("preview-abc12--my-app.lovable.app")).toBe(true);
    expect(isPreviewHost("project--89893827-dev.lovable.app")).toBe(true);
    expect(isPreviewHost("abc.lovableproject.com")).toBe(true);
    expect(isPreviewHost("beta.lovable.dev")).toBe(true);
  });

  it("allows the published site and custom domains", () => {
    expect(isPreviewHost("plume-explains-every-error.lovable.app")).toBe(false);
    expect(isPreviewHost("preview-v2--shop.example.com")).toBe(false);
    expect(isPreviewHost("plume.fr")).toBe(false);
  });
});
