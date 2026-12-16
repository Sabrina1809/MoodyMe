<script>
  // Impressum und Datenschutzerklärung. Die persönlichen Angaben stehen in src/lib/legal.js.
  import { OWNER, LEGAL_UPDATED } from '../lib/legal.js';

  let { page = 'impressum', onback, onswitch } = $props();
</script>

<section class="legal">
  <header>
    <button class="btn secondary back" type="button" onclick={onback}>← Zurück</button>
    <h1>{page === 'impressum' ? 'Impressum' : 'Datenschutz'}</h1>
  </header>

  {#if page === 'impressum'}
    <article class="card">
      <h2>Angaben gemäß § 5 DDG</h2>
      <address>
        {OWNER.name}<br />
        {OWNER.street}<br />
        {OWNER.city}
      </address>
      <h3>Kontakt</h3>
      <p>E-Mail: {OWNER.email}</p>
      <h3>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h3>
      <p>{OWNER.name}, Anschrift wie oben</p>
    </article>

    <article class="card">
      <h2>Über dieses Projekt</h2>
      <p>
        Moody Me ist ein privates, nicht-kommerzielles Projekt ohne Werbung. Es entstand als Portfolio-Projekt
        und steht kostenlos zur Verfügung.
      </p>
      <h3>Haftung für Links</h3>
      <p>
        Für Inhalte externer Seiten, auf die hier verlinkt wird, sind ausschließlich deren Betreiber verantwortlich.
        Bei Bekanntwerden von Rechtsverletzungen werden entsprechende Links umgehend entfernt.
      </p>
    </article>
  {:else}
    <article class="card">
      <h2>Kurz gesagt</h2>
      <ul>
        <li>Keine Anmeldung, keine Cookies, kein Tracking, keine Werbung.</li>
        <li>Deine Einträge und dein Spielstand bleiben <strong>nur auf deinem Gerät</strong>.</li>
        <li>Die App lädt keine Inhalte von fremden Servern, auch die Schriften liegen direkt hier.</li>
        <li>Einzig der Hoster GitHub verarbeitet beim Aufruf technisch notwendige Zugriffsdaten.</li>
      </ul>
    </article>

    <article class="card">
      <h2>Verantwortlich</h2>
      <address>
        {OWNER.name}<br />
        {OWNER.street}<br />
        {OWNER.city}<br />
        E-Mail: {OWNER.email}
      </address>
    </article>

    <article class="card">
      <h2>Hosting bei GitHub Pages</h2>
      <p>
        Diese App wird über GitHub Pages bereitgestellt, einen Dienst der GitHub Inc., 88 Colin P. Kelly Jr. Street,
        San Francisco, CA 94107, USA. Beim Aufruf verarbeitet GitHub technisch notwendige Daten wie deine IP-Adresse,
        Datum und Uhrzeit des Zugriffs sowie Angaben zu Browser und Betriebssystem, etwa um die Seite auszuliefern
        und Angriffe abzuwehren.
      </p>
      <p>
        Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Das berechtigte Interesse liegt in einer sicheren und
        zuverlässigen Bereitstellung der App. Dabei können Daten in die USA übermittelt werden. GitHub ist unter dem
        EU-US Data Privacy Framework zertifiziert. Mehr dazu in der
        <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von GitHub</a>.
      </p>
    </article>

    <article class="card">
      <h2>Speicherung auf deinem Gerät</h2>
      <p>
        Dein Spielstand, der Name deines Charakters und deine Tagebuch-Einträge werden ausschließlich im lokalen
        Speicher deines Browsers (localStorage) abgelegt. Sie werden zu keinem Zeitpunkt an einen Server übertragen,
        auch nicht an mich. Ich kann deine Einträge nicht sehen.
      </p>
      <p>
        Damit die App auch offline startet, legt dein Browser außerdem die Programmdateien in einem Zwischenspeicher
        ab (Service Worker). Darin sind keine persönlichen Daten enthalten.
      </p>
      <p>
        Diese Speicherung ist unbedingt erforderlich, damit die App wie gewünscht funktioniert
        (§ 25 Abs. 2 Nr. 2 TDDDG). Löschen kannst du alles jederzeit, indem du die Website-Daten in deinem Browser
        löschst oder die App vom Homescreen entfernst.
      </p>
    </article>

    <article class="card">
      <h2>Deine Rechte</h2>
      <p>
        Du hast das Recht auf Auskunft, Berichtigung, Löschung und Einschränkung der Verarbeitung deiner Daten, auf
        Widerspruch sowie auf Datenübertragbarkeit. Außerdem kannst du dich bei einer
        Datenschutz-Aufsichtsbehörde beschweren. Da ich selbst keine Daten von dir speichere, betreffen solche
        Anfragen in der Praxis vor allem die Zugriffsdaten bei GitHub. Schreib mir gern, ich helfe dir weiter.
      </p>
      <p class="updated">Stand: {LEGAL_UPDATED}</p>
    </article>
  {/if}

  <button class="link" type="button" onclick={() => onswitch(page === 'impressum' ? 'datenschutz' : 'impressum')}>
    {page === 'impressum' ? 'Zur Datenschutzerklärung' : 'Zum Impressum'}
  </button>
</section>

<style>
  .legal {
    display: grid;
    gap: 18px;
  }
  header {
    display: grid;
    gap: 12px;
    justify-items: start;
  }
  .back {
    font-size: 1.05rem;
    padding: 6px 12px;
  }
  header h1 {
    font-size: 2.4rem;
    color: #fff;
    -webkit-text-stroke: 1.5px var(--ink);
    text-shadow: 3px 3px 0 var(--ink);
  }
  h2 {
    font-size: 1.45rem;
    color: var(--pink);
    -webkit-text-stroke: 0.6px var(--ink);
    margin-bottom: 8px;
  }
  h3 {
    font-family: inherit;
    font-size: 1rem;
    font-weight: 600;
    letter-spacing: 0;
    margin: 12px 0 4px;
  }
  p,
  address {
    margin: 0 0 10px;
    font-style: normal;
  }
  p:last-child {
    margin-bottom: 0;
  }
  ul {
    margin: 0;
    padding-left: 1.2em;
    display: grid;
    gap: 6px;
  }
  a {
    color: inherit;
    font-weight: 600;
    text-decoration-thickness: 2px;
  }
  .updated {
    font-size: 0.85rem;
    opacity: 0.7;
  }
  .link {
    justify-self: center;
    background: none;
    border: none;
    font-weight: 600;
    text-decoration: underline;
    text-decoration-thickness: 2px;
    text-underline-offset: 4px;
    cursor: pointer;
    padding: 6px;
    font-family: inherit;
    font-size: inherit;
  }
</style>
