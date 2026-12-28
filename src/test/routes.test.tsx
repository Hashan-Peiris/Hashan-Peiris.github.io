import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import App from "@/App";
import { blogs } from "@/data/blogs";

vi.mock("@/components/AnimatedBackground", () => ({ default: () => null }));

it("opens the research timeline with the current Hopkins appointment first", () => {
  window.history.replaceState(null, "", "/#experience");
  render(<App />);
  const first = document.querySelector("#experience .timeline-item");
  expect(first).toHaveTextContent("Postdoctoral Fellow");
  expect(first).toHaveTextContent("Johns Hopkins University");
  expect(first).toHaveTextContent("Mar 2026 – Present");
  expect(screen.getByText("Dec 2022 – Mar 2026")).toBeInTheDocument();
  expect(screen.getByText("Defended Mar 2026")).toBeInTheDocument();
});

it("opens a blog from the homepage", () => {
  window.history.replaceState(null, "", "/");
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Personal" }));
  const post = blogs[0];
  fireEvent.click(screen.getByRole("link", { name: new RegExp(post.title) }));
  expect(window.location.pathname).toBe(`/blog/${post.slug}`);
  expect(screen.getByRole("heading", { name: post.title })).toBeInTheDocument();
});

it.each(blogs)("opens a direct link to $title", ({ slug, title }) => {
  window.history.replaceState(null, "", `/blog/${slug}/`);
  render(<App />);
  expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
});

it("shows the missing-page view for an unknown route", () => {
  window.history.replaceState(null, "", "/missing-page");
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  try {
    render(<App />);
    expect(screen.getByRole("heading", { name: "404" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Return to Home" })).toHaveAttribute("href", "/");
  } finally {
    log.mockRestore();
  }
});

it("keeps inactive navigation out of the tab order and links to the selected section", () => {
  window.history.replaceState(null, "", "/");
  render(<App />);
  expect(screen.queryByRole("button", { name: "About" })).toBeNull();
  expect(screen.queryByRole("main")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Research" }));
  fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  expect(window.location.hash).toBe("#projects");
  expect(screen.getByRole("button", { name: "Projects" })).toHaveAttribute("aria-current", "location");
});

it("returns to the blog list and preserves the publication date", () => {
  window.history.replaceState(null, "", "/blog/" + blogs[0].slug);
  render(<App />);
  expect(screen.getByText("January 15, 2024")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Back to blogs" }));
  expect(window.location.hash).toBe("#blogs");
  expect(screen.getByText("Jan 15, 2024")).toBeVisible();
});

it("opens a gallery deep link and navigates photos with the keyboard", () => {
  window.history.replaceState(null, "", "/#photos");
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "View Conference presentation" }));
  const dialog = screen.getByRole("dialog", { name: "Conference presentation" });
  fireEvent.keyDown(dialog, { key: "ArrowLeft" });
  expect(dialog).toHaveAccessibleName("Science visualization");
  fireEvent.click(screen.getByRole("button", { name: "Next photo" }));
  expect(dialog).toHaveAccessibleName("Conference presentation");
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog")).toBeNull();
});
