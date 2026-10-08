"""Generates the Leo / Maya persona illustrations (flat vector art, not a real person) as SVG
(preview) and Android VectorDrawable XML from the same shape list."""
import sys
def ell(cx, cy, rx, ry):
    return f"M{cx-rx},{cy} a{rx},{ry} 0 1,0 {2*rx},0 a{rx},{ry} 0 1,0 {-2*rx},0 Z"

def persona(kind):
    S = []
    S.append((ell(54,54,54,54), ('rad',54,40,62,[(0,'#2B2668'),(0.6,'#141838'),(1,'#0A0E1C')])))
    if kind=='maya':
        skin, skin2, hair, hair2 = '#E3B79C', '#C9967A', '#2A1A14', '#4A2E22'
        # hair back (long)
        S.append(("M30,50 C28,28 40,18 54,18 C70,18 81,29 79,50 L81,78 C74,84 34,84 27,78 Z", ('lin',54,18,54,84,[(0,hair2),(1,hair)])))
    else:
        skin, skin2, hair, hair2 = '#C68D6A', '#A9714F', '#1C1411', '#3A2A22'
    # torso / shoulders
    S.append(("M14,108 C16,88 30,80 44,77 L64,77 C78,80 92,88 94,108 Z", ('lin',54,77,54,108,[(0,'#232A44'),(1,'#121726')])))
    # collar rim (iris)
    S.append(("M40,78 C46,86 62,86 68,78 L66,77 C60,83 48,83 42,77 Z", ('lin',40,78,68,78,[(0,'#6C63FF'),(1,'#3CD7FF')])))
    # neck
    S.append(("M46,62 L62,62 L63,79 C58,84 50,84 45,79 Z", ('lin',54,62,54,82,[(0,skin2),(1,'#8A5A40')])))
    # ears
    S.append((ell(36,50,3.6,5.4), ('flat',skin2)))
    S.append((ell(72,50,3.6,5.4), ('flat',skin2)))
    # head
    S.append(("M37,46 C37,32 45,25 54,25 C63,25 71,32 71,46 C71,58 64,68 54,68 C44,68 37,58 37,46 Z", ('lin',44,28,66,66,[(0,skin),(1,skin2)])))
    if kind=='leo':
        # stubble / beard shadow
        S.append(("M39,52 C41,62 47,68 54,68 C61,68 67,62 69,52 C66,58 61,61 54,61 C47,61 42,58 39,52 Z", ('flat','#5A3C2E', 0.32)))
        # hair top (short, textured)
        S.append(("M36,44 C34,30 42,21 55,21 C67,21 74,29 72,44 C70,36 66,32 60,31 C56,34 47,34 42,33 C39,36 37,40 36,44 Z", ('lin',54,21,54,44,[(0,hair2),(1,hair)])))
    else:
        # fringe
        S.append(("M37,45 C35,30 44,22 55,22 C66,22 73,30 71,45 C69,37 64,31 57,30 C52,35 44,37 37,45 Z", ('lin',54,22,54,45,[(0,hair2),(1,hair)])))
    # brows
    S.append(("M42.5,41.5 C45,39.6 48.5,39.4 50.5,40.6 L50.2,41.8 C48,41 45.2,41.3 43,42.6 Z", ('flat',hair)))
    S.append(("M65.5,41.5 C63,39.6 59.5,39.4 57.5,40.6 L57.8,41.8 C60,41 62.8,41.3 65,42.6 Z", ('flat',hair)))
    # eyes
    for x in (46.6, 61.4):
        S.append((ell(x,46,2.9,1.9), ('flat','#F4EEE8')))
        S.append((ell(x,46,1.6,1.6), ('flat','#2A1C16')))
        S.append((ell(x+0.6,45.4,0.5,0.5), ('flat','#FFFFFF')))
    # nose
    S.append(("M53.2,47 L52,55 C53,56 55.4,56 56.4,55 L55.6,54.6 C54.8,55 53.8,55 53.2,54.6 L54.4,47 Z", ('flat',skin2, 0.9)))
    # mouth (soft smile)
    S.append(("M48.5,59 C51,61.6 57,61.6 59.5,59 C57,60.4 51,60.4 48.5,59 Z", ('flat','#8E4F45')))
    # iris rim light on cheek
    S.append(("M70,46 C70,56 65,64 58,67 C64,62 67,55 68,46 Z", ('flat','#6C63FF', 0.16)))
    return S

def svg(S, size=512):
    defs=[]; body=[]
    for i,(d,f) in enumerate(S):
        if f[0]=='flat':
            op = f[2] if len(f)>2 else 1
            body.append(f'<path d="{d}" fill="{f[1]}" fill-opacity="{op}"/>')
        elif f[0]=='lin':
            _,x1,y1,x2,y2,st=f
            defs.append(f'<linearGradient id="g{i}" gradientUnits="userSpaceOnUse" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in st)+'</linearGradient>')
            body.append(f'<path d="{d}" fill="url(#g{i})"/>')
        else:
            _,cx,cy,r,st=f
            defs.append(f'<radialGradient id="g{i}" gradientUnits="userSpaceOnUse" cx="{cx}" cy="{cy}" r="{r}">'+''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in st)+'</radialGradient>')
            body.append(f'<path d="{d}" fill="url(#g{i})"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="18 14 72 72"><defs>{"".join(defs)}</defs><clipPath id="c"><circle cx="54" cy="50" r="36"/></clipPath><g clip-path="url(#c)">{"".join(body)}</g></svg>'

def vd(S, name):
    out=['<?xml version="1.0" encoding="utf-8"?>',
         f'<!-- Persona "{name}": flat vector illustration generated for FitConnect (not a photo, not a real person). Source: docs/design/persona/gen.py -->',
         '<vector xmlns:android="http://schemas.android.com/apk/res/android"',
         '    xmlns:aapt="http://schemas.android.com/aapt"',
         '    android:width="72dp" android:height="72dp" android:viewportWidth="72" android:viewportHeight="72">',
         f'  <group android:translateX="-18" android:translateY="-14">', f'  <clip-path android:pathData="{ell(54,50,36,36)}"/>']
    for d,f in S:
        if f[0]=='flat':
            op = f[2] if len(f)>2 else 1
            out.append(f'  <path android:pathData="{d}" android:fillColor="{f[1]}" android:fillAlpha="{op}"/>')
        else:
            if f[0]=='lin':
                _,x1,y1,x2,y2,st=f
                g=f'<gradient android:type="linear" android:startX="{x1}" android:startY="{y1}" android:endX="{x2}" android:endY="{y2}">'
            else:
                _,cx,cy,r,st=f
                g=f'<gradient android:type="radial" android:centerX="{cx}" android:centerY="{cy}" android:gradientRadius="{r}">'
            items=''.join(f'<item android:offset="{o}" android:color="{c}"/>' for o,c in st)
            out.append(f'  <path android:pathData="{d}"><aapt:attr name="android:fillColor">{g}{items}</gradient></aapt:attr></path>')
    out.append('  </group>'); out.append('</vector>')
    return '\n'.join(out)+'\n'

if __name__=='__main__':
    import cairosvg
    for k in ('leo','maya'):
        S=persona(k)
        open(f'persona_{k}.svg','w').write(svg(S))
        cairosvg.svg2png(bytestring=svg(S).encode(), write_to=f'persona_{k}.png')
        open(f'persona_{k}.xml','w').write(vd(S,k))
