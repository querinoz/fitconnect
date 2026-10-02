import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ZenithMetric } from "./zenith-metric";

describe("<ZenithMetric />", () => {
  it("renders real values when available", () => {
    render(<ZenithMetric label="HRV" value={58} unit="ms" />);
    expect(screen.getByText("58")).toBeInTheDocument();
    expect(screen.getByText("ms")).toBeInTheDocument();
  });

  it("never invents numbers — shows NOT_CONNECTED", () => {
    render(<ZenithMetric label="HRV" status="NOT_CONNECTED" />);
    expect(screen.getByText("NOT_CONNECTED")).toBeInTheDocument();
    expect(screen.queryByText(/\d/)).not.toBeInTheDocument();
  });

  it("defaults null value to MISSING", () => {
    render(<ZenithMetric label="Sleep" value={null} />);
    expect(screen.getByText("MISSING")).toBeInTheDocument();
  });
});
