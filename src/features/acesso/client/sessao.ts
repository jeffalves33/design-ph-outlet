"use client";

import type { PerfilAutorizado } from "../politica";

export type SessaoCliente = Readonly<{
  ok: boolean;
  perfil: (PerfilAutorizado & { nome: string }) | null;
}>;

let consultaEmAndamento: Promise<SessaoCliente> | null = null;

/**
 * Compartilha a mesma renovação entre componentes montados simultaneamente.
 * Isso evita duas trocas concorrentes do refresh token ao abrir uma página.
 */
export function consultarSessaoCliente(): Promise<SessaoCliente> {
  if (consultaEmAndamento) return consultaEmAndamento;
  consultaEmAndamento = fetch("/api/acesso", { cache: "no-store", credentials: "same-origin" })
    .then(async (resposta) => {
      const dados = resposta.ok
        ? await resposta.json() as { perfil?: SessaoCliente["perfil"] }
        : null;
      return { ok: resposta.ok, perfil: dados?.perfil ?? null };
    })
    .catch(() => ({ ok: false, perfil: null }))
    .finally(() => { consultaEmAndamento = null; });
  return consultaEmAndamento;
}
