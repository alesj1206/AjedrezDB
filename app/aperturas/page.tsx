"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { OpeningStats } from "@/lib/types"
import { TableSkeleton } from "@/components/loading-skeleton"
import { EmptyState } from "@/components/empty-state"

export default function AperturasPage() {
  const [openings, setOpenings] = useState<OpeningStats[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchOpenings() {
      const supabase = createClient()
      const { data, error } = await supabase.from("partidas").select("*")

      if (error) {
        setError(error.message)
        setLoading(false)
        return
      }

      // Process data to calculate opening statistics
      const openingMap = new Map<
        string,
        { total: number; whitewins: number }
      >()

      data?.forEach((game) => {
        if (!game.apertura) return
        const current = openingMap.get(game.apertura) || {
          total: 0,
          whitewins: 0,
        }
        current.total++
        if (game.resultado === "1-0") {
          current.whitewins++
        }
        openingMap.set(game.apertura, current)
      })

      const stats: OpeningStats[] = Array.from(openingMap.entries())
        .map(([apertura, { total, whitewins }]) => ({
          apertura,
          total_partidas: total,
          victorias_blancas: whitewins,
          tasa_victoria: total > 0 ? (whitewins / total) * 100 : 0,
        }))
        .sort((a, b) => b.total_partidas - a.total_partidas)

      setOpenings(stats)
      setLoading(false)
    }

    fetchOpenings()
  }, [])

  if (loading) {
    return (
      <div>
        <h1 className="mb-8 text-3xl font-bold text-foreground">
          Analisis de Aperturas
        </h1>
        <TableSkeleton rows={8} />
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

  if (openings.length === 0) {
    return (
      <div>
        <h1 className="mb-8 text-3xl font-bold text-foreground">
          Analisis de Aperturas
        </h1>
        <EmptyState
          title="No hay aperturas disponibles"
          description="Aun no hay datos de partidas para analizar."
        />
      </div>
    )
  }

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold text-foreground">
        Analisis de Aperturas
      </h1>
      <p className="mb-8 text-muted-foreground">
        Estadisticas de aperturas jugadas en torneos
      </p>

      <div className="overflow-hidden rounded-xl border border-gold/20 bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gold/20 bg-gold/5">
              <th className="px-6 py-4 text-left text-sm font-semibold text-gold">
                Apertura
              </th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gold">
                Total Partidas
              </th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-gold">
                Victorias Blancas
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gold">
                Tasa de Victoria (Blancas)
              </th>
            </tr>
          </thead>
          <tbody>
            {openings.map((opening) => (
              <tr
                key={opening.apertura}
                className="border-b border-gold/10 transition-colors hover:bg-gold/5"
              >
                <td className="px-6 py-4">
                  <span className="font-medium text-foreground">
                    {opening.apertura}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className="rounded-full bg-secondary px-3 py-1 text-sm font-medium text-foreground">
                    {opening.total_partidas}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className="font-medium text-foreground">
                    {opening.victorias_blancas}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-3 flex-1 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-gold transition-all"
                        style={{ width: `${opening.tasa_victoria}%` }}
                      />
                    </div>
                    <span className="w-16 text-right text-sm font-semibold text-gold">
                      {opening.tasa_victoria.toFixed(1)}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
