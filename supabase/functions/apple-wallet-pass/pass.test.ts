import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import forge from "npm:node-forge@1.3.1";
import { unzipSync } from "npm:fflate@0.8.2";
import { buildPassJson, buildPkpass, credentialsFromP12, sha1Hex, zoneOffset, type WalletBooking } from "./pass.ts";

const booking: WalletBooking = {
  id: "b7a1c0de-0000-4000-8000-000000000001",
  appointment_date: "2026-12-21",
  appointment_time: "14:30:00",
  status: "scheduled",
  service: { name: "Haircut", duration: 45, price: 15 },
  business: { name: "Erik's Barbershop", address: "Ermou 10, Athens", phone: "+30 210 0000000" },
  customer: { name: "Nikos" },
};

function selfSigned(uid: string, team: string) {
  const keys = forge.pki.rsa.generateKeyPair(1024);
  const cert = forge.pki.createCertificate();
  cert.publicKey = keys.publicKey;
  cert.serialNumber = "01";
  cert.validity.notBefore = new Date();
  cert.validity.notAfter = new Date(Date.now() + 86400000);
  const attrs = [
    { type: "0.9.2342.19200300.100.1.1", value: uid },
    { name: "commonName", value: `Pass Type ID: ${uid}` },
    { shortName: "OU", value: team },
  ];
  cert.setSubject(attrs);
  cert.setIssuer(attrs);
  cert.sign(keys.privateKey, forge.md.sha256.create());
  return { keys, cert };
}

Deno.test("pass shows the appointment, its Athens time and the booking link", () => {
  const pass = buildPassJson(booking, "https://cutzioo.com/manage/tok_1234567890abcdef", { passTypeId: "pass.com.cutzioo.booking", teamId: "TEAM123456" });
  assertEquals(pass.serialNumber, booking.id);
  assertEquals(pass.generic.primaryFields[0].value, "Haircut");
  assertEquals(pass.generic.secondaryFields.map((f) => f.value), ["Mon 21 Dec 2026", "14:30"]);
  assertEquals(pass.relevantDate, "2026-12-21T14:30:00+02:00");
  assertEquals(pass.barcodes[0].message, "https://cutzioo.com/manage/tok_1234567890abcdef");
});

Deno.test("Athens offset follows summer time", () => {
  assertEquals(zoneOffset("2026-07-10", "09:00"), "+03:00");
  assertEquals(zoneOffset("2026-01-10", "09:00"), "+02:00");
});

Deno.test("certificate export yields its pass type and team, and the pass is fully hashed and signed", () => {
  const { keys, cert } = selfSigned("pass.com.cutzioo.booking", "TEAM123456");
  const p12 = forge.pkcs12.toPkcs12Asn1(keys.privateKey, [cert], "secret", { algorithm: "3des" });
  const creds = credentialsFromP12(forge.util.encode64(forge.asn1.toDer(p12).getBytes()), "secret");
  assertEquals(creds.passTypeId, "pass.com.cutzioo.booking");
  assertEquals(creds.teamId, "TEAM123456");

  const files = { "pass.json": new TextEncoder().encode("{}"), "icon.png": new Uint8Array([1, 2, 3]) };
  const unzipped = unzipSync(buildPkpass(files, creds, selfSigned("wwdr", "APPLE").cert));
  assertEquals(Object.keys(unzipped).sort(), ["icon.png", "manifest.json", "pass.json", "signature"]);
  const manifest = JSON.parse(new TextDecoder().decode(unzipped["manifest.json"]));
  assertEquals(manifest, { "pass.json": sha1Hex(files["pass.json"]), "icon.png": sha1Hex(files["icon.png"]) });

  let binary = "";
  for (const byte of unzipped.signature) binary += String.fromCharCode(byte);
  const p7 = forge.pkcs7.messageFromAsn1(forge.asn1.fromDer(binary)) as { certificates: unknown[] };
  assert(p7.certificates.length === 2);
});
