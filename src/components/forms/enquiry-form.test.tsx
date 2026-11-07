import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GTM_CHALLENGES } from "@/lib/validations/enquiry";

import { EnquiryForm } from "./enquiry-form";

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function fill() {
  fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Ada Lovelace" } });
  fireEvent.change(screen.getByLabelText("Business or organization"), { target: { value: "Analytical Advisory" } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
  fireEvent.change(screen.getByLabelText("Main GTM challenge"), { target: { value: GTM_CHALLENGES[1] } });
  fireEvent.change(screen.getByLabelText("Brief project description"), {
    target: { value: "We want a repeatable way to find and follow up with new clients." },
  });
  fireEvent.click(screen.getByRole("checkbox"));
}

describe("EnquiryForm", () => {
  it("labels every field and marks optional ones", () => {
    render(<EnquiryForm />);
    for (const label of ["Your name", "Business or organization", "Email", "Main GTM challenge", "Brief project description"]) {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    }
    expect(screen.getByLabelText(/Phone/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Website/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Approximate budget/)).toBeInTheDocument();
    expect(screen.getAllByText("(optional)")).toHaveLength(3);
  });

  it("offers no newsletter opt-in", () => {
    render(<EnquiryForm />);
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    expect(screen.queryByText(/newsletter/i)).not.toBeInTheDocument();
  });

  it("shows field errors and does not submit when required fields are empty", async () => {
    render(<EnquiryForm />);
    fireEvent.click(screen.getByRole("button", { name: "Send enquiry" }));
    expect(await screen.findByText("Please correct the highlighted fields.")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows success only after the server confirms the send", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ ok: true, sent: true, message: "Thank you. Sent." }), { status: 201 }));
    render(<EnquiryForm />);
    fill();
    fireEvent.click(screen.getByRole("button", { name: "Send enquiry" }));
    expect(await screen.findByText("Enquiry sent")).toBeInTheDocument();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/enquiry");
    expect(JSON.parse(init.body)).toMatchObject({ email: "ada@example.com", consent: true, company_fax: "" });
  });

  it("shows the fallback message when the service is unavailable", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ ok: false, message: "Enquiries are temporarily unavailable. Please email rayneops.hq@gmail.com directly." }), { status: 503 }),
    );
    render(<EnquiryForm />);
    fill();
    fireEvent.click(screen.getByRole("button", { name: "Send enquiry" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("rayneops.hq@gmail.com"));
    expect(screen.queryByText("Enquiry sent")).not.toBeInTheDocument();
  });

  it("does not show success for a discarded (sent: false) response", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ ok: true, sent: false, message: "Thank you." }), { status: 202 }));
    render(<EnquiryForm />);
    fill();
    fireEvent.click(screen.getByRole("button", { name: "Send enquiry" }));
    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    expect(screen.queryByText("Enquiry sent")).not.toBeInTheDocument();
  });
});
