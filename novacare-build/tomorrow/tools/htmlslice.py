"""Exact-substring extraction of an element's inner HTML from untrusted HTML (parsed as data only).

inner_html(raw, match) -> list of (start, end) offsets of the inner HTML of every element for which
match(tag, attrs_dict, ancestors) is True. ancestors = list of (tag, attrs_dict) from root to parent.
"""
from html.parser import HTMLParser

VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source',
        'track', 'wbr', 'keygen', 'command'}


class _Slicer(HTMLParser):
    def __init__(self, raw, match):
        super().__init__(convert_charrefs=False)
        self.raw = raw
        self.match = match
        self.line_starts = [0]
        for i, ch in enumerate(raw):
            if ch == '\n':
                self.line_starts.append(i + 1)
        self.stack = []  # (tag, attrs, inner_start, is_target)
        self.results = []

    def _off(self):
        line, col = self.getpos()
        return self.line_starts[line - 1] + col

    def handle_starttag(self, tag, attrs):
        start = self._off()
        text = self.get_starttag_text() or ''
        inner_start = start + len(text)
        ad = {k: (v if v is not None else '') for k, v in attrs}
        if tag in VOID:
            return
        anc = [(t, a) for (t, a, _, _) in self.stack]
        is_target = bool(self.match(tag, ad, anc))
        self.stack.append((tag, ad, inner_start, is_target))

    def handle_startendtag(self, tag, attrs):
        return

    def handle_endtag(self, tag):
        pos = self._off()
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                popped = self.stack[i:]
                del self.stack[i:]
                el = popped[0]
                if el[3]:
                    self.results.append((el[2], pos))
                return


def inner_html_spans(raw, match):
    p = _Slicer(raw, match)
    p.feed(raw)
    p.close()
    return sorted(p.results)


def has_class(attrs, cls):
    return cls in (attrs.get('class') or '').split()
