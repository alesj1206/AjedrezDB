"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { RankingWithPlayer } from "@/lib/types"
import { getCountryFlag } from "@/lib/countries"
import { TableSkeleton } from "@/components/loading-skeleton"
import { EmptyState } from "@/components/empty-state"
import { Star } from "lucide-react"

export default function MejoresJugadoresPage() {
  const [players, setPlayers] = useState<RankingWithPlayer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchPlayers() {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("rankings")
        .select(`
          *,
          jugadores (*)
        `)
        .order("victorias", { ascending: false })
        .limit(10)

      if (error) {
        setError(error.message)
      } else {
        setPlayers(data || [])
      }
      setLoading(false)
    }

    fetchPlayers()
  }, [])

  if (loading) {
    return (
      <div>
        <h1 className="mb-8 text-3xl font-bold text-foreground">
          Mejores Jugadores
        </h1>
        <p className="mb-6 text-muted-foreground">
          Top 10 jugadores por victorias
        </p>
        <TableSkeleton rows={10} />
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

  if (players.length === 0) {
    return (
      <div>
        <h1 className="mb-8 text-3xl font-bold text-foreground">
          Mejores Jugadores
        </h1>
        <EmptyState
          title="No hay jugadores disponibles"
          description="Aun no hay datos de jugadores para mostrar."
        />
      </div>
    )
  }

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold text-foreground">
        Mejores Jugadores
      </h1>
      <p className="mb-8 text-muted-foreground">
        Top 10 jugadores por victorias
      </p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2">
        {players.map((player, index) => (
          <div
            key={player.id_ranking}
            className="group relative overflow-hidden rounded-xl border border-gold/20 bg-card p-6 transition-all hover:border-gold/40 hover:bg-gold/5"
          >
            <div className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-gold/10 text-sm font-bold text-gold">
              #{index + 1}
            </div>
            
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-3xl">
                {getCountryFlag(player.jugadores?.pais || null)}
              </div>
              
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-foreground">
                  {player.jugadores?.nombre || "Unknown"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {player.jugadores?.pais || "N/A"}
                </p>
                
                <div className="mt-3 flex items-center gap-3">
                  <span className="rounded-full bg-gold/10 px-3 py-1 text-sm font-semibold text-gold">
                    ELO {player.jugadores?.elo || 0}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    Edad: {player.jugadores?.edad || "N/A"}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-4 border-t border-gold/10 pt-4">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1">
                  <Star className="h-4 w-4 text-green-400" />
                  <span className="text-xl font-bold text-green-400">
                    {player.victorias}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">Victorias</p>
              </div>
              <div className="text-center">
                <span className="text-xl font-bold text-red-400">
                  {player.derrotas}
                </span>
                <p className="text-xs text-muted-foreground">Derrotas</p>
              </div>
              <div className="text-center">
                <span className="text-xl font-bold text-muted-foreground">
                  {player.empates}
                </span>
                <p className="text-xs text-muted-foreground">Empates</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
