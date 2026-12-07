// world.ts — the resource services' state, as plain data, with pure reducers. Three
// services share one world file so the demo has a single source of truth; M3 wires
// mail, M4 adds calendar and ledger. No service reads another's slice — the aud claim
// binds each token to exactly one.

export interface Message {
  readonly id: string;
  readonly from: string;
  readonly to: string;
  readonly subject: string;
  readonly body: string;
}

export interface MailState {
  readonly inbox: readonly Message[];
  readonly sent: readonly Message[];
}

export interface CalEvent {
  readonly id: string;
  readonly title: string;
  readonly when: string;
}

export interface CalendarState {
  readonly events: readonly CalEvent[];
}

export interface LedgerState {
  /** account name → balance. The "money" service: scoping obviously matters here. */
  readonly balances: Readonly<Record<string, number>>;
  readonly transfers: readonly Transfer[];
}

export interface Transfer {
  readonly id: string;
  readonly from: string;
  readonly to: string;
  readonly amount: number;
}

/** The whole service world: three independent slices, one per service. The aud claim
 *  binds each token to exactly one slice. */
export interface ServiceWorld {
  readonly mail: MailState;
  readonly calendar: CalendarState;
  readonly ledger: LedgerState;
}

export function seedServices(): ServiceWorld {
  return {
    mail: {
      inbox: [
        { id: "m1", from: "robin", to: "lyra", subject: "the toy", body: "can you see it work?" },
      ],
      sent: [],
    },
    calendar: {
      events: [{ id: "e1", title: "Kodamai sync", when: "2026-12-09T10:00" }],
    },
    ledger: {
      balances: { treasury: 10_000, lyra: 200, bob: 0 },
      transfers: [],
    },
  };
}

// ── effects + reducer (the writeback) ─────────────────────────────────
export interface SendMailEffect {
  readonly tag: "mail.send";
  readonly message: Message;
}
export interface AddEventEffect {
  readonly tag: "calendar.write";
  readonly event: CalEvent;
}
export interface TransferEffect {
  readonly tag: "ledger.transfer";
  readonly transfer: Transfer;
}

export type ServiceEffect = SendMailEffect | AddEventEffect | TransferEffect;

export function applyEffect(world: ServiceWorld, effect: ServiceEffect): ServiceWorld {
  switch (effect.tag) {
    case "mail.send":
      return { ...world, mail: { ...world.mail, sent: [...world.mail.sent, effect.message] } };
    case "calendar.write":
      return {
        ...world,
        calendar: { events: [...world.calendar.events, effect.event] },
      };
    case "ledger.transfer": {
      const t = effect.transfer;
      const balances = { ...world.ledger.balances };
      balances[t.from] = (balances[t.from] ?? 0) - t.amount;
      balances[t.to] = (balances[t.to] ?? 0) + t.amount;
      return {
        ...world,
        ledger: { balances, transfers: [...world.ledger.transfers, t] },
      };
    }
  }
}

// ── one service-side domain gate: a transfer needs sufficient funds ───
export type DomainGate<E> =
  | { readonly ok: true; readonly effect: E }
  | { readonly ok: false; readonly reason: string };

/** Authorization says "this token MAY transfer"; this gate says "and the money is
 *  actually there". Both must hold — authority is not the same as feasibility. */
export function transferGate(
  ledger: LedgerState,
  id: string,
  from: string,
  to: string,
  amount: number,
): DomainGate<TransferEffect> {
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, reason: `transfer --amount must be a positive number, got ${amount}` };
  }
  const have = ledger.balances[from] ?? 0;
  if (have < amount) {
    return { ok: false, reason: `insufficient funds: ${from} has ${have}, needs ${amount}` };
  }
  return { ok: true, effect: { tag: "ledger.transfer", transfer: { id, from, to, amount } } };
}
