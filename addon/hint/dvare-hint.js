// CodeMirror, copyright (c) by Marijn Haverbeke and others
// Distributed under an MIT license: http://codemirror.net/LICENSE

(function (mod) {
    if (typeof exports == "object" && typeof module == "object")
        mod(require("codemirror"));
    else if (typeof define == "function" && define.amd)
        define(["codemirror"], mod);
    else
        mod(CodeMirror);
})(function (CodeMirror) {
    "use strict";

    function dvareHint(editor) {
        const cursor = editor.getCursor();
        const token = editor.getTokenAt(cursor);
        if (/\b(?:comment|string)\b/.test(token.type || "")) return;
        if (token.type === "variable-2" || token.string === ".") return;

        const isWord = /^[\w$]+$/.test(token.string);
        const prefix = isWord ? token.string.slice(0, cursor.ch - token.start) : "";
        const words = editor.getHelper(cursor, "hintWords") || [];
        return {
            list: words.filter(function (word) { return word.indexOf(prefix) === 0; }),
            from: CodeMirror.Pos(cursor.line, isWord ? token.start : cursor.ch),
            to: CodeMirror.Pos(cursor.line, isWord ? token.end : cursor.ch)
        };
    }

    CodeMirror.registerHelper("hint", "text/x-dvare", dvareHint);
});
