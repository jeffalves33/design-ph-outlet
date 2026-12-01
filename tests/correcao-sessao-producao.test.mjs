import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ler = (caminho) => readFileSync(new URL(`../${caminho}`, import.meta.url), "utf8");

test("renovação Cognito aceita App Client com ou sem rotação", () => {
  const cognito = ler("src/integrations/server/cognito.ts");
  assert.match(cognito, /GetTokensFromRefreshTokenCommand/);
  assert.match(cognito, /AuthFlow: "REFRESH_TOKEN_AUTH"/);
  assert.match(cognito, /AuthParameters: \{ REFRESH_TOKEN: renovacao \}/);
});

test("painel renova a sessão antes das consultas concorrentes", () => {
  const painel = ler("src/features/painel/components/page-view.tsx");
  const acesso = painel.indexOf("consultarSessaoCliente()");
  const consultas = painel.indexOf("return Promise.all([");
  assert.ok(acesso >= 0 && consultas > acesso);
  assert.match(painel, /if \(!acesso\.ok\) throw new Error\("sessao"\)/);
});

test("componentes compartilham uma única renovação em andamento", () => {
  const sessao = ler("src/features/acesso/client/sessao.ts");
  const shell = ler("src/components/app-shell.tsx");
  const catalogo = ler("src/features/estoque/components/catalogo-view.tsx");
  assert.match(sessao, /let consultaEmAndamento:/);
  assert.match(sessao, /if \(consultaEmAndamento\) return consultaEmAndamento/);
  assert.match(shell, /consultarSessaoCliente\(\)/);
  assert.match(catalogo, /consultarSessaoCliente\(\)[\s\S]*fetch\("\/api\/catalogo"/);
});

test("APIs não repetem GetUser remoto após JWT e vínculo local válidos", () => {
  const sessao = ler("src/features/acesso/server/sessao.ts");
  const trechoSessao = sessao.slice(sessao.indexOf("export async function obterSessao"),
    sessao.indexOf("export async function renovarSessao"));
  const trechoRenovacao = sessao.slice(sessao.indexOf("export async function renovarSessao"));
  assert.doesNotMatch(trechoSessao, /conferirTokenAtivo\(/);
  assert.match(trechoSessao, /verificarToken\(token\)/);
  assert.match(trechoSessao, /obterPerfilLocal\(identidade\)/);
  assert.match(trechoRenovacao, /conferirTokenAtivo\(acesso\)/);
});

test("instalação PWA não suprime o banner nativo sem prompt imediato", () => {
  const instalador = ler("src/components/pwa-install-button.tsx");
  assert.doesNotMatch(instalador, /recebido\.preventDefault\(\)/);
  assert.match(instalador, /await evento\.prompt\(\)/);
});
