"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import AltArrowDown from "@solar-icons/react/csr/arrows/AltArrowDown";
import { Accordion } from "@base-ui/react/accordion";
import styles from "./faq.module.css";
import {
  MIZEN_LICENSE_URL,
  MIZEN_REPO_URL,
  MIZEN_SELF_HOST_GUIDE_URL,
  SUNSET_NOTE_HREF,
} from "@/lib/sunset";

const answerLink =
  "underline underline-offset-4 hover:text-stone-900 dark:hover:text-stone-100 transition-none";
const questions = [
  {
    id: "about",
    question: "What is Mizen?",
    answer: (
      <>
        Mizen is a recipe app for saving recipes and coming back to them later. It brings recipes
        from different sources into a consistent format with ingredients and cooking steps.
      </>
    ),
  },
  {
    id: "hosting",
    question: "Is Mizen still running?",
    answer: (
      <>
        We no longer host Mizen, but its code is public, so you can run your own copy.{" "}
        <Link href={SUNSET_NOTE_HREF} className={answerLink}>
          Read the note
        </Link>{" "}
        for the background.
      </>
    ),
  },
  {
    id: "self-host",
    question: "How do I host my own copy?",
    answer: (
      <>
        The code is on{" "}
        <a href={MIZEN_REPO_URL} target="_blank" rel="noopener noreferrer" className={answerLink}>
          GitHub
        </a>
        . Follow the{" "}
        <a
          href={MIZEN_SELF_HOST_GUIDE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={answerLink}
        >
          setup guide
        </a>
        . You need Node.js, a free Supabase project, and a Groq API key, and you can deploy it to
        Vercel or run it on your own computer.
      </>
    ),
  },
  {
    id: "license",
    question: "What can I use it for?",
    answer: (
      <>
        Mizen is licensed under the{" "}
        <a
          href={MIZEN_LICENSE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={answerLink}
        >
          PolyForm Noncommercial License 1.0.0
        </a>
        . You can use, change, and share it for personal and other noncommercial purposes. You can’t
        use it to make money, including charging for a hosted copy.
      </>
    ),
  },
  {
    id: "signups",
    question: "Can I sign up on mizen.recipes?",
    answer: <>No. There are no new accounts on mizen.recipes. Host your own copy instead.</>,
  },
];

// Adapted from Negi Studio's FAQ: https://github.com/gageminamoto/negi-studio-site/tree/main/components/faq
export function Faq() {
  const [openValue, setOpenValue] = useState<string[]>([]);
  const [instant, setInstant] = useState(false);
  const openedByFind = useRef<string | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !openedByFind.current) return;
      const value = openedByFind.current;
      setInstant(true);
      setOpenValue((current) => (current.length === 1 && current[0] === value ? [] : current));
      openedByFind.current = null;
    };
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
  }, []);

  return (
    <Accordion.Root
      hiddenUntilFound
      value={openValue}
      onValueChange={(next, details) => {
        if (details.reason === "none") {
          setInstant(true);
          openedByFind.current = next[0] ?? null;
        } else if (details.reason === "trigger-press") {
          openedByFind.current = null;
        }
        setOpenValue(next);
      }}
    >
      {questions.map((item) => (
        <Accordion.Item
          key={item.id}
          value={item.id}
          className={styles.item}
          data-instant={instant}
        >
          <Accordion.Header render={<h2 />} className={styles.question}>
            <Accordion.Trigger
              className={styles.summary}
              onClick={(event) => setInstant(event.detail === 0)}
            >
              <span>{item.question}</span>
              <AltArrowDown aria-hidden="true" className={styles.icon} />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className={styles.answer}>
            <div className={styles.answerInner}>
              <p className={styles.answerContent}>{item.answer}</p>
            </div>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
