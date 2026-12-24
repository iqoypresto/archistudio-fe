// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "../table";

describe("table primitives", () => {
  it("renders semantic table regions and forwards caller classes", () => {
    render(
      <Table className="custom-table">
        <TableCaption className="custom-caption">Rangkuman area</TableCaption>
        <TableHeader className="custom-header"><TableRow><TableHead>Nama</TableHead><TableHead>Jumlah</TableHead></TableRow></TableHeader>
        <TableBody><TableRow><TableCell>Area A</TableCell><TableCell>4</TableCell></TableRow></TableBody>
        <TableFooter className="custom-footer"><TableRow><TableCell>Total</TableCell><TableCell>4</TableCell></TableRow></TableFooter>
      </Table>,
    );

    expect(screen.getByRole("table")).toHaveClass("custom-table");
    expect(screen.getByRole("caption")).toHaveClass("custom-caption");
    expect(screen.getByRole("columnheader", { name: "Nama" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Area A" })).toBeInTheDocument();
    expect(document.querySelector('[data-slot="table-footer"]')).toHaveClass("custom-footer");
  });
});
