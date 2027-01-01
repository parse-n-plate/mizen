import type { Metadata } from "next";
import { LegalContact, LegalPage, LegalSection } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service | Mizen",
  description: "Terms for using Mizen.",
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service">
      <p className="mt-3 font-sans text-sm text-stone-500 dark:text-stone-400">
        Last updated December 31, 2026
      </p>
      <div className="mt-8 space-y-6">
        <LegalSection title="Terms">
          <p>
            By using Mizen, you agree to these terms. If you don&rsquo;t agree with them, please
            don&rsquo;t use it.
          </p>
        </LegalSection>

        <LegalSection title="Using Mizen">
          <p>
            Use Mizen only for lawful purposes. You&rsquo;re responsible for the links, photos, and
            text you add. Don&rsquo;t use Mizen to copy or share recipes in ways that violate the
            rights of the people who wrote or published them.
          </p>
          <p>
            There&rsquo;s a daily limit on adding recipes. Please don&rsquo;t try to get around it.
          </p>
        </LegalSection>

        <LegalSection title="Your recipes">
          <p>
            There are no accounts. Your recipes are saved only in your browser, and we don&rsquo;t
            have a backup. Clearing your browser&rsquo;s data, or switching to another browser or
            device, means you won&rsquo;t have them there.
          </p>
        </LegalSection>

        <LegalSection title="Check before you cook">
          <p>
            AI reads the recipes you add, and it can make mistakes. Check amounts, temperatures, and
            times against the original. Dietary notes and substitutions are only a guide, so always
            check ingredients yourself if you have an allergy.
          </p>
        </LegalSection>

        <LegalSection title="Ending access">
          <p>
            We may block access to Mizen for anyone who breaks these terms or harms the service. We
            may also change or stop offering Mizen.
          </p>
        </LegalSection>

        <LegalSection title="Changes and questions">
          <p>
            We may update these terms. If you keep using Mizen after that, you accept the new ones.
            For questions, email <LegalContact>hello@mizen.recipes</LegalContact>.
          </p>
        </LegalSection>
      </div>
    </LegalPage>
  );
}
