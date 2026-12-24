// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../card";
import { Input } from "../input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../tabs";
import { Textarea } from "../textarea";

describe("Card primitives", () => {
  it("composes header, description, action, content, and footer slots", () => {
    render(
      <Card aria-label="Ringkasan proyek">
        <CardHeader>
          <CardTitle>Proyek Utama</CardTitle>
          <CardDescription>Informasi proyek aktif</CardDescription>
          <CardAction>
            <button type="button">Kelola</button>
          </CardAction>
        </CardHeader>
        <CardContent>3 laporan menunggu</CardContent>
        <CardFooter>Terakhir diperbarui hari ini</CardFooter>
      </Card>,
    );

    const card = screen.getByLabelText("Ringkasan proyek");
    expect(card).toHaveAttribute("data-slot", "card");
    expect(card).toHaveAttribute("data-size", "default");
    expect(card.querySelector('[data-slot="card-header"]')).toBeInTheDocument();
    expect(card.querySelector('[data-slot="card-description"]')).toHaveTextContent("Informasi proyek aktif");
    expect(card.querySelector('[data-slot="card-action"]')).toContainElement(
      screen.getByRole("button", { name: "Kelola" }),
    );
    expect(card.querySelector('[data-slot="card-content"]')).toHaveTextContent("3 laporan menunggu");
    expect(card.querySelector('[data-slot="card-footer"]')).toHaveTextContent("Terakhir diperbarui hari ini");
  });

  it("supports the compact size and caller class names", () => {
    render(<Card size="sm" className="report-card">Konten</Card>);

    const card = screen.getByText("Konten");
    expect(card).toHaveAttribute("data-size", "sm");
    expect(card).toHaveClass("report-card");
  });
});

describe("form input primitives", () => {
  it("preserves labels, values, disabled state, and invalid state on Input", () => {
    render(
      <>
        <label htmlFor="project-name">Nama proyek</label>
        <Input id="project-name" defaultValue="Gedung Utama" aria-invalid="true" />
        <label htmlFor="project-code">Kode proyek</label>
        <Input id="project-code" disabled />
      </>,
    );

    expect(screen.getByRole("textbox", { name: "Nama proyek" })).toHaveValue("Gedung Utama");
    expect(screen.getByRole("textbox", { name: "Nama proyek" })).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("textbox", { name: "Kode proyek" })).toBeDisabled();
  });

  it("keeps textarea editable until disabled and forwards its value", () => {
    render(
      <>
        <label htmlFor="report-note">Catatan laporan</label>
        <Textarea id="report-note" defaultValue="Catatan awal" />
        <label htmlFor="locked-note">Catatan terkunci</label>
        <Textarea id="locked-note" disabled />
      </>,
    );

    const editable = screen.getByRole("textbox", { name: "Catatan laporan" });
    fireEvent.change(editable, { target: { value: "Catatan diperbarui" } });
    expect(editable).toHaveValue("Catatan diperbarui");
    expect(screen.getByRole("textbox", { name: "Catatan terkunci" })).toBeDisabled();
  });
});

describe("Tabs primitives", () => {
  it("exposes selected tabs and changes the visible panel", () => {
    render(
      <Tabs defaultValue="activity">
        <TabsList aria-label="Detail proyek">
          <TabsTrigger value="activity">Aktivitas</TabsTrigger>
          <TabsTrigger value="members">Anggota</TabsTrigger>
        </TabsList>
        <TabsContent value="activity">Laporan terbaru</TabsContent>
        <TabsContent value="members">Daftar anggota</TabsContent>
      </Tabs>,
    );

    const activityTab = screen.getByRole("tab", { name: "Aktivitas" });
    const membersTab = screen.getByRole("tab", { name: "Anggota" });
    expect(activityTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Laporan terbaru");

    fireEvent.click(membersTab);
    expect(membersTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Daftar anggota");
    expect(activityTab).toHaveAttribute("aria-selected", "false");
  });

  it("supports line style and vertical orientation", () => {
    render(
      <Tabs defaultValue="overview" orientation="vertical">
        <TabsList variant="line" aria-label="Laporan">
          <TabsTrigger value="overview">Ikhtisar</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">Ringkasan isi</TabsContent>
      </Tabs>,
    );

    expect(screen.getByRole("tablist", { name: "Laporan" })).toHaveAttribute("data-variant", "line");
    expect(screen.getByRole("tablist", { name: "Laporan" }).parentElement).toHaveAttribute("data-orientation", "vertical");
  });
});
