import { cn } from "@/lib/utils"
import Link from "next/link"
import { ReactNode } from "react"

export const SectionHeader = ({ id, title, desc, className }: { id: string, title: string | ReactNode, desc?: string, className?: string }) => {
  return (

    <div data-band="top" className={cn("top-[70px] sticky mb-96", className)}>
      <Link href={`#${id}`}>
        <h2 data-item className="pb-3 text-center text-6xl font-extrabold text-foreground md:text-8xl">{title}</h2>
      </Link>
      <p data-item className="mx-auto line-clamp-4 max-w-3xl font-normal text-base text-center text-foreground/85">
        {desc}
      </p>
    </div>
  )
}
