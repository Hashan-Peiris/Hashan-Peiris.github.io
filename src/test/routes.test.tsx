import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import App from "@/App";
import { blogs } from "@/data/blogs";

vi.mock("@/components/AnimatedBackground", () => ({ default: () => null }));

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
