export interface Move {
  name: string;
  power: number;
  accuracy: number;
  type: string;
  category: 'physical' | 'special' | 'status';
  description: string;
}

export const MOVES_BY_TYPE: Record<string, Move[]> = {
  fire: [
    { name: 'Lanzallamas', power: 90, accuracy: 100, type: 'fire', category: 'special', description: 'Potente llamarada' },
    { name: 'Ascuas', power: 40, accuracy: 100, type: 'fire', category: 'special', description: 'Pequeñas llamas' },
    { name: 'Giro Fuego', power: 35, accuracy: 85, type: 'fire', category: 'special', description: 'Atrapa en llamas' },
    { name: 'Llamarada', power: 110, accuracy: 85, type: 'fire', category: 'special', description: 'Explosión de fuego' },
  ],
  water: [
    { name: 'Hidrobomba', power: 110, accuracy: 80, type: 'water', category: 'special', description: 'Torrente devastador' },
    { name: 'Surf', power: 90, accuracy: 100, type: 'water', category: 'special', description: 'Ola gigante' },
    { name: 'Pistola Agua', power: 40, accuracy: 100, type: 'water', category: 'special', description: 'Chorro de agua' },
    { name: 'Burbuja', power: 40, accuracy: 100, type: 'water', category: 'special', description: 'Burbujas veloces' },
  ],
  grass: [
    { name: 'Rayo Solar', power: 120, accuracy: 100, type: 'grass', category: 'special', description: 'Rayo de energía solar' },
    { name: 'Hoja Afilada', power: 55, accuracy: 95, type: 'grass', category: 'physical', description: 'Hojas cortantes' },
    { name: 'Látigo Cepa', power: 45, accuracy: 100, type: 'grass', category: 'physical', description: 'Golpe con lianas' },
    { name: 'Drenadoras', power: 0, accuracy: 90, type: 'grass', category: 'status', description: 'Drena HP del rival' },
  ],
  electric: [
    { name: 'Trueno', power: 110, accuracy: 70, type: 'electric', category: 'special', description: 'Rayo devastador' },
    { name: 'Rayo', power: 90, accuracy: 100, type: 'electric', category: 'special', description: 'Descarga eléctrica' },
    { name: 'Impactrueno', power: 40, accuracy: 100, type: 'electric', category: 'special', description: 'Chispazo eléctrico' },
    { name: 'Onda Trueno', power: 0, accuracy: 90, type: 'electric', category: 'status', description: 'Paraliza al rival' },
  ],
  psychic: [
    { name: 'Psíquico', power: 90, accuracy: 100, type: 'psychic', category: 'special', description: 'Ataque mental' },
    { name: 'Confusión', power: 50, accuracy: 100, type: 'psychic', category: 'special', description: 'Onda psíquica' },
    { name: 'Psicorrayo', power: 65, accuracy: 100, type: 'psychic', category: 'special', description: 'Rayo mental' },
    { name: 'Hipnosis', power: 0, accuracy: 60, type: 'psychic', category: 'status', description: 'Duerme al rival' },
  ],
  fighting: [
    { name: 'Patada Salto Alta', power: 130, accuracy: 90, type: 'fighting', category: 'physical', description: 'Patada voladora' },
    { name: 'Sumisión', power: 80, accuracy: 80, type: 'fighting', category: 'physical', description: 'Llave de lucha' },
    { name: 'Golpe Karate', power: 50, accuracy: 100, type: 'fighting', category: 'physical', description: 'Golpe de kárate' },
    { name: 'Patada Baja', power: 65, accuracy: 100, type: 'fighting', category: 'physical', description: 'Patada rastrera' },
  ],
  ghost: [
    { name: 'Bola Sombra', power: 80, accuracy: 100, type: 'ghost', category: 'special', description: 'Esfera fantasmal' },
    { name: 'Tinieblas', power: 40, accuracy: 100, type: 'ghost', category: 'physical', description: 'Golpe oscuro' },
    { name: 'Lengüetazo', power: 30, accuracy: 100, type: 'ghost', category: 'physical', description: 'Lame al rival' },
    { name: 'Hipnosis', power: 0, accuracy: 60, type: 'ghost', category: 'status', description: 'Duerme al rival' },
  ],
  dragon: [
    { name: 'Cometa Draco', power: 130, accuracy: 90, type: 'dragon', category: 'special', description: 'Meteoro dragón' },
    { name: 'Pulso Dragón', power: 85, accuracy: 100, type: 'dragon', category: 'special', description: 'Onda de dragón' },
    { name: 'Furia Dragón', power: 40, accuracy: 100, type: 'dragon', category: 'special', description: 'Ira draconiana' },
    { name: 'Danza Dragón', power: 0, accuracy: 100, type: 'dragon', category: 'status', description: 'Sube ataque y velocidad' },
  ],
  ice: [
    { name: 'Ventisca', power: 110, accuracy: 70, type: 'ice', category: 'special', description: 'Tormenta de hielo' },
    { name: 'Rayo Hielo', power: 90, accuracy: 100, type: 'ice', category: 'special', description: 'Rayo congelante' },
    { name: 'Viento Hielo', power: 55, accuracy: 95, type: 'ice', category: 'special', description: 'Ráfaga helada' },
    { name: 'Nieve Polvo', power: 40, accuracy: 100, type: 'ice', category: 'special', description: 'Polvo de nieve' },
  ],
  ground: [
    { name: 'Terremoto', power: 100, accuracy: 100, type: 'ground', category: 'physical', description: 'Sacude la tierra' },
    { name: 'Excavar', power: 80, accuracy: 100, type: 'ground', category: 'physical', description: 'Ataque subterráneo' },
    { name: 'Tierra Viva', power: 90, accuracy: 100, type: 'ground', category: 'special', description: 'Energía terrestre' },
    { name: 'Bofetón Lodo', power: 20, accuracy: 100, type: 'ground', category: 'special', description: 'Lanza lodo' },
  ],
  rock: [
    { name: 'Avalancha', power: 75, accuracy: 90, type: 'rock', category: 'physical', description: 'Lluvia de rocas' },
    { name: 'Lanzarrocas', power: 50, accuracy: 90, type: 'rock', category: 'physical', description: 'Lanza piedras' },
    { name: 'Roca Afilada', power: 100, accuracy: 80, type: 'rock', category: 'physical', description: 'Rocas puntiagudas' },
    { name: 'Tumba Rocas', power: 60, accuracy: 95, type: 'rock', category: 'physical', description: 'Atrapa con rocas' },
  ],
  poison: [
    { name: 'Bomba Lodo', power: 90, accuracy: 100, type: 'poison', category: 'special', description: 'Explosión de lodo' },
    { name: 'Residuos', power: 65, accuracy: 100, type: 'poison', category: 'special', description: 'Lanza residuos' },
    { name: 'Ácido', power: 40, accuracy: 100, type: 'poison', category: 'special', description: 'Ataque ácido' },
    { name: 'Tóxico', power: 0, accuracy: 90, type: 'poison', category: 'status', description: 'Envenena gravemente' },
  ],
  flying: [
    { name: 'Vendaval', power: 110, accuracy: 70, type: 'flying', category: 'special', description: 'Huracán devastador' },
    { name: 'Ataque Aéreo', power: 75, accuracy: 95, type: 'flying', category: 'physical', description: 'Embestida voladora' },
    { name: 'Ala de Acero', power: 70, accuracy: 90, type: 'flying', category: 'physical', description: 'Alas metálicas' },
    { name: 'Picotazo', power: 35, accuracy: 100, type: 'flying', category: 'physical', description: 'Ataque con pico' },
  ],
  bug: [
    { name: 'Zumbido', power: 90, accuracy: 100, type: 'bug', category: 'special', description: 'Onda sónica de insecto' },
    { name: 'Tijera X', power: 80, accuracy: 100, type: 'bug', category: 'physical', description: 'Corte en X' },
    { name: 'Pin Misil', power: 25, accuracy: 95, type: 'bug', category: 'physical', description: 'Agujas múltiples' },
    { name: 'Picadura', power: 60, accuracy: 100, type: 'bug', category: 'physical', description: 'Picadura venenosa' },
  ],
  normal: [
    { name: 'Hiperrayo', power: 150, accuracy: 90, type: 'normal', category: 'special', description: 'Rayo devastador' },
    { name: 'Golpe Cuerpo', power: 85, accuracy: 100, type: 'normal', category: 'physical', description: 'Embestida con el cuerpo' },
    { name: 'Placaje', power: 40, accuracy: 100, type: 'normal', category: 'physical', description: 'Embestida básica' },
    { name: 'Rapidez', power: 60, accuracy: 100, type: 'normal', category: 'special', description: 'Estrellas veloces' },
  ],
  dark: [
    { name: 'Pulso Umbrío', power: 80, accuracy: 100, type: 'dark', category: 'special', description: 'Onda oscura' },
    { name: 'Triturar', power: 80, accuracy: 100, type: 'dark', category: 'physical', description: 'Mordisco brutal' },
    { name: 'Persecución', power: 40, accuracy: 100, type: 'dark', category: 'physical', description: 'Ataque persecutorio' },
    { name: 'Mordisco', power: 60, accuracy: 100, type: 'dark', category: 'physical', description: 'Mordisco fuerte' },
  ],
  steel: [
    { name: 'Cabeza Hierro', power: 80, accuracy: 100, type: 'steel', category: 'physical', description: 'Cabezazo metálico' },
    { name: 'Foco Resplandor', power: 80, accuracy: 100, type: 'steel', category: 'special', description: 'Rayo de acero' },
    { name: 'Garra Metal', power: 50, accuracy: 95, type: 'steel', category: 'physical', description: 'Zarpazo metálico' },
    { name: 'Cola Férrea', power: 100, accuracy: 75, type: 'steel', category: 'physical', description: 'Coletazo de hierro' },
  ],
  fairy: [
    { name: 'Fuerza Lunar', power: 95, accuracy: 100, type: 'fairy', category: 'special', description: 'Poder de la luna' },
    { name: 'Brillo Mágico', power: 80, accuracy: 100, type: 'fairy', category: 'special', description: 'Destello mágico' },
    { name: 'Beso Drenaje', power: 50, accuracy: 100, type: 'fairy', category: 'special', description: 'Drena con un beso' },
    { name: 'Voz Cautivadora', power: 40, accuracy: 100, type: 'fairy', category: 'special', description: 'Voz encantadora' },
  ],
};

export function getMovesForType(type: string): Move[] {
  const normalizedType = type.toLowerCase();
  return [...(MOVES_BY_TYPE[normalizedType] || MOVES_BY_TYPE['normal'])];
}
