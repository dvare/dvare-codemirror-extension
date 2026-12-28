CodeMirror-Extension
=================
<!--
[![NPM version](https://img.shields.io/npm/v/dvare-codemirror-extension.svg)](https://www.npmjs.org/package/dvare-codemirror-extension)
-->
[CodeMirror](https://github.com/marijnh/CodeMirror) is JavaScript component that provides a code editor in the browser. 

[Dvare Framework CodeMirror-Extension](https://github.com/angelozerr/CodeMirror-Extension) provides dvare framework support for CodeMirror


## Try the extension

Run `npm install`, then open `demo/dvare.html` in a browser. Use Ctrl+Space to complete operations and types in the Dvare mode.

The operation vocabulary follows [Dvare Framework 4.0-SNAPSHOT](https://github.com/dvare/dvare-framework/tree/56941f7c4a884a32523732cc6177e4bbab915703).

| Rule | Expected Dvare result |
| --- | --- |
| `[1,2,2,3] -> distinct() -> take(2)` | `[1, 2]` |
| `containsAny(['A','B'], ['B','C'])` | `true` |
| `coalesce(null, 'Default')` | `'Default'` |

Run `npm test` to check highlighting and completion.
