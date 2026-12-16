import type { ReactNode, RefObject } from 'react'

type ChapterHeadingProps = {
  headingRef: RefObject<HTMLHeadingElement | null>
  children: ReactNode
}

export default function ChapterHeading({ headingRef, children }: ChapterHeadingProps) {
  return <h1 ref={headingRef} tabIndex={-1}>{children}</h1>
}
