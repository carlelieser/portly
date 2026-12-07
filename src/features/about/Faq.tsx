import type { ReactNode } from "react";

import { ProtocolLink } from "@/components/ProtocolLink";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { ProseSection } from "./Prose";

const QUESTIONS: { question: string; answer: ReactNode }[] = [
  {
    question: "Can Portly be taken down?",
    answer: (
      <>
        Not in one place. The app is a static bundle addressed by its content
        hash on <ProtocolLink name="IPFS" /> and <ProtocolLink name="Arweave" />
        , and reports live on independent <ProtocolLink name="Nostr" /> relays.
        A gateway or relay can drop it, but any copy anywhere keeps working, and
        anyone can make another.
      </>
    ),
  },
  {
    question: "Who decides what's shown?",
    answer:
      "You do. Every app applies the same validity rules, and beyond those you pick which curation lists to trust or mute. There's no default list and no central moderator.",
  },
  {
    question: "Why do I need a key?",
    answer: (
      <>
        Your key signs your reports so others know they're yours and can't be
        altered. Portly creates one in your browser on your first report, or
        uses a <ProtocolLink name="Nostr" /> browser extension if you have one.
      </>
    ),
  },
  {
    question: "What if I lose my key?",
    answer:
      "Your reports stay up, but you can't update them as the same author. Export a backup from Settings and keep it somewhere safe.",
  },
  {
    question: "Can I delete a report?",
    answer:
      "You can publish a newer report for the same port, which replaces yours everywhere. Relays may honour deletion requests, but copies other people already saved may remain.",
  },
];

export function Faq() {
  return (
    <ProseSection title="FAQ">
      <Accordion type="single" collapsible>
        {QUESTIONS.map(({ question, answer }) => (
          <AccordionItem key={question} value={question}>
            <AccordionTrigger className="text-base text-foreground">
              {question}
            </AccordionTrigger>
            <AccordionContent className="text-base text-muted-foreground">
              {answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </ProseSection>
  );
}
