import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError, getMe, login } from "../api/client";
import { AuthProvider, useAuth } from "./AuthContext";

vi.mock("../api/client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../api/client")>()),
  login: vi.fn(),
  getMe: vi.fn(),
}));

const ADA = { id: "u1", first_name: "Ada", last_name: "Lovelace", email: "ada@test.com", created_at: "", updated_at: "" };

function LogInButton() {
  const { logIn, user } = useAuth();
  return (
    <>
      <button onClick={() => logIn("ada@test.com", "pw-123456")}>Log in</button>
      <p>{user ? `Hello ${user.first_name}` : "Logged out"}</p>
    </>
  );
}

describe("AuthProvider", () => {
  beforeEach(() => localStorage.clear());

  it("should store the token after logging in", async () => {
    vi.mocked(login).mockResolvedValue("tok");
    vi.mocked(getMe).mockResolvedValue(ADA);
    render(<AuthProvider><LogInButton /></AuthProvider>);

    await userEvent.click(screen.getByRole("button", { name: "Log in" }));

    await waitFor(() => expect(localStorage.getItem("hbnb.token")).toBe("tok"));
  });

  it("should expose the logged-in user", async () => {
    vi.mocked(login).mockResolvedValue("tok");
    vi.mocked(getMe).mockResolvedValue(ADA);
    render(<AuthProvider><LogInButton /></AuthProvider>);

    await userEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText("Hello Ada")).toBeTruthy();
  });

  it("should log out when the stored token is rejected", async () => {
    localStorage.setItem("hbnb.token", "expired");
    vi.mocked(getMe).mockRejectedValue(new ApiError("Login required: Signature has expired", 401));

    render(<AuthProvider><LogInButton /></AuthProvider>);

    await waitFor(() => expect(localStorage.getItem("hbnb.token")).toBeNull());
  });

  it("should keep the token when the server is just unreachable", async () => {
    localStorage.setItem("hbnb.token", "tok");
    vi.mocked(getMe).mockRejectedValue(new TypeError("Failed to fetch"));
    render(<AuthProvider><LogInButton /></AuthProvider>);

    await waitFor(() => expect(getMe).toHaveBeenCalledWith("tok"));

    expect(localStorage.getItem("hbnb.token")).toBe("tok");
  });
});
