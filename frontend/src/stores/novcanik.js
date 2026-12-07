// Stanje novcanika. U storeu su samo obicni podaci (string, bigint, boolean, obicni objekti),
// nikad ethers objekti: provider i ugovor zivu u blockchain.js.
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  BLOK_OBJAVE,
  OCEKIVANI_CHAIN_ID,
  imaMetaMask,
  procitajChainId,
  procitajRacun,
  slusajPromjene,
  ugovorZaCitanje,
  zatraziRacun,
} from '../blockchain.js'

let slusateljiPostavljeni = false

export const useNovcanikStore = defineStore('novcanik', () => {
  const adresa = ref('') // string, '' kad nije spojen
  const chainId = ref(null) // bigint ili null
  const saldo = ref(null) // bigint ili null
  const jeAdmin = ref(false) // boolean
  const greska = ref('') // string
  const spajanje = ref(false) // boolean
  // Povijest dodjela: null dok nije ucitana, inace niz obicnih objekata
  // { clan, administrator, iznos (string), blok (number), hash (string) }, najnovije prve.
  const dodjele = ref(null)
  const greskaPovijesti = ref('') // string

  const metaMaskInstaliran = imaMetaMask()
  const ispravnaMreza = computed(() => chainId.value === OCEKIVANI_CHAIN_ID)

  // Brojac osvjezavanja: ako se racun ili mreza promijene usred citanja,
  // rezultat starijeg citanja se odbacuje.
  let zadnjeOsvjezavanje = 0

  function ocistiPodatke() {
    saldo.value = null
    jeAdmin.value = false
  }

  // Cita dogadaje BodoviDodijeljeni od bloka objave (ne od bloka 0: prije objave ugovor
  // nije postojao, a javni RPC cvorovi ogranicavaju raspon blokova u jednom upitu).
  // RPC cvorovi (i MetaMaskov) cesto odbiju upit preko previse blokova ili previse upita
  // zaredom, pa citamo u dijelovima. Neuspjeli dio se ponovi nakon kratke pauze,
  // a ako opet ne uspije, prepolovi se (najmanje 500 blokova).
  async function procitajDodjele(ugovor) {
    const filter = ugovor.filters.BodoviDodijeljeni()
    const zadnji = await ugovor.runner.provider.getBlockNumber()
    const dogadaji = []
    let od = BLOK_OBJAVE
    let velicina = 5000
    let pokusaj = 0
    while (od <= zadnji) {
      const doBloka = Math.min(od + velicina - 1, zadnji)
      try {
        dogadaji.push(...(await ugovor.queryFilter(filter, od, doBloka)))
        od = doBloka + 1
        pokusaj = 0
      } catch (e) {
        pokusaj++
        if (pokusaj > 2) {
          if (velicina <= 500) throw e
          velicina = Math.max(500, Math.floor(velicina / 2))
          pokusaj = 0
        }
        await new Promise((r) => setTimeout(r, 1000 * pokusaj + 500))
      }
    }
    return dogadaji
      .map((d) => ({
        clan: d.args.polaznik,
        administrator: d.args.administrator,
        iznos: d.args.iznos.toString(),
        blok: d.blockNumber,
        hash: d.transactionHash,
      }))
      .reverse()
  }

  // "could not coalesce error" znaci da ethers ne razumije gresku RPC cvora; prava poruka je u e.error.
  function opisGreske(e) {
    return e.error?.message ?? e.info?.error?.message ?? e.shortMessage ?? e.message
  }

  async function osvjezi() {
    if (!metaMaskInstaliran) return
    const ovo = ++zadnjeOsvjezavanje
    greska.value = ''

    try {
      // 1. Prvo mreza: na krivoj mrezi ne citamo nista s ugovora.
      const id = await procitajChainId()
      if (ovo !== zadnjeOsvjezavanje) return
      chainId.value = id

      if (id !== OCEKIVANI_CHAIN_ID) {
        ocistiPodatke()
        dodjele.value = null
        greskaPovijesti.value = ''
        greska.value = `Pogrešna mreža (chainId ${id}). Prebaci MetaMask na Sepoliju (chainId ${OCEKIVANI_CHAIN_ID}).`
        return
      }
      // 2. Tek onda povijest dodjela (javna) te saldo i uloga (samo ako je racun spojen).
      const ugovor = ugovorZaCitanje()
      const racun = adresa.value
      // Greska u povijesti ne smije sakriti saldo i ulogu, pa se hvata zasebno.
      const [povijest, noviSaldo, admin] = await Promise.all([
        procitajDodjele(ugovor).catch((e) => e),
        racun ? ugovor.balanceOf(racun) : null,
        racun ? ugovor.jeAdministrator(racun) : false,
      ])
      if (ovo !== zadnjeOsvjezavanje) return
      saldo.value = noviSaldo
      jeAdmin.value = admin
      if (povijest instanceof Error) {
        console.error('Citanje dogadaja nije uspjelo', povijest)
        dodjele.value = null
        greskaPovijesti.value = 'Povijest dodjela nije učitana: ' + opisGreske(povijest)
      } else {
        dodjele.value = povijest
        greskaPovijesti.value = ''
      }
    } catch (e) {
      if (ovo !== zadnjeOsvjezavanje) return
      ocistiPodatke()
      dodjele.value = null
      console.error('Citanje s lanca nije uspjelo', e)
      greska.value = 'Čitanje s lanca nije uspjelo: ' + opisGreske(e)
    }
  }

  async function spoji() {
    if (!metaMaskInstaliran) {
      greska.value = 'MetaMask nije instaliran'
      return
    }
    spajanje.value = true
    greska.value = ''
    try {
      adresa.value = await zatraziRacun()
      await osvjezi()
    } catch (e) {
      greska.value =
        e.code === 4001 ? 'Spajanje je odbijeno u MetaMasku.' : 'Spajanje nije uspjelo: ' + e.message
    } finally {
      spajanje.value = false
    }
  }

  function postaviSlusatelje() {
    if (!metaMaskInstaliran || slusateljiPostavljeni) return
    slusateljiPostavljeni = true

    slusajPromjene(
      (novaAdresa) => {
        adresa.value = novaAdresa
        ocistiPodatke()
        osvjezi()
      },
      () => {
        ocistiPodatke()
        osvjezi()
      }
    )
  }

  // Pri ucitavanju: ako je stranica vec ranije spojena, eth_accounts vraca racun bez skocnog prozora.
  async function pokreni() {
    if (!metaMaskInstaliran) return
    postaviSlusatelje()
    try {
      adresa.value = await procitajRacun()
    } catch {
      adresa.value = ''
    }
    await osvjezi()
  }

  return {
    adresa,
    chainId,
    saldo,
    jeAdmin,
    greska,
    spajanje,
    dodjele,
    greskaPovijesti,
    metaMaskInstaliran,
    ispravnaMreza,
    ocekivaniChainId: OCEKIVANI_CHAIN_ID,
    spoji,
    osvjezi,
    pokreni,
  }
})
