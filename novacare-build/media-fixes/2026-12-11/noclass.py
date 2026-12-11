import re, sys, json
R = [
 (r'a Class I FDA-registered medical device', 'an FDA-registered medical device'),
 (r'Class I FDA-registered medical device', 'FDA-registered medical device'),
 (r'is a Class I medical device currently registering', 'is a medical device currently registering'),
 # list items / table rows that only state the class
 (r'\s*<li>\s*(✅ )?<strong>Bureau Veritas Tested:?</strong>:? — Class II Medical Device</li>', ''),
 (r'\s*<li>(✅ )?<strong>Bureau Veritas Tested:</strong> Class II Medical Device</li>', ''),
 (r'\s*<tr>\s*<td><strong>Bureau Veritas Tested</strong></td>\s*<td>Class II Medical Device</td>\s*</tr>', ''),
 (r'<p>Class II Medical Device classification\. ', '<p>'),
 (r'Bureau Veritas Tested Class II( and|,| ·) Bureau Veritas [Tt]ested', 'Bureau Veritas tested'),
 (r'Bureau Veritas Tested Class II, Bureau Veritas (BV)', r'Bureau Veritas Tested, Report \1'),
 (r'Bureau Veritas Tested Class II', 'Bureau Veritas Tested'),
 (r'Bureau Veritas [Tt]ested as Class II Medical Devices', 'Bureau Veritas tested'),
 (r'<strong>FDA Registration</strong> — Class II Medical Device status at minimum', '<strong>FDA Registration</strong> — the minimum baseline'),
 (r', classified as (a )?Class II( medical device)? for', ' for'),
 (r'FDA Authorization \(Class II\)', 'FDA De Novo Authorization'),
]
LEFT = re.compile(r'\bclass[- ]?(i{1,3}|[123])[ab]?\b|classif', re.I)
def fix(s):
    for a,b in R: s = re.sub(a,b,s)
    return s
def walk(o):
    if isinstance(o,str): return fix(o)
    if isinstance(o,list): return [walk(x) for x in o]
    if isinstance(o,dict): return {k:walk(v) for k,v in o.items()}
    return o
if __name__=='__main__':
    for p in sys.argv[1:]:
        raw=open(p,encoding='utf-8').read()
        if p.endswith('.json') and '/templates/' not in p:
            new=json.dumps(walk(json.loads(raw)),ensure_ascii=False,indent=2)+'\n'
        else:
            new=fix(raw)  # theme templates: edit raw text, keep formatting/comments
        if new!=raw: open(p,'w',encoding='utf-8').write(new); print('changed',p)
        for m in LEFT.finditer(new):
            ctx=new[max(0,m.start()-60):m.end()+40]
            if 'class=' not in ctx[55:70] and '"class' not in ctx: print('  LEFT',p,repr(ctx))
