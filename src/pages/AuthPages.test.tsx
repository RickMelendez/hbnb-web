import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError, getMe, getPlaces, login, register } from "../api/client";
import { AuthProvider } from "../auth/AuthContext";
import { HomePage } from "./HomePage";
import { LoginPage } from "./LoginPage";
import { RegisterPage } from "./RegisterPage";

vi.mock("../api/client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../api/client")>()),
  getMe: vi.fn(),
  getPlaces: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
}));

const SOL = { id: "u1", first_name: "Sol", last_name: "Vega", email: "sol@test.com", created_at: "", updated_at: "" };

function renderAt(entry: string | { pathname: string; state: unknown }) {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/places/:placeId" element={<p>Place page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

async function fillLogin() {
  await userEvent.type(screen.getByLabelText("Email"), SOL.email);
  await userEvent.type(screen.getByLabelText("Password"), "pw-123456");
  await userEvent.click(screen.getByRole("button", { name: "Log in" }));
}

describe("LoginPage", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(getPlaces).mockResolvedValue([]);
    vi.mocked(getMe).mockResolvedValue(SOL);
  });

  it("should show the api message on wrong credentials", async () => {
    vi.mocked(login).mockRejectedValue(new ApiError("Invalid email or password", 401));
    renderAt("/login");

    await fillLogin();

    expect(await screen.findByText("Invalid email or password")).toBeTruthy();
  });

  it("should go home after logging in", async () => {
    vi.mocked(login).mockResolvedValue("tok");
    renderAt("/login");

    await fillLogin();

    expect(await screen.findByText("Warm light for a few nights.")).toBeTruthy();
  });

  it("should return to the place that sent you to log in", async () => {
    vi.mocked(login).mockResolvedValue("tok");
    renderAt({ pathname: "/login", state: { from: "/places/p1" } });

    await fillLogin();

    expect(await screen.findByText("Place page")).toBeTruthy();
  });
});

describe("RegisterPage", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(getPlaces).mockResolvedValue([]);
    vi.mocked(getMe).mockResolvedValue(SOL);
  });

  it("should log the new user in after registering", async () => {
    vi.mocked(register).mockResolvedValue(SOL);
    vi.mocked(login).mockResolvedValue("tok");
    renderAt("/register");
    await userEvent.type(screen.getByLabelText("First name"), "Sol");
    await userEvent.type(screen.getByLabelText("Last name"), "Vega");
    await userEvent.type(screen.getByLabelText("Email"), SOL.email);
    await userEvent.type(screen.getByLabelText("Password"), "pw-123456");

    await userEvent.click(screen.getByRole("button", { name: "Create account" }));

    await screen.findByText("Warm light for a few nights.");
    expect(localStorage.getItem("hbnb.token")).toBe("tok");
  });

  it("should show the api message when the email is taken", async () => {
    vi.mocked(register).mockRejectedValue(new ApiError("Email already registered", 409));
    renderAt("/register");
    await userEvent.type(screen.getByLabelText("First name"), "Sol");
    await userEvent.type(screen.getByLabelText("Last name"), "Vega");
    await userEvent.type(screen.getByLabelText("Email"), SOL.email);
    await userEvent.type(screen.getByLabelText("Password"), "pw-123456");

    await userEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Email already registered")).toBeTruthy();
  });
});
