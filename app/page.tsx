"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { RankingWithPlayer } from "@/lib/types"
import { getCountryFlag, getCountryName } from "@/lib/countries"
import { TableSkeleton } from "@/components/loading-skeleton"
import { EmptyState } from "@/components/empty-state"
import { Trophy } from "lucide-react"

export default function RankingGlobalPage() {
  const [rankings, setRankings] = useState<RankingWithPlayer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchRankings() {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("rankings")
        .select(`
          *,
          jugadores (*)
        `)
        .order("puntos", { ascending: false })

      if (error) {
        setError(error.message)
      } else {
        setRankings(data || [])
      }
      setLoading(false)
    }

    fetchRankings()
  }, [])

  const getMedalStyle = (position: number) => {
    if (position === 1)
      return "bg-gold/20 text-gold border-gold/40"
    if (position === 2)
      return "bg-silver/20 text-silver border-silver/40"
    if (position === 3)
      return "bg-bronze/20 text-bronze border-bronze/40"
    return ""
  }

  const getMedalIcon = (position: number) => {
    if (position === 1) return <Trophy className="h-5 w-5 text-gold" />
    if (position === 2) return <Trophy className="h-5 w-5 text-silver" />
    if (position === 3) return <Trophy className="h-5 w-5 text-bronze" />
    return <span className="text-muted-foreground">{position}</span>
  }

  if (loading) {
    return (
      <div>
        <h1 className="mb-8 text-3xl font-bold text-foreground">
          Ranking Global
        </h1>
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

  if (rankings.length === 0) {
    return (
      <div>
        <h1 className="mb-8 text-3xl font-bold text-foreground">
          Ranking Global
        </h1>
        <EmptyState
          title="No hay rankings disponibles"
          description="Aun no hay datos de ranking para mostrar."
        />
      </div>
    )
  }

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold text-foreground">
        Ranking Global
      </h1>
      <div className="overflow-hidden rounded-xl border border-gold/20 bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gold/20 bg-gold/5">
              <th className="px-6 py-4 text-left text-sm font-semibold text-gold">
                Pos
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gold">
                Jugador
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gold">
                Pais
              </th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gold">
                ELO
              </th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gold">
                Victorias
              </th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gold">
                Derrotas
              </th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gold">
                Empates
              </th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gold">
                Puntos
              </th>
            </tr>
          </thead>
          <tbody>
            {rankings.map((ranking, index) => {
              const position = index + 1
              const isTopThree = position <= 3
              return (
                <tr
                  key={ranking.id_ranking}
                  className={`border-b border-gold/10 transition-colors hover:bg-gold/5 ${
                    isTopThree ? getMedalStyle(position) : ""
                  }`}
                >
                  <td className="px-6 py-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary">
                      {getMedalIcon(position)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-medium text-foreground">
                      {ranking.jugadores?.nombre || "Unknown"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">
                        {getCountryFlag(ranking.jugadores?.pais || null)}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {getCountryName(ranking.jugadores?.pais || null)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="rounded-full bg-gold/10 px-3 py-1 text-sm font-semibold text-gold">
                      {ranking.jugadores?.elo || 0}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="font-medium text-green-400">
                      {ranking.victorias}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="font-medium text-red-400">
                      {ranking.derrotas}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="font-medium text-muted-foreground">
                      {ranking.empates}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-lg font-bold text-gold">
                      {ranking.puntos}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
