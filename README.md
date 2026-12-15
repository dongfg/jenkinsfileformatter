# Jenkinsfile Formatter

[Open the online formatter](https://jenkinsfileformatter.vercel.app/) · [Read the formatting guide](https://jenkinsfileformatter.vercel.app/#guide)

Format Jenkins pipeline code in your browser. Compare the original Jenkinsfile with a live preview, switch between 2 and 4 spaces, and copy the result without changing the input.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/editor-dark.png">
  <img src="docs/editor-light.png" alt="Jenkinsfile Formatter showing a build and test pipeline beside its two-space preview">
</picture>

## Try it

1. Paste a Jenkinsfile into **Input** or try the built-in example.
2. Choose **2 spaces** or **4 spaces**. The preview updates automatically. Press **Ctrl + Enter** or **⌘ + Enter** to format immediately.
3. Review **Output** and select **Copy**. Use **Clear** to remove the saved input.

The editor follows your system theme by default. Choose light or dark mode in the toolbar to override it.

## Example

A stage with unindented steps

```groovy
stage('Test') {
steps {
sh 'npm test'
}
}
```

The same stage with two spaces per level

```groovy
stage('Test') {
  steps {
    sh 'npm test'
  }
}
```

## Privacy and limitations

Formatting runs in a browser worker using [Prettier](https://prettier.io/) and [prettier-plugin-groovy](https://github.com/nice-move/prettier-plugin-groovy). The [CodeMirror](https://codemirror.net/) editor saves input and preferences in local storage. Production builds use Vercel Web Analytics for page views. The app does not send editor contents to the analytics service.

The formatter does not execute pipelines or validate Jenkins steps. Review multiline strings and shell scripts before committing. See the [Jenkins Pipeline syntax reference](https://www.jenkins.io/doc/book/pipeline/syntax/) for supported syntax.

## Local development

Use Node.js 24 LTS and the pnpm version specified in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Run checks and preview the production build

```sh
pnpm lint
node --test src/format.test.js
pnpm build
pnpm preview
```

The [Jenkins](https://www.jenkins.io/) logo shown in the app and screenshots is licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

## Search indexing

After a successful Vercel production deployment, [Notify IndexNow](.github/workflows/indexnow.yml) verifies the public ownership file and submits the homepage to [IndexNow](https://www.indexnow.org/documentation). Preview deployments are skipped. A successful submission confirms receipt, not indexing. If the canonical domain changes, update the workflow's site URL alongside the sitemap and page metadata.
