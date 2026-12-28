import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import RootLayout, { metadata } from "../layout";
import HomePage from "../page";
import AuthGroupLayout from "../(auth)/layout";
import LoginPage, { metadata as loginMetadata } from "../(auth)/login/page";
vi.mock("next/font/local", () => ({
  default: ({ variable }: { variable: string }) => ({ variable: {
    "--font-inter": "font-inter", "--font-plus-jakarta": "font-heading", "--font-jetbrains-mono": "font-mono",
  }[variable] }),
}));
vi.mock("@/shared/providers/AppProviders", () => ({ AppProviders: ({ children }: { children: ReactNode }) => <div data-providers>{children}</div> }));
vi.mock("@/shared/components/auth/fields-entry/FieldsEntryLayer", () => ({ FieldsEntryLayer: ({ children }: { children: ReactNode }) => <div data-entry>{children}</div> }));
vi.mock("@/app/auth/AuthBootstrap", () => ({ AuthBootstrap: ({ children, scope }: { children: ReactNode; scope: string }) => <div data-scope={scope}>{children}</div> }));
vi.mock("@/shared/components/auth/AuthCardShell", () => ({ AuthCardShell: ({ children }: { children: ReactNode }) => <section>{children}</section> }));
vi.mock("@/shared/components/auth/LoginFormCard", () => ({ LoginFormCard: () => <form aria-label="Login" /> }));
describe("Application entry layouts", () => {
  it("wraps pages in Indonesian document, providers and fields entry layer", () => {
    const html = renderToStaticMarkup(<RootLayout params={Promise.resolve({})}><p>Workspace</p></RootLayout>);
    expect(html).toContain('lang="id"');
    expect(html).toContain("font-inter font-heading font-mono");
    expect(html).toContain("data-providers");
    expect(html).toContain("data-entry");
    expect(html).toContain("Workspace");
    expect(metadata.title).toEqual({ default: "ArchiStudio", template: "%s | ArchiStudio" });
    expect(metadata.manifest).toBe("/site.webmanifest");
  });
  it("routes the root through root auth bootstrap and guest pages through the guest guard", () => {
    expect(renderToStaticMarkup(<HomePage />)).toContain('data-scope="root"');
    const guest = renderToStaticMarkup(<AuthGroupLayout><LoginPage /></AuthGroupLayout>);
    expect(guest).toContain('data-scope="guest"');
    expect(guest).toContain('aria-label="Login"');
    expect(loginMetadata.title).toBe("Masuk");
  });
});
