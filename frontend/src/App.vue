<script setup>
import { onMounted } from 'vue'
import { useNovcanikStore } from './stores/novcanik.js'

const novcanik = useNovcanikStore()

function kratkaAdresa(a) {
  return `${a.slice(0, 6)}…${a.slice(-4)}`
}

onMounted(() => novcanik.pokreni())
</script>

<template>
  <div class="page">
    <header class="header">
      <a class="brand" href="#" aria-label="Harmonika — početna stranica">
        <span class="brand-icon" aria-hidden="true">≋</span>
        Harmonika<span class="brand-dot">.</span>
      </a>
      <a class="header-link" href="#o-instrumentu">Upoznaj instrument <svg class="arrow-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12" stroke="currentColor" stroke-width="1.5" /></svg></a>
    </header>

    <main>
      <section class="hero" aria-labelledby="hero-title">
        <div class="hero-copy">
          <p class="eyebrow"><span class="status-dot" aria-hidden="true"></span> TRADICIJA U NOVOM RITMU</p>
          <h1 id="hero-title">Jedan instrument.<br />Tisuću <em>priča.</em></h1>
          <p class="intro">Neke melodije ne slušamo samo ušima.<br class="desktop-break" /> Osjetimo ih srcem. Upoznaj harmoniku.</p>
          <div class="novcanik" aria-live="polite">
            <p v-if="!novcanik.metaMaskInstaliran" class="novcanik-poruka">
              MetaMask nije instaliran. Instaliraj ekstenziju s
              <a href="https://metamask.io/download/" target="_blank" rel="noopener">metamask.io</a>
              i osvježi stranicu.
            </p>

            <template v-else-if="!novcanik.adresa">
              <button class="wallet-button" type="button" :disabled="novcanik.spajanje" @click="novcanik.spoji()">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M20 8V5a2 2 0 0 0-2-2L5 6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h15V8H5a2 2 0 0 1 0-4" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
                  <path d="M20 12h-5v5h5M17 14.5h.01" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                {{ novcanik.spajanje ? 'Spajanje…' : 'Spoji novčanik' }}
                <svg class="arrow-icon button-arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12" stroke="currentColor" stroke-width="1.5" /></svg>
              </button>
              <p class="button-note">Tvoja ulaznica u naš glazbeni svijet.</p>
            </template>

            <section v-else class="novcanik-kartica" aria-label="Tvoj novčanik">
              <header class="kartica-zaglavlje">
                <span class="kartica-naslov">Tvoj novčanik</span>
                <span class="mreza" :class="{ kriva: !novcanik.ispravnaMreza }">
                  <span class="mreza-tocka" aria-hidden="true"></span>
                  {{ novcanik.ispravnaMreza ? 'Sepolia' : novcanik.chainId !== null ? `Mreža ${novcanik.chainId}` : 'Mreža…' }}
                </span>
              </header>

              <div v-if="novcanik.ispravnaMreza" class="kartica-tijelo">
                <p class="saldo">
                  <span class="saldo-broj">{{ novcanik.saldo !== null ? novcanik.saldo.toString() : '…' }}</span>
                  <span class="saldo-jedinica">HBOD</span>
                </p>
                <span v-if="novcanik.saldo !== null" class="uloga" :class="novcanik.jeAdmin ? 'admin' : 'polaznik'">
                  {{ novcanik.jeAdmin ? 'Administrator' : 'Polaznik' }}
                </span>
              </div>

              <a class="adresa" :href="`https://sepolia.etherscan.io/address/${novcanik.adresa}`" target="_blank" rel="noopener" :title="novcanik.adresa">
                {{ kratkaAdresa(novcanik.adresa) }}
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12" stroke="currentColor" stroke-width="1.5" /></svg>
                <span class="sr-only">(otvara Etherscan)</span>
              </a>
            </section>

            <p v-if="novcanik.greska" class="novcanik-poruka" role="alert">{{ novcanik.greska }}</p>
          </div>
        </div>

        <div class="hero-art">
          <span class="art-orbit" aria-hidden="true"></span>
          <span class="music-note note-one" aria-hidden="true">♪</span>
          <span class="music-note note-two" aria-hidden="true">♫</span>
          <svg class="art-spark" viewBox="0 0 50 50" fill="none" aria-hidden="true"><path d="M25 5v40M5 25h40M11 11l28 28M11 39l28-28" stroke="currentColor" stroke-width="3" stroke-linecap="round" /></svg>
          <img class="accordion" src="/harmonika.svg" alt="Ilustracija crvene harmonike s klavijaturom, mijehom i basovskim gumbima" width="580" height="440" />
          <div class="art-caption">Mali orkestar. Veliko srce.</div>
          <span class="art-label">OD DAHA DO MELODIJE</span>
        </div>
      </section>

      <section v-if="novcanik.ispravnaMreza && novcanik.dodjele !== null" class="povijest" aria-labelledby="povijest-naslov">
        <div class="povijest-zaglavlje">
          <p class="eyebrow">S LANCA, IZ DOGAĐAJA</p>
          <h2 id="povijest-naslov">Povijest <em>dodjela.</em></h2>
        </div>

        <p v-if="novcanik.dodjele.length === 0" class="povijest-prazno">Još nema dodjela bodova.</p>

        <div v-else class="tablica-omot">
          <table class="tablica">
            <thead>
              <tr>
                <th scope="col">Član</th>
                <th scope="col" class="broj">Iznos</th>
                <th scope="col">Dodijelio</th>
                <th scope="col" class="broj">Blok</th>
                <th scope="col">Transakcija</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="d in novcanik.dodjele" :key="d.hash + d.clan" :class="{ moj: d.clan === novcanik.adresa }">
                <td class="mono" :title="d.clan">{{ kratkaAdresa(d.clan) }}<span v-if="d.clan === novcanik.adresa" class="ti">ti</span></td>
                <td class="broj"><strong>{{ d.iznos }}</strong> HBOD</td>
                <td class="mono" :title="d.administrator">{{ kratkaAdresa(d.administrator) }}</td>
                <td class="broj mono">{{ d.blok }}</td>
                <td>
                  <a class="mono poveznica" :href="`https://sepolia.etherscan.io/tx/${d.hash}`" target="_blank" rel="noopener">
                    {{ kratkaAdresa(d.hash) }}
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12" stroke="currentColor" stroke-width="1.5" /></svg>
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="povijest-napomena">Ukupno dodjela: {{ novcanik.dodjele.length }}</p>
      </section>

      <p v-if="novcanik.ispravnaMreza && novcanik.greskaPovijesti" class="novcanik-poruka povijest-greska" role="alert">{{ novcanik.greskaPovijesti }}</p>

      <section id="o-instrumentu" class="about" aria-labelledby="about-title">
        <div class="about-heading">
          <p class="eyebrow">UPOZNAJ HARMONIKU</p>
          <h2 id="about-title">Glazba koja<br /><em>diše s tobom.</em></h2>
        </div>
        <div class="about-text">
          <p>Harmonika je instrument s tipkama ili gumbima i mijehom koji strujanjem zraka pokreće metalne jezičke. U njezinu se zvuku susreću toplina, snaga i cijeli mali orkestar.</p>
          <p>Desnom rukom sviraš melodiju, lijevom dodaješ basove i akorde, a širenjem i skupljanjem mijeha daješ glazbi dah. Od narodnih pjesama do tanga i jazza, harmonika uvijek pronalazi svoj ritam.</p>
        </div>
      </section>

      <section class="details" aria-label="Kako se svira harmonika">
        <article class="detail">
          <span class="detail-number">01 /</span>
          <h3>Melodija pod prstima</h3>
          <p>Tipke ili gumbi u desnoj ruci vode glavnu melodiju.</p>
        </article>
        <article class="detail">
          <span class="detail-number">02 /</span>
          <h3>Ritam u lijevoj ruci</h3>
          <p>Basovi i akordi stvaraju pratnju i drže ritam pjesme.</p>
        </article>
        <article class="detail">
          <span class="detail-number">03 /</span>
          <h3>Mijeh daje život</h3>
          <p>Pokretom mijeha oblikuješ jačinu i izražajnost zvuka.</p>
        </article>
      </section>
    </main>

    <footer class="footer">
      <span>Harmonika<span class="brand-dot">.</span></span>
      <p>Za sve koje glazba povezuje.</p>
      <span class="footer-signoff">S ljubavlju prema glazbi <svg class="arrow-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12" stroke="currentColor" stroke-width="1.5" /></svg></span>
    </footer>
  </div>
</template>

<style scoped>
.novcanik { max-width: 440px; }
.novcanik .wallet-button:disabled { opacity: 0.6; cursor: wait; transform: none; }

.novcanik-kartica { border: 1px solid #d9dccf; border-radius: 10px; background: #fffdf7; box-shadow: 0 14px 30px -22px #233b3240; overflow: hidden; }
.kartica-zaglavlje { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 14px 20px; border-bottom: 1px solid #ebe8dd; }
.kartica-naslov { font-size: 10px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; }
.mreza { display: inline-flex; align-items: center; gap: 7px; font-size: 11px; color: #2f6b4f; background: #e7efe6; border-radius: 99px; padding: 4px 10px; }
.mreza-tocka { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.mreza.kriva { color: #a74432; background: #f6e4dc; }

.kartica-tijelo { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; padding: 22px 20px 6px; }
.saldo { display: flex; align-items: baseline; gap: 10px; margin: 0; }
.saldo-broj { font-family: Georgia, 'Times New Roman', serif; font-size: 52px; line-height: 1; letter-spacing: -2px; }
.saldo-jedinica { font-size: 11px; font-weight: 700; letter-spacing: 2px; color: #a74432; }
.uloga { font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; border-radius: 4px; padding: 6px 10px; margin-bottom: 6px; }
.uloga.admin { color: #fffdf7; background: #a74432; }
.uloga.polaznik { color: #fffdf7; background: #253e34; }

.adresa { display: inline-flex; align-items: center; gap: 6px; margin: 12px 20px 18px; font-family: ui-monospace, Menlo, monospace; font-size: 12px; color: #68726a; }
.adresa svg { width: 13px; height: 13px; }
.adresa:hover { color: #a74432; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

.povijest { border-top: 1px solid #d9dccf; padding: 55px 0 50px; }
.povijest-zaglavlje { margin-bottom: 28px; }
.povijest-zaglavlje .eyebrow { margin-bottom: 17px; }
.povijest-prazno, .povijest-napomena { font-size: 13px; color: #68726a; margin: 0; }
.povijest-napomena { margin-top: 14px; font-size: 11px; letter-spacing: 1px; text-transform: uppercase; }
.tablica-omot { overflow-x: auto; border: 1px solid #d9dccf; border-radius: 10px; background: #fffdf7; }
.tablica { width: 100%; border-collapse: collapse; font-size: 13px; }
.tablica th { text-align: left; font-size: 10px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: #737970; padding: 14px 20px; border-bottom: 1px solid #ebe8dd; white-space: nowrap; }
.tablica td { padding: 14px 20px; border-bottom: 1px solid #f0ede3; white-space: nowrap; }
.tablica tbody tr:last-child td { border-bottom: 0; }
.tablica tr.moj td { background: #f6efe4; }
.tablica .broj { text-align: right; }
.tablica strong { font-family: Georgia, 'Times New Roman', serif; font-size: 18px; font-weight: 400; }
.mono { font-family: ui-monospace, Menlo, monospace; font-size: 12px; }
.ti { margin-left: 8px; font-family: 'Trebuchet MS', Arial, sans-serif; font-size: 9px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: #fffdf7; background: #a74432; border-radius: 3px; padding: 2px 5px; }
.poveznica { display: inline-flex; align-items: center; gap: 5px; color: #253e34; }
.poveznica svg { width: 12px; height: 12px; }
.poveznica:hover { color: #a74432; }

.novcanik-poruka { font-size: 13px; line-height: 1.6; color: #a74432; margin: 14px 0 0; }
.povijest-greska { border-top: 1px solid #d9dccf; padding: 24px 0; margin: 0; }
.novcanik-poruka a { text-decoration: underline; }

@media (max-width: 760px) {
  .saldo-broj { font-size: 44px; }
}
</style>
