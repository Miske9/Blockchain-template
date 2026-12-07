// Jedino mjesto koje razgovara s novcanikom (MetaMask, window.ethereum) i ethersom v6.
// Provider je obicna varijabla modula, a ne ref, reactive ni Pinia store:
// Vue bi ga omotao u Proxy, a ethers objekti s Proxyjem ne rade ispravno.
import { BrowserProvider, Contract, getAddress } from 'ethers'
import podaci from './ugovori/HarmonikaUgovor.json'

export const ADRESA_UGOVORA = podaci.adresa
export const OCEKIVANI_CHAIN_ID = BigInt(podaci.chainId) // 11155111 (Sepolia)
export const BLOK_OBJAVE = podaci.blokObjave // od ovog bloka citamo dogadaje

let provider = null

// MetaMask vraca adresu malim slovima; getAddress je pretvara u zapis s checksumom.
function prviRacun(racuni) {
  return racuni[0] ? getAddress(racuni[0]) : ''
}

export function imaMetaMask() {
  return typeof window !== 'undefined' && Boolean(window.ethereum)
}

export function dohvatiProvider() {
  if (!imaMetaMask()) throw new Error('MetaMask nije instaliran')
  if (provider === null) provider = new BrowserProvider(window.ethereum)
  return provider
}

// BrowserProvider pamti mrezu na kojoj je nastao, pa ga nakon promjene mreze stvaramo iznova.
export function zaboraviProvider() {
  provider = null
}

// Ugovor samo za citanje: Contract s providerom, bez signera (ne moze slati transakcije).
export function ugovorZaCitanje() {
  return new Contract(ADRESA_UGOVORA, podaci.abi, dohvatiProvider())
}

// Trazi od korisnika pristup racunu (MetaMask otvara prozor). Vraca adresu ili ''.
export async function zatraziRacun() {
  const racuni = await window.ethereum.request({ method: 'eth_requestAccounts' })
  return prviRacun(racuni)
}

// Vraca vec odobreni racun bez otvaranja prozora, ili '' ako stranica jos nije spojena.
export async function procitajRacun() {
  const racuni = await window.ethereum.request({ method: 'eth_accounts' })
  return prviRacun(racuni)
}

// Vraca chainId mreze na kojoj je MetaMask trenutno, kao bigint.
export async function procitajChainId() {
  return BigInt(await window.ethereum.request({ method: 'eth_chainId' }))
}

// Poziva naPromjenuRacuna(adresa) kad korisnik promijeni racun i naPromjenuMreze()
// kad promijeni mrezu. Prije poziva naPromjenuMreze zaboravlja stari provider.
export function slusajPromjene(naPromjenuRacuna, naPromjenuMreze) {
  window.ethereum.on('accountsChanged', (racuni) => naPromjenuRacuna(prviRacun(racuni)))
  window.ethereum.on('chainChanged', () => {
    zaboraviProvider()
    naPromjenuMreze()
  })
}
