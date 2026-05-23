export interface Jugador {
  id_jugador: number
  nombre: string
  pais: string | null
  elo: number
  edad: number | null
}

export interface Torneo {
  id_torneo: number
  nombre: string
  ciudad: string | null
  fecha_inicio: string | null
  fecha_fin: string | null
}

export interface Partida {
  id_partida: number
  id_torneo: number | null
  jugador_blancas: number | null
  jugador_negras: number | null
  ganador: number | null
  cantidad_movimientos: number | null
  apertura: string | null
  resultado: string | null
  fecha: string | null
}

export interface Ranking {
  id_ranking: number
  id_jugador: number | null
  puntos: number
  victorias: number
  derrotas: number
  empates: number
}

export interface RankingWithPlayer extends Ranking {
  jugadores: Jugador | null
}

export interface OpeningStats {
  apertura: string
  total_partidas: number
  victorias_blancas: number
  tasa_victoria: number
}

export interface TournamentStats {
  id_torneo: number
  nombre: string
  ciudad: string | null
  total_partidas: number
  promedio_movimientos: number
}

export interface TournamentTopPlayer {
  id_torneo: number
  torneo_nombre: string
  id_jugador: number
  nombre: string
  pais: string | null
  victorias: number
  posicion: number
}
