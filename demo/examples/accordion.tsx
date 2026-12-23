import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@hagicode/ui/accordion'

export default function Example() {
  return (
    <Accordion type="single" collapsible className="max-w-sm">
      <AccordionItem value="what">
        <AccordionTrigger>What is a session?</AccordionTrigger>
        <AccordionContent>One conversation with an agent.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="where">
        <AccordionTrigger>Where is it stored?</AccordionTrigger>
        <AccordionContent>On the server you connect to.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
