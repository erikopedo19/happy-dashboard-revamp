import { Link } from "react-router-dom";
import { LegalEmail, LegalList, LegalPage, LegalSection } from "@/components/legal/LegalPage";

const link = "font-medium text-foreground underline underline-offset-2";

export default function PrivacyPolicy() {
  return (
    <LegalPage title="Privacy Policy" updated="30 December 2026">
      <p>
        This policy explains what Cutzioo collects, why, and what you can do about it. It covers the Cutzioo website
        and the Cutzioo app for iPhone and Android, which show the same service.
      </p>

      <LegalSection title="1. Who we are">
        <p>
          Cutzioo is a booking service for barbers, hair salons and their customers. For anything about your data,
          write to <LegalEmail />.
        </p>
      </LegalSection>

      <LegalSection title="2. What we collect">
        <LegalList
          items={[
            <><strong>Account details:</strong> your name, email address, phone number and password. If you sign in with Google, we receive your name, email address and profile picture from Google.</>,
            <><strong>Business details (barbers and salons):</strong> shop name, address, opening hours, services, prices, team members, photos, stories, events and listings you publish.</>,
            <><strong>Bookings:</strong> the name, phone number and email address given for a booking, the service, date, time, price and any note. A barber can also add customers and bookings by hand.</>,
            <><strong>Reviews:</strong> the rating and text you leave after a visit.</>,
            <><strong>Payments:</strong> the amount, status and reference of a payment. Card and PayPal details are entered with Stripe or PayPal and never reach us.</>,
            <><strong>Location:</strong> only if you allow it. It is used to show shops near you and estimate travel time, and it is not saved to your account. A shop's own address and map position are saved because the owner publishes them.</>,
            <><strong>Photos and camera:</strong> only the pictures you choose to upload, such as a profile picture, shop photo or story.</>,
            <><strong>Notifications:</strong> if you allow them, a notification address for your phone or browser, so we can send booking alerts.</>,
            <><strong>IP address:</strong> recorded when a booking is made, to stop abuse. More than 3 booking attempts from one address within a minute blocks further bookings from it for 7 minutes.</>,
            <><strong>Reports:</strong> when you report content, what you reported, the reason you gave and, if you are signed in, your account.</>,
          ]}
        />
      </LegalSection>

      <LegalSection title="3. Permissions the app asks for">
        <LegalList
          items={[
            "Notifications: booking confirmations, reminders and changes.",
            "Location: to show barbers near you. The app works without it.",
            "Camera and photos: only when you choose to add a picture.",
          ]}
        />
        <p>You can turn each one off at any time in your phone's settings.</p>
      </LegalSection>

      <LegalSection title="4. How we use it">
        <LegalList
          items={[
            "To run the service: accounts, booking pages, the agenda, reminders and reports.",
            "To send booking confirmations, reminders, review requests and account or billing emails.",
            "To take payments for bookings and for Cutzioo Pro.",
            "To keep the service safe, prevent abuse and handle reports.",
            "To understand how the service is used and fix problems.",
          ]}
        />
        <p>We do not sell personal data and we do not use it for advertising.</p>
      </LegalSection>

      <LegalSection title="5. Who receives data">
        <p>We share only what each service needs to do its job:</p>
        <LegalList
          items={[
            "Supabase: stores the database, uploaded pictures and sign-in.",
            "Google: sign-in with Google, if you choose it.",
            "Stripe: payments for Cutzioo Pro and card payments for bookings.",
            "PayPal: PayPal payments for bookings, paid straight to the shop.",
            "Brevo: delivery of our emails.",
            "Expo, Apple and Google: delivery of notifications to your phone.",
            "A routing service (OSRM): your position and the shop's position, to estimate travel time when you ask for it.",
            "A map service (OpenFreeMap): loads the map pictures.",
            "Spotify: the words you type when searching for music for a story.",
            "An AI service: used for optional summaries and suggestions for business owners.",
            "Lovable: hosts the website and counts visits (see section 7).",
          ]}
        />
        <p>
          The barber or salon you book with sees the booking and the contact details you gave for it. We also disclose
          data when the law requires it.
        </p>
      </LegalSection>

      <LegalSection title="6. How long we keep it">
        <p>
          We keep account data while the account is open. Stories are removed automatically after they expire. When an
          account is deleted we remove or anonymise its personal details as described on the{" "}
          <Link className={link} to="/delete-account">account deletion page</Link>. Booking and payment records may be
          kept longer where tax or accounting law requires it.
        </p>
      </LegalSection>

      <LegalSection title="7. Cookies and visit statistics">
        <p>
          We count basic visit statistics for every visitor: pages visited, where visitors came from, their country,
          browser, operating system and device type, how long they stay, how fast pages load, and errors. This uses no
          cookies, stores nothing on your device, doesn't keep IP addresses and doesn't identify you. We record clicks
          for every visitor, unless your browser sends a Global Privacy Control signal. Detailed data is kept for 90
          days and daily summaries for a year. Lovable collects this data for us.{" "}
          <a className={link} href="https://lovable.dev/privacy" target="_blank" rel="noreferrer">
            Lovable's privacy policy
          </a>{" "}
          explains how it handles it.
        </p>
        <p>
          Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the
          same version of the site. It holds no information about you and expires within 7 days.
        </p>
        <p>
          When you sign in, your browser or the app stores what is needed to keep you signed in, together with
          settings such as your language and light or dark mode. Stripe and PayPal set their own cookies on their
          payment pages.
        </p>
      </LegalSection>

      <LegalSection title="8. Your rights">
        <p>
          You can see and correct your details in Settings, and delete your account there at any time. You can also ask
          us for a copy of your data, to correct or erase it, to limit or object to its use, or to withdraw a
          permission you gave. Write to <LegalEmail />. If you live in the EU you can also complain to your data
          protection authority; in Greece that is the Hellenic Data Protection Authority.
        </p>
      </LegalSection>

      <LegalSection title="9. Children">
        <p>
          Cutzioo is not meant for children under 16, and we do not knowingly collect their data. If you believe a
          child has given us personal data, write to us and we will remove it.
        </p>
      </LegalSection>

      <LegalSection title="10. Security">
        <p>
          Data is sent over encrypted connections and access to it is restricted. No system is completely secure, so
          please use a strong password and keep it to yourself.
        </p>
      </LegalSection>

      <LegalSection title="11. Changes">
        <p>
          We may update this policy. We will tell you about important changes in the app or by email, and the date
          below shows the latest version.
        </p>
      </LegalSection>

      <LegalSection title="12. Contact">
        <p>
          Questions about this policy or your data: <LegalEmail />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
