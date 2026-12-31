import { Link } from "react-router-dom";
import { LegalEmail, LegalList, LegalPage, LegalSection } from "@/components/legal/LegalPage";
import { Seo } from "@/components/Seo";

const link = "font-medium text-foreground underline underline-offset-2";

/** Public page Google Play links to: how to delete a Cutzioo account and what happens to the data. */
export default function DeleteAccount() {
  return (
    <LegalPage title="Delete your account" updated="30 December 2026">
      <Seo
        title="Delete your Cutzioo account"
        description="How to delete your Cutzioo account and what happens to your data."
        path="/delete-account"
      />
      <p>
        You can delete your Cutzioo account yourself in the app or on the website, or ask us to do it for you. This
        applies to the Cutzioo app by Cutzioo.
      </p>

      <LegalSection title="Delete it yourself">
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>Open Cutzioo and sign in.</li>
          <li>Go to Settings.</li>
          <li>Scroll to the bottom and choose Delete account.</li>
          <li>Type the confirmation phrase to confirm.</li>
        </ol>
        <p>
          <Link className={link} to="/settings">Open Settings</Link>
        </p>
      </LegalSection>

      <LegalSection title="Ask us to delete it">
        <p>
          If you cannot sign in, write to <LegalEmail /> from the email address of your account with the subject
          "Delete my account". We reply within 30 days.
        </p>
      </LegalSection>

      <LegalSection title="What is deleted">
        <LegalList
          items={[
            "Your name, phone number, profile picture and banner.",
            "Your business name, address, map link and description, so your shop no longer appears publicly.",
            "Your email template.",
            "Your upcoming appointments are cancelled, and you are signed out.",
          ]}
        />
      </LegalSection>

      <LegalSection title="What is kept">
        <LegalList
          items={[
            "Past bookings and payment records, without your profile details, for as long as tax and accounting law requires.",
            "The email address used to sign in, so the account cannot be reopened by someone else. Ask us by email to erase it as well.",
            "A paid Cutzioo Pro plan is not cancelled by deleting the account: cancel it first in Settings → Subscription, or ask us to.",
          ]}
        />
      </LegalSection>

      <LegalSection title="Delete some data without deleting the account">
        <p>
          You can remove customers, bookings, photos, stories, services and listings one by one in the app. To have
          something else removed, write to <LegalEmail />.
        </p>
        <p>
          More about how we handle data is in our <Link className={link} to="/privacy">Privacy Policy</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
