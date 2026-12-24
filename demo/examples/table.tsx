import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@hagicode/ui/table'

export default function Example() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Agent</TableHead>
          <TableHead>Runs</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Claude Code</TableCell>
          <TableCell>12</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Codex</TableCell>
          <TableCell>7</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}
