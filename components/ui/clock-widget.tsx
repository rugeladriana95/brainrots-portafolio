"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { MapPin, CloudSun } from "lucide-react"

interface ClockWidgetProps {
  location?: string
  timezone?: string
  temperature?: string
  weather?: string
}

export function ClockWidget({
  location = "Buenos Aires, Argentina",
  timezone = "UTC-3",
  temperature = "18°C",
  weather = "Partly Cloudy",
}: ClockWidgetProps) {
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour12: true,
      hour: "numeric",
      minute: "2-digit",
    })
  }

  const formatDate = (date: Date) => {
    const dayOfWeek = date.toLocaleDateString("en-US", {
      weekday: "long",
    })
    const restOfDate = date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
    return { dayOfWeek, restOfDate }
  }

  const { dayOfWeek, restOfDate } = formatDate(currentTime)

  return (
    <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <MapPin className="h-3 w-3" />
              <span>{location}</span>
              <span className="text-xs">({timezone})</span>
            </div>
            <div className="text-3xl font-bold mb-1">{formatTime(currentTime)}</div>
            <div className="text-sm">
              <span className="font-semibold">{dayOfWeek}</span>
              <span className="text-muted-foreground">, {restOfDate}</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-2">
              <CloudSun className="h-5 w-5 text-primary" />
              <span className="text-2xl font-bold">{temperature}</span>
            </div>
            <span className="text-xs text-muted-foreground">{weather}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
