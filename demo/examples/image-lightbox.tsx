import { Button } from '@hagicode/ui/button'
import { ImageLightbox } from '@hagicode/ui/image-lightbox'
import { useState } from 'react'

const svg = (color: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><rect width="640" height="400" fill="${color}"/></svg>`)}`
const IMAGES = [
  { src: svg('#3f8f5f'), alt: 'Green sample' },
  { src: svg('#3b6fb0'), alt: 'Blue sample' },
]

export default function Example() {
  const [index, setIndex] = useState<number | null>(null)

  return (
    <>
      <Button variant="outline" className="self-start" onClick={() => setIndex(0)}>
        Open image
      </Button>
      <ImageLightbox images={IMAGES} index={index} onIndexChange={setIndex} />
    </>
  )
}
