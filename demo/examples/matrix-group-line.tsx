import { MatrixGroupLine, MatrixLineBar } from '@hagicode/ui/matrix-group-line'
import { STATUS_TONES } from '@hagicode/ui/status-tone'

export default function Example() {
  return (
    <div className="matrix-grid w-full max-w-xs">
      <MatrixGroupLine kind="saga" title="Move the settings pages" tone={STATUS_TONES.orange}>
        <span className={`matrix-session-line__status ${STATUS_TONES.orange.textClass}`}>Executing</span>
        <span className="matrix-session-line__figure">
          <MatrixLineBar
            label="5 workers: 3 done, 1 running, 1 not started"
            segments={[
              { key: 'done', className: STATUS_TONES.emerald.textClass, grow: 3 },
              { key: 'running', className: STATUS_TONES.orange.textClass, grow: 1 },
              { key: 'other', className: 'matrix-line-bar__seg--track', grow: 1 },
            ]}
          />
          <span className="matrix-session-line__count">3/5</span>
        </span>
      </MatrixGroupLine>
    </div>
  )
}
