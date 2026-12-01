# Web (`@beverage/web`)

React 19 + Vite (via Vite+) + TanStack Router/Query + Tailwind 4, em **Clean Architecture com
as camadas dentro de cada módulo** ([ADR 0016](../../docs/adr/0016-clean-architecture-por-modulo.md)).
Estrutura e regra de dependência em [docs/arquitetura.md](../../docs/arquitetura.md#web-appswebsrc).

## Onde cada coisa mora

- `src/routes/` — rotas por arquivo do TanStack Router (`autoCodeSplitting`), finas: só
  `beforeLoad` e a entrada de um flow. `routeTree.gen.ts` é gerado: não edite à mão.
- `src/modules/<m>/` — `domain/` (models + `I<M>Gateway`), `data/` (`<M>Handler extends
  BaseService`), `main/` (`make<M>Gateway()`, `queryOptions`, mutations que invalidam
  **todo** recurso que o servidor altera), `presentation/flows/<tela>/` (`index.ts`,
  `controller.tsx`, `layout.tsx`, `types.ts`, `constants.ts`…).
- Global: `@shared/` (contratos técnicos), `domain/errors`, `data/base-service`, `infra/`
  (axios, localStorage), `main/` (composition root, `query-client`, `query-keys`),
  `presentation/` (`components/` de UI compartilhada, `flows/app-shell`, `utils/toast`,
  `utils/format`).

## Um endpoint novo

1. Método no `I<M>Gateway` (`modules/<m>/domain/`).
2. Implementação no `<M>Handler` com `this.send<T>({ url, method })`.
3. `queryOptions` ou mutation em `modules/<m>/main/`, com `useInvalidate(...)` de tudo o
   que o efeito no servidor atinge.
4. O controller do flow usa a query/mutation; o layout só recebe props.

## Regras

- Respeite a regra de dependência das camadas; o Oxlint (`no-restricted-imports`, no
  `vite.config.ts` da raiz) barra o resto. De outro módulo, importe só `main/`, tipos de
  `domain/` ou a entrada de um flow.
- Erros: handlers lançam erros de domínio (`@domain/errors`); a tela decide pelo tipo
  (`error instanceof NotFoundError`), nunca pelo axios. O toast de erro é global
  (`main/query/query-client.ts`); use `meta: { toastError: false }` quando a tela mostra o
  erro.
- Controller tem o estado; layout é JSX puro (sem `useState`, `useEffect` nem query).
  Componente sem estado continua um `.tsx` simples. Sem barrels além do `index.ts` do flow.
- Com o React Compiler, o layout memoiza o `{...register('campo')}`: depois de um `reset()` o
  campo não é registrado de novo e o valor antigo fica na tela. Para limpar um formulário que
  continua aberto, use `setValue`.
- Convenções do guia nos módulos: named exports, interfaces `I*`, types `T*`, `useState`
  terminando em `State`, `cond ? <X /> : null` (nunca `&&`), ternário de prop vira constante.
- Modais usam o `<Modal>` (`<dialog>` nativo com `showModal`: foco preso, Esc e clique fora
  chamam `onClose`). Campo que recebe o foco ao abrir leva `data-autofocus`, nunca
  `autoFocus`; fora de modal, o controller foca (`setFocus` do react-hook-form ou um ref).
- Formulários usam os schemas do shared via `@hookform/resolvers`. Como os schemas base não
  têm `.default()`, o formulário fornece os próprios `defaultValues`.
- Preço da venda só pelo `priceSale` do shared; nada de float.

## PDV

A venda em andamento é a sessão do PDV, `modules/sale/domain/sale-session.ts`, em TypeScript
puro: a Venda, a fila de `sale-queue.ts` (operações uma por vez, quantidades pendentes
confirmadas antes de qualquer outra), o checkout (forma de pagamento, valor recebido, cliente,
nota) e as regras de conclusão, incluindo as formas ligadas nas Configurações. Regra nova da
venda vai na sessão, com teste em `sale-session.test.ts` sobre o `FakeSaleGateway`. O flow
`presentation/flows/sale/` só liga a sessão ao React (`use-sale-session.ts`) e cuida de
modais, foco e atalhos (tabela `SALE_HOTKEYS`). Os verbos (Bipar × Alterar quantidade, Remover × Cancelar)
estão no [CONTEXT.md](../../CONTEXT.md).

Testes da web: [docs/agentes/testes.md](../../docs/agentes/testes.md).
