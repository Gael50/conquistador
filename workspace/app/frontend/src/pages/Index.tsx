import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sword,
  Shield,
  Coins,
  Eye,
  Skull,
  Map,
  Users,
  Droplets,
  Wheat,
  Crown,
  Scroll,
  Layers,
} from "lucide-react";

const factions = [
  {
    id: "lames_acier",
    name: "Les Lames d'Acier",
    style: "Offensif",
    color: "#C0392B",
    icon: Sword,
    power: "+25% degats attaque",
    motto: "Par le fer, nous regnons.",
    description:
      "Superiorite militaire absolue. Frappez fort, frappez vite, expandez sans relache.",
  },
  {
    id: "pillards_crepuscule",
    name: "Les Pillards du Crepuscule",
    style: "Opportuniste",
    color: "#8E44AD",
    icon: Skull,
    power: "Pillage double",
    motto: "Ce qui est a toi sera bientot a nous.",
    description:
      "Chaque conquete finance la suivante. Ciblez les riches, pillez sans merci.",
  },
  {
    id: "guilde_doree",
    name: "La Guilde Doree",
    style: "Economique",
    color: "#F39C12",
    icon: Coins,
    power: "+50% revenus argent",
    motto: "L'or achete tout, meme la victoire.",
    description:
      "Tresorerie colossale. Developpez, commercez, puis levez une armee inarretable.",
  },
  {
    id: "cameleons",
    name: "Les Cameleons",
    style: "Adaptatif",
    color: "#27AE60",
    icon: Eye,
    power: "Copie un pouvoir adverse",
    motto: "Nous sommes ce que vous craignez le plus.",
    description:
      "Flexibilite totale. Copiez le meilleur pouvoir au moment decisif.",
  },
  {
    id: "ordre_silence",
    name: "L'Ordre du Silence",
    style: "Perturbateur",
    color: "#2C3E50",
    icon: Shield,
    power: "-30% production ennemie",
    motto: "Dans l'ombre, nous regnons.",
    description:
      "Sabotez, affaiblissez, puis conquérez les ruines de vos adversaires.",
  },
];

const resources = [
  { name: "Argent", icon: Coins, desc: "Monnaie universelle — taxes, construction, recrutement" },
  { name: "Eau", icon: Droplets, desc: "Survie — sources territoriales, consommation vitale" },
  { name: "Nourriture", icon: Wheat, desc: "Alimentation — fermiers sur fermes, nourrir l'armee" },
  { name: "Habitants", icon: Users, desc: "Main-d'oeuvre — croissance naturelle, convertibles" },
  { name: "Soldats", icon: Sword, desc: "Force militaire — recrutes depuis habitants" },
  { name: "Fermiers", icon: Wheat, desc: "Producteurs agricoles — assignes depuis habitants" },
];

const themes = [
  { name: "Medieval", desc: "Chateaux, parchemins, ambiance feodale", img: "/assets/themes/medieval/Interface_vierge_medieval.png" },
  { name: "Futuristic", desc: "Neon, hologrammes, ambiance cyberpunk", img: "/assets/themes/futuristic/interface_vierge_futuriste.png" },
  { name: "Apocalyptic", desc: "Ruines, rouille, ambiance post-apocalyptique", img: "/assets/themes/apocalyptic/Interface_vierge_apocalyptique.png" },
  { name: "Space", desc: "Etoiles, vaisseaux, ambiance spatiale", img: "/assets/themes/space/Interface_espace.jpg" },
];

const actionCards = [
  { name: "Assaut", icon: "⚔️", desc: "Attaquer un territoire adjacent" },
  { name: "Production", icon: "🌾", desc: "+50% nourriture sur un territoire" },
  { name: "Echange", icon: "🔄", desc: "Commercer avec une autre faction" },
  { name: "Alliance", icon: "🤝", desc: "Proposer une alliance de 5 tours" },
  { name: "Paix", icon: "☮️", desc: "Cessez-le-feu de 3 tours" },
  { name: "Fin de tour", icon: "⏭️", desc: "Terminer votre tour" },
];

export default function Index() {
  const [selectedFaction, setSelectedFaction] = useState<string | null>(null);
  const activeFaction = factions.find((f) => f.id === selectedFaction);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="relative max-w-6xl mx-auto px-6 py-20 text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <Crown className="h-10 w-10 text-primary" />
            <h1 className="font-serif text-5xl font-bold tracking-zen text-foreground">
              Conquistador
            </h1>
          </div>
          <Badge variant="outline" className="mb-6 text-sm tracking-zen">
            Beta — Preproduction
          </Badge>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Jeu de strategie au tour par tour. Conquete territoriale, gestion de
            ressources, diplomatie, factions asymetriques et cartes d'action sur
            une carte interactive.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <Badge className="bg-primary text-primary-foreground">5 Factions</Badge>
            <Badge className="bg-primary text-primary-foreground">20 Territoires</Badge>
            <Badge className="bg-primary text-primary-foreground">6 Cartes d'action</Badge>
            <Badge className="bg-primary text-primary-foreground">4 Themes visuels</Badge>
            <Badge className="bg-primary text-primary-foreground">Solo + Multijoueur</Badge>
          </div>
        </div>
      </section>

      {/* Core Loop */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="flex items-center gap-3 mb-8">
          <Scroll className="h-6 w-6 text-accent" />
          <h2 className="font-serif text-3xl font-bold tracking-zen">Boucle de jeu</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { phase: "1", title: "Debut", desc: "Revenus previsionnels, alertes", auto: true },
            { phase: "2", title: "Production", desc: "Nourriture, argent, eau, croissance", auto: true },
            { phase: "3", title: "Consommation", desc: "Eau et nourriture consommees", auto: true },
            { phase: "4", title: "Actions", desc: "Construire, recruter, jouer des cartes", auto: false },
            { phase: "5", title: "Resolution", desc: "Combats, diplomatie, pillage", auto: true },
            { phase: "6", title: "Fin de tour", desc: "Verification victoire, passage", auto: true },
          ].map((p) => (
            <Card key={p.phase} className="bg-card border-border">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-serif font-bold text-primary mb-1">
                  {p.phase}
                </div>
                <div className="font-medium text-foreground text-sm mb-1">{p.title}</div>
                <div className="text-xs text-muted-foreground">{p.desc}</div>
                <Badge
                  variant={p.auto ? "secondary" : "default"}
                  className={`mt-2 text-xs ${p.auto ? "" : "bg-accent text-accent-foreground"}`}
                >
                  {p.auto ? "Auto" : "Interactif"}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Separator className="max-w-6xl mx-auto" />

      {/* Factions */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="flex items-center gap-3 mb-8">
          <Users className="h-6 w-6 text-accent" />
          <h2 className="font-serif text-3xl font-bold tracking-zen">5 Factions asymetriques</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          {factions.map((f) => {
            const Icon = f.icon;
            const isSelected = selectedFaction === f.id;
            return (
              <Card
                key={f.id}
                className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                  isSelected ? "ring-2 ring-primary" : "border-border"
                }`}
                onClick={() => setSelectedFaction(isSelected ? null : f.id)}
              >
                <CardContent className="p-4 text-center">
                  <div
                    className="w-10 h-10 rounded-full mx-auto mb-3 flex items-center justify-center"
                    style={{ backgroundColor: f.color }}
                  >
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div className="font-medium text-foreground text-sm">{f.name}</div>
                  <Badge variant="outline" className="mt-2 text-xs">
                    {f.style}
                  </Badge>
                </CardContent>
              </Card>
            );
          })}
        </div>
        {activeFaction && (
          <Card className="bg-card border-border animate-in fade-in duration-300">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: activeFaction.color }}
                >
                  <activeFaction.icon className="h-4 w-4 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg">{activeFaction.name}</CardTitle>
                  <p className="text-sm text-muted-foreground italic">
                    {activeFaction.motto}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-foreground mb-3">{activeFaction.description}</p>
              <div className="flex gap-2">
                <Badge className="bg-accent text-accent-foreground">{activeFaction.power}</Badge>
                <Badge variant="outline">{activeFaction.style}</Badge>
              </div>
            </CardContent>
          </Card>
        )}
      </section>

      <Separator className="max-w-6xl mx-auto" />

      {/* Resources */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="flex items-center gap-3 mb-8">
          <Layers className="h-6 w-6 text-accent" />
          <h2 className="font-serif text-3xl font-bold tracking-zen">6 Ressources</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {resources.map((r) => {
            const Icon = r.icon;
            return (
              <Card key={r.name} className="bg-card border-border">
                <CardContent className="p-4 text-center">
                  <Icon className="h-6 w-6 mx-auto mb-2 text-primary" />
                  <div className="font-medium text-foreground text-sm mb-1">{r.name}</div>
                  <div className="text-xs text-muted-foreground">{r.desc}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <Separator className="max-w-6xl mx-auto" />

      {/* Action Cards */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="flex items-center gap-3 mb-8">
          <Scroll className="h-6 w-6 text-accent" />
          <h2 className="font-serif text-3xl font-bold tracking-zen">Cartes d'action</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {actionCards.map((c) => (
            <Card key={c.name} className="bg-card border-border hover:shadow-md transition-shadow">
              <CardContent className="p-4 text-center">
                <div className="text-3xl mb-2">{c.icon}</div>
                <div className="font-medium text-foreground text-sm mb-1">{c.name}</div>
                <div className="text-xs text-muted-foreground">{c.desc}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Separator className="max-w-6xl mx-auto" />

      {/* Themes */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="flex items-center gap-3 mb-8">
          <Layers className="h-6 w-6 text-accent" />
          <h2 className="font-serif text-3xl font-bold tracking-zen">4 Themes visuels</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {themes.map((t) => (
            <Card key={t.name} className="bg-card border-border overflow-hidden">
              <div className="aspect-video bg-muted relative">
                <img
                  src={t.img}
                  alt={t.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <CardContent className="p-4">
                <div className="font-medium text-foreground mb-1">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.desc}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Separator className="max-w-6xl mx-auto" />

      {/* Map Overview */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="flex items-center gap-3 mb-8">
          <Map className="h-6 w-6 text-accent" />
          <h2 className="font-serif text-3xl font-bold tracking-zen">20 Territoires</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {[
            { name: "Forteresse de Fer", type: "Montagne", region: "Nord-Ouest", owner: "Lames" },
            { name: "Plaines du Nord", type: "Plaine", region: "Nord-Ouest", owner: "Lames" },
            { name: "Col des Vents", type: "Montagne", region: "Nord-Ouest", owner: null },
            { name: "Foret Brumeuse", type: "Foret", region: "Nord-Ouest", owner: null },
            { name: "Citadelle des Ombres", type: "Foret", region: "Est", owner: "Pillards" },
            { name: "Cote des Epaves", type: "Cote", region: "Est", owner: "Pillards" },
            { name: "Marais Putrides", type: "Marais", region: "Est", owner: null },
            { name: "Falaises de l'Aurore", type: "Montagne", region: "Est", owner: null },
            { name: "Port Dore", type: "Cote", region: "Sud", owner: "Guilde" },
            { name: "Oasis du Marchand", type: "Desert", region: "Sud", owner: "Guilde" },
            { name: "Desert Sables Rouges", type: "Desert", region: "Sud", owner: null },
            { name: "Ruines du Sud", type: "Plaine", region: "Sud", owner: null },
            { name: "Carrefour Central", type: "Plaine", region: "Centre", owner: "Cameleons" },
            { name: "Vallee des Echos", type: "Foret", region: "Centre", owner: "Cameleons" },
            { name: "Collines Verdoyantes", type: "Plaine", region: "Centre", owner: null },
            { name: "Lac Miroir", type: "Cote", region: "Centre", owner: null },
            { name: "Cavernes de l'Ombre", type: "Montagne", region: "Sud-Ouest", owner: "Silence" },
            { name: "Lande Desolee", type: "Plaine", region: "Sud-Ouest", owner: "Silence" },
            { name: "Gorge du Serpent", type: "Marais", region: "Sud-Ouest", owner: null },
            { name: "Pic du Desespoir", type: "Montagne", region: "Sud-Ouest", owner: null },
          ].map((t) => (
            <Card key={t.name} className="bg-card border-border">
              <CardContent className="p-3">
                <div className="font-medium text-foreground text-xs mb-1">{t.name}</div>
                <div className="flex flex-wrap gap-1">
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                    {t.type}
                  </Badge>
                  {t.owner ? (
                    <Badge className="text-[10px] px-1.5 py-0 bg-primary text-primary-foreground">
                      {t.owner}
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                      Neutre
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 text-center">
        <p className="text-sm text-muted-foreground tracking-zen">
          Conquistador (Beta) — Documentation de preproduction
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Theme Zen Garden — React + TypeScript + shadcn/ui
        </p>
      </footer>
    </div>
  );
}