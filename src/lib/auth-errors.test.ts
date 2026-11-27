import { describe, expect, it } from "vitest";
import { loginErrorMessage } from "./auth-errors";

describe("loginErrorMessage", () => {
  it("diferencia senha errada, e-mail não confirmado e problema de configuração", () => {
    expect(loginErrorMessage({ code: "invalid_credentials", status: 400 })).toMatch(/senha incorretos/);
    expect(loginErrorMessage({ code: "email_not_confirmed", status: 400 })).toMatch(/não foi confirmado/);
    expect(loginErrorMessage({ status: 401 })).toMatch(/\.env\.local/); // chave inválida
    expect(loginErrorMessage({ status: 0 })).toMatch(/\.env\.local/); // endereço errado / sem conexão
    expect(loginErrorMessage({ code: "over_request_rate_limit", status: 429 })).toMatch(/over_request_rate_limit/);
  });
});
