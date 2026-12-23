/* Nr 10–13: ekran posredni Asset Management — wireframe AM01 (623:28).
   Lista strategii klienta z interaktywnym wykresem kolowym skladu, pod nia
   pozostale strategie z oferty. Kwoty z grupy „Asset Management” w Portfelu. */

import { useMemo, useState } from 'react';
import { V10_ACCOUNT_GROUPS, type V10Account } from '../data/portfolio';
import { clientGroups, hasScenario, type ClientId } from '../data/clientsV10';
import { AM_STRATEGIA } from '../data/amV10';
import { AM_STRATEGIE } from '../data/ofertaV10';
import { parseZl, zl } from './CashFlowV10';
import { Amount } from './ui';
import { ChevronRight } from '../icons/Feather';

const pln = (v: number) => `${zl(v)} PLN`;
const pct = (v: number) => `${(v * 100).toFixed(1).replace('.', ',')}%`;
const NAZWY: Record<string, string> = {
  corp: 'Obligacje korporacyjne',
  skarb: 'Obligacje skarbowe',
  fio: 'Fundusze inwestycyjne otwarte',
  fiz: 'Fundusze inwestycyjne zamknięte',
  cash: 'Rezerwa gotówkowa',
};

/* strategie z wlasnym ekranem szczegolow */
const SZCZEGOLY = new Set([AM_STRATEGIA.id]);

function Ryzyko({ v }: { v: number }) {
  return (
    <span className="amRisk" aria-label={`Poziom ryzyka ${v} z 7`}>
      <span className="amRisk__label">Poziom ryzyka</span>
      <span className="amRisk__dots" aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          <i key={i} className={i < v ? 'is-on' : ''} />
        ))}
      </span>
      <span className="amRisk__label">{v} / 7</span>
    </span>
  );
}

/* Wykres kolowy: najechanie na wycinek albo wiersz legendy wyroznia oba,
   srodek pokazuje nazwe, udzial i kwote; Tab przechodzi po wycinkach. */
export function Donut({ seg, onOpen }: { seg: { name: string; value: number }[]; onOpen?: () => void }) {
  const [hot, setHot] = useState<number | null>(null);
  const suma = seg.reduce((a, s) => a + s.value, 0);
  /* Otwor ~130 px przy 200 px wykresu (takze przy powiekszonym segmencie) — kwota z groszami miesci sie w srodku. */
  const R = 64;
  const C = 2 * Math.PI * R;
  const PRZERWA = seg.length > 1 ? 2.5 : 0;
  let off = 0;
  const luki = seg.map((s) => {
    const len = (s.value / suma) * C;
    const l = { start: off, len };
    off += len;
    return l;
  });
  const h = hot === null ? null : seg[hot];

  return (
    <div className="amPie" onMouseLeave={() => setHot(null)}>
      <div className="amPie__chart">
        <svg viewBox="0 0 160 160" className="amPie__svg" role="list" aria-label="Skład strategii">
          <g transform="rotate(-90 80 80)">
            {seg.map((s, i) => (
              <circle
                key={s.name}
                role="listitem"
                tabIndex={0}
                aria-label={`${s.name}: ${pct(s.value / suma)}, ${pln(s.value)}`}
                cx="80"
                cy="80"
                r={R}
                className={`amPie__seg amPie__seg--${i} ${hot === null ? '' : hot === i ? 'is-hot' : 'is-dim'}`}
                strokeDasharray={`${Math.max(0.6, luki[i].len - PRZERWA)} ${C}`}
                strokeDashoffset={-luki[i].start}
                onMouseEnter={() => setHot(i)}
                onFocus={() => setHot(i)}
                onBlur={() => setHot(null)}
                onClick={onOpen}
                onKeyDown={(e) => e.key === 'Enter' && onOpen?.()}
              />
            ))}
          </g>
        </svg>
        <div className="amPie__center" aria-hidden="true">
          {h ? (
            <>
              <span className="amPie__pct">{pct(h.value / suma)}</span>
              <span className="amPie__val">{pln(h.value)}</span>
            </>
          ) : (
            <>
              <span className="amPie__pct">{seg.length}</span>
              <span className="amPie__val">{seg.length === 1 ? 'składnik' : seg.length < 5 ? 'składniki' : 'składników'}</span>
            </>
          )}
        </div>
      </div>
      <div className="amPie__legend">
        <span className="amStat__label">Skład</span>
        {seg.map((s, i) => (
          <div
            key={s.name}
            className={`amPie__row ${hot === null ? '' : hot === i ? 'is-hot' : 'is-dim'}`}
            onMouseEnter={() => setHot(i)}
          >
            <i className={`amPie__dot amPie__seg--${i}`} />
            <span className="amPie__name">{s.name}</span>
            <span className="amPie__amt">{pln(s.value)}</span>
            <span className="amPie__share">{pct(s.value / suma)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AmListaV10({
  client,
  onBack,
  onOpen,
  onOferta,
}: {
  client: ClientId;
  onBack: () => void;
  onOpen: (id: string) => void;
  onOferta: () => void;
}) {
  const strategie: V10Account[] = useMemo(() => {
    const g = hasScenario(client) ? clientGroups(client) : V10_ACCOUNT_GROUPS;
    return g.filter((x) => x.id === 'am').flatMap((x) => x.accounts);
  }, [client]);
  const kwota = (a: V10Account) => parseZl(`${a.amount}${a.decimals.replace(' PLN', '')}`);
  const razem = strategie.reduce((s, a) => s + kwota(a), 0);
  const wynik = strategie.some((a) => a.id === AM_STRATEGIA.id) ? AM_STRATEGIA.wynik : 0;
  const [vInt, vDec] = zl(razem).split(',');
  const mam = new Set(strategie.map((a) => a.name.toLowerCase()));
  const pozostale = AM_STRATEGIE.filter((s) => !mam.has(s.name.toLowerCase()));
  const n = strategie.length;

  return (
    <div className="screenOuter amScreen">
      <div className="screen">
        <div className="content content--airy">
          <nav className="crumbs" aria-label="Ścieżka nawigacji">
            <button type="button" className="crumbs__link" onClick={onBack}>
              Portfel
            </button>
            <ChevronRight size={13} className="crumbs__sep" />
            <span className="crumbs__current">Asset Management</span>
          </nav>

          <div className="corpHead">
            <div className="corpHead__text">
              <h1 className="corpHead__title">Asset Management</h1>
              <p className="corpHead__sub">
                Zarządzanie aktywami · {n} {n === 1 ? 'strategia' : n < 5 ? 'strategie' : 'strategii'}
              </p>
            </div>
            <div className="acctValue">
              <span className="acctValue__label">Wartość łączna</span>
              <Amount int={vInt} dec={`,${vDec} PLN`} className="acctValue__amount" />
              {wynik > 0 && <span className="amPill">+{pln(wynik)} za YTD</span>}
            </div>
          </div>

          <section className="corpSection">
            <div className="corpSection__head">
              <h2 className="sectionTitle">Twoje strategie</h2>
              <div className="corpSection__actions">
                <button type="button" className="btn btn--primary" onClick={onOferta}>
                  Załóż nową strategię
                </button>
              </div>
            </div>
            <div className="amList">
              {strategie.map((a) => {
                const szczeg = SZCZEGOLY.has(a.id);
                const ryzyko = Number(a.foot?.value.split('/')[0] ?? 0);
                const seg = a.positions.map((p) => ({ name: NAZWY[p.asset] ?? p.label, value: parseZl(p.value.replace(' PLN', '')) }));
                return (
                  <article className="acctCard amStrat" key={a.id}>
                    <div className="amStrat__info">
                      <h3 className="amStrat__name">{a.name}</h3>
                      <span className="amStrat__num">{a.number}</span>
                      <span className="amStrat__value">
                        <Amount int={a.amount} dec={a.decimals} className="amStrat__amount" />
                        {a.id === AM_STRATEGIA.id && <span className="amPill amPill--inline">+{AM_STRATEGIA.ytd.toFixed(2).replace('.', ',')}% YTD</span>}
                      </span>
                      {ryzyko > 0 && <Ryzyko v={ryzyko} />}
                      {szczeg && (
                        <button type="button" className="amStrat__link" onClick={() => onOpen(a.id)}>
                          Zobacz szczegóły <ChevronRight size={14} />
                        </button>
                      )}
                    </div>
                    <Donut seg={seg} onOpen={szczeg ? () => onOpen(a.id) : undefined} />
                  </article>
                );
              })}
            </div>
          </section>

          {pozostale.length > 0 && (
            <section className="corpSection">
              <div className="corpSection__head">
                <div className="corpSection__text">
                  <h2 className="sectionTitle">Pozostałe strategie</h2>
                  <p className="corpHead__sub">wyniki za ostatnie 12 miesięcy, po opłatach</p>
                </div>
              </div>
              <div className="amOthers">
                {pozostale.map((s) => (
                  <article className="acctCard amOther" key={s.id}>
                    <h3 className="amStrat__name">{s.name}</h3>
                    <p className="amCard__sub amOther__desc">{s.desc}</p>
                    <dl className="amOther__facts">
                      <div>
                        <dt>Wynik 12M</dt>
                        <dd className="otTone--pos">{s.result}</dd>
                      </div>
                      <div>
                        <dt>Ryzyko</dt>
                        <dd>{s.sri}</dd>
                      </div>
                      <div>
                        <dt>Minimum</dt>
                        <dd>{s.min}</dd>
                      </div>
                    </dl>
                    <button type="button" className="amStrat__link" onClick={onOferta}>
                      Poznaj strategię <ChevronRight size={14} />
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
