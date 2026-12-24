import { Button } from '@hagicode/ui/button'
import { ACTION_EMPHASIS_EDGE_CLASS_NAME, ACTION_EMPHASIS_SHEEN_CLASS_NAME } from '@hagicode/ui/action-emphasis'

// Hover or focus the button: the edge brightens and a sheen crosses it. The class names are the whole API; the app
// writes the markup around them, as here.
export default function Example() {
  return (
    <span className="group/emphasis relative inline-flex items-stretch rounded-xl">
      <span aria-hidden="true" className={`${ACTION_EMPHASIS_EDGE_CLASS_NAME} text-primary-text/50`} />
      <Button className="group/button relative isolate overflow-hidden">
        <span aria-hidden="true" className={`${ACTION_EMPHASIS_SHEEN_CLASS_NAME} bg-gradient-to-r from-transparent via-white/30 to-transparent`} />
        <span className="relative">Start a run</span>
      </Button>
    </span>
  )
}
