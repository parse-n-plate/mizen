import type { Metadata } from "next";
import { LegalContact, LegalPage, LegalSection } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy policy | Mizen",
  description: "What Mizen stores, what it sends, and who it goes to.",
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy">
      <p className="mt-3 font-sans text-sm text-stone-500 dark:text-stone-400">
        Last updated December 31, 2026
      </p>
      <div className="mt-8 space-y-6">
        <LegalSection title="The short version">
          <p>
            Mizen has no accounts. Your recipes are saved in your browser, not with us. When you add
            a recipe, we send it to an AI service that turns it into ingredients and steps. We
            don&rsquo;t show ads, and we don&rsquo;t sell your information.
          </p>
        </LegalSection>

        <LegalSection title="What stays in your browser">
          <p>
            Your recipes, favorites, settings, dietary profile, substitutions, and cooking progress
            are saved in this browser. We can&rsquo;t see them or get them back for you. You can
            delete a recipe in Mizen, or clear this site&rsquo;s data to remove everything.
          </p>
        </LegalSection>

        <LegalSection title="What happens when you add a recipe">
          <p>
            The link, photo, or text you add goes to our server. For a link, we open the page and
            read the recipe from it. We send the page&rsquo;s content, your photo, or your text to
            Groq, which runs the AI that reads it. We don&rsquo;t keep a copy once the recipe is
            back in your browser.
          </p>
          <p>
            Groq says it doesn&rsquo;t keep this by default, but may log it for up to 30 days to fix
            errors or look into misuse. Please don&rsquo;t add photos or text with private
            information in them.
          </p>
        </LegalSection>

        <LegalSection title="Daily limit and cookies">
          <p>
            Adding recipes costs us money, so there&rsquo;s a daily limit. To count toward it, we
            set one cookie with a random ID that lasts a year. We also count by network address. We
            store both only in scrambled form, with the number of recipes added that day. We
            don&rsquo;t use cookies for ads or to follow you to other sites.
          </p>
        </LegalSection>

        <LegalSection title="Other services">
          <p>
            Vercel hosts Mizen, so it handles every visit, including your network address and
            browser type. We also use its analytics to see which pages people visit and how fast
            they load. Those don&rsquo;t use cookies, but the page address can include a recipe link
            you pasted into search.
          </p>
          <p>
            Supabase stores the daily limit counts. The small site icons beside your recipes come
            from Google, which sees the recipe site&rsquo;s name. Step photos load from the site the
            recipe came from, just as they would if you visited it.
          </p>
        </LegalSection>

        <LegalSection title="If you used the beta">
          <p>
            Earlier versions of Mizen had accounts. If you signed in to one, we still have your
            name, email address, profile photo, and the recipes you saved. Email us for a copy, or
            to have them deleted.
          </p>
        </LegalSection>

        <LegalSection title="Changes and questions">
          <p>
            If this policy changes, we&rsquo;ll update this page and the date at the top. For
            questions, or to ask about your information, email{" "}
            <LegalContact>hello@mizen.recipes</LegalContact>.
          </p>
        </LegalSection>
      </div>
    </LegalPage>
  );
}
