import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { forwardRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("maplibre-gl/dist/maplibre-gl.css", () => ({}));
vi.mock("@/lib/maps/maplibre-setup", () => ({ ensureMapLibreWorker: () => {} }));
vi.mock("react-map-gl/maplibre", () => {
  const Map = forwardRef<unknown, { children?: ReactNode }>(function Map({ children }, _ref) {
    return <div data-testid="maplibre">{children}</div>;
  });
  return {
    __esModule: true,
    default: Map,
    Source: ({ children }: { children?: ReactNode }) => <>{children}</>,
    Layer: () => null,
    Marker: () => null
  };
});

import { SPOTS_FETCH_TIMEOUT_MS, SportsIntelligenceMap } from "./sports-intelligence-map";

function hangingFetch() {
  return vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (!url.includes("/api/v1/spots?")) return Promise.resolve(new Response("{}", { status: 200 }));
    return new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
    });
  });
}

describe("SportsIntelligenceMap spots loading", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    if (typeof globalThis.ResizeObserver === "undefined") {
      globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      } as unknown as typeof ResizeObserver;
    }
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("never stays on Loading: a request that does not answer becomes unavailable with a retry", async () => {
    const fetchMock = hangingFetch();
    vi.stubGlobal("fetch", fetchMock);
    render(<SportsIntelligenceMap />);
    const root = screen.getByTestId("sports-intelligence-map");
    expect(root).toHaveAttribute("data-source", "loading");

    await act(async () => {
      vi.advanceTimersByTime(400);
    });
    expect(fetchMock.mock.calls.some(([u]) => String(u).includes("/api/v1/spots?"))).toBe(true);
    expect(root).toHaveAttribute("data-source", "loading");

    await act(async () => {
      vi.advanceTimersByTime(SPOTS_FETCH_TIMEOUT_MS + 10);
    });
    expect(root).toHaveAttribute("data-source", "unavailable");
    const retry = screen.getByTestId("spots-retry");

    const before = fetchMock.mock.calls.length;
    fireEvent.click(retry);
    await act(async () => {
      vi.advanceTimersByTime(400);
    });
    expect(fetchMock.mock.calls.length).toBeGreaterThan(before);
    expect(root).toHaveAttribute("data-source", "loading");
  });

  it("shows the empty state once the API answers with no spots", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(new Response(JSON.stringify({ spots: [], source: "empty" }), { status: 200 })))
    );
    render(<SportsIntelligenceMap />);
    await act(async () => {
      vi.advanceTimersByTime(400);
    });
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getByTestId("sports-intelligence-map")).toHaveAttribute("data-source", "empty");
  });
});
