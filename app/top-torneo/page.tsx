"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Torneo, Partida, Jugador } from "@/lib/types"
import { getCountryFlag } from "@/lib/countries"
import { TableSkeleton } from "@/components/loading-skeleton"
import { EmptyState } from "@/components/empty-state"
import { Trophy } from "lucide-react"

interface TournamentTopPlayers {
  torneo: Torneo
  topPlayers: {
    jugador: Jugador
    victorias: number
    posicion: number
  }[]
}

export default function TopTorneoPage() {
  const [tournamentData, setTournamentData] = useState<TournamentTopPlayers[]>(
    []
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient()

      const [torneosResult, partidasResult, jugadoresResult] =
        await Promise.all([
          supabase.from("torneos").select("*"),
          supabase.from("partidas").select("*"),
          supabase.from("jugadores").select("*"),
        ])

      if (torneosResult.error) {
        setError(torneosResult.error.message)
        setLoading(false)
        return
      }

      const torneos = torneosResult.data || []
      const partidas: Partida[] = partidasResult.data || []
      const jugadores: Jugador[] = jugadoresResult.data || []

      // Calculate top 3 for each tournament
      const data: TournamentTopPlayers[] = torneos.map((torneo) => {
        const tournamentGames = partidas.filter(
          (p) => p.id_torneo === torneo.id_torneo
        )

        // Count victories per player in this tournament
        const victoriesMap = new Map<number, number>()
        tournamentGames.forEach((game) => {
          if (game.ganador) {
            victoriesMap.set(
              game.ganador,
              (victoriesMap.get(game.ganador) || 0) + 1
            )
          }
        })

        // Sort by victories and get top 3
        const sortedPlayers = Array.from(victoriesMap.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([playerId, victories], index) => {
            const jugador = jugadores.find((j) => j.id_jugador === playerId)
            return {
              jugador: jugador || {
                id_jugador: playerId,
                nombre: "Unknown",
                pais: null,
                elo: 0,
                edad: null,
              },
              victorias: victories,
              posicion: index + 1,
            }
          })

        return {
          torneo,
          topPlayers: sortedPlayers,
        }
      })

      setTournamentData(data)
      setLoading(false)
    }

    fetchData()
  }, [])

  const getMedalColor = (position: number) => {
    if (position === 1) return "text-gold"
    if (position === 2) return "text-silver"
    if (position === 3) return "text-bronze"
    return "text-muted-foreground"
  }

  const getMedalBg = (position: number) => {
    if (position === 1) return "bg-gold/20 border-gold/40"
    if (position === 2) return "bg-silver/20 border-silver/40"
    if (position === 3) return "bg-bronze/20 border-bronze/40"
    return "bg-secondary"
  }

  if (loading) {
    return (
      <div>
        <h1 className="mb-8 text-3xl font-bold text-foreground">
          Top 3 por Torneo
        </h1>
        <TableSkeleton rows={12} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-destructive">
        Error: {error}
      </div>
    )
  }

  if (tournamentData.length === 0) {
    return (
      <div>
        <h1 className="mb-8 text-3xl font-bold text-foreground">
          Top 3 por Torneo
        </h1>
        <EmptyState
          title="No hay datos disponibles"
          description="Aun no hay datos de torneos para mostrar."
        />
      </div>
    )
  }

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold text-foreground">
        Top 3 por Torneo
      </h1>
      <p className="mb-8 text-muted-foreground">
        Los mejores jugadores de cada torneo
      </p>

      <div className="space-y-8">
        {tournamentData.map(({ torneo, topPlayers }) => (
          <div
            key={torneo.id_torneo}
            className="overflow-hidden rounded-xl border border-gold/20 bg-card"
          >
            <div className="border-b border-gold/20 bg-gold/5 px-6 py-4">
              <h3 className="text-lg font-bold text-foreground">
                {torneo.nombre}
              </h3>
              <p className="text-sm text-muted-foreground">
                {torneo.ciudad || "Location TBA"}
              </p>
            </div>

            {topPlayers.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">
                No hay suficientes partidas con ganador en este torneo
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gold/10">
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Posicion
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Jugador
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Pais
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      ELO
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Victorias
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {topPlayers.map(({ jugador, victorias, posicion }) => (
                    <tr
                      key={`${torneo.id_torneo}-${jugador.id_jugador}`}
                      className={`border-b border-gold/10 transition-colors hover:bg-gold/5 ${getMedalBg(
                        posicion
                      )}`}
                    >
                      <td className="px-6 py-4">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full bg-secondary ${getMedalColor(
                            posicion
                          )}`}
                        >
                          <Trophy className="h-5 w-5" />
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-medium text-foreground">
                          {jugador.nombre}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">
                            {getCountryFlag(jugador.pais)}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            {jugador.pais || "N/A"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="rounded-full bg-gold/10 px-3 py-1 text-sm font-semibold text-gold">
                          {jugador.elo}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-lg font-bold text-green-400">
                          {victorias}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
