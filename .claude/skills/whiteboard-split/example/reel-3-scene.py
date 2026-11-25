"""The whiteboard, as a list of timed marker events (board coordinates; the board is three 1080x960 regions side by side,
plus a strip below them for the pull-back). Times are the spoken words in transcript.json.
Kinds: text, line, poly, circle, arc, rect, arrow, cross, figure, dots, grid, ticks, loop, bolt, bubble, wave.
Colours: k = black ink, b = blue (process / signal), p = purple (the thing that matters)."""

E = []
def ev(t0, t1, kind, col, **p):
    E.append(dict(t0=round(t0, 3), t1=round(t1, 3), kind=kind, col=col, **p))

# ---------------- region 1: "most AI clones just repeat your face and voice back at the camera" ----------------
ev(0.06, 1.10, 'text', 'k', x=540, y=318, s=96, a='middle', s_='Most AI clones…')
ev(1.84, 2.28, 'loop', 'b', cx=560, cy=585, r=62)
ev(2.30, 2.60, 'circle', 'k', cx=225, cy=520, r=100)
ev(2.62, 2.70, 'dots', 'k', pts=[[192, 500], [258, 500]])
ev(2.70, 2.82, 'arc', 'k', cx=225, cy=528, r=44, a0=25, a1=155)
ev(2.84, 3.06, 'text', 'b', x=225, y=690, s=58, a='middle', s_='face')
ev(3.10, 3.36, 'wave', 'b', cx=340, cy=520, rs=[38, 66, 94], a0=-38, a1=38)
ev(3.38, 3.60, 'text', 'b', x=400, y=690, s=58, a='middle', s_='voice')
ev(3.62, 3.84, 'arrow', 'b', x1=430, y1=430, x2=742, y2=430, bend=-70)
ev(3.86, 4.14, 'rect', 'k', x=760, y=425, w=200, h=140)
ev(4.14, 4.30, 'circle', 'k', cx=860, cy=495, r=44)
ev(4.30, 4.50, 'poly', 'k', paths=[[[860, 565], [805, 690]], [[860, 565], [915, 690]], [[860, 565], [860, 690]]])
ev(5.28, 5.58, 'cross', 'p', cx=590, cy=520, r=150)
ev(6.32, 6.66, 'figure', 'k', x=760, y=748, s=0.9)
ev(6.80, 7.00, 'bubble', 'k', x=820, y=700, w=190, h=96, tail='l')
ev(7.00, 7.18, 'text', 'p', x=915, y=765, s=60, a='middle', s_='yes')
ev(7.20, 7.32, 'line', 'p', x1=865, y1=748, x2=965, y2=742)
ev(7.32, 7.86, 'arrow', 'b', x1=990, y1=880, x2=1190, y2=880, bend=0)        # the pen leads the camera to region 2

# ---------------- region 2: "we built Jennifer a full custom brand prompt, engineered around her ideal clients' pain points and real language" ----------------
ev(7.62, 7.90, 'figure', 'k', x=1185, y=318, s=0.95)
ev(7.92, 8.46, 'text', 'k', x=1240, y=350, s=70, a='start', s_='Jennifer')
ev(8.64, 9.10, 'rect', 'k', x=1550, y=262, w=380, h=490)
ev(9.10, 9.20, 'poly', 'k', paths=[[[1870, 262], [1930, 322]], [[1870, 262], [1870, 322], [1930, 322]]])
ev(9.30, 9.86, 'text', 'p', x=1740, y=352, s=56, a='middle', s_='Brand Prompt')
ev(9.90, 10.30, 'lines', 'b', x1=1590, x2=1890, ys=[420, 470, 520, 570, 620, 670], ragged=1)
ev(10.40, 10.96, 'target', 'k', cx=1285, cy=600, rs=[100, 58])
ev(11.36, 11.96, 'text', 'b', x=1285, y=752, s=54, a='middle', s_='ideal client')
ev(12.24, 12.84, 'bolt', 'p', pts=[[1150, 500], [1420, 492], [1410, 700]])
ev(12.88, 13.20, 'text', 'p', x=1285, y=818, s=50, a='middle', s_='pain points')
ev(13.40, 13.76, 'bubble', 'b', x=1590, y=790, w=300, h=104, tail='l')
ev(13.92, 14.36, 'text', 'b', x=1740, y=858, s=48, a='middle', s_='"their words"')
ev(14.38, 14.56, 'arrow', 'p', x1=1392, y1=560, x2=1538, y2=520, bend=-24)
ev(14.58, 15.12, 'arrow', 'b', x1=1960, y1=880, x2=2240, y2=880, bend=0)      # to region 3

# ---------------- region 3: "100+ pieces of content a month, 4 to 6 clients worth $5,000 to $8,000 a month" ----------------
ev(15.12, 15.42, 'rect', 'k', x=2215, y=300, w=410, h=330)
ev(15.44, 15.74, 'grid', 'k', x=2215, y=300, w=410, h=330, cols=5, rows=4, head=56)
ev(15.76, 16.26, 'text', 'p', x=2905, y=455, s=168, a='middle', s_='100+')
ev(16.30, 17.04, 'ticks', 'b', x=2215, y=356, w=410, h=274, cols=5, rows=4)
ev(17.06, 17.46, 'text', 'k', x=2905, y=545, s=54, a='middle', s_='posts / month')
for i, t in enumerate([18.08, 18.18, 18.28, 18.38]):
    ev(t, t + 0.10, 'figure', 'k', x=2245 + i * 96, y=715, s=0.72)
for i, t in enumerate([18.50, 18.62]):
    ev(t, t + 0.10, 'figure', 'b', x=2245 + (4 + i) * 96, y=715, s=0.72, faint=1)
ev(18.76, 19.02, 'text', 'k', x=2840, y=748, s=56, a='start', s_='4–6 clients')
ev(19.36, 20.70, 'text', 'p', x=2725, y=880, s=74, a='middle', s_='$5,000–$8,000 / month')
ev(20.72, 20.94, 'line', 'p', x1=2330, y1=905, x2=3120, y2=900)
# ---------------- the pull-back: "consistently, by using our system" ----------------
ev(21.62, 21.94, 'bracket', 'b', x1=80, x2=3160, y=1010)
ev(21.96, 22.48, 'text', 'p', x=1620, y=1210, s=230, a='middle', s_='our system')

# camera: [t0, t1, x, y, scale]; between keys it holds
CAM = [[0, 7.33, 0, 0, 1], [7.33, 7.88, 1080, 0, 1], [14.58, 15.12, 2160, 0, 1], [21.40, 22.20, -122, -790, 0.31]]
