"""voce_neurale.py — legge le terzine con una voce neurale italiana (edge-tts)
e scrive gli mp3 in assets/voce/ più l'indice storie/inferno/voce.js
con l'inizio di ogni verso, per evidenziarlo mentre viene letto.

Uso (dalla cartella del gioco):
  node tools/elenco_terzine.mjs > tools/terzine_da_leggere.json
  tools/.venv/Scripts/python.exe tools/voce_neurale.py [--voce it-IT-DiegoNeural] [--rifai]

I file già presenti non vengono rigenerati (salvo --rifai).
"""
import asyncio, json, os, sys, argparse
import edge_tts

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.dirname(QUI)
CARTELLA = os.path.join(RADICE, 'assets', 'voce')
INDICE = os.path.join(RADICE, 'storie', 'inferno', 'voce.js')
TEMPI = os.path.join(QUI, 'voce_tempi.json')      # cache dei tempi, per non rigenerare


def pulisci(verso):
    return verso.replace('«', '').replace('»', '').replace('“', '').replace('”', '')


async def leggi(t, voce, rate, pitch, rifai, sem, tempi):
    nome = f"n{t['c']}_{t['n']}.mp3"
    out = os.path.join(CARTELLA, nome)
    k = t['k']
    if not rifai and os.path.exists(out) and k in tempi and tempi[k].get('voce') == voce:
        return
    versi = [pulisci(v) for v in t['v']]
    testo = '\n'.join(versi)
    inizi, pos = [], 0
    for v in versi:
        inizi.append(pos); pos += len(v) + 1
    async with sem:
        for tentativo in range(4):
            try:
                com = edge_tts.Communicate(testo, voce, rate=rate, pitch=pitch, boundary='WordBoundary')
                audio, parole = bytearray(), []
                async for ch in com.stream():
                    if ch['type'] == 'audio':
                        audio += ch['data']
                    elif ch['type'] == 'WordBoundary':
                        parole.append((ch['offset'] / 1e7, ch['duration'] / 1e7, ch['text']))
                break
            except Exception as e:  # rete: riprova
                if tentativo == 3:
                    print('ERRORE', k, e, file=sys.stderr); return
                await asyncio.sleep(2 + tentativo * 3)
    with open(out, 'wb') as f:
        f.write(audio)
    # posizione di ogni parola nel testo, per trovare dove comincia ciascun verso
    cur, segnate = 0, []
    for (o, d, w) in parole:
        i = testo.find(w, cur)
        if i < 0:
            continue
        segnate.append((i, o)); cur = i + len(w)
    righe = []
    for s in inizi:
        tt = next((o for (i, o) in segnate if i >= s), None)
        righe.append(round(max(0, (tt if tt is not None else (righe[-1] if righe else 0)) - 0.08), 2))
    durata = round(len(audio) / 6000, 2)   # mp3 24 kHz 48 kbit/s mono
    tempi[k] = {'f': 'assets/voce/' + nome, 'e': durata, 'l': righe, 'voce': voce}
    print(f"{k:>7}  {durata:5.1f}s  versi a {righe}")


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--voce', default='it-IT-DiegoNeural')
    ap.add_argument('--rate', default='-14%')
    ap.add_argument('--pitch', default='-3Hz')
    ap.add_argument('--rifai', action='store_true')
    ap.add_argument('--elenco', default=os.path.join(QUI, 'terzine_da_leggere.json'))
    a = ap.parse_args()
    os.makedirs(CARTELLA, exist_ok=True)
    with open(a.elenco, encoding='utf-8') as f:
        terzine = json.load(f)
    tempi = json.load(open(TEMPI, encoding='utf-8')) if os.path.exists(TEMPI) else {}
    sem = asyncio.Semaphore(4)
    await asyncio.gather(*(leggi(t, a.voce, a.rate, a.pitch, a.rifai, sem, tempi) for t in terzine))
    with open(TEMPI, 'w', encoding='utf-8') as f:
        json.dump(tempi, f, ensure_ascii=False, indent=1)
    voci = {k: {'a': {'f': v['f'], 's': 0, 'e': v['e']}, 'l': v['l']} for k, v in sorted(tempi.items(), key=lambda kv: [int(x) for x in kv[0].split('.')])}
    with open(INDICE, 'w', encoding='utf-8') as f:
        f.write('/* voce.js — generato da tools/voce_neurale.py: audio neurale delle terzine\n')
        f.write(f'   (voce {a.voce}, Microsoft Edge TTS). canto.verso -> file, durata, inizio di ogni verso */\n')
        f.write('export const VOCE = ' + json.dumps(voci, ensure_ascii=False, separators=(',', ':')).replace('},"', '},\n"') + ';\n')
    print(len(voci), 'terzine nell\'indice', file=sys.stderr)


if __name__ == '__main__':
    asyncio.run(main())
