# Diagramme de cas d'utilisation JAANKHA en SVG (notation UML), dimensionne pour une page A4 portrait.
W, H = 1500, 1640
BLUE = '#1F3864'
FS = 28
out = []
def add(s): out.append(s)
def actor(x, y, name, abstract=False):
    add(f'<g stroke="{BLUE}" stroke-width="3" fill="none"><circle cx="{x}" cy="{y-58}" r="17" fill="#fff"/>'
        f'<line x1="{x}" y1="{y-41}" x2="{x}" y2="{y+5}"/><line x1="{x-27}" y1="{y-27}" x2="{x+27}" y2="{y-27}"/>'
        f'<line x1="{x}" y1="{y+5}" x2="{x-22}" y2="{y+42}"/><line x1="{x}" y1="{y+5}" x2="{x+22}" y2="{y+42}"/></g>')
    style = 'font-style="italic"' if abstract else ''
    for i, t in enumerate(name.split('|')):
        add(f'<text x="{x}" y="{y+76+i*31}" text-anchor="middle" font-size="{FS}" {style}>{t}</text>')
UC = {}
def uc(key, x, y, label, rx=170):
    UC[key] = (x, y, rx)
    lines = label.split('|')
    ry = 33 if len(lines) == 1 else 46
    add(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#eef3f9" stroke="{BLUE}" stroke-width="2"/>')
    for i, t in enumerate(lines):
        dy = (i - (len(lines) - 1) / 2) * 31 + 10
        add(f'<text x="{x}" y="{y+dy:.0f}" text-anchor="middle" font-size="{FS}">{t}</text>')
def assoc(x1, y1, key, side):
    x, y, rx = UC[key]
    ex = x - rx if side == 'L' else x + rx
    add(f'<line x1="{x1}" y1="{y1}" x2="{ex}" y2="{y}" stroke="{BLUE}" stroke-width="2"/>')
def gen(points):
    pts = ' '.join(f'{a},{b}' for a, b in points)
    add(f'<polyline points="{pts}" fill="none" stroke="{BLUE}" stroke-width="2.4" marker-end="url(#gen)"/>')

add(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Arial, sans-serif" fill="#1a1a1a">')
add(f'<defs><marker id="gen" viewBox="0 0 20 20" refX="19" refY="10" markerWidth="26" markerHeight="26" orient="auto" markerUnits="userSpaceOnUse">'
    f'<path d="M1,1 L19,10 L1,19 Z" fill="#fff" stroke="{BLUE}" stroke-width="1.4"/></marker>'
    f'<marker id="arr" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="16" markerHeight="16" orient="auto" markerUnits="userSpaceOnUse">'
    f'<path d="M1,1 L11,6 L1,11" fill="none" stroke="{BLUE}" stroke-width="1.6"/></marker></defs>')
add('<rect width="100%" height="100%" fill="#fff"/>')
add(f'<rect x="215" y="20" width="1070" height="1520" fill="none" stroke="{BLUE}" stroke-width="2.5"/>')
add(f'<text x="750" y="62" text-anchor="middle" font-size="{FS+2}" font-weight="bold">Système JAANKHA</text>')
A, B = 445, 1060
uc('UC1', A, 125, 'Rechercher|un prestataire')
uc('UC2', A, 230, 'Consulter un profil|et ses avis')
uc('UC3', A, 325, 'Créer un compte')
uc('UC4', A, 420, 'Envoyer un message|de contact')
uc('UC7', A, 560, 'Réserver|un prestataire')
uc('UC8', A, 665, 'Annuler|une réservation')
uc('UC9', A, 770, 'Noter une mission|terminée')
uc('UC10', A, 905, 'Accepter, démarrer,|terminer une mission')
uc('UC5', A, 1065, "S'authentifier")
uc('UC6', A, 1170, 'Gérer son dossier :|photo, CNI')
uc('UC11', A, 1285, 'Consulter ses|notifications')
uc('UC12', B, 125, 'Valider, invalider,|archiver un compte')
uc('UC13', B, 230, 'Valider ou rejeter|un profil')
uc('UC14', B, 335, 'Piloter|les réservations')
uc('UC15', B, 440, 'Créer des comptes,|importer un CSV')
uc('UC16', B, 545, 'Consulter|les indicateurs')
uc('UC18', B, 650, 'Réserver pour|un employeur')
uc('UC17', B, 860, 'Consulter, exporter|les messages')
uc('UC19', B, 965, 'Gérer les comptes|administrateurs')
uc('UC20', B, 1070, "Consulter|l'historique")
actor(95, 260, 'Visiteur')
actor(95, 650, 'Employeur')
actor(95, 900, 'Prestataire')
actor(115, 1250, 'Utilisateur|connecté', abstract=True)
actor(1395, 380, 'Adminis-|trateur')
actor(1395, 960, 'Super|admin.')
for k in ('UC1', 'UC2', 'UC3', 'UC4'): assoc(125, 233, k, 'L')
for k in ('UC7', 'UC8', 'UC9'): assoc(125, 623, k, 'L')
assoc(125, 873, 'UC10', 'L')
for k in ('UC5', 'UC6', 'UC11'): assoc(145, 1223, k, 'L')
for k in ('UC12', 'UC13', 'UC14', 'UC15', 'UC16', 'UC18'): assoc(1365, 353, k, 'R')
for k in ('UC17', 'UC19', 'UC20'): assoc(1365, 933, k, 'R')
# Generalisations (triangle creux) : Employeur, Prestataire, Administrateur -> Utilisateur connecte ;
# Super administrateur -> Administrateur.
gen([(66, 640), (14, 640), (14, 1190), (86, 1190)])
gen([(95, 1000), (110, 1160)])
gen([(1395, 885), (1395, 490)])
gen([(1440, 470), (1470, 470), (1470, 1590), (115, 1590), (115, 1400)])
# Inclusion : reserver un prestataire inclut l'authentification.
add(f'<polyline points="615,560 680,560 680,1065 615,1065" fill="none" stroke="{BLUE}" stroke-width="2" stroke-dasharray="9 7" marker-end="url(#arr)"/>')
add(f'<text x="705" y="812" font-size="{FS-2}" transform="rotate(90 705 812)" text-anchor="middle">«include»</text>')
add('</svg>')
open('fig03.svg', 'w', encoding='utf-8').write('\n'.join(out))
