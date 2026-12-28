const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const CodeMirror = require("codemirror/addon/runmode/runmode.node");

const helpers = {};
CodeMirror.registerHelper = function (type, name, value) {
    if (!helpers[type]) helpers[type] = {};
    helpers[type][name] = value;
};
CodeMirror.Pos = (line, ch) => ({ line, ch });

const mime = "text/x-dvare";
for (const file of ["mode/dvare/dvare.js", "addon/hint/dvare-hint.js"]) {
    const script = fs.readFileSync(path.join(__dirname, "..", file), "utf8");
    vm.runInNewContext(script, { CodeMirror }, { filename: file });
}

function tokens(line) {
    const result = [];
    CodeMirror.runMode(line, mime, (string, type) => {
        const start = result.length ? result[result.length - 1].end : 0;
        result.push({ string, type, start, end: start + string.length });
    });
    return result;
}

function complete(line, ch = line.length) {
    return helpers.hint[mime]({
        getCursor: () => CodeMirror.Pos(0, ch),
        getTokenAt: () => tokens(line).find(token => token.end >= ch),
        getHelper: (cursor, type) => helpers[type][mime]
    });
}

test("highlights each operator in the list and fallback examples", () => {
    const examples = [
        ["[1,2,2,3] -> distinct()", "distinct"],
        ["[1,2,3] -> take(2)", "take"],
        ["[1,2,3] -> skip(1)", "skip"],
        ["coalesce(null, 'Default')", "coalesce"],
        ["containsAny(['A','B'], ['B','C'])", "containsAny"],
        ["containsNone(['A','B'], ['C'])", "containsNone"],
        ["allMatch(row | row.units > 0)", "allMatch"],
        ["TupleList(code, units) -> select(code)", "TupleList", "select"]
    ];
    for (const [rule, ...operations] of examples) {
        for (const operation of operations) {
            assert.ok(tokens(rule).some(token => token.string === operation && token.type === "keyword"), rule);
        }
    }
});

test("preserves types, qualified fields, and symbolic operators", () => {
    const rule = "def tmp.limit:IntegerType := 2 ^ order.units; order.take";
    for (const [string, type] of [
        ["IntegerType", "variable-3"],
        [":=", "operator"],
        ["^", "operator"],
        ["order.units", "variable-2"],
        ["order.take", "variable-2"]
    ]) {
        assert.ok(tokens(rule).some(token => token.string === string && token.type === type), string);
    }
});

test("suggests operations, supported aliases, and types from the mode vocabulary", () => {
    for (const [prefix, word] of [
        ["[1,2,3] -> ta", "take"],
        ["[1,2,3] -> sk", "skip"],
        ["dis", "distinct"],
        ["coal", "coalesce"],
        ["containsA", "containsAny"],
        ["containsN", "containsNone"],
        ["insideC", "insideComb"],
        ["allM", "allMatch"],
        ["getR", "getRow"],
        ["def tmp.result:TupleListT", "TupleListType"]
    ]) {
        assert.ok(complete(prefix).list.includes(word), prefix);
    }
    assert.deepEqual(Array.from(complete("forE").list), []);
});

test("replaces a partial operation without leaving its old suffix", () => {
    const result = complete("takeOld(2)", 2);
    assert.ok(result.list.includes("take"));
    assert.deepEqual(result.from, CodeMirror.Pos(0, 0));
    assert.deepEqual(result.to, CodeMirror.Pos(0, 7));
});

test("does not suggest operations inside strings, comments, or qualified properties", () => {
    assert.equal(complete("'take'"), undefined);
    assert.equal(complete("/* take */"), undefined);
    assert.equal(complete("order.take"), undefined);
});
