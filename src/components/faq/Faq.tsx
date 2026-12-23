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
  ABOUT_HREF,
} from "@/lib/product-copy";

const answerLink =
  "underline underline-offset-4 hover:text-stone-900 dark:hover:text-stone-100 transition-none";
const questions = [
  {
    id: "about",
    question: "What is Mizen?",
    answer: (
      <>
        Mizen is a recipe app for saving recipes and coming back to them later. It brings recipes
        from different sources into a consistent format with ingredients and cooking steps.{" "}
        <Link href={ABOUT_HREF} className={answerLink}>
          Read about Mizen
        </Link>
        .
      </>
    ),
  },
  {
    id: "free",
    question: "Is it free? Do I need an account?",
    answer: (
      <>
        Mizen is free, and there&rsquo;s no account to create. Open the app and add a recipe. Recipe
        imports have a daily limit so it can stay free for everyone.
      </>
    ),
  },
  {
    id: "storage",
    question: "Where are my recipes saved?",
    answer: (
      <>
        In the browser you used to add them. They won&rsquo;t show up on another device or in a
        private window, and clearing your browser&rsquo;s site data removes them. To keep a recipe
        somewhere else, use Copy or Print on the recipe page.
      </>
    ),
  },
  {
    id: "self-host",
    question: "Can I host my own copy?",
    answer: (
      <>
        Yes. The code is on{" "}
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
        . You need Node.js and a Groq API key. Add a free Supabase project if you want sign-in and
        recipes that sync across devices.
      </>
    ),
  },
  {
    id: "license",
    question: "What can I do with the code?",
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
        . You can use, change, and share it for personal and other noncommercial purposes. You
        can&rsquo;t use it to make money, including charging for a hosted copy.
      </>
    ),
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
