# MiraCast

**Aplicação web gamificada para o ensino de estereoquímica com visualização molecular 3D.**

O MiraCast foi desenvolvido como Trabalho de Conclusão de Curso em Sistemas de Informação. O projeto oferece a professores e estudantes uma expedição didática para explorar orientação espacial, geometria tetraédrica, quiralidade, enantiomeria e atividade óptica.

[Como usar](#como-usar) · [Execução local](#execução-local) · [Validação](#validação) · [Como citar](#como-citar)

## A expedição

O percurso reúne 18 atividades, da classificação de representações espaciais à conclusão, com orientações da Dra. Mira, desafios interativos e explicações para as alternativas incorretas. As respostas objetivas compõem a pontuação automática. As respostas abertas ficam disponíveis para leitura do professor.

| Fase | Tema |
| --- | --- |
| 1 | Orientação espacial |
| 2 | Carbono tetraédrico |
| 3 | Imagens no espelho |
| 4 | Quiralidade em outra molécula |
| 5 | As duas formas do cristal |

Ao entrar em uma fase, um cartão apresenta seu nome e sua cor por dois segundos, com fundo desfocado. A transição respeita a preferência por movimento reduzido. Na conclusão, o estudante pode rever respostas e explicações, consultar as conquistas e imprimir ou salvar em PDF o certificado de conclusão da expedição.

## Como usar

1. **Professor.** Entre com e-mail e senha, crie uma turma em **Minhas turmas** e compartilhe o código de dez caracteres ou o link de convite.
2. **Estudante.** Informe seu nome e o código da turma, ou abra o link de convite. Aguarde na sala de espera até o professor iniciar a expedição.
3. **Acompanhamento.** Em **Alunos e progresso**, o professor acompanha as etapas, as respostas e as questões com mais erros. O estudante pode recarregar a mesma aba e retomar a sessão e os rascunhos.
4. **Encerramento.** Ao encerrar a expedição, o código deixa de aceitar novos ingressos e envios, e os resultados passam para **Expedições anteriores**. Para outra aplicação, crie uma nova turma e compartilhe o novo código.

Em **Expedições anteriores**, o professor pode excluir uma expedição e seus resultados, mantendo a turma encerrada. O botão **×** em **Minhas turmas** exclui definitivamente a turma, suas participações, respostas e histórico após confirmação. As identidades anônimas do Supabase Auth têm ciclo de vida próprio e permanecem registradas após essa operação. [Sessões anônimas do Supabase](https://supabase.com/docs/guides/auth/auth-anonymous#automatic-cleanup)

### Visualização molecular

- Em **Tente sobrepor**, use **Abrir visualização molecular 3D** para comparar as duas formas lado a lado ou sobrepor seus centros e examinar a disposição dos ligantes.
- Em **Compare as duas formas do cristal**, use **Explorar o cristal em 3D** para alternar entre a vista individual e a comparação.
- Gire o modelo com mouse, toque ou setas do teclado. Use a roda do mouse, a pinça ou o controle deslizante para ajustar o zoom. Feche com **Voltar à atividade**, Esc ou o botão Voltar do navegador para retomar a atividade com a opção selecionada.

As duas visualizações usam um modelo didático de bromoclorofluorometano (CHClBrF), com geometria tetraédrica idealizada e comprimentos normalizados. A forma espelhada é gerada por reflexão das coordenadas, preservando a conectividade e as distâncias. [Geometria do modelo](src/utils/moleculeGeometry.ts) · [PubChem, CID 79058](https://pubchem.ncbi.nlm.nih.gov/compound/79058)

## Execução local

Use **Node.js 24**, npm e um projeto Supabase com o esquema descrito abaixo. Para as visualizações 3D, use um navegador com WebGL 2. [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html)

```sh
git clone https://github.com/StenioEric/miracast.git
cd miracast
npm ci
cp .env.example .env.local
```

Preencha o arquivo `.env.local` a partir do [modelo de configuração](.env.example).

| Variável | Valor esperado |
| --- | --- |
| `VITE_SUPABASE_URL` | URL do projeto Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Chave pública com prefixo `sb_publishable_` |
| `VITE_PASSWORD_MIN_LENGTH` | Mínimo de caracteres exigido pelo Supabase Auth. O formulário usa 8 por padrão. |
| `VITE_PASSWORD_REQUIRED_GROUPS` | Grupos exigidos pelo Supabase Auth. Informe `lower`, `upper`, `digit` ou `symbol`, separados por vírgulas. |

Use apenas a chave pública nas variáveis do frontend. Mantenha credenciais administrativas e o arquivo `.env.local` fora do versionamento. [Chaves de API do Supabase](https://supabase.com/docs/guides/getting-started/api-keys)

```sh
npm run dev
```

Abra a URL exibida pelo Vite. Reinicie o servidor de desenvolvimento após editar as variáveis.

### Banco de dados e autenticação

O ambiente usado pela aplicação já contém as tabelas `profiles` e `turmas`, o provisionamento do perfil de professor no cadastro, a geração do código da turma e as políticas de acesso por proprietário. Uma nova instância precisa desse esquema-base antes de receber as migrações abaixo. A [migração de demonstração](supabase/migrations/20261122000000_professor_access.sql) usa o esquema legado `miracast_rooms` e serve ao fluxo de demonstração e ao teste desse esquema.

Aplique as migrações da expedição na ordem a seguir.

1. [Vínculo de alunos e progresso por turma](supabase/migrations/20261123025101_vincula_alunos_as_turmas.sql)
2. [Histórico das expedições](supabase/migrations/20261125232124_expedition_history.sql)
3. [Encerramento e exclusão de expedições](supabase/migrations/20261125232148_fecha_e_exclui_expedicoes.sql)

No Supabase Auth, habilite o cadastro por e-mail e a entrada anônima. Configure o envio de e-mails de confirmação e recuperação. Em **Authentication → URL Configuration**, ajuste a **Site URL** e permita os redirecionamentos de cada ambiente. Para a URL padrão do Vite, use `http://localhost:5173/?auth=confirmacao` e `http://localhost:5173/?auth=recuperacao`. Abra os links no mesmo navegador usado para solicitá-los. [Autenticação por senha](https://supabase.com/docs/guides/auth/passwords) · [URLs de redirecionamento](https://supabase.com/docs/guides/auth/redirect-urls)

## Arquitetura

| Área | Implementação |
| --- | --- |
| Interface | React, TypeScript e CSS, compilados pelo Vite. As [telas](src/pages) têm arquivos TSX e CSS próprios e reutilizam [componentes compartilhados](src/components). |
| Percurso e avaliação | [Fases, sequência e pontuação](src/domain/expedition.ts), [questões e feedback](src/domain/questions.ts) e [rotas das atividades](src/navigation/ActivityRoutes.tsx). |
| Visualização 3D | Three.js no navegador, com o [visualizador molecular](src/components/MoleculeViewer) carregado sob demanda. |
| Persistência e acesso | Supabase Auth e Postgres, integrados pelos [serviços](src/services). As políticas permitem ao professor acessar suas turmas e as funções da expedição limitam cada estudante à própria participação. |

As orientações de manutenção e o padrão de commits estão no [AGENTS.md](AGENTS.md).

## Validação

```sh
npm run lint
npm run build
node --test --test-isolation=none tests/*.test.mjs
```

O build verifica os tipos TypeScript. Os testes automatizados cobrem o percurso, a pontuação, o feedback, a interface e a geometria molecular.

Para executar o fluxo completo com dados fictícios e uma API Supabase simulada:

```sh
npx playwright-core install chromium
npm run test:browser
```

Para usar um Chrome já instalado, defina `MIRACAST_CHROMIUM` com o caminho para o executável. O teste de navegador cobre a jornada do professor e do aluno, as transições de fase, as visualizações 3D e a recuperação após falhas simuladas.

Em uma base de teste com o esquema correspondente e as migrações aplicadas, execute os [testes SQL](supabase/tests) para verificar isolamento de acesso, entrada e progresso, encerramento e exclusão de resultados. As transações dos testes revertem os registros de exemplo ao final.

## Como citar

Ao citar o MiraCast em um trabalho acadêmico, inclua o identificador do commit usado. Para obter esse identificador, execute `git rev-parse HEAD` e use o link permanente do commit no GitHub. Adapte o modelo às normas da sua instituição.

> STÊNIO (StenioEric). *MiraCast: aplicação web gamificada para o ensino de estereoquímica*. Software, 2026. GitHub. Commit: [identificador do commit utilizado].

[Repositório MiraCast](https://github.com/StenioEric/miracast) · [Princípios de citação de software da FORCE11](https://force11.org/info/software-citation-principles-published-2016/)

## Referências didáticas

- **IUPAC Gold Book.** [Quiralidade](https://doi.org/10.1351/goldbook.C01058), [centro de quiralidade](https://doi.org/10.1351/goldbook.C01060), [enantiômero](https://doi.org/10.1351/goldbook.E02069) e [atividade óptica](https://doi.org/10.1351/goldbook.O04303).
- **PubChem.** [Bromoclorofluorometano (CID 79058)](https://pubchem.ncbi.nlm.nih.gov/compound/79058).

## Limites e próximos passos

- A revisão visual com o protótipo original do Figma e a conferência dos enunciados originais continuam pendentes.
- A definição dos relatórios de pesquisa e dos critérios de emissão de diploma segue como trabalho futuro. O certificado disponível na aplicação registra a conclusão da expedição.

## Licença

Código distribuído sob a [licença MIT](LICENSE).
