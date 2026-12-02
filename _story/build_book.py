#!/usr/bin/env python3
"""Build assets/js/meridian-book.js from _story/afterlift-book.md (the book's machine-readable master).

Each page becomes {id, title, part, cut, blocks, choices, arrive}.
blocks: list of ['p', text] | ['$', [lines]] | ['>', text] | ['br'] | ['if', [[cond, blocks], ...]]
choices: [label, goto, sets, shownIf]
Inline [if]...[end] inside a paragraph is resolved by the engine at read time.
"""
import json, re, sys, os

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'afterlift-book.md')
OUT = os.path.join(HERE, '..', 'assets', 'js', 'meridian-book.js')

# Default answers to the open questions in the book (see the story notes):
#  - Ending 9's command is free /meridian/* (16 characters + Enter = 17 users).
FIXES = [
    ('$ free /meridian\n\nGus, with flour on his fingers.', '$ free /meridian/*\n\nGus, with flour on his fingers.'),
]

MARK = re.compile(r'^\[(if|elif) (.+)\]$|^\[(else|end)\]$')


def parse_blocks(lines):
    """Turn text lines into nested blocks."""
    root = []
    stack = [(root, None)]  # (list being filled, if-node)

    def cur():
        return stack[-1][0]

    para = []

    def flush():
        if para:
            txt = ' '.join(l.strip() for l in para).strip()
            if txt:
                cur().append(['p', txt])
            para.clear()

    i = 0
    while i < len(lines):
        ln = lines[i].rstrip()
        m = MARK.match(ln.strip())
        if m:
            flush()
            kind = m.group(1) or m.group(3)
            if kind == 'if':
                node = ['if', [[m.group(2), []]]]
                cur().append(node)
                stack.append((node[1][0][1], node))
            elif kind == 'elif':
                node = stack[-1][1]
                stack.pop()
                node[1].append([m.group(2), []])
                stack.append((node[1][-1][1], node))
            elif kind == 'else':
                node = stack[-1][1]
                stack.pop()
                node[1].append(['else', []])
                stack.append((node[1][-1][1], node))
            else:  # end
                stack.pop()
            i += 1
            continue
        s = ln.strip()
        if not s:
            flush(); i += 1; continue
        if s == '⁂':
            flush(); cur().append(['br']); i += 1; continue
        if s.startswith('$ ') or s == '$':
            flush()
            run = []
            while i < len(lines) and (lines[i].strip().startswith('$ ') or lines[i].strip() == '$'):
                run.append(lines[i].strip()[2:])
                i += 1
            cur().append(['$', run])
            continue
        if s.startswith('> '):
            flush(); cur().append(['>', s[2:]]); i += 1; continue
        if s.startswith('`') and s.endswith('`') and s.count('`') == 2:
            flush(); cur().append(['$', [s.strip('`')]]); i += 1; continue
        para.append(s)
        i += 1
    flush()
    if len(stack) != 1:
        raise SystemExit('unbalanced [if] block')
    return root


def parse_sets(s):
    s = s.strip()
    if s in ('—', '-', ''):
        return []
    out = []
    for part in s.split(';'):
        part = part.strip()
        if not part:
            continue
        m = re.match(r'^([A-Za-z][\w-]*)([+-])(\d+)$', part)
        if m:
            out.append([m.group(1), int(m.group(3)) * (1 if m.group(2) == '+' else -1)])
            continue
        k, _, v = part.partition('=')
        out.append([k.strip(), v.strip()])
    return out


def main():
    text = open(SRC, encoding='utf-8').read()
    for a, b in FIXES:
        text = text.replace(a, b)
    lines = text.split('\n')
    pages, order = {}, []
    i = 0
    n = len(lines)
    while i < n:
        m = re.match(r'^## ([a-z0-9-]+) · (.+)$', lines[i])
        if not m or m.group(1).startswith('GATE'):
            i += 1
            continue
        pid, title = m.group(1), m.group(2).strip()
        i += 1
        meta = {}
        while i < n and lines[i].startswith('- '):
            k, _, v = lines[i][2:].partition(':')
            meta[k.strip()] = v.strip()
            i += 1
        # text
        while i < n and lines[i].strip() != '### Text':
            i += 1
        i += 1
        body = []
        while i < n and lines[i].strip() != '### Choices':
            body.append(lines[i])
            i += 1
        i += 1
        choices = []
        while i < n and not lines[i].startswith('## ') and not lines[i].startswith('# '):
            row = lines[i].strip()
            if row.startswith('|') and not row.startswith('| label') and not row.startswith('| ---'):
                cells = [c.strip() for c in row.strip('|').split('|')]
                if len(cells) >= 4:
                    label, goto, sets, shown = cells[0], cells[1], cells[2], cells[3]
                    choices.append([label, goto, parse_sets(sets), '' if shown == 'always' else shown])
            i += 1
        arrive = parse_sets(meta.get('on_arrival', '').replace(',', ';')) if meta.get('on_arrival') else []
        cut = meta.get('cutscene', 'none')
        pages[pid] = {
            't': title, 'part': meta.get('part', ''),
            'cut': [] if cut in ('none', '') else [c.strip() for c in cut.split(',')],
            'b': parse_blocks(body), 'c': choices, 'a': arrive,
        }
        order.append(pid)
    # sanity: every goto exists
    bad = [(p, c[1]) for p in order for c in pages[p]['c'] if c[1] not in pages and c[1] not in ('RESTART', 'GATE1', 'GATE2', 'GATE3')]
    if bad:
        raise SystemExit('missing pages: %r' % bad)
    js = ('/* Afterlift: the book. Generated by _story/build_book.py from _story/afterlift-book.md. Do not edit by hand. */\n'
          'window.AfterliftBook = ' + json.dumps({'order': order, 'pages': pages}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(OUT, 'w', encoding='utf-8').write(js)
    print('%d pages, %d bytes' % (len(order), len(js)))


if __name__ == '__main__':
    main()
