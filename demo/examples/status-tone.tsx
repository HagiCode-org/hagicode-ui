import { STATUS_TONES, toneDotClass, type StatusToneName } from '@hagicode/ui/status-tone'

export default function Example() {
  return (
    <ul className="grid w-full max-w-xs grid-cols-2 gap-1 text-xs">
      {(Object.keys(STATUS_TONES) as StatusToneName[]).map((name) => (
        <li key={name} className="flex items-center gap-2">
          <span className={`size-2 rounded-full ${toneDotClass(STATUS_TONES[name])}`} />
          <span className={STATUS_TONES[name].textClass}>{name}</span>
        </li>
      ))}
    </ul>
  )
}
