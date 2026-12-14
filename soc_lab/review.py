"""Automatic code review for your SOC Lab fixes.

It reads your file without running it and points out common problems and
more Pythonic ways to write things. It is a helper, not a full review: for
that, ask Claude in the chat ("review case 3").
"""
import ast
from pathlib import Path


def _names_used(tree):
    used = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Name):
            used.add(node.id)
        elif isinstance(node, ast.Attribute):
            base = node
            while isinstance(base, ast.Attribute):
                base = base.value
            if isinstance(base, ast.Name):
                used.add(base.id)
    return used


def _is_open_call(node):
    return (isinstance(node, ast.Call) and isinstance(node.func, ast.Name)
            and node.func.id == "open")


def review(path, case_number=0):
    """Return a list of (kind, line, message). kind is 'fix' or 'tip'."""
    path = Path(path)
    try:
        source = path.read_text(encoding="utf-8")
    except OSError:
        return [("fix", 0, "Could not read your file.")]
    try:
        tree = ast.parse(source)
    except SyntaxError as e:
        return [("fix", e.lineno or 0, "Python cannot read this file: %s." % e.msg)]

    notes = []
    code_lines = [ln for ln in source.splitlines() if ln.strip() and not ln.strip().startswith("#")]
    if not code_lines:
        return [("fix", 0, "There is no code yet, only comments.")]

    with_opens = set()
    for node in ast.walk(tree):
        if isinstance(node, (ast.With,)):
            for item in node.items:
                if _is_open_call(item.context_expr):
                    with_opens.add(id(item.context_expr))

    funcs = [n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)]
    for node in ast.walk(tree):
        line = getattr(node, "lineno", 0)
        if isinstance(node, ast.ExceptHandler) and node.type is None:
            notes.append(("fix", line, "A bare `except:` catches every error, even typing mistakes. "
                                        "Name the error you expect, such as `except ValueError:` (Module 8)."))
        elif _is_open_call(node) and id(node) not in with_opens:
            notes.append(("tip", line, "Open files with `with open(...) as f:` so they are always closed (Module 7, Step 1)."))
        elif (isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "range"
              and node.args and isinstance(node.args[0], ast.Call)
              and isinstance(node.args[0].func, ast.Name) and node.args[0].func.id == "len"):
            notes.append(("tip", line, "`for i in range(len(items))` works, but `for item in items:` "
                                       "(or `enumerate(items)` if you need the number) is clearer (Module 4, Step 7)."))
        elif isinstance(node, ast.Compare):
            for op, right in zip(node.ops, node.comparators):
                if isinstance(op, (ast.Eq, ast.NotEq)) and isinstance(right, ast.Constant) and right.value is None:
                    notes.append(("tip", line, "Compare with None using `is None` / `is not None` (Module 9, Step 3)."))
                if isinstance(op, (ast.Eq, ast.NotEq)) and isinstance(right, ast.Constant) and right.value in (True, False) \
                        and isinstance(right.value, bool):
                    notes.append(("tip", line, "No need for `== True`: write `if found:` or `if not found:`."))
        elif isinstance(node, ast.FunctionDef):
            for d in node.args.defaults:
                if isinstance(d, (ast.List, ast.Dict, ast.Set)):
                    notes.append(("fix", line, "A list or dict as a default value is shared between calls. "
                                               "Use `None` and create it inside the function."))
            if len(node.body) > 0 and not ast.get_docstring(node) and case_number >= 3:
                notes.append(("tip", line, "Function `%s` has no docstring. One line saying what it returns helps "
                                           "the next analyst (Module 5, Step 4)." % node.name))
        elif isinstance(node, ast.Global):
            notes.append(("tip", line, "`global` makes code hard to follow. Pass values in and `return` results instead."))

    # unused imports
    used = _names_used(tree)
    for node in tree.body:
        if isinstance(node, (ast.Import, ast.ImportFrom)):
            for alias in node.names:
                name = (alias.asname or alias.name).split(".")[0]
                if name != "*" and name not in used:
                    notes.append(("tip", node.lineno, "`%s` is imported but never used. Remove it." % name))

    # long lines
    for i, ln in enumerate(source.splitlines(), 1):
        if len(ln) > 100:
            notes.append(("tip", i, "This line is %d characters long. Split it to keep it readable (under about 80)." % len(ln)))
            break

    # structure for the harder cases
    if case_number >= 3 and not funcs:
        notes.append(("tip", 0, "From Case 3 on, put the main work in a function (for example `def find_alerts(lines):`). "
                                "Functions are easier to test and reuse (Module 5)."))
    if case_number >= 6 and not any(isinstance(n, ast.If) and "__name__" in ast.dump(n.test) for n in tree.body):
        notes.append(("tip", 0, "Real tools end with `if __name__ == \"__main__\":` so other scripts can import "
                                "your functions without running them (Module 16, Step 3)."))

    # de-duplicate same message
    seen, out = set(), []
    for kind, line, msg in notes:
        if (kind, msg) not in seen:
            seen.add((kind, msg))
            out.append((kind, line, msg))
    return out


def format_review(notes):
    if not notes:
        return ["Review: nothing to point out. Clear, tidy code."]
    out = ["Review (automatic):"]
    for kind, line, msg in notes:
        where = "line %d: " % line if line else ""
        out.append("  %s %s%s" % ("[fix]" if kind == "fix" else "[tip]", where, msg))
    return out
