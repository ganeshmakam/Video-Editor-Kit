# words.json -> engine/pledg/captions.js : one-line chunks (<=4 words), film time = VO time + OFFSET
import json, re, sys
OFFSET = 0.3
W = json.load(open('words.json', encoding='utf-8'))['words']
# 1) merge fragments: "16" ",000" / "50" "%" / "one" "-time" / "2" ".36%,"
toks = []
for w in W:
    s = w['w']
    if toks and (re.match(r'^[,.%-]', s) and not s.startswith('...')):
        toks[-1]['w'] += s; toks[-1]['e'] = w['e']; continue
    toks.append(dict(w))
# 2) fixes: brand spelling, rupee amounts
out = []
i = 0
while i < len(toks):
    t = toks[i]; s = t['w']
    s = s.replace("Pledge's", "Pledg's")
    if s.startswith('DiscoverPledge'):
        out.append({'w': 'Discover', 's': t['s'], 'e': t['s'] + 0.5}); s = 'pledg.in'; t = dict(t, s=t['s'] + 0.5)
        if i + 1 < len(toks) and toks[i + 1]['w'].startswith('.in'): i += 1
    elif s == 'Pledge': s = 'Pledg'
    nxt = toks[i + 1]['w'] if i + 1 < len(toks) else ''
    nxt2 = toks[i + 2]['w'] if i + 2 < len(toks) else ''
    num = {'one': '1', 'two': '2'}
    if s in num and nxt == 'lakh' and nxt2.startswith('rupees'):
        out.append({'w': '₹' + num[s] + ' lakh' + nxt2[6:], 's': t['s'], 'e': toks[i + 2]['e']}); i += 3; continue
    if re.match(r'^[\d,]+$', s) and nxt.startswith('rupees'):
        out.append({'w': '₹' + s + nxt[6:], 's': t['s'], 'e': toks[i + 1]['e']}); i += 2; continue
    out.append({'w': s, 's': t['s'], 'e': t['e']}); i += 1
# 3) chunk: <=4 words, break after . , ? ! ; never more than ~22 chars
import math
phrases, cur = [], []
for w in out:
    if cur and w['s'] - cur[-1]['e'] > 0.6: phrases.append(cur); cur = []
    cur.append(w)
    if re.search(r'[.,?!]$', w['w']) and not re.search(r'\d[,.]\d', w['w'][-3:]): phrases.append(cur); cur = []
if cur: phrases.append(cur)
chunks = []
for ph in phrases:                                   # balanced split: no orphan single words
    chars = len(' '.join(x['w'] for x in ph))
    n = max(math.ceil(len(ph) / 4), math.ceil(chars / 24))
    base, extra = divmod(len(ph), n); i = 0
    for k in range(n):
        m = base + (1 if k < extra else 0); chunks.append(ph[i:i + m]); i += m
res = []
for k, ch in enumerate(chunks):
    s = ch[0]['s'] + OFFSET; e = ch[-1]['e'] + OFFSET
    nxt = chunks[k + 1][0]['s'] + OFFSET if k + 1 < len(chunks) else e + 1.5
    e = min(max(e + 0.25, s + 0.7), nxt)            # hold a little, never overlap the next
    words = [{'w': re.sub(r'[,.]$', '', x['w']) if not re.search(r'\d[,.]$', x['w']) else x['w'][:-1], 's': round(x['s'] + OFFSET, 2)} for x in ch]
    res.append({'s': round(s, 2), 'e': round(e, 2), 'w': words})
open('../engine/pledg/captions.js', 'w', encoding='utf-8').write('window.PCAP = ' + json.dumps(res, ensure_ascii=False) + ';\n')
for r in res: print(r['s'], r['e'], ' '.join(x['w'] for x in r['w']))
