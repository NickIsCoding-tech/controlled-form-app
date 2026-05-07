import { jest } from "@jest/globals";
import request from "supertest";

jest.unstable_mockModule("./db.js", () => ({
  createTableIfNeeded: jest.fn(),
  getAllSignups: jest.fn(() => Promise.resolve([])),
  saveSignup: jest.fn((signup) => Promise.resolve(signup)),
  getSignupsByCategory: jest.fn(() => Promise.resolve([])),
}));

const { app, validateSignup } = await import("./api.js");

describe("signup api validation", () => {
  test("rejects missing name", () => {
    const errors = validateSignup({
      name: "",
      email: "nick@email.com",
      phone: "1234567890",
      category: "Red",
    });

    expect(errors.name).toBe("Name Required");
  });

  test("rejects invalid email", () => {
    const errors = validateSignup({
      name: "Nick",
      email: "bad-email",
      phone: "1234567890",
      category: "Red",
    });

    expect(errors.email).toBe("Invalid Email");
  });

  test("rejects invalid phone", () => {
    const errors = validateSignup({
      name: "Nick",
      email: "nick@email.com",
      phone: "123",
      category: "Red",
    });

    expect(errors.phone).toBe("10-digit Phone Required");
  });

  test("GET /api/signups returns list", async () => {
    const response = await request(app).get("/api/signups");
    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });
});