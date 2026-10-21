import Image from "next/image"
import { VideoOffIcon } from "lucide-react"

import { AspectRatio } from "@/components/ui/aspect-ratio"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { Skeleton } from "@/components/ui/skeleton"
import { vessels } from "@/lib/data"

export function VesselCarousel() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Live quay cams</CardTitle>
        <CardDescription>
          Berth 4 master:{" "}
          <HoverCard>
            <HoverCardTrigger
              render={<a href="#" className="font-medium text-foreground underline underline-offset-4" />}
            >
              Capt. Henrik Sørensen
            </HoverCardTrigger>
            <HoverCardContent className="w-72">
              <div className="flex gap-3">
                <Avatar size="lg">
                  <AvatarFallback>HS</AvatarFallback>
                </Avatar>
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium">Capt. Henrik Sørensen</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Master of the Maersk Halifax. 22 years at sea, 140 calls at Rotterdam.
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">VHF ch. 14 · +45 3363 3363</p>
                </div>
              </div>
            </HoverCardContent>
          </HoverCard>
        </CardDescription>
      </CardHeader>
      <CardContent className="px-12">
        <Carousel opts={{ loop: true }}>
          <CarouselContent>
            {vessels.map((vessel) => (
              <CarouselItem key={vessel.name}>
                <figure className="flex flex-col gap-2">
                  <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={vessel.image}
                      alt={`${vessel.name} — ${vessel.detail}`}
                      fill
                      sizes="(min-width: 1024px) 33vw, 100vw"
                      className="object-cover"
                    />
                  </AspectRatio>
                  <figcaption className="flex items-start justify-between gap-2">
                    <span className="flex flex-col">
                      <span className="text-sm font-medium">{vessel.name}</span>
                      <span className="text-sm text-muted-foreground">{vessel.detail}</span>
                    </span>
                    <Badge variant="outline">{vessel.eta}</Badge>
                  </figcaption>
                </figure>
              </CarouselItem>
            ))}
            <CarouselItem>
              <div className="flex flex-col gap-2">
                <AspectRatio ratio={16 / 9}>
                  <Skeleton className="flex size-full items-center justify-center text-muted-foreground">
                    <VideoOffIcon aria-hidden="true" />
                  </Skeleton>
                </AspectRatio>
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-48" />
                </div>
                <span className="sr-only">Euromax camera reconnecting</span>
              </div>
            </CarouselItem>
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </CardContent>
    </Card>
  )
}
