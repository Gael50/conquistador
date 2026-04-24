import { TerrainType, StrategicValue } from '../models/enums';
import { Territory } from '../models/types';

export function generateTerritories(size: 'SMALL' | 'MEDIUM' | 'LARGE'): Territory[] {
  const mapData = [
    { name: "Confédération de Nathanor", x: 350, y: 50, type: TerrainType.MONTAGNE, svg: "250,0 500,0 480,100 250,100" },
    { name: "Forteresse de Dawn", x: 400, y: 140, type: TerrainType.MONTAGNE, svg: "350,100 480,100 480,180 350,180" },
    { name: "Duché de Christophe", x: 550, y: 150, type: TerrainType.PLAINE, svg: "500,0 900,0 900,200 480,200 480,100" },
    { name: "Confédération des Lacs d'Or", x: 200, y: 160, type: TerrainType.COTE, svg: "0,0 250,0 250,100 350,100 350,180 200,200 0,200" },
    { name: "Duché de Morlune", x: 150, y: 260, type: TerrainType.FORET, svg: "0,200 200,200 200,350 0,350" },
    { name: "Républiques de Nereane", x: 250, y: 320, type: TerrainType.PLAINE, svg: "200,200 350,200 350,350 200,350" },
    { name: "Province de Sirel", x: 450, y: 240, type: TerrainType.PLAINE, svg: "350,180 480,180 480,280 350,280" },
    { name: "Forêts de Lume", x: 500, y: 200, type: TerrainType.FORET, svg: "480,180 550,180 550,250 480,250" },
    { name: "Domaine de Torhane", x: 620, y: 250, type: TerrainType.PLAINE, svg: "550,180 700,180 700,280 550,280" },
    { name: "Domaines d'Aulne", x: 580, y: 320, type: TerrainType.PLAINE, svg: "480,280 700,280 700,350 480,350" },
    { name: "Îles d'Ysandre", x: 750, y: 380, type: TerrainType.COTE, svg: "700,180 900,200 900,500 700,500" },
    { name: "Royaume de Gaelis", x: 400, y: 420, type: TerrainType.PLAINE, svg: "350,350 500,350 500,480 350,480" },
    { name: "Forêt de Lysor", x: 550, y: 460, type: TerrainType.FORET, svg: "500,350 700,350 700,500 500,500" },
    { name: "Archipel de Selvar", x: 450, y: 560, type: TerrainType.COTE, svg: "450,480 550,480 550,600 450,600" },
    { name: "Marché noir de Yokanis", x: 650, y: 580, type: TerrainType.MARAIS, svg: "550,500 900,500 900,700 550,700" },
    { name: "Marche de Murielane", x: 250, y: 470, type: TerrainType.PLAINE, svg: "200,350 350,350 350,500 200,500" },
    { name: "République d'Oris", x: 200, y: 580, type: TerrainType.PLAINE, svg: "0,500 350,500 350,700 0,700" },
    { name: "Delta de Marvane", x: 400, y: 640, type: TerrainType.COTE, svg: "350,500 450,480 450,600 550,600 550,700 350,700" },
    { name: "Monts de Brekhal", x: 120, y: 380, type: TerrainType.MONTAGNE, svg: "0,350 200,350 200,500 0,500" },
    { name: "Terre de Kelyr", x: 380, y: 300, type: TerrainType.DESERT, svg: "350,280 480,280 480,350 350,350" },
  ];

  const territories: Territory[] = mapData.map((data, i) => {
    const id = `t${(i + 1).toString().padStart(2, '0')}`;
    const defenseBonus = data.type === TerrainType.MONTAGNE ? 0.3 : data.type === TerrainType.MARAIS ? 0.2 : 0;
    
    return {
      id,
      name: data.name,
      region: data.y < 250 ? 'nord' : data.y < 450 ? 'centre' : 'sud',
      type: data.type,
      waterSources: data.type === TerrainType.DESERT ? 0 : data.type === TerrainType.COTE ? 3 : 1,
      maxHabitants: 30,
      defenseBonus,
      strategicValue: data.type === TerrainType.DESERT ? StrategicValue.ELEVEE : StrategicValue.MOYENNE,
      neighbors: [], // Calculé dynamiquement ou fixe
      description: `Territoire de ${data.name}.`,
      position: { x: data.x, y: data.y },
      svgPolygon: data.svg,
      ownerId: null,
      isCapital: false,
      buildings: [],
      habitants: 10,
      soldats: 5,
      fermiers: 0,
      sabotaged: false,
      sabotageRemaining: 0,
      productionBonus: false,
    };
  });

  // Simple neighbor calculation based on distance
  territories.forEach(t1 => {
    territories.forEach(t2 => {
      if (t1.id === t2.id) return;
      const dist = Math.sqrt(Math.pow(t1.position.x - t2.position.x, 2) + Math.pow(t1.position.y - t2.position.y, 2));
      if (dist < 180) {
        if (!t1.neighbors.includes(t2.id)) t1.neighbors.push(t2.id);
      }
    });
  });

  return territories;
}
