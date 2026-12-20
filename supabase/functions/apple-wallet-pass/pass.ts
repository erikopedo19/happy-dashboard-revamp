import forge from "npm:node-forge@1.3.1";
import { zipSync } from "npm:fflate@0.8.2";

export type WalletBooking = {
  id: string;
  appointment_date: string; // YYYY-MM-DD, shop local time
  appointment_time: string; // HH:MM[:SS], shop local time
  status: string;
  service: { name: string; duration: number | null; price: number | null };
  business: { name: string; address: string | null; phone: string | null };
  customer: { name: string };
};

export type PassCredentials = {
  passTypeId: string;
  teamId: string;
  certificate: forge.pki.Certificate;
  privateKey: forge.pki.PrivateKey;
};

// The shop's wall-clock time has no zone attached; Greece is the main market.
const SHOP_TIMEZONE = "Europe/Athens";

const subjectField = (cert: forge.pki.Certificate, ...names: string[]) => {
  for (const name of names) {
    const field = cert.subject.attributes.find(
      (a: { name?: string; shortName?: string; type?: string; value?: unknown }) =>
        a.shortName === name || a.name === name || a.type === name,
    );
    if (field?.value) return String(field.value);
  }
  return "";
};

/** Reads the pass certificate exported from Keychain (.p12, base64) and its identifiers. */
export function credentialsFromP12(p12Base64: string, password: string): PassCredentials {
  const der = forge.util.decode64(p12Base64.replace(/\s+/g, ""));
  const p12 = forge.pkcs12.pkcs12FromAsn1(forge.asn1.fromDer(der), password);
  const certBags = p12.getBags({ bagType: forge.pki.oids.certBag })[forge.pki.oids.certBag] ?? [];
  const keyBags = [
    ...(p12.getBags({ bagType: forge.pki.oids.pkcs8ShroudedKeyBag })[forge.pki.oids.pkcs8ShroudedKeyBag] ?? []),
    ...(p12.getBags({ bagType: forge.pki.oids.keyBag })[forge.pki.oids.keyBag] ?? []),
  ];
  const privateKey = keyBags[0]?.key;
  const certificate = certBags
    .map((b: { cert?: forge.pki.Certificate }) => b.cert)
    .find((c: forge.pki.Certificate | undefined) => !!c && !!subjectField(c, "UID", "userId", "0.9.2342.19200300.100.1.1"));
  if (!privateKey || !certificate) throw new Error("pass_certificate_incomplete");
  const passTypeId = subjectField(certificate, "UID", "userId", "0.9.2342.19200300.100.1.1");
  const teamId = subjectField(certificate, "OU", "organizationalUnitName");
  if (!passTypeId || !teamId) throw new Error("pass_certificate_incomplete");
  return { passTypeId, teamId, certificate, privateKey };
}

/** UTC offset ("+02:00") the shop's zone has at the given local wall-clock time. */
export function zoneOffset(date: string, time: string, timeZone = SHOP_TIMEZONE): string {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const asUtc = Date.UTC(y, m - 1, d, hh, mm);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  }).formatToParts(new Date(asUtc));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const shown = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  const minutes = Math.round((shown - asUtc) / 60000);
  const sign = minutes < 0 ? "-" : "+";
  const abs = Math.abs(minutes);
  return `${sign}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function buildPassJson(
  booking: WalletBooking,
  manageUrl: string,
  ids: { passTypeId: string; teamId: string },
) {
  const time = booking.appointment_time.slice(0, 5);
  const [y, m, d] = booking.appointment_date.split("-").map(Number);
  const weekday = DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  const back = [
    booking.business.address && { key: "address", label: "Address", value: booking.business.address },
    booking.business.phone && { key: "phone", label: "Phone", value: booking.business.phone },
    { key: "manage", label: "Change or cancel", value: manageUrl },
  ].filter(Boolean);
  const auxiliary = [
    { key: "client", label: "CLIENT", value: booking.customer.name },
    booking.service.duration ? { key: "duration", label: "LENGTH", value: `${booking.service.duration} min` } : null,
  ].filter(Boolean);

  return {
    formatVersion: 1,
    passTypeIdentifier: ids.passTypeId,
    teamIdentifier: ids.teamId,
    serialNumber: booking.id,
    organizationName: booking.business.name,
    description: `${booking.service.name} at ${booking.business.name}`,
    logoText: booking.business.name,
    backgroundColor: "rgb(28, 28, 30)",
    foregroundColor: "rgb(255, 255, 255)",
    labelColor: "rgb(174, 174, 178)",
    relevantDate: `${booking.appointment_date}T${time}:00${zoneOffset(booking.appointment_date, time)}`,
    generic: {
      primaryFields: [{ key: "service", label: "APPOINTMENT", value: booking.service.name }],
      secondaryFields: [
        { key: "date", label: "DATE", value: `${weekday} ${d} ${MONTHS[m - 1]} ${y}` },
        { key: "time", label: "TIME", value: time },
      ],
      auxiliaryFields: auxiliary,
      backFields: back,
    },
    barcodes: [{ format: "PKBarcodeFormatQR", message: manageUrl, messageEncoding: "iso-8859-1" }],
  };
}

const toBinary = (bytes: Uint8Array) => {
  let out = "";
  for (let i = 0; i < bytes.length; i += 1) out += String.fromCharCode(bytes[i]);
  return out;
};
const fromBinary = (binary: string) => {
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
};

export function sha1Hex(bytes: Uint8Array): string {
  return forge.md.sha1.create().update(toBinary(bytes)).digest().toHex();
}

/** Packs and signs a pass: every file hashed into the manifest, the manifest signed with Apple's chain. */
export function buildPkpass(
  files: Record<string, Uint8Array>,
  creds: PassCredentials,
  wwdr: forge.pki.Certificate,
): Uint8Array {
  const manifest: Record<string, string> = {};
  for (const [name, bytes] of Object.entries(files)) manifest[name] = sha1Hex(bytes);
  const manifestText = JSON.stringify(manifest);

  const p7 = forge.pkcs7.createSignedData();
  p7.content = forge.util.createBuffer(manifestText, "utf8");
  p7.addCertificate(creds.certificate);
  p7.addCertificate(wwdr);
  p7.addSigner({
    key: creds.privateKey as forge.pki.rsa.PrivateKey,
    certificate: creds.certificate,
    digestAlgorithm: forge.pki.oids.sha1,
    authenticatedAttributes: [
      { type: forge.pki.oids.contentType, value: forge.pki.oids.data },
      { type: forge.pki.oids.messageDigest },
      { type: forge.pki.oids.signingTime, value: new Date() as unknown as string },
    ],
  });
  p7.sign({ detached: true });
  const signature = fromBinary(forge.asn1.toDer(p7.toAsn1()).getBytes());

  return zipSync({
    ...files,
    "manifest.json": new TextEncoder().encode(manifestText),
    signature,
  });
}
