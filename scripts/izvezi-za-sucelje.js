// Izvozi podatke o vec objavljenom ugovoru za sucelje (frontend/src/ugovori/).
// Ne objavljuje ugovor ponovno: samo cita s lanca i iz artifacts/.
import { network } from "hardhat";
import { readFile, writeFile, mkdir } from "node:fs/promises";

// Vrijednosti iz README-a.
const NAZIV_UGOVORA = "HarmonikaUgovor";
const ADRESA = "0x9D994dd1576500E7D9c62AC11890a892126E4366";
const HASH_OBJAVE =
  "0x8ba2be2b649ba324c6333aadaf3b04ee9f5b8cfa9477a87c072ad9cbe9111b08";

const { ethers, networkName } = await network.connect();
// Adresa bez provjere velikih i malih slova: pogresna znamenka mora dati poruku
// "nema ugovora", a ne gresku checksuma.
const adresa = ethers.getAddress(ADRESA.toLowerCase());

// 1. Mreza na kojoj je skripta pokrenuta i njezin chainId.
const { chainId } = await ethers.provider.getNetwork();
console.log("Mreza:", networkName, "| chainId:", chainId.toString());

// 2. Na adresi mora postojati ugovor.
if ((await ethers.provider.getCode(adresa)) === "0x") {
  throw new Error(
    `Na adresi ${adresa} nema ugovora na mrezi "${networkName}" (chainId ${chainId}). ` +
      "Provjeri adresu i pokreni s --network sepolia."
  );
}

// 3. Blok objave iz potvrde transakcije i provjera adrese novog ugovora.
const potvrda = await ethers.provider.getTransactionReceipt(HASH_OBJAVE);
if (potvrda === null) {
  throw new Error(
    `Transakcija objave ${HASH_OBJAVE} ne postoji na mrezi "${networkName}" ` +
      "(ili RPC cvor ne cuva stare transakcije)."
  );
}
if (potvrda.contractAddress !== adresa) {
  throw new Error(
    `Transakcija objave je stvorila ugovor ${potvrda.contractAddress}, a upisana adresa je ${adresa}.`
  );
}
const blokObjave = potvrda.blockNumber;

// 4. Iz artifacts/ uzimamo samo ABI.
const artefakt = JSON.parse(
  await readFile(
    new URL(
      `../artifacts/contracts/HarmonikaUgovorToken.sol/${NAZIV_UGOVORA}.json`,
      import.meta.url
    ),
    "utf8"
  )
);

// 5. Zapis JSON-a za sucelje.
const podaci = {
  adresa,
  chainId: Number(chainId),
  blokObjave,
  abi: artefakt.abi,
};
const mapa = new URL("../frontend/src/ugovori/", import.meta.url);
await mkdir(mapa, { recursive: true });
const datoteka = new URL(`${NAZIV_UGOVORA}.json`, mapa);
await writeFile(datoteka, JSON.stringify(podaci, null, 2) + "\n");

console.log("Zapisano:", datoteka.pathname);
console.log("  adresa:", podaci.adresa);
console.log("  chainId:", podaci.chainId);
console.log("  blokObjave:", podaci.blokObjave);
console.log("  abi:", podaci.abi.length, "stavki");
