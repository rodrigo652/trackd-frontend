# Trackd

O Trackd é um diário musical inspirado no Letterboxd: descubra álbuns, explore suas faixas e registre suas opiniões com avaliações e reviews. O catálogo é integrado ao Spotify por meio da API backend do projeto.

## Funcionalidades

- Buscar álbuns, artistas e bandas.
- Explorar lançamentos recentes.
- Ver detalhes do álbum, incluindo capa, data de lançamento, número de faixas e tracklist.
- Criar uma conta e entrar com usuário ou e-mail.
- Avaliar álbuns de 1 a 5 estrelas e escrever reviews.
- Consultar as avaliações e a média da comunidade.

## Tecnologias

- Angular 21
- TypeScript
- RxJS
- API backend para autenticação, catálogo de álbuns e reviews
- Spotify como fonte de dados do catálogo, integrado pelo backend

## Requisitos

- Node.js e npm
- API backend do Trackd em execução e configurada para acessar o catálogo do Spotify

Por padrão, o frontend espera a API em `http://localhost:8080/api`. Sem o backend disponível, a interface abre, mas buscas, detalhes, autenticação e reviews não funcionarão.

## Como executar

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Inicie a API backend na porta `8080`.

3. Inicie o frontend:

   ```bash
   npm start
   ```

4. Acesse [http://localhost:4200](http://localhost:4200).

Para apontar para outra URL de API, altere os endereços base nos serviços [`album.service.ts`](src/app/services/album.service.ts) e [`auth.service.ts`](src/app/services/auth.service.ts), além da URL usada pelo interceptor de autenticação em [`auth.interceptor.ts`](src/app/interceptors/auth.interceptor.ts).

## Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm start` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera a build de produção em `dist/` |
| `npm test` | Executa os testes unitários |
| `npm run watch` | Gera a build de desenvolvimento em modo watch |

## Estrutura do projeto

```text
src/app/
├── components/     # Componentes compartilhados, como a navegação
├── interceptors/   # Interceptor HTTP para autenticação
├── models/         # Modelos de álbuns, reviews e usuários
├── pages/          # Início, detalhes do álbum e autenticação
└── services/       # Comunicação com a API backend
```

## Rotas

- `/` — busca e descoberta de álbuns
- `/album/:id` — detalhes do álbum e reviews da comunidade
- `/login` — entrar ou criar uma conta

