# Edu em Pauta
Blog pessoal em português feito com Hugo Extended 0.156.0 e Hextra 0.12.3 (tema incluído como submódulo Git).
Hospedagem sugerida: GitHub Pages, em um repositório público **novo**, no plano gratuito.
Não é necessário comprar domínio, servidor, banco de dados ou assinar serviço.

## Visualizar no computador
Instale o [Hugo Extended](https://gohugo.io/installation/) e clone o projeto com `git clone --recurse-submodules https://github.com/SempreDuds/blog-do-edu.git`.
No terminal, dentro da pasta que contém hugo.yaml:
```bash
hugo server --buildDrafts --baseURL http://localhost:1313/
```
Abra http://localhost:1313/.

## Publicar no GitHub Pages (sem custo)
1. Crie um repositório público novo, por exemplo `blog-do-edu`.
2. Envie o conteúdo da pasta (inclusive a pasta oculta .github) para a branch principal `main`. Não envie a pasta public nem credenciais.
3. Em Settings > Pages > Build and deployment, escolha **GitHub Actions**.
4. Na aba Actions, execute o fluxo "Deploy Hugo site to Pages" ou envie uma alteração à branch main.
5. Consulte o endereço real em Settings > Pages. O fluxo usa automaticamente o endereço correto da hospedagem.
6. Para cada novo artigo publicado, envie a alteração ao GitHub. A página é gerada novamente.
O endereço em hugo.yaml é o do GitHub Pages deste projeto.

## Escrever um artigo
Crie um arquivo Markdown em `content/blog/`, por exemplo `meu-artigo.md`.
Use um cabeçalho como este:
```yaml
---
title: "Meu primeiro artigo"
date: 2027-01-01
description: "Uma breve introdução."
temas: ["cultura-e-vida"]
tags: ["leitura"]
assunto: "livros"
resumo: ["Primeiro ponto principal.", "Segundo ponto principal."]
draft: true
---
```
Escreva o texto abaixo do cabeçalho. Quando estiver pronto para tornar o texto público, altere `draft: true` para `draft: false`. A publicação exclui rascunhos.

Editorias disponíveis: `mundo`, `inovacao`, `esportes`, `cultura-e-vida`. Escolha a editoria principal; use tags para temas específicos. `assunto` reúne matérias afins (ex.: `cinema`, `livros`, `futebol`, `ia`); `resumo` contém 2–3 fatos principais ou hipóteses claramente marcadas. Para comparar perspectivas, inclua `debate: {tema: "Questão", favor: "Argumentos", contrario: "Ressalvas"}` e a chamada `{{< editorial-debate >}}` antes de Minha opinião.

Para alterar o nome do site, edite `title` em hugo.yaml e `content/_index.md`.
Para alterar a apresentação inicial e os cards, edite `layouts/home.html`.
Para alterar as cores e estilos, edite `assets/css/custom.css`.
Para editar a página Sobre, use `content/about.md`.

## Licença do tema
Hextra e o starter são licenciados sob MIT. Os avisos de licença originais estão incluídos.

Para avaliações, inclua `avaliacao: {obra: "Título", tipo: "Livro"}` no cabeçalho. Acrescente `nota: 8.5` e `comentario` dentro desse objeto **apenas quando o Edu informar sua nota pessoal**. O intervalo válido é 0 a 10.

SEO: `seo_title` apresenta um título curto e descritivo no Google sem substituir a manchete editorial. `image_alt` descreve visualmente a capa; `image_credit` identifica sua origem. Use `{{< editorial-cover >}}` no início das matérias, com a imagem local indicada em `image`. Tags com menos de 3 matérias continuam acessíveis, mas ficam fora do sitemap e recebem noindex.
