import { FileDiffView } from '@hagicode/ui/conversation/file-diff-view'

const DIFF = `diff --git a/sum.ts b/sum.ts
--- a/sum.ts
+++ b/sum.ts
@@ -3,3 +3,3 @@ export function sum(values: number[]) {
   let total = 0
-  for (const value of values) total += value
+  for (const value of values) total += value ?? 0
   return total
`

export default function Example() {
  return (
    <div className="w-full">
      <FileDiffView path="sum.ts" diff={DIFF} viewType="split" />
    </div>
  )
}
