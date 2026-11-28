import json, os
OUT = "../voix-off"
lines = json.load(open(os.path.join(OUT, "manifest.json")))
react = json.load(open(os.path.join(OUT, "react", "manifest.json")))

def dump(name, obj, path):
    js = "/* généré par tts/emit-manifests.py — ne pas éditer à la main */\nwindow.%s=%s;\n" % (
        name, json.dumps(obj, ensure_ascii=False, separators=(",", ":")))
    open(path, "w").write(js)
    print(name, len(obj), "entrées ->", path, len(js), "octets")

dump("VOIX_OFF", {k: {"dur": v["dur"], "who": v["who"], "text": v["text"]} for k, v in lines.items()},
     os.path.join(OUT, "durees.js"))
dump("VOIX_REACT", {k: {"dur": v["dur"], "who": v["who"], "text": v["text"], "kind": v["kind"]} for k, v in react.items()},
     os.path.join(OUT, "react", "durees.js"))
