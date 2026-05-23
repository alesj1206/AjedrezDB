"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Torneo, Partida } from "@/lib/types"
import { CardGridSkeleton } from "@/components/loading-skeleton"
import { EmptyState } from "@/components/empty-state"
import { MapPin, Gamepad2, TrendingUp, Calendar } from "lucide-react"

interface TournamentWithStats extends Torneo {
  total_partidas: number
  promedio_movimientos: number
}

export default function TorneosPage() {
  const [tournaments, setTournaments] = useState<TournamentWithStats[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchTournaments() {
      const supabase = createClient()

      const [torneosResult, partidasResult] = await Promise.all([
        supabase.from("torneos").select("*"),
        supabase.from("partidas").select("*"),
      ])

      if (torneosResult.error) {
        setError(torneosResult.error.message)
        setLoading(false)
        return
      }

      const torneos = torneosResult.data || []
      const partidas: Partida[] = partidasResult.data || []

      // Calculate stats for each tournament
      const tournamentsWithStats: TournamentWithStats[] = torneos.map(
        (torneo) => {
          const tournamentGames = partidas.filter(
            (p) => p.id_torneo === torneo.id_torneo
          )
          const totalMoves = tournamentGames.reduce(
            (sum, g) => sum + (g.cantidad_movimientos || 0),
            0
          )
          return {
            ...torneo,
            total_partidas: tournamentGames.length,
            promedio_movimientos:
              tournamentGames.length > 0
                ? Math.round(totalMoves / tournamentGames.length)
                : 0,
          }
        }
      )

      setTournaments(tournamentsWithStats)
      setLoading(false)
    }

    fetchTournaments()
  }, [])

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "N/A"
    return new Date(dateStr).toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  if (loading) {
    return (
      <div>
        <h1 className="mb-8 text-3xl font-bold text-foreground">Torneos</h1>
        <CardGridSkeleton count={4} />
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

  if (tournaments.length === 0) {
    return (
      <div>
        <h1 className="mb-8 text-3xl font-bold text-foreground">Torneos</h1>
        <EmptyState
          title="No hay torneos disponibles"
          description="Aun no hay torneos registrados en el sistema."
        />
      </div>
    )
  }

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold text-foreground">Torneos</h1>
      <p className="mb-8 text-muted-foreground">
        Resumen de torneos con estadisticas
      </p>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-2">
        {tournaments.map((tournament) => (
          <div
            key={tournament.id_torneo}
            className="group overflow-hidden rounded-xl border border-gold/20 bg-card transition-all hover:border-gold/40"
          >
            <div className="border-b border-gold/20 bg-gold/5 px-6 py-4">
              <h3 className="text-xl font-bold text-foreground">
                {tournament.nombre}
              </h3>
              <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                {tournament.ciudad || "Location TBA"}
              </div>
            </div>

            <div className="p-6">
              <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                {formatDate(tournament.fecha_inicio)} -{" "}
                {formatDate(tournament.fecha_fin)}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-secondary/50 p-4 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Gamepad2 className="h-5 w-5 text-gold" />
                    <span className="text-2xl font-bold text-gold">
                      {tournament.total_partidas}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Total Partidas
                  </p>
                </div>

                <div className="rounded-lg bg-secondary/50 p-4 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <TrendingUp className="h-5 w-5 text-gold" />
                    <span className="text-2xl font-bold text-gold">
                      {tournament.promedio_movimientos}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Prom. Movimientos
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
