import { ModelCatalogStatus } from '@hagicode/ui/model-catalog-status'

export default function Example() {
  return <ModelCatalogStatus messages={['Connected', 'The list is out of date']} lastRefresh="Last refreshed 2 hours ago" failure="The server did not answer." />
}
